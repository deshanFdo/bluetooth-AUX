using System.IO;
using System.Windows.Media.Imaging;
using Windows.Media.Control;

namespace AudioSwitch.AudioCore;

internal sealed record MediaSessionSnapshot(
    bool HasSession,
    string Title,
    string Artist,
    string SourceApp,
    bool IsPlaying,
    BitmapImage? Thumbnail,
    TimeSpan Position,
    TimeSpan Duration,
    DateTimeOffset LastUpdatedTime,
    double PlaybackRate);

internal static class MediaTimelineHelper
{
    public static (double Ratio, TimeSpan Position) ComputeSeekPosition(double pointerX, double trackWidth, TimeSpan duration)
    {
        if (trackWidth <= 0 || duration <= TimeSpan.Zero || double.IsNaN(pointerX) || double.IsInfinity(pointerX))
        {
            return (0.0, TimeSpan.Zero);
        }

        double ratio = Math.Clamp(pointerX / trackWidth, 0.0, 1.0);
        long targetTicks = (long)Math.Round(duration.Ticks * ratio);
        var pos = TimeSpan.FromTicks(Math.Clamp(targetTicks, 0L, duration.Ticks));
        return (ratio, pos);
    }

    public static TimeSpan GetEffectivePosition(MediaSessionSnapshot snapshot, DateTimeOffset utcNow)
    {
        if (!snapshot.HasSession || snapshot.Duration <= TimeSpan.Zero)
        {
            return TimeSpan.Zero;
        }

        TimeSpan pos = snapshot.Position;
        if (snapshot.IsPlaying && snapshot.LastUpdatedTime != DateTimeOffset.MinValue)
        {
            TimeSpan elapsedSinceUpdate = utcNow - snapshot.LastUpdatedTime;
            if (elapsedSinceUpdate > TimeSpan.Zero)
            {
                double rate = snapshot.PlaybackRate > 0 ? snapshot.PlaybackRate : 1.0;
                pos += TimeSpan.FromTicks((long)(elapsedSinceUpdate.Ticks * rate));
            }
        }

        if (pos < TimeSpan.Zero) return TimeSpan.Zero;
        if (pos > snapshot.Duration) return snapshot.Duration;
        return pos;
    }

    public static double ComputeThumbOffsetX(double ratio, double trackWidth, double thumbWidth = 10.0)
    {
        if (trackWidth <= 0 || double.IsNaN(ratio) || double.IsInfinity(ratio)) return 0.0;
        double clampedRatio = Math.Clamp(ratio, 0.0, 1.0);
        double maxTravel = Math.Max(0.0, trackWidth - Math.Max(0.0, thumbWidth));
        return clampedRatio * maxTravel;
    }
}

/// <summary>
/// Event-driven Windows SMTC client supporting Spotify, Chrome/YouTube, Edge, VLC, etc.
/// Consumes 0% CPU when idle.
/// </summary>
internal sealed class MediaPlayerService : IDisposable
{
    private GlobalSystemMediaTransportControlsSessionManager? _manager;
    private GlobalSystemMediaTransportControlsSession? _currentSession;
    private readonly SemaphoreSlim _syncLock = new(1, 1);
    private CancellationTokenSource? _exclusivityCts;
    private long _exclusivityUntilTicks;
    private long _seekHoldUntilTicks;
    private bool _preferYouTubeMusic;
    private bool _disposed;

    /// <summary>Optional delegate telling us whether a dedicated YouTube Music window/app is open.</summary>
    public Func<bool>? IsYouTubeMusicRunningCheck { get; set; }

    public event Action<MediaSessionSnapshot>? MediaUpdated;

    public MediaSessionSnapshot Current { get; private set; } =
        new(false, string.Empty, string.Empty, string.Empty, false, null, TimeSpan.Zero, TimeSpan.Zero, DateTimeOffset.MinValue, 1.0);

    public async Task InitializeAsync()
    {
        try
        {
            _manager = await GlobalSystemMediaTransportControlsSessionManager.RequestAsync();
            if (_disposed) return;

            _manager.CurrentSessionChanged += Manager_CurrentSessionChanged;
            _manager.SessionsChanged += Manager_SessionsChanged;
            await BindSessionAsync(_manager.GetCurrentSession());
        }
        catch
        {
            // Ignore if SMTC is unavailable in headless/restricted contexts
        }
    }

    public bool HasAnySession => (_currentSession ?? _manager?.GetCurrentSession()) != null;

