using AudioSwitch.AudioCore;

namespace WaveDock.Tests;

public sealed class MediaTimelineTests
{
    [Theory]
    [InlineData(0.0, 300.0, 200, 0.0, 0)]
    [InlineData(150.0, 300.0, 200, 0.5, 100)]
    [InlineData(300.0, 300.0, 200, 1.0, 200)]
    [InlineData(-42.0, 300.0, 200, 0.0, 0)]
    [InlineData(999.0, 300.0, 200, 1.0, 200)]
    [InlineData(100.0, 0.0, 200, 0.0, 0)]
    [InlineData(100.0, 300.0, 0, 0.0, 0)]
    public void ComputeSeekPosition_ClampsPointerAcrossBoundaries(
        double pointerX, double width, int durationSec, double expectedRatio, int expectedSec)
    {
        var (ratio, pos) = MediaTimelineHelper.ComputeSeekPosition(pointerX, width, TimeSpan.FromSeconds(durationSec));
        Assert.Equal(expectedRatio, ratio, 4);
        Assert.Equal(TimeSpan.FromSeconds(expectedSec), pos);
    }

    [Fact]
    public void GetEffectivePosition_ExtrapolatesPlayingTimeAndClampsAtDuration()
    {
        var anchor = new DateTimeOffset(2026, 12, 7, 12, 0, 0, TimeSpan.Zero);
        var snap = new MediaSessionSnapshot(
            HasSession: true,
            Title: "Teardrop",
            Artist: "Massive Attack",
            SourceApp: "Spotify",
            IsPlaying: true,
            Thumbnail: null,
            Position: TimeSpan.FromSeconds(45),
            Duration: TimeSpan.FromSeconds(240),
            LastUpdatedTime: anchor,
            PlaybackRate: 1.0);

        Assert.Equal(TimeSpan.FromSeconds(55), MediaTimelineHelper.GetEffectivePosition(snap, anchor.AddSeconds(10)));
        Assert.Equal(TimeSpan.FromSeconds(240), MediaTimelineHelper.GetEffectivePosition(snap, anchor.AddSeconds(500)));

        var paused = snap with { IsPlaying = false };
        Assert.Equal(TimeSpan.FromSeconds(45), MediaTimelineHelper.GetEffectivePosition(paused, anchor.AddSeconds(30)));
    }

    [Fact]
    public void ComputeThumbOffsetX_StaysWithinTrackBounds()
    {
        Assert.Equal(0.0, MediaTimelineHelper.ComputeThumbOffsetX(-0.5, 300, 10), 2);
        Assert.Equal(145.0, MediaTimelineHelper.ComputeThumbOffsetX(0.5, 300, 10), 2);
        Assert.Equal(290.0, MediaTimelineHelper.ComputeThumbOffsetX(1.5, 300, 10), 2);
        Assert.Equal(0.0, MediaTimelineHelper.ComputeThumbOffsetX(0.5, 0, 10), 2);
    }
}
