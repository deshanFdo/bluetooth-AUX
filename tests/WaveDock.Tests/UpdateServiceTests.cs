using System.IO;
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

    [Theory]
    [InlineData("WaveDock-1.4.0.exe", true, 1, 4, 0)]
    [InlineData("WaveDock-1.5.1 (1).exe", true, 1, 5, 1)]
    [InlineData("AudioSwitch-1.3.2.exe", true, 1, 3, 2)]
    [InlineData("WaveDock.exe", false, 0, 0, 0)]
    [InlineData("RandomApp-1.0.0.exe", false, 0, 0, 0)]
    public void TryParseInstallerFileVersion_ParsesVersionedAndDuplicateNames(
        string fileName, bool ok, int major, int minor, int build)
    {
        bool parsed = InstallerService.TryParseInstallerFileVersion(fileName, out var v);
        Assert.Equal(ok, parsed);
        if (ok) Assert.Equal(new Version(major, minor, build), v);
    }

    [Fact]
    public void TryExtractCleanupOldPath_ParsesSeparateAndEqualsForms()
    {
        Assert.Equal(
            @"C:\Users\demo\Downloads\WaveDock-1.4.0.exe",
            InstallerService.TryExtractCleanupOldPath(["--apply-update", "--cleanup-old", @"C:\Users\demo\Downloads\WaveDock-1.4.0.exe"]));

        Assert.Equal(
            @"C:\Users\demo\Downloads\WaveDock-1.5.0.exe",
            InstallerService.TryExtractCleanupOldPath([@"--cleanup-old=""C:\Users\demo\Downloads\WaveDock-1.5.0.exe"""]));

        Assert.Null(InstallerService.TryExtractCleanupOldPath(["--apply-update"]));
    }

    [Fact]
    public void IsDevOrBuildPath_ProtectsBuildOutputsButAllowsUserDownloads()
    {
        Assert.True(InstallerService.IsDevOrBuildPath(@"C:\ProjectRepos\WaveDock\dist\WaveDock-1.4.0.exe"));
        Assert.True(InstallerService.IsDevOrBuildPath(@"C:\ProjectRepos\WaveDock\src\AudioSwitch\bin\Release\WaveDock.exe"));
        Assert.False(InstallerService.IsDevOrBuildPath(@"C:\Users\desha\Downloads\WaveDock-1.4.0.exe"));
    }

    [Fact]
    public void CleanupSupersededBinaries_RemovesOnlyStrictlyOlderReleasesSafely()
    {
        string tempRoot = Path.Combine(Path.GetTempPath(), "WaveDock_CleanupTest_" + Guid.NewGuid().ToString("N"));
        string downloadsSim = Path.Combine(tempRoot, "Downloads");
        string protectedDist = Path.Combine(tempRoot, "dist");
        Directory.CreateDirectory(downloadsSim);
        Directory.CreateDirectory(protectedDist);

        try
        {
            string old140 = Path.Combine(downloadsSim, "WaveDock-1.4.0.exe");
            string old140Dup = Path.Combine(downloadsSim, "WaveDock-1.4.0 (1).exe");
            string old151 = Path.Combine(downloadsSim, "WaveDock-1.5.1.exe");
            string legacyAudioSwitch = Path.Combine(downloadsSim, "AudioSwitch.exe");
            string same152 = Path.Combine(downloadsSim, "WaveDock-1.5.2.exe");
            string newer200 = Path.Combine(downloadsSim, "WaveDock-2.0.0.exe");
            string unrelated = Path.Combine(downloadsSim, "OtherInstaller.exe");
            string devFile = Path.Combine(protectedDist, "WaveDock-1.4.0.exe");

            foreach (string f in new[] { old140, old140Dup, old151, legacyAudioSwitch, same152, newer200, unrelated, devFile })
            {
                File.WriteAllBytes(f, [0x4D, 0x5A]);
            }

            // Mark one old installer ReadOnly to ensure ReadOnly flag doesn't block deletion
            File.SetAttributes(old140, File.GetAttributes(old140) | FileAttributes.ReadOnly);

            int removed = InstallerService.CleanupSupersededBinaries(
                new Version(1, 5, 2),
                explicitPreviousExe: old140,
                additionalScanDirs: [downloadsSim, protectedDist],
                includeDefaultUserDirs: false);

            Assert.Equal(4, removed);
            Assert.False(File.Exists(old140));
            Assert.False(File.Exists(old140Dup));
            Assert.False(File.Exists(old151));
            Assert.False(File.Exists(legacyAudioSwitch));

            Assert.True(File.Exists(same152));
            Assert.True(File.Exists(newer200));
            Assert.True(File.Exists(unrelated));
            Assert.True(File.Exists(devFile));
        }
        finally
        {
            try { Directory.Delete(tempRoot, recursive: true); } catch { }
        }
    }

    [Fact]
    public void CleanupSupersededBinaries_PreservesManagedInstallExeForAtomicUpgrade()
    {
        string tempRoot = Path.Combine(Path.GetTempPath(), "WaveDock_ManagedTest_" + Guid.NewGuid().ToString("N"));
        string installDir = Path.Combine(tempRoot, "Programs", "WaveDock");
        Directory.CreateDirectory(installDir);

        try
        {
            string managedExe = Path.Combine(installDir, "WaveDock.exe");
            // Even if explicitPreviousExe points to the older installed WaveDock.exe or LegacyAudioSwitch path,
            // CleanupSupersededBinaries must preserve the managed install target for ApplyUpdateAsync/InstallAsync.
            File.Copy(typeof(UpdateServiceTests).Assembly.Location, managedExe, overwrite: true);

            int removed = InstallerService.CleanupSupersededBinaries(
                new Version(99, 0, 0),
                explicitPreviousExe: managedExe,
                additionalScanDirs: [installDir],
                includeDefaultUserDirs: false,
                protectedInstallExe: managedExe);

            Assert.Equal(0, removed);
            Assert.True(File.Exists(managedExe));
        }
        finally
        {
            try { Directory.Delete(tempRoot, recursive: true); } catch { }
        }
    }
}
