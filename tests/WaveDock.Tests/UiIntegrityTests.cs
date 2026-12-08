using System.Text.Json;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Media;
using AudioSwitch;
using AudioSwitch.AudioCore;
using AudioSwitch.Controls;

namespace WaveDock.Tests;

public sealed class UiIntegrityTests
{
    private static readonly object WpfLock = new();

    private static void RunInSta(Action action)
    {
        lock (WpfLock)
        {
            Exception? captured = null;
            var thread = new Thread(() =>
            {
                try
                {
                    EnsureWpfAppResources();
                    action();
                }
                catch (Exception ex)
                {
                    captured = ex;
                }
            });
            thread.SetApartmentState(ApartmentState.STA);
            thread.Start();
            thread.Join(TimeSpan.FromSeconds(20));
            if (captured != null)
            {
                throw new Xunit.Sdk.XunitException($"STA WPF verification failed: {captured}");
            }
        }
    }

    private static void EnsureWpfAppResources()
    {
        if (System.Windows.Application.Current == null)
        {
            var app = new AudioSwitch.App
            {
                ShutdownMode = ShutdownMode.OnExplicitShutdown
            };
            app.InitializeComponent();
        }
    }

    [Fact]
    public void AppResources_DefineAllHardwareVectorGlyphsAndControlStyles()
    {
        RunInSta(() =>
        {
            var res = System.Windows.Application.Current.Resources;
            string[] expectedKeys =
            [
                "IconHeadphones", "IconBluetooth", "IconSpeaker", "IconSpeakerMuted",
                "IconMic", "IconMusic", "IconBolt", "IconLaptop", "IconChip", "IconMirror",
                "IconPlay", "IconPause", "IconPrev", "IconNext", "IconSwap", "IconPin",
                "IconSettings", "IconChevronLeft", "IconChevronRight", "IconCollapse",
                "IconClose", "IconRefresh",
                "PillToggleStyle", "MutePillButtonStyle", "IconButtonStyle", "FancySliderStyle",
                "DarkComboBoxStyle", "SegmentTabButtonStyle", "MultiDeviceCheckBoxStyle",
                "GlassActionButtonStyle"
            ];

            foreach (string key in expectedKeys)
            {
                Assert.True(res.Contains(key), $"Missing Application resource '{key}'");
            }

            foreach (string brushKey in ThemeManager.RequiredResourceKeys)
            {
                Assert.True(res.Contains(brushKey), $"Missing Theme resource '{brushKey}'");
            }
        });
    }

    [Fact]
    public void ThemeManager_AppliesAllCombinationsToMainWindowSetupAndControlsWithoutErrors()
    {
        RunInSta(() =>
        {
            var res = System.Windows.Application.Current.Resources;
            try
            {
                var main = new MainWindow();
                var setup = new SetupWindow();

                // Exercise PillToggleStyle in both checked & unchecked states across every theme + accent
                var toggle = new ToggleButton
                {
                    Style = (Style)res["PillToggleStyle"]
                };

                foreach (SurfaceTheme theme in Enum.GetValues<SurfaceTheme>())
                {
                    foreach (AccentPreset accent in Enum.GetValues<AccentPreset>())
                    {
                        var palette = ThemeManager.Apply(res, theme, accent);
                        foreach (string brushKey in ThemeManager.RequiredResourceKeys)
                        {
                            Assert.NotNull(res[brushKey]);
                        }

                        if (theme == SurfaceTheme.WarmBraun)
                        {
                            Assert.True(palette.IsLight);
                            Assert.True(palette.TextPrimaryColor.R < 40, "Light theme should use dark ink.");
                            Assert.True(palette.ChassisColor.R > 220, "WarmBraun should use warm paper chassis.");
                        }
                        else
                        {
                            Assert.False(palette.IsLight);
                            Assert.True(palette.TextPrimaryColor.R > 220, "Dark theme should use light ink.");
                        }

                        if (accent == AccentPreset.Monochrome)
                        {
                            if (palette.IsLight)
                                Assert.True(palette.AccentColor.R < 40, "Monochrome on light should invert to dark ink.");
                            else
                                Assert.True(palette.AccentColor.R > 220, "Monochrome on dark should use bright ink.");
                        }

                        toggle.IsChecked = true;
                        toggle.ApplyTemplate();
                        toggle.IsChecked = false;
                    }
                }

                setup.Close();
                main.Close();
            }
            finally
            {
                ThemeManager.Apply(res, SurfaceTheme.MatteObsidian, AccentPreset.Vermilion);
            }
        });
    }

