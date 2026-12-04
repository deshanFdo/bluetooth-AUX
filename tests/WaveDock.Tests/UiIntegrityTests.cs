using System.Windows;
using System.Windows.Controls;
using AudioSwitch;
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

            main.Close();
        });
    }
}
