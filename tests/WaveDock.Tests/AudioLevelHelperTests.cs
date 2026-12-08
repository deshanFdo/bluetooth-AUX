using System.Runtime.InteropServices;
using AudioSwitch.AudioCore;

namespace WaveDock.Tests;

public sealed class AudioLevelHelperTests
{
    [Theory]
    [InlineData(0.0f, 0)]
    [InlineData(0.344f, 34)]
    [InlineData(0.506f, 51)]
    [InlineData(1.0f, 100)]
    [InlineData(-0.2f, 0)]
    [InlineData(1.5f, 100)]
    [InlineData(float.NaN, 0)]
    public void NormalizeVolumePercent_ClampsAndRounds(float scalar, int expected)
    {
        Assert.Equal(expected, AudioLevelHelper.NormalizeVolumePercent(scalar));
    }

    [Fact]
    public void ScalePeakByVolume_DropsToZeroWhenMutedOrZeroVolume()
    {
        Assert.Equal(0f, AudioLevelHelper.ScalePeakByVolume(0.85f, 0.90f, isMuted: true));
        Assert.Equal(0f, AudioLevelHelper.ScalePeakByVolume(0.85f, 0.0f, isMuted: false));
        Assert.Equal(0f, AudioLevelHelper.ScalePeakByVolume(0.85f, 0.0005f, isMuted: false));
        Assert.Equal(0f, AudioLevelHelper.ScalePeakByVolume(0.0f, 1.0f, isMuted: false));
    }

    [Fact]
    public void ScalePeakByVolume_MonotonicallyReducesVisualPeakWhenVolumeLowered()
    {
        float at100 = AudioLevelHelper.ScalePeakByVolume(0.80f, 1.00f, isMuted: false);
        float at50 = AudioLevelHelper.ScalePeakByVolume(0.80f, 0.50f, isMuted: false);
        float at20 = AudioLevelHelper.ScalePeakByVolume(0.80f, 0.20f, isMuted: false);
        float at05 = AudioLevelHelper.ScalePeakByVolume(0.80f, 0.05f, isMuted: false);

        Assert.Equal(0.80f, at100, 4);
        Assert.True(at100 > at50 && at50 > at20 && at20 > at05 && at05 > 0f);
    }

    [Fact]
    public void AudioVolumeNotificationData_InteropLayoutIsValid()
    {
        int size = Marshal.SizeOf<AudioVolumeNotificationData>();
        Assert.True(size >= 32);
    }

    [Fact]
    public void FindStaleListenerIds_PreservesOtherDataFlowListeners()
    {
        var existing = new Dictionary<string, EDataFlow>(StringComparer.OrdinalIgnoreCase)
        {
            ["render-aux"] = EDataFlow.Render,
            ["render-bt"] = EDataFlow.Render,
            ["capture-mic"] = EDataFlow.Capture,
            ["capture-stale"] = EDataFlow.Capture
        };

        var activeCaptures = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { "capture-mic" };
        var staleOnCapture = AudioRouterService.FindStaleListenerIds(existing, EDataFlow.Capture, activeCaptures);

        Assert.Single(staleOnCapture);
        Assert.Equal("capture-stale", staleOnCapture[0]);
        Assert.DoesNotContain("render-aux", staleOnCapture);
        Assert.DoesNotContain("render-bt", staleOnCapture);
    }

    [Fact]
    public void AudioRouterService_KeepsRenderListenersAliveAfterCaptureScan()
    {
        using var router = new AudioRouterService();
        var renders = router.GetRenderEndpoints();
        var captures = router.GetCaptureEndpoints();

        int activeRenders = renders.Count(e => e.IsActive);
        int activeCaptures = captures.Count(e => e.IsActive);

        if (activeRenders > 0)
        {
            Assert.True(router.RegisteredRenderListenerCount > 0);
        }
        if (activeCaptures > 0)
        {
            Assert.True(router.RegisteredCaptureListenerCount > 0);
        }
    }
}