    public bool HasSessionForProvider(bool preferYouTubeMusic)
    {
        if (_manager == null) return false;
        try
        {
            return FindSessionForProvider(_manager.GetSessions(), preferYouTubeMusic) != null;
        }
        catch
        {
            return false;
        }
    }

    public void SetPreferredProvider(bool preferYouTubeMusic)
    {
        _preferYouTubeMusic = preferYouTubeMusic;
        if (_manager == null) return;

        try
        {
            var preferred = FindSessionForProvider(_manager.GetSessions(), preferYouTubeMusic);
            if (preferred != null && preferred != _currentSession)
            {
                _ = BindSessionAsync(preferred);
            }
        }
        catch { }
    }

    public async Task PauseCompetingSessionsAsync(bool targetIsYouTubeMusic)
    {
        if (_manager == null) return;
        await PauseCompetingOnceAsync(targetIsYouTubeMusic);
        StartExclusivityGuard(targetIsYouTubeMusic);
    }

    private void StartExclusivityGuard(bool targetIsYouTubeMusic)
    {
        _exclusivityUntilTicks = Environment.TickCount64 + 9000;
        _exclusivityCts?.Cancel();
        _exclusivityCts?.Dispose();
        var cts = new CancellationTokenSource();
        _exclusivityCts = cts;
        var token = cts.Token;

        _ = Task.Run(async () =>
        {
            try
            {
                for (int i = 0; i < 14 && !token.IsCancellationRequested && !_disposed; i++)
                {
                    await Task.Delay(600, token);
                    await PauseCompetingOnceAsync(targetIsYouTubeMusic);
                }
            }
            catch { }
        }, token);
    }

    private async Task PauseCompetingOnceAsync(bool targetIsYouTubeMusic)
    {
        if (_manager == null) return;
        try
        {
            foreach (var session in _manager.GetSessions())
            {
                if (IsSessionMatchingProvider(session, targetIsYouTubeMusic, allowAnyBrowserFallback: true)) continue;

                var status = session.GetPlaybackInfo().PlaybackStatus;
                if (status == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing
                    || status == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Changing)
                {
                    await session.TryPauseAsync();
                }
            }
        }
        catch { }
    }

    public async Task<bool> TryPlaySpotifyAsync()
        => await TryPlayMatchingAsync(preferYouTubeMusic: false);

    public async Task<bool> TryPlayMatchingAsync(bool preferYouTubeMusic)
    {
        if (_manager == null) return false;
        try
        {
            var matched = FindSessionForProvider(_manager.GetSessions(), preferYouTubeMusic);
            if (matched == null)
            {
                return false;
            }

            if (matched != _currentSession)
            {
                await BindSessionAsync(matched);
            }

            if (matched.GetPlaybackInfo().PlaybackStatus == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing)
            {
                return true;
            }

            bool ok = await matched.TryPlayAsync();
            if (ok)
            {
                await Task.Delay(220);
            }
            await RefreshFromSessionAsync(matched);
            var status = matched.GetPlaybackInfo().PlaybackStatus;
            return status == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing
                   || status == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Changing;
        }
        catch
        {
            return false;
        }
    }

    private GlobalSystemMediaTransportControlsSession? FindSessionForProvider(
        IReadOnlyList<GlobalSystemMediaTransportControlsSession> sessions,
        bool preferYouTubeMusic)
    {
        if (preferYouTubeMusic)
        {
            var dedicated = sessions.FirstOrDefault(s => IsYouTubeMusicAppId(s.SourceAppUserModelId));
            if (dedicated != null) return dedicated;

            if (IsYouTubeMusicRunningCheck == null || IsYouTubeMusicRunningCheck())
            {
                return sessions.FirstOrDefault(s => IsBrowserAppId(s.SourceAppUserModelId));
            }
            return null;
        }

        return sessions.FirstOrDefault(s =>
            s.SourceAppUserModelId?.Contains("spotify", StringComparison.OrdinalIgnoreCase) == true);
    }

    private bool IsSessionMatchingProvider(
        GlobalSystemMediaTransportControlsSession? session,
        bool preferYouTubeMusic,
        bool allowAnyBrowserFallback)
    {
        if (session == null) return false;
        string? appId = session.SourceAppUserModelId;
        if (preferYouTubeMusic)
        {
            if (IsYouTubeMusicAppId(appId)) return true;
            return IsBrowserAppId(appId) && (allowAnyBrowserFallback || IsYouTubeMusicRunningCheck == null || IsYouTubeMusicRunningCheck());
        }
        return appId?.Contains("spotify", StringComparison.OrdinalIgnoreCase) == true;
    }