    [Fact]
    public void IslandSettings_ThemeAndAccentRoundTripAndLegacyFallback()
    {
        var original = new IslandSettings
        {
            Theme = SurfaceTheme.WarmBraun,
            Accent = AccentPreset.Cobalt,
            ShowMediaPlayer = false
        };

        string json = JsonSerializer.Serialize(original);
        var restored = JsonSerializer.Deserialize<IslandSettings>(json);
        Assert.NotNull(restored);
        Assert.Equal(SurfaceTheme.WarmBraun, restored!.Theme);
        Assert.Equal(AccentPreset.Cobalt, restored.Accent);
        Assert.False(restored.ShowMediaPlayer);

        // Legacy payload missing Theme/Accent fields safely defaults to MatteObsidian + Vermilion
        const string legacyJson = """{"ShowMediaPlayer":true,"UseYouTubeMusicDefault":true}""";
        var migrated = JsonSerializer.Deserialize<IslandSettings>(legacyJson);
        Assert.NotNull(migrated);
        Assert.Equal(SurfaceTheme.MatteObsidian, migrated!.Theme);
        Assert.Equal(AccentPreset.Vermilion, migrated.Accent);
        Assert.True(migrated.UseYouTubeMusicDefault);
    }

    [Fact]
    public void ComputeSegmentSlotOffset_AlignsToMeasuredAndFallbackStripWidths()
    {
        double expectedStrip = 348.0 - AudioSwitch.MainWindow.ExpandedStripHorizontalChrome; // 318.0
        Assert.Equal(0.0, AudioSwitch.MainWindow.ComputeSegmentSlotOffset(0, 0, expectedStrip, 3), 2);
        Assert.Equal(106.0, AudioSwitch.MainWindow.ComputeSegmentSlotOffset(1, 0, expectedStrip, 3), 2);
        Assert.Equal(212.0, AudioSwitch.MainWindow.ComputeSegmentSlotOffset(2, 0, expectedStrip, 3), 2);
        Assert.Equal(159.0, AudioSwitch.MainWindow.ComputeSegmentSlotOffset(1, 0, expectedStrip, 2), 2);
        Assert.Equal(212.0, AudioSwitch.MainWindow.ComputeSegmentSlotOffset(2, 106.0, expectedStrip, 3), 2);
    }

    [Fact]
    public void NavigationIndicators_AlignExactlyAcrossExpandedLayoutAndHoverStyle()
    {
        RunInSta(() =>
        {
            var main = new AudioSwitch.MainWindow();
            var shell = Assert.IsType<Border>(main.FindName("IslandShell"));
            var expanded = Assert.IsType<StackPanel>(main.FindName("ExpandedDeckView"));
            var navInd = Assert.IsType<Border>(main.FindName("IslandNavIndicator"));
            var tabInd = Assert.IsType<Border>(main.FindName("TabIndicator"));
            var navBtnStyle = Assert.IsType<Style>(main.Resources["IslandNavPillBtnStyle"]);
            var subTabStyle = Assert.IsType<Style>(System.Windows.Application.Current.Resources["SegmentTabButtonStyle"]);

            Assert.Contains(navBtnStyle.Setters.OfType<Setter>(), s =>
                s.Property == FrameworkElement.HeightProperty && s.Value is double h && Math.Abs(h - 22.0) < 0.01);
            Assert.Contains(subTabStyle.Setters.OfType<Setter>(), s =>
                s.Property == FrameworkElement.HeightProperty && s.Value is double h && Math.Abs(h - 21.0) < 0.01);

            shell.BorderThickness = new Thickness(1);
            shell.Width = 348;
            expanded.Visibility = Visibility.Visible;
            shell.Measure(new System.Windows.Size(444, 760));
            shell.Arrange(new Rect(0, 0, 444, 760));
            shell.UpdateLayout();

            Assert.Equal(106.0, navInd.ActualWidth, 1);
            Assert.Equal(106.0, tabInd.ActualWidth, 1);

            var navSlide = Assert.IsType<TranslateTransform>(main.FindName("IslandNavSlide"));
            var tabSlide = Assert.IsType<TranslateTransform>(main.FindName("TabIndicatorSlide"));
            Assert.Equal(0.0, navSlide.X, 1);
            Assert.Equal(0.0, tabSlide.X, 1);

            // Switch to Power (column 2), simulate collapse shrink (156px) and re-expand (348px)
            var navBatteryBtn = Assert.IsType<System.Windows.Controls.Button>(main.FindName("NavBatteryBtn"));
            navBatteryBtn.RaiseEvent(new RoutedEventArgs(System.Windows.Controls.Primitives.ButtonBase.ClickEvent));
            shell.Width = 156;
            shell.Measure(new System.Windows.Size(444, 760));
            shell.Arrange(new Rect(0, 0, 444, 760));
            shell.UpdateLayout();

            shell.Width = 348;
            shell.Measure(new System.Windows.Size(444, 760));
            shell.Arrange(new Rect(0, 0, 444, 760));
            shell.UpdateLayout();

            Assert.Equal(106.0, navInd.ActualWidth, 1);
            Assert.Equal(212.0, navSlide.X, 1);

            // Switch sub-tab to Microphones (column 1), verify tab indicator stays aligned across width resize
            var micTabBtn = Assert.IsType<System.Windows.Controls.Button>(main.FindName("MicTabBtn"));
            micTabBtn.RaiseEvent(new RoutedEventArgs(System.Windows.Controls.Primitives.ButtonBase.ClickEvent));
            shell.Width = 282;
            shell.Measure(new System.Windows.Size(444, 760));
            shell.Arrange(new Rect(0, 0, 444, 760));
            shell.UpdateLayout();
            shell.Width = 348;
            shell.Measure(new System.Windows.Size(444, 760));
            shell.Arrange(new Rect(0, 0, 444, 760));
            shell.UpdateLayout();

            Assert.Equal(106.0, tabInd.ActualWidth, 1);
            Assert.Equal(106.0, tabSlide.X, 1);

            main.Close();
        });
    }

