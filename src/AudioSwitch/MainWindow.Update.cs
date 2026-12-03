using System.Diagnostics;
using System.IO;
using System.Windows;
using AudioSwitch.AudioCore;

namespace AudioSwitch;

/// <summary>One-click in-app updater UI (Audio / home page pill). No timers: checks are event-driven and throttled.</summary>
public partial class MainWindow
{
    private static readonly TimeSpan UpdateCheckInterval = TimeSpan.FromHours(6);

    private readonly UpdateService _updater = new();
    private UpdateInfo? _pendingUpdate;
    private bool _updateCheckInFlight;
    private bool _updateInstalling;

    private async Task MaybeCheckForUpdateAsync(int startDelayMs = 0)
    {
        if (!UpdateService.IsUpdateSupported || _updateCheckInFlight || _updateInstalling) return;

        if (_pendingUpdate != null)
        {
            ShowUpdatePill();
            return;
        }

        if (DateTime.UtcNow - _settings.LastUpdateCheckUtc < UpdateCheckInterval) return;

        _updateCheckInFlight = true;
        try
        {
            if (startDelayMs > 0) await Task.Delay(startDelayMs);

            var (reached, update) = await _updater.CheckAsync(CancellationToken.None);
            if (reached)
            {
                _settings.LastUpdateCheckUtc = DateTime.UtcNow;
                _settings.Save();
            }

            _pendingUpdate = update;
            ShowUpdatePill();
        }
        finally
        {
            _updateCheckInFlight = false;
        }
    }

    private void ShowUpdatePill()
    {
        if (_pendingUpdate == null)
        {
            UpdatePill.Visibility = Visibility.Collapsed;
            return;
        }

        UpdatePillTitle.Text = $"Update available \u00B7 v{_pendingUpdate.Version}";
        UpdatePillSub.Text = $"You have v{UpdateService.CurrentVersion}. Updates in one click and restarts.";
        UpdateNowBtn.Content = "Update";
        UpdateNowBtn.IsEnabled = true;
        UpdatePill.Visibility = Visibility.Visible;
        SpringExpandedHeightToFit();
    }

    private async void UpdateNowBtn_Click(object sender, RoutedEventArgs e)
    {
        if (_pendingUpdate == null || _updateInstalling) return;

        var info = _pendingUpdate;
        _updateInstalling = true;
        UpdateNowBtn.IsEnabled = false;
        UpdatePillTitle.Text = $"Updating to v{info.Version}";
        UpdatePillSub.Text = "Downloading\u2026 0%";
        UpdateProgressFill.Width = 0;
        UpdateProgressTrack.Visibility = Visibility.Visible;
        SpringExpandedHeightToFit();

        try
        {
            var progress = new Progress<int>(pct =>
            {
                UpdatePillSub.Text = $"Downloading\u2026 {pct}%";
                UpdateProgressFill.Width = Math.Max(0, UpdateProgressTrack.ActualWidth * pct / 100.0);
            });

            string staged = await _updater.DownloadAsync(info, progress, CancellationToken.None);

            UpdatePillSub.Text = "Verified. Installing and restarting\u2026";
            UpdateProgressFill.Width = UpdateProgressTrack.ActualWidth;

            Process.Start(new ProcessStartInfo
            {
                FileName = staged,
                Arguments = "--apply-update",
                UseShellExecute = false,
                WorkingDirectory = System.IO.Path.GetDirectoryName(staged) ?? string.Empty
            });

            // Let the helper take over; it replaces this exe and relaunches the new version.
            await Task.Delay(500);
            System.Windows.Application.Current.Shutdown();
        }
        catch (Exception ex)
        {
            _updateInstalling = false;
            UpdateProgressTrack.Visibility = Visibility.Collapsed;
            UpdatePillTitle.Text = "Update failed";
            UpdatePillSub.Text = ex is InvalidDataException
                ? "Download didn't pass verification. Nothing was changed."
                : "Couldn't download the update. Check your connection and retry.";
            UpdateNowBtn.Content = "Retry";
            UpdateNowBtn.IsEnabled = true;
            SpringExpandedHeightToFit();
        }
    }
}