    private static bool IsYouTubeMusicAppId(string? appId)
    {
        if (string.IsNullOrWhiteSpace(appId)) return false;
        string lower = appId.ToLowerInvariant();
        return lower.Contains("youtube")
               || lower.Contains("ytmdesktop")
               || lower.Contains("cinhimbnkkaeohfgghhklpknlkffjgod");
    }

    private static bool IsBrowserAppId(string? appId)
    {
        if (string.IsNullOrWhiteSpace(appId)) return false;
        string lower = appId.ToLowerInvariant();
        return lower.Contains("brave") || lower.Contains("chrome") || lower.Contains("msedge") || lower.Contains("firefox");
    }

    public async Task ToggleOrPlayPreferredAsync(bool preferYouTubeMusic)
    {
        if (_manager == null) return;
        try
        {
            var session = FindSessionForProvider(_manager.GetSessions(), preferYouTubeMusic);
            if (session == null && IsSessionMatchingProvider(_currentSession, preferYouTubeMusic, allowAnyBrowserFallback: false))
            {
                session = _currentSession;
            }
            if (session == null) return;

            if (session != _currentSession)
            {
                await BindSessionAsync(session);
            }
            await session.TryTogglePlayPauseAsync();
        }
        catch { }
    }

    public async Task NextPreferredAsync(bool preferYouTubeMusic)
    {
        if (_manager == null) return;
        _seekHoldUntilTicks = 0;
        var session = FindSessionForProvider(_manager.GetSessions(), preferYouTubeMusic)
                      ?? (IsSessionMatchingProvider(_currentSession, preferYouTubeMusic, allowAnyBrowserFallback: false) ? _currentSession : null);
        if (session == null) return;
        try { await session.TrySkipNextAsync(); } catch { }
    }

    public async Task PreviousPreferredAsync(bool preferYouTubeMusic)
    {
        if (_manager == null) return;
        _seekHoldUntilTicks = 0;
        var session = FindSessionForProvider(_manager.GetSessions(), preferYouTubeMusic)
                      ?? (IsSessionMatchingProvider(_currentSession, preferYouTubeMusic, allowAnyBrowserFallback: false) ? _currentSession : null);
        if (session == null) return;
        try { await session.TrySkipPreviousAsync(); } catch { }
    }

    public async Task<bool> SeekPreferredAsync(bool preferYouTubeMusic, TimeSpan relativePosition)
    {
        if (_manager == null) return false;

        var session = FindSessionForProvider(_manager.GetSessions(), preferYouTubeMusic)
                      ?? (IsSessionMatchingProvider(_currentSession, preferYouTubeMusic, allowAnyBrowserFallback: true) ? _currentSession : null)
                      ?? _currentSession
                      ?? _manager.GetCurrentSession();
        if (session == null) return false;

        try
        {
            var timeline = session.GetTimelineProperties();
            TimeSpan start = timeline?.StartTime ?? TimeSpan.Zero;
            TimeSpan end = timeline?.EndTime ?? TimeSpan.Zero;
            TimeSpan duration = end > start ? end - start : Current.Duration;
            if (duration <= TimeSpan.Zero) return false;

            TimeSpan clamped = relativePosition < TimeSpan.Zero
                ? TimeSpan.Zero
                : (relativePosition > duration ? duration : relativePosition);

            var playback = session.GetPlaybackInfo();
            bool wasPlaying = playback.PlaybackStatus == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing;
            double rate = playback.PlaybackRate ?? (Current.PlaybackRate > 0 ? Current.PlaybackRate : 1.0);
            if (rate <= 0) rate = 1.0;

            long requestedTicks = (start + clamped).Ticks;
            bool ok = await session.TryChangePlaybackPositionAsync(requestedTicks);

            if (!wasPlaying)
            {
                try { await session.TryPlayAsync(); } catch { }
            }

            if (ok)
            {
                _seekHoldUntilTicks = Environment.TickCount64 + 900;
                Current = Current with
                {
                    HasSession = true,
                    IsPlaying = true,
                    Position = clamped,
                    Duration = duration,
                    LastUpdatedTime = DateTimeOffset.UtcNow,
                    PlaybackRate = rate
                };
                MediaUpdated?.Invoke(Current);
            }

            return ok;
        }
        catch
        {
            return false;
        }
    }

