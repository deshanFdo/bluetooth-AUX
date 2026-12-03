using System.Globalization;
using System.Net.Http;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace AudioSwitch.AudioCore;

internal sealed record LyricLine(TimeSpan Time, string Text);

internal sealed record LyricsResult(bool Found, bool Synced, IReadOnlyList<LyricLine> Lines, string Message)
{
    public static LyricsResult NotFound(string message = "No lyrics found for this song.") =>
        new(false, false, Array.Empty<LyricLine>(), message);
}

/// <summary>
/// On-demand lyrics via the free, keyless LRCLIB API. Nothing is fetched until the user opens the Lyrics panel,
/// results are cached per track, and there are no background timers (0% idle CPU preserved).
/// </summary>
internal sealed class LyricsService : IDisposable
{
    private static readonly Regex TimestampRegex =
        new(@"\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]", RegexOptions.Compiled);

    private static readonly Regex NoiseRegex = new(
        @"\s*[\(\[][^\)\]]*(official|video|audio|lyric|lyrics|visuali[sz]er|remaster|remastered|live|feat\.?|ft\.?|explicit|hd|hq|4k)[^\)\]]*[\)\]]",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly Regex DashSuffixRegex = new(
        @"\s+-\s+(remaster(ed)?(\s+\d{4})?|\d{4}\s+remaster(ed)?|single version|radio edit|live.*|official.*)$",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private readonly HttpClient _http;
    private readonly Dictionary<string, LyricsResult> _cache = new(StringComparer.OrdinalIgnoreCase);
    private bool _disposed;

    public LyricsService()
    {
        _http = new HttpClient { Timeout = TimeSpan.FromSeconds(8) };
        _http.DefaultRequestHeaders.UserAgent.ParseAdd($"WaveDock/{InstallerService.AppVersion} (https://github.com/deshanFdo/bluetooth-AUX)");
    }

    public static string TrackKey(string title, string artist) => $"{title.Trim()}|{artist.Trim()}";

    public async Task<LyricsResult> GetAsync(string title, string artist, TimeSpan duration, CancellationToken ct)
    {
        if (_disposed || string.IsNullOrWhiteSpace(title))
        {
            return LyricsResult.NotFound("Play a song to see its lyrics.");
        }

        string key = TrackKey(title, artist);
        lock (_cache)
        {
            if (_cache.TryGetValue(key, out var cached)) return cached;
        }

        try
        {
            string cleanTitle = CleanTitle(title);
            string cleanArtist = CleanArtist(artist);
            LyricsResult? result = await TryGetExactAsync(cleanTitle, cleanArtist, duration, ct)
                                   ?? await TrySearchAsync(cleanTitle, cleanArtist, duration, ct)
                                   ?? (cleanTitle != title.Trim()
                                       ? await TrySearchAsync(title.Trim(), cleanArtist, duration, ct)
                                       : null);

            result ??= LyricsResult.NotFound();
            lock (_cache) { _cache[key] = result; }
            return result;
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch
        {
            // Offline / transient errors are not cached so the user can retry.
            return LyricsResult.NotFound("Couldn't reach the lyrics service. Check your connection and try again.");
        }
    }

    private async Task<LyricsResult?> TryGetExactAsync(string title, string artist, TimeSpan duration, CancellationToken ct)
    {
        string url = "https://lrclib.net/api/get?track_name=" + Uri.EscapeDataString(title)
                     + "&artist_name=" + Uri.EscapeDataString(artist);
        if (duration > TimeSpan.Zero)
        {
            url += "&duration=" + ((int)Math.Round(duration.TotalSeconds)).ToString(CultureInfo.InvariantCulture);
        }

        using var resp = await _http.GetAsync(url, ct);
        if (!resp.IsSuccessStatusCode) return null;
        using var doc = JsonDocument.Parse(await resp.Content.ReadAsStringAsync(ct));
        return ParseEntry(doc.RootElement);
    }

    private async Task<LyricsResult?> TrySearchAsync(string title, string artist, TimeSpan duration, CancellationToken ct)
    {
        string url = "https://lrclib.net/api/search?track_name=" + Uri.EscapeDataString(title);
        if (!string.IsNullOrWhiteSpace(artist))
        {
            url += "&artist_name=" + Uri.EscapeDataString(artist);
        }

        using var resp = await _http.GetAsync(url, ct);
        if (!resp.IsSuccessStatusCode) return null;
        using var doc = JsonDocument.Parse(await resp.Content.ReadAsStringAsync(ct));
        if (doc.RootElement.ValueKind != JsonValueKind.Array) return null;

        JsonElement? best = null;
        double bestScore = double.MaxValue;
        foreach (var el in doc.RootElement.EnumerateArray())
        {
            bool hasSynced = el.TryGetProperty("syncedLyrics", out var s) && s.ValueKind == JsonValueKind.String && !string.IsNullOrWhiteSpace(s.GetString());
            bool hasPlain = el.TryGetProperty("plainLyrics", out var p) && p.ValueKind == JsonValueKind.String && !string.IsNullOrWhiteSpace(p.GetString());
            if (!hasSynced && !hasPlain) continue;

            double diff = 0;
            if (duration > TimeSpan.Zero && el.TryGetProperty("duration", out var d) && d.ValueKind == JsonValueKind.Number)
            {
                diff = Math.Abs(d.GetDouble() - duration.TotalSeconds);
                if (diff > 12) continue;
            }
            double score = diff + (hasSynced ? 0 : 6);
            if (score < bestScore)
            {
                bestScore = score;
                best = el;
            }
        }

        return best.HasValue ? ParseEntry(best.Value) : null;
    }

    private static LyricsResult? ParseEntry(JsonElement el)
    {
        if (el.ValueKind != JsonValueKind.Object) return null;

        string? synced = el.TryGetProperty("syncedLyrics", out var s) && s.ValueKind == JsonValueKind.String ? s.GetString() : null;
        string? plain = el.TryGetProperty("plainLyrics", out var p) && p.ValueKind == JsonValueKind.String ? p.GetString() : null;

        if (!string.IsNullOrWhiteSpace(synced))
        {
            var lines = ParseLrc(synced);
            if (lines.Count > 0) return new LyricsResult(true, true, lines, string.Empty);
        }

        if (!string.IsNullOrWhiteSpace(plain))
        {
            var lines = plain
                .Replace("\r", string.Empty)
                .Split('\n')
                .Select(l => new LyricLine(TimeSpan.Zero, l.Trim()))
                .ToList();
            if (lines.Count > 0) return new LyricsResult(true, false, lines, string.Empty);
        }

        if (el.TryGetProperty("instrumental", out var inst) && inst.ValueKind == JsonValueKind.True)
        {
            return LyricsResult.NotFound("Instrumental track \u2014 no lyrics.");
        }

        return null;
    }

    internal static List<LyricLine> ParseLrc(string lrc)
    {
        var result = new List<LyricLine>();
        foreach (string rawLine in lrc.Replace("\r", string.Empty).Split('\n'))
        {
            var matches = TimestampRegex.Matches(rawLine);
            if (matches.Count == 0) continue;

            string text = TimestampRegex.Replace(rawLine, string.Empty).Trim();
            foreach (Match m in matches)
            {
                int min = int.Parse(m.Groups[1].Value, CultureInfo.InvariantCulture);
                int sec = int.Parse(m.Groups[2].Value, CultureInfo.InvariantCulture);
                double frac = 0;
                if (m.Groups[3].Success)
                {
                    string f = m.Groups[3].Value;
                    frac = int.Parse(f, CultureInfo.InvariantCulture) / Math.Pow(10, f.Length);
                }
                result.Add(new LyricLine(TimeSpan.FromSeconds(min * 60 + sec + frac), text));
            }
        }

        result.Sort((a, b) => a.Time.CompareTo(b.Time));
        return result;
    }

    /// <summary>Index of the line active at <paramref name="position"/> (-1 before the first line).</summary>
    public static int FindActiveLine(IReadOnlyList<LyricLine> lines, TimeSpan position)
    {
        int lo = 0, hi = lines.Count - 1, ans = -1;
        while (lo <= hi)
        {
            int mid = (lo + hi) >> 1;
            if (lines[mid].Time <= position)
            {
                ans = mid;
                lo = mid + 1;
            }
            else
            {
                hi = mid - 1;
            }
        }
        return ans;
    }

    internal static string CleanTitle(string title)
    {
        string t = NoiseRegex.Replace(title, string.Empty);
        t = DashSuffixRegex.Replace(t, string.Empty);
        return t.Trim();
    }

    internal static string CleanArtist(string artist)
    {
        string a = artist.Trim();
        if (a.EndsWith(" - Topic", StringComparison.OrdinalIgnoreCase)) a = a[..^8];
        // Multi-artist strings: LRCLIB matches best on the primary artist.
        int comma = a.IndexOf(',');
        if (comma > 0) a = a[..comma];
        int amp = a.IndexOf(" & ", StringComparison.Ordinal);
        if (amp > 0) a = a[..amp];
        return a.Trim();
    }

    public void Dispose()
    {
        if (_disposed) return;
        _disposed = true;
        _http.Dispose();
    }
}