    [Fact]
    public void WindowsAndControls_InitializeWithoutXamlOrResourceErrors()
    {
        RunInSta(() =>
        {
            var gauge = new CircularGauge { Percent = 85, DisplayText = "85%" };
            Assert.Equal("85%", gauge.DisplayText);

            var setup = new SetupWindow();
            Assert.Equal("WaveDock Setup", setup.Title);
            setup.Close();

            var main = new MainWindow();
            Assert.NotNull(main.FindName("IslandShell"));
            Assert.NotNull(main.FindName("ThinLineReactiveBeam"));
            Assert.NotNull(main.FindName("CompactPillView"));
            Assert.NotNull(main.FindName("ExpandedDeckView"));
            Assert.NotNull(main.FindName("AuxCard"));
            Assert.NotNull(main.FindName("BtCard"));
            Assert.NotNull(main.FindName("SpeakersCard"));
            Assert.NotNull(main.FindName("CheckUpdatesBtn"));

            var cardStyle = Assert.IsType<Style>(main.Resources["GlassCardStyle"]);
            Assert.Contains(cardStyle.Setters.OfType<Setter>(), s =>
                s.Property == Border.CornerRadiusProperty && s.Value is CornerRadius cr && cr.TopLeft == 7);

            var beam = Assert.IsType<Border>(main.FindName("ThinLineReactiveBeam"));
            Assert.Equal(Visibility.Visible, beam.Visibility);
            Assert.Equal(new System.Windows.Point(0.5, 0.5), beam.RenderTransformOrigin);

            var scrubber = Assert.IsType<Grid>(main.FindName("MediaProgressScrubber"));
            Assert.Equal(16.0, scrubber.Height, 1);
            Assert.Equal(System.Windows.Input.Cursors.Hand, scrubber.Cursor);
            var thumb = Assert.IsType<System.Windows.Shapes.Ellipse>(main.FindName("MediaScrubThumb"));
            Assert.Equal(10.0, thumb.Width, 1);
            Assert.False(thumb.IsHitTestVisible);
            Assert.NotNull(main.FindName("MediaScrubThumbTranslate"));
            Assert.NotNull(main.FindName("PillMicBadge"));
            Assert.NotNull(main.FindName("AuxVolumeSlider"));
            Assert.NotNull(main.FindName("BtVolumeSlider"));
            Assert.NotNull(main.FindName("SpeakersVolumeSlider"));

            Assert.Equal("VOL 34%", AudioSwitch.MainWindow.FormatVolumeHudBadge(34, isMuted: false));
            Assert.Equal("MUTED · 0%", AudioSwitch.MainWindow.FormatVolumeHudBadge(80, isMuted: true));
            Assert.Equal("VOL 0%", AudioSwitch.MainWindow.FormatVolumeHudBadge(-5, isMuted: false));

            var sliderStyle = Assert.IsType<Style>(System.Windows.Application.Current.Resources["FancySliderStyle"]);
            Assert.Contains(sliderStyle.Setters.OfType<Setter>(), s =>
                s.Property == FrameworkElement.HeightProperty && s.Value is double h && Math.Abs(h - 18.0) < 0.01);

            main.Close();
        });
    }
}
