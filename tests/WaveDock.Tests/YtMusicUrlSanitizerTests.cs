using AudioSwitch.AudioCore;

namespace WaveDock.Tests;

public sealed class YtMusicUrlSanitizerTests
{
    [Theory]
    [InlineData("https://music.youtube.com/watch?v=dQw4w9WgXcQ", "https://music.youtube.com/watch?v=dQw4w9WgXcQ")]
    [InlineData("https://music.youtube.com/watch?v=abcDEF123_-&list=RDAMVMabc123&si=tracking", "https://music.youtube.com/watch?v=abcDEF123_-&list=RDAMVMabc123")]
    public void SanitizeYtMusicWatchUrl_AllowsAndStripsExtraQueryParams(string raw, string expected)
    {
        Assert.Equal(expected, MusicAppControllerService.SanitizeYtMusicWatchUrl(raw));
    }

    [Theory]
    [InlineData("")]
    [InlineData("http://music.youtube.com/watch?v=dQw4w9WgXcQ")]
    [InlineData("https://www.youtube.com/watch?v=dQw4w9WgXcQ")]
    [InlineData("https://music.youtube.com/")]
    [InlineData("https://music.youtube.com/watch?v=short")]
    [InlineData("https://music.youtube.com/watch?v=dQw4w9WgXcQ;calc.exe")]
    public void SanitizeYtMusicWatchUrl_RejectsNonWatchNonHttpsAndInjectedUrls(string raw)
    {
        Assert.Null(MusicAppControllerService.SanitizeYtMusicWatchUrl(raw));
    }
}