    private async void Manager_CurrentSessionChanged(
        GlobalSystemMediaTransportControlsSessionManager sender,
        CurrentSessionChangedEventArgs args)
    {
        if (_disposed) return;
        var next = sender.GetCurrentSession();
        if (Environment.TickCount64 < _exclusivityUntilTicks
            && next != null
            && !IsSessionMatchingProvider(next, _preferYouTubeMusic, allowAnyBrowserFallback: true))
        {
            var st = next.GetPlaybackInfo().PlaybackStatus;
            if (st == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing
                || st == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Changing)
            {
                try { await next.TryPauseAsync(); } catch { }
            }
            var preferredLocked = FindSessionForProvider(sender.GetSessions(), _preferYouTubeMusic);
            if (preferredLocked != null) await BindSessionAsync(preferredLocked);
            return;
        }

        if (next != null && next.GetPlaybackInfo().PlaybackStatus == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing)
        {
            await BindSessionAsync(next);
            return;
        }

        var preferred = FindSessionForProvider(sender.GetSessions(), _preferYouTubeMusic);
        await BindSessionAsync(preferred ?? next);
    }

    private async void Manager_SessionsChanged(
        GlobalSystemMediaTransportControlsSessionManager sender,
        SessionsChangedEventArgs args)
    {
        if (_disposed) return;
        var sessions = sender.GetSessions();
        var next = FindSessionForProvider(sessions, _preferYouTubeMusic)
                   ?? sender.GetCurrentSession()
                   ?? sessions.FirstOrDefault();
        if (next != null && next != _currentSession)
        {
            await BindSessionAsync(next);
        }
        else if (next == null && _currentSession != null)
        {
            await BindSessionAsync(null);
        }
    }

    private async void Session_MediaPropertiesChanged(
        GlobalSystemMediaTransportControlsSession sender,
        MediaPropertiesChangedEventArgs args)
    {
        if (_disposed || sender != _currentSession) return;
        await RefreshFromSessionAsync(sender);
    }

    private async void Session_PlaybackInfoChanged(
        GlobalSystemMediaTransportControlsSession sender,
        PlaybackInfoChangedEventArgs args)
    {
        if (_disposed || sender != _currentSession) return;
        if (Environment.TickCount64 < _exclusivityUntilTicks
            && !IsSessionMatchingProvider(sender, _preferYouTubeMusic, allowAnyBrowserFallback: true))
        {
            var st = sender.GetPlaybackInfo().PlaybackStatus;
            if (st == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing
                || st == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Changing)
            {
                try { await sender.TryPauseAsync(); } catch { }
                return;
            }
        }
        await RefreshFromSessionAsync(sender);
    }

    private async void Session_TimelinePropertiesChanged(
        GlobalSystemMediaTransportControlsSession sender,
        TimelinePropertiesChangedEventArgs args)
    {
        if (_disposed || sender != _currentSession) return;
        await RefreshFromSessionAsync(sender);
    }

    private async Task BindSessionAsync(GlobalSystemMediaTransportControlsSession? session)
    {
        await _syncLock.WaitAsync();
        try
        {
            if (_currentSession != null)
            {
                _currentSession.MediaPropertiesChanged -= Session_MediaPropertiesChanged;
                _currentSession.PlaybackInfoChanged -= Session_PlaybackInfoChanged;
                _currentSession.TimelinePropertiesChanged -= Session_TimelinePropertiesChanged;
            }

            _currentSession = session;

            if (_currentSession != null)
            {
                _currentSession.MediaPropertiesChanged += Session_MediaPropertiesChanged;
                _currentSession.PlaybackInfoChanged += Session_PlaybackInfoChanged;
                _currentSession.TimelinePropertiesChanged += Session_TimelinePropertiesChanged;
            }
        }
        finally
        {
            _syncLock.Release();
        }

        await RefreshFromSessionAsync(session);
    }

