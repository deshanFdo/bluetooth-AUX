using System.Windows.Media;
using System.Windows.Media.Imaging;
using AudioSwitch.AudioCore;

namespace WaveDock.Tests;

public sealed class AlbumColorExtractorTests
{
    private static BitmapSource SolidBgra(byte b, byte g, byte r, byte a = 255)
    {
        byte[] pixels = new byte[16 * 16 * 4];
        for (int i = 0; i < pixels.Length; i += 4)
        {
            pixels[i] = b;
            pixels[i + 1] = g;
            pixels[i + 2] = r;
            pixels[i + 3] = a;
        }
        var bmp = BitmapSource.Create(16, 16, 96, 96, PixelFormats.Bgra32, null, pixels, 16 * 4);
        bmp.Freeze();
        return bmp;
    }

    [Fact]
    public void Extract_ReturnsNullForNullOrNeutralGrayscaleBitmaps()
    {
        Assert.Null(AlbumColorExtractor.Extract(null));
        Assert.Null(AlbumColorExtractor.Extract(SolidBgra(128, 128, 128)));
        Assert.Null(AlbumColorExtractor.Extract(SolidBgra(10, 10, 10)));
        Assert.Null(AlbumColorExtractor.Extract(SolidBgra(240, 20, 20, a: 0)));
    }

    [Fact]
    public void Extract_FindsVividDominantHueAndBoostsGlow()
    {
        var cyan = AlbumColorExtractor.Extract(SolidBgra(230, 210, 20));
        Assert.True(cyan.HasValue);
        Assert.True(cyan!.Value.B > 180 && cyan.Value.G > 170 && cyan.Value.R < 110);
    }

    [Theory]
    [InlineData(-0.2, 0.18)]
    [InlineData(0.0, 0.18)]
    [InlineData(1.0, 1.0)]
    [InlineData(1.5, 1.0)]
    public void ComputeReactiveScale_ClampsCenterOutwardBounds(double level, double expected)
    {
        Assert.Equal(expected, AlbumColorExtractor.ComputeReactiveScale(level), precision: 4);
    }

    [Fact]
    public void ComputeReactiveScale_IsStrictlyMonotonicAcrossPeaks()
    {
        double low = AlbumColorExtractor.ComputeReactiveScale(0.1);
        double mid = AlbumColorExtractor.ComputeReactiveScale(0.5);
        double high = AlbumColorExtractor.ComputeReactiveScale(0.9);
        Assert.True(low < mid && mid < high);
    }
}
