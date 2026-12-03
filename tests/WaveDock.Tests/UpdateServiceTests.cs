using System.Text.Json;
using AudioSwitch.AudioCore;

namespace WaveDock.Tests;

public sealed class UpdateServiceTests
{
    private const string SampleSha = "3D4E037FB559044106343F35CFF53CF58CCFAC02091BE387FA47A84ED15FF49A";

    [Theory]
    [InlineData("v1.3.3", true, 1, 3, 3)]
    [InlineData("V2.0.1", true, 2, 0, 1)]
    [InlineData("invalid-tag", false, 0, 0, 0)]
    public void TryParseTag_ParsesSemverPrefixesCleanly(string tag, bool ok, int major, int minor, int build)
    {
        bool parsed = UpdateService.TryParseTag(tag, out var v);
        Assert.Equal(ok, parsed);
        if (ok) Assert.Equal(new Version(major, minor, build), v);
    }

    [Theory]
    [InlineData("https://github.com/deshanFdo/bluetooth-AUX/releases/download/v1.3.3/WaveDock-1.3.3.exe", true)]
    [InlineData("https://release-assets.githubusercontent.com/asset/WaveDock-1.3.3.exe", true)]
    [InlineData("http://github.com/deshanFdo/bluetooth-AUX/releases/download/v1.3.3/WaveDock-1.3.3.exe", false)]
    [InlineData("https://evil.example.com/WaveDock-1.3.3.exe", false)]
    public void IsTrustedDownloadUrl_PinsHttpsGitHubHosts(string url, bool expected)
    {
        Assert.Equal(expected, UpdateService.IsTrustedDownloadUrl(url));
    }

    [Fact]
    public void ParseRelease_AcceptsValidNewerReleaseFromBodyChecksum()
    {
        string json = $$"""
        {
          "tag_name": "v1.3.3",
          "draft": false,
          "prerelease": false,
          "body": "- `WaveDock-1.3.3.exe`: `{{SampleSha.ToLowerInvariant()}}`",
          "assets": [{
            "name": "WaveDock-1.3.3.exe",
            "browser_download_url": "https://github.com/deshanFdo/bluetooth-AUX/releases/download/v1.3.3/WaveDock-1.3.3.exe",
            "size": 78069566
          }]
        }
        """;

        using var doc = JsonDocument.Parse(json);
        var info = UpdateService.ParseRelease(doc.RootElement, new Version(1, 3, 2));

        Assert.NotNull(info);
        Assert.Equal(new Version(1, 3, 3), info!.Version);
        Assert.Equal(SampleSha, info.Sha256);
    }

    [Fact]
    public void ParseRelease_PrefersGitHubDigestFieldWhenPresent()
    {
        string digestSha = new string('A', 64);
        string json = $$"""
        {
          "tag_name": "v1.3.3",
          "draft": false,
          "prerelease": false,
          "body": "",
          "assets": [{
            "name": "WaveDock-1.3.3.exe",
            "browser_download_url": "https://github.com/deshanFdo/bluetooth-AUX/releases/download/v1.3.3/WaveDock-1.3.3.exe",
            "size": 78069566,
            "digest": "sha256:{{digestSha}}"
          }]
        }
        """;

        using var doc = JsonDocument.Parse(json);
        var info = UpdateService.ParseRelease(doc.RootElement, new Version(1, 3, 2));
        Assert.NotNull(info);
        Assert.Equal(digestSha, info!.Sha256);
    }

    [Fact]
    public void ParseRelease_RejectsMissingChecksumSameVersionAndPrereleases()
    {
        string noSha = """
        {
          "tag_name": "v1.3.3",
          "draft": false,
          "prerelease": false,
          "body": "Notes without checksum",
          "assets": [{
            "name": "WaveDock-1.3.3.exe",
            "browser_download_url": "https://github.com/deshanFdo/bluetooth-AUX/releases/download/v1.3.3/WaveDock-1.3.3.exe",
            "size": 78069566
          }]
        }
        """;
        using (var d1 = JsonDocument.Parse(noSha))
            Assert.Null(UpdateService.ParseRelease(d1.RootElement, new Version(1, 3, 2)));

        string prerelease = $$"""
        {
          "tag_name": "v1.3.4",
          "draft": false,
          "prerelease": true,
          "body": "WaveDock-1.3.4.exe: {{SampleSha}}",
          "assets": [{
            "name": "WaveDock-1.3.4.exe",
            "browser_download_url": "https://github.com/deshanFdo/bluetooth-AUX/releases/download/v1.3.4/WaveDock-1.3.4.exe",
            "size": 78069566
          }]
        }
        """;
        using (var d2 = JsonDocument.Parse(prerelease))
            Assert.Null(UpdateService.ParseRelease(d2.RootElement, new Version(1, 3, 2)));
    }
}
