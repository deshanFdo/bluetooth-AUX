using AudioSwitch.AudioCore;

namespace WaveDock.Tests;

public sealed class LyricsServiceTests
{
    [Fact]
    public void ParseLrc_ParsesFractionalTimestampsAndSortsOutOfOrderLines()
    {
        const string lrc = """
            [01:02.500] Second chorus line
            [00:10.25] First verse line
            [00:30.00][00:45.00] Shared chorus line
            [ar:Artist Tag Ignored]
            """;

        var lines = LyricsService.ParseLrc(lrc);

        Assert.Equal(4, lines.Count);
        Assert.Equal(TimeSpan.FromSeconds(10.25), lines[0].Time);
        Assert.Equal(TimeSpan.FromSeconds(30.00), lines[1].Time);
        Assert.Equal(TimeSpan.FromSeconds(45.00), lines[2].Time);
        Assert.Equal(TimeSpan.FromSeconds(62.50), lines[3].Time);
        Assert.Equal("Shared chorus line", lines[2].Text);
    }

    [Fact]
    public void FindActiveLine_UsesBinarySearchBoundariesCleanly()
    {
        var lines = new List<LyricLine>
        {
            new(TimeSpan.FromSeconds(5), "Intro"),
            new(TimeSpan.FromSeconds(12), "Verse 1"),
            new(TimeSpan.FromSeconds(24), "Chorus")
        };

        Assert.Equal(-1, LyricsService.FindActiveLine(lines, TimeSpan.FromSeconds(4.9)));
        Assert.Equal(0, LyricsService.FindActiveLine(lines, TimeSpan.FromSeconds(5)));
        Assert.Equal(1, LyricsService.FindActiveLine(lines, TimeSpan.FromSeconds(18.4)));
        Assert.Equal(2, LyricsService.FindActiveLine(lines, TimeSpan.FromSeconds(99)));
    }

    [Theory]
    [InlineData("Blinding Lights (Official Audio)", "Blinding Lights")]
    [InlineData("Starboy (feat. Daft Punk) [Explicit]", "Starboy")]
    [InlineData("Dreams - 2004 Remaster", "Dreams")]
    [InlineData("Creep - Acoustic", "Creep - Acoustic")]
    public void CleanTitle_StripsStreamingNoiseWithoutDamagingCleanTitles(string raw, string expected)
    {
        Assert.Equal(expected, LyricsService.CleanTitle(raw));
    }

    [Theory]
    [InlineData("Daft Punk - Topic", "Daft Punk")]
    [InlineData("The Weeknd, Ariana Grande", "The Weeknd")]
    [InlineData("Kendrick Lamar & SZA", "Kendrick Lamar")]
    public void CleanArtist_NormalizesTopicAndPrimaryArtist(string raw, string expected)
    {
        Assert.Equal(expected, LyricsService.CleanArtist(raw));
    }

    [Fact]
    public async Task GetAsync_WithEmptyTitle_ReturnsNotFoundWithoutNetwork()
    {
        using var svc = new LyricsService();
        var res = await svc.GetAsync("   ", "Artist", TimeSpan.FromMinutes(3), CancellationToken.None);
        Assert.False(res.Found);
        Assert.Empty(res.Lines);
    }
}