    private async Task RefreshFromSessionAsync(GlobalSystemMediaTransportControlsSession? session)
    {
        if (_disposed) return;

        if (session == null)
        {
            Current = new MediaSessionSnapshot(false, string.Empty, string.Empty, string.Empty, false, null, TimeSpan.Zero, TimeSpan.Zero, DateTimeOffset.MinValue, 1.0);
            MediaUpdated?.Invoke(Current);
            return;
        }

        try
        {
            var playback = session.GetPlaybackInfo();
            bool isPlaying = playback.PlaybackStatus == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing;
            double rate = playback.PlaybackRate ?? 1.0;
            if (rate <= 0) rate = 1.0;

            var timeline = session.GetTimelineProperties();
            TimeSpan start = timeline?.StartTime ?? TimeSpan.Zero;
            TimeSpan end = timeline?.EndTime ?? TimeSpan.Zero;
            TimeSpan pos = timeline?.Position ?? TimeSpan.Zero;
            TimeSpan duration = end > start ? end - start : TimeSpan.Zero;
            TimeSpan relPos = pos > start ? pos - start : TimeSpan.Zero;
            if (duration > TimeSpan.Zero && relPos > duration) relPos = duration;
            DateTimeOffset lastUpdated = timeline?.LastUpdatedTime ?? DateTimeOffset.UtcNow;
            if (lastUpdated == DateTimeOffset.MinValue) lastUpdated = DateTimeOffset.UtcNow;

            var props = await session.TryGetMediaPropertiesAsync();

            string title = props?.Title ?? string.Empty;
            string artist = props?.Artist ?? string.Empty;
            string source = FormatSourceName(session.SourceAppUserModelId);

            // Prevent delayed pre-seek SMTC timeline events from snapping the scrubber back right after a seek.
            if (Environment.TickCount64 < _seekHoldUntilTicks
                && Current.HasSession
                && string.Equals(title, Current.Title, StringComparison.Ordinal)
                && string.Equals(artist, Current.Artist, StringComparison.Ordinal))
            {
                TimeSpan expected = MediaTimelineHelper.GetEffectivePosition(Current, DateTimeOffset.UtcNow);
                if (Math.Abs((relPos - expected).TotalSeconds) > 1.5)
                {
                    relPos = expected;
                    lastUpdated = DateTimeOffset.UtcNow;
                    isPlaying = Current.IsPlaying;
                }
            }

            if (string.IsNullOrWhiteSpace(title) && string.IsNullOrWhiteSpace(artist))
            {
                Current = new MediaSessionSnapshot(false, string.Empty, string.Empty, source, isPlaying, null, TimeSpan.Zero, TimeSpan.Zero, DateTimeOffset.MinValue, 1.0);
                MediaUpdated?.Invoke(Current);
                return;
            }

            BitmapImage? thumb = null;
            if (props?.Thumbnail != null)
            {
                try
                {
                    using var ras = await props.Thumbnail.OpenReadAsync();
                    using var stream = ras.AsStreamForRead();
                    using var ms = new MemoryStream();
                    await stream.CopyToAsync(ms);
                    ms.Position = 0;

                    var bmp = new BitmapImage();
                    bmp.BeginInit();
                    bmp.CacheOption = BitmapCacheOption.OnLoad;
                    bmp.DecodePixelWidth = 96;
                    bmp.StreamSource = ms;
                    bmp.EndInit();
                    bmp.Freeze();
                    thumb = bmp;
                }
                catch
                {
                    // Ignore malformed thumbnails
                }
            }

            Current = new MediaSessionSnapshot(true, title, artist, source, isPlaying, thumb, relPos, duration, lastUpdated, rate);
            MediaUpdated?.Invoke(Current);
        }
        catch
        {
            // Session closed mid-read
        }
    }

    private static string FormatSourceName(string? appId)
    {
        if (string.IsNullOrWhiteSpace(appId)) return "Media";
        string lower = appId.ToLowerInvariant();
        if (lower.Contains("spotify")) return "Spotify";
        if (IsYouTubeMusicAppId(appId)) return "YouTube Music";
        if (lower.Contains("brave")) return "Brave";
        if (lower.Contains("chrome")) return "Chrome";
        if (lower.Contains("msedge")) return "Edge";
        if (lower.Contains("firefox")) return "Firefox";
        if (lower.Contains("applemusic")) return "Apple Music";
        if (lower.Contains("vlc")) return "VLC";
        if (lower.Contains("foobar")) return "foobar2000";

        int bang = appId.IndexOf('!');
        string clean = bang >= 0 ? appId[(bang + 1)..] : appId;
        return clean.Replace(".exe", "", StringComparison.OrdinalIgnoreCase);
    }

    public void Dispose()
    {
        if (_disposed) return;
        _disposed = true;
        try { _exclusivityCts?.Cancel(); _exclusivityCts?.Dispose(); } catch { }

        if (_currentSession != null)
        {
            _currentSession.MediaPropertiesChanged -= Session_MediaPropertiesChanged;
            _currentSession.PlaybackInfoChanged -= Session_PlaybackInfoChanged;
            _currentSession.TimelinePropertiesChanged -= Session_TimelinePropertiesChanged;
        }
        if (_manager != null)
        {
            _manager.CurrentSessionChanged -= Manager_CurrentSessionChanged;
            _manager.SessionsChanged -= Manager_SessionsChanged;
        }
        _syncLock.Dispose();
    }
}
