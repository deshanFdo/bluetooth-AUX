using System.Windows;
using System.Windows.Media;
using System.Windows.Media.Animation;
using AudioSwitch.AudioCore;

namespace AudioSwitch;

/// <summary>
/// Resting top-edge line that takes the album-art color of the playing song and gently shimmers/breathes.
/// Runs only while a song is playing and the island is resting as the thin line (no timers, GPU-composited),
/// and is fully stopped otherwise so idle CPU stays ~0%.
/// </summary>
public partial class MainWindow
{
    private static readonly Color ThinLineEdgeDefault = Color.FromArgb(0x48, 0xFF, 0xFF, 0xFF);

    private Color _thinLineRouteColor = Color.FromRgb(0x3B, 0x82, 0xF6);
    private Color _thinLineSongColor;
    private string _thinLineColorKey = string.Empty;
    private bool _thinLineSongActive;
    private bool _thinLineShimmerRunning;

    private void SetThinLineRouteColor(Color color)
    {
        _thinLineRouteColor = color;
        if (!_thinLineSongActive)
        {
            ThinLineAccentStop.Color = color;
        }
    }

    private void UpdateThinLineSongVisuals()
    {
        bool active = _state == IslandState.ThinLine
                      && IsVisible
                      && _lastMedia.HasSession
                      && _lastMedia.IsPlaying;

        if (!active)
        {
            StopThinLineSong();
            return;
        }

        string key = $"{_lastMedia.SourceApp}|{_lastMedia.Title}|{_lastMedia.Artist}|{(_lastMedia.Thumbnail != null ? 1 : 0)}";
        bool colorChanged = key != _thinLineColorKey;
        if (colorChanged)
        {
            _thinLineColorKey = key;
            _thinLineSongColor = ResolveSongColor();
        }

        if (colorChanged || !_thinLineSongActive)
        {
            ApplyThinLineSongColor(_thinLineSongColor, animateColor: colorChanged && _thinLineSongActive);
        }

        if (!_thinLineShimmerRunning && SystemParameters.ClientAreaAnimation)
        {
            StartThinLineShimmer();
        }
    }

    private Color ResolveSongColor()
    {
        var fromArt = AlbumColorExtractor.Extract(_lastMedia.Thumbnail);
        if (fromArt.HasValue) return fromArt.Value;

        if (_lastMedia.SourceApp.Contains("Spotify", StringComparison.OrdinalIgnoreCase))
            return Color.FromRgb(0x1D, 0xB9, 0x54);
        if (IsYouTubeMusicSource(_lastMedia.SourceApp))
            return Color.FromRgb(0xFF, 0x3B, 0x3B);
        return _thinLineRouteColor;
    }

    private void ApplyThinLineSongColor(Color song, bool animateColor)
    {
        _thinLineSongActive = true;
        var edge = Color.FromArgb(0x88, song.R, song.G, song.B);
        var halo = Color.FromArgb(0x55, song.R, song.G, song.B);
        if (ThinLineBar.Parent is System.Windows.Controls.Border haloWrap)
        {
            haloWrap.BorderBrush = new SolidColorBrush(halo);
        }

        if (animateColor && SystemParameters.ClientAreaAnimation)
        {
            var ease = new SineEase { EasingMode = EasingMode.EaseInOut };
            var dur = TimeSpan.FromMilliseconds(450);
            ThinLineAccentStop.BeginAnimation(GradientStop.ColorProperty, new ColorAnimation(song, dur) { EasingFunction = ease });
            ThinLineEdgeStopL.BeginAnimation(GradientStop.ColorProperty, new ColorAnimation(edge, dur) { EasingFunction = ease });
            ThinLineEdgeStopR.BeginAnimation(GradientStop.ColorProperty, new ColorAnimation(edge, dur) { EasingFunction = ease });
        }
        else
        {
            ThinLineAccentStop.BeginAnimation(GradientStop.ColorProperty, null);
            ThinLineEdgeStopL.BeginAnimation(GradientStop.ColorProperty, null);
            ThinLineEdgeStopR.BeginAnimation(GradientStop.ColorProperty, null);
            ThinLineAccentStop.Color = song;
            ThinLineEdgeStopL.Color = edge;
            ThinLineEdgeStopR.Color = edge;
        }
        // Avoid DropShadowEffect on a WS_EX_LAYERED window so GPU/CPU layered blits stay minimal while playing.
    }

    private void StartThinLineShimmer()
    {
        _thinLineShimmerRunning = true;
        var ease = new SineEase { EasingMode = EasingMode.EaseInOut };

        // Highlight sweeps slowly across the bar (15 fps keeps layered window blits light).
        var sweep = new DoubleAnimation(0.2, 0.8, TimeSpan.FromMilliseconds(2400))
        {
            AutoReverse = true,
            RepeatBehavior = RepeatBehavior.Forever,
            EasingFunction = ease
        };
        Timeline.SetDesiredFrameRate(sweep, 15);
        ThinLineAccentStop.BeginAnimation(GradientStop.OffsetProperty, sweep);

        // Soft breathing glow.
        var breathe = new DoubleAnimation(0.66, 1.0, TimeSpan.FromMilliseconds(1700))
        {
            AutoReverse = true,
            RepeatBehavior = RepeatBehavior.Forever,
            EasingFunction = ease
        };
        Timeline.SetDesiredFrameRate(breathe, 15);
        ThinLineBar.BeginAnimation(OpacityProperty, breathe);
    }

    private void StopThinLineSong()
    {
        if (!_thinLineSongActive && !_thinLineShimmerRunning) return;

        _thinLineSongActive = false;
        _thinLineShimmerRunning = false;
        _thinLineColorKey = string.Empty;

        ThinLineAccentStop.BeginAnimation(GradientStop.OffsetProperty, null);
        ThinLineAccentStop.BeginAnimation(GradientStop.ColorProperty, null);
        ThinLineEdgeStopL.BeginAnimation(GradientStop.ColorProperty, null);
        ThinLineEdgeStopR.BeginAnimation(GradientStop.ColorProperty, null);
        ThinLineBar.BeginAnimation(OpacityProperty, null);

        ThinLineAccentStop.Offset = 0.5;
        ThinLineAccentStop.Color = _thinLineRouteColor;
        ThinLineEdgeStopL.Color = ThinLineEdgeDefault;
        ThinLineEdgeStopR.Color = ThinLineEdgeDefault;
        if (ThinLineBar.Parent is System.Windows.Controls.Border haloWrap)
        {
            haloWrap.BorderBrush = new SolidColorBrush(Color.FromArgb(0x66, 0x00, 0x00, 0x00));
        }
        ThinLineBar.Opacity = 0.94;
    }
}
