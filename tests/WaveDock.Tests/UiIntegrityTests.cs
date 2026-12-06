using System.Text.Json;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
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

            main.Close();
        });
    }
}
