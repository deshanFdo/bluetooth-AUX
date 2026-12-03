using System.Windows;
using System.Windows.Media;
using System.Windows.Media.Animation;
using AudioSwitch.AudioCore;

namespace AudioSwitch;

/// <summary>
/// Audio-reactive resting top-edge line: adopts the active song's album-art dominant color and expands
/// outward from the center toward both left &amp; right sides with live Windows output peaks while music plays.
/// Parks completely (0% CPU) whenever music is paused or stopped.
/// </summary>
public partial class MainWindow
{
    private static readonly Color ThinLineEdgeDefault = Color.FromArgb(0x48, 0xFF, 0xFF, 0xFF);
    private static readonly Color ThinLineHaloDefault = Color.FromArgb(0x66, 0x00, 0x00, 0x00);

    private Color _thinLineRouteColor = Color.FromRgb(0x3B, 0x82, 0xF6);
    private Color _thinLineSongColor;
    private string _thinLineColorKey = string.Empty;
    private bool _thinLineSongActive;

    private void SetThinLineRouteColor(Color color)
    {
        _thinLineRouteColor = color;
        if (!_thinLineSongActive)
        {
            ThinLineAccentStop.Color = color;
        }
    }

    private void UpdateThinLineSongVisuals()
    {
        bool active = _state == IslandState.ThinLine
                      && IsVisible
                      && _lastMedia.HasSession
                      && _lastMedia.IsPlaying;

        if (!active)
        {
            StopThinLineSong();
            return;
        }

        string key = $"{_lastMedia.SourceApp}|{_lastMedia.Title}|{_lastMedia.Artist}|{(_lastMedia.Thumbnail != null ? 1 : 0)}";
        bool colorChanged = key != _thinLineColorKey;
        if (colorChanged)
        {
            _thinLineColorKey = key;
            _thinLineSongColor = ResolveSongColor();
        }

        if (colorChanged || !_thinLineSongActive)
        {
            ApplyThinLineSongColor(_thinLineSongColor, animateColor: colorChanged && _thinLineSongActive);
        }

        bool animatePeak = SystemParameters.ClientAreaAnimation;
        ThinLineReactiveBeam.Visibility = animatePeak ? Visibility.Visible : Visibility.Collapsed;
    }

    private void UpdateThinLineReactivePeak(double smoothedLevel)
    {
        if (!_thinLineSongActive || ThinLineReactiveBeam.Visibility != Visibility.Visible) return;

        double clamped = Math.Clamp(smoothedLevel, 0.0, 1.0);
        ThinLineReactiveScale.ScaleX = AlbumColorExtractor.ComputeReactiveScale(clamped);
        ThinLineReactiveBeam.Opacity = 0.65 + 0.35 * clamped;
    }

    private Color ResolveSongColor()
    {
        var fromArt = AlbumColorExtractor.Extract(_lastMedia.Thumbnail);
        if (fromArt.HasValue) return fromArt.Value;

        if (_lastMedia.SourceApp.Contains("Spotify", StringComparison.OrdinalIgnoreCase))
            return Color.FromRgb(0x1D, 0xB9, 0x54);
        if (IsYouTubeMusicSource(_lastMedia.SourceApp))
            return Color.FromRgb(0xFF, 0x3B, 0x3B);
        return _thinLineRouteColor;
    }

    private void ApplyThinLineSongColor(Color song, bool animateColor)
    {
        _thinLineSongActive = true;

        var dimTrack = Color.FromArgb(0x45, song.R, song.G, song.B);
        var dimEdge = Color.FromArgb(0x28, song.R, song.G, song.B);
        var beamEdge = Color.FromArgb(0x40, song.R, song.G, song.B);
        var halo = Color.FromArgb(0x5A, song.R, song.G, song.B);
        ThinLineHalo.BorderBrush = new SolidColorBrush(halo);

        if (animateColor && SystemParameters.ClientAreaAnimation)
        {
            var ease = new SineEase { EasingMode = EasingMode.EaseInOut };
            var dur = TimeSpan.FromMilliseconds(420);
            ThinLineAccentStop.BeginAnimation(GradientStop.ColorProperty, new ColorAnimation(dimTrack, dur) { EasingFunction = ease });
            ThinLineEdgeStopL.BeginAnimation(GradientStop.ColorProperty, new ColorAnimation(dimEdge, dur) { EasingFunction = ease });
            ThinLineEdgeStopR.BeginAnimation(GradientStop.ColorProperty, new ColorAnimation(dimEdge, dur) { EasingFunction = ease });
            ThinLineBeamCore.BeginAnimation(GradientStop.ColorProperty, new ColorAnimation(song, dur) { EasingFunction = ease });
            ThinLineBeamEdgeL.BeginAnimation(GradientStop.ColorProperty, new ColorAnimation(beamEdge, dur) { EasingFunction = ease });
            ThinLineBeamEdgeR.BeginAnimation(GradientStop.ColorProperty, new ColorAnimation(beamEdge, dur) { EasingFunction = ease });
        }
        else
        {
            ClearThinLineColorAnimations();
            ThinLineAccentStop.Color = SystemParameters.ClientAreaAnimation ? dimTrack : song;
            ThinLineEdgeStopL.Color = dimEdge;
            ThinLineEdgeStopR.Color = dimEdge;
            ThinLineBeamCore.Color = song;
            ThinLineBeamEdgeL.Color = beamEdge;
            ThinLineBeamEdgeR.Color = beamEdge;
        }
    }

    private void StopThinLineSong()
    {
        if (!_thinLineSongActive) return;

        _thinLineSongActive = false;
        _thinLineColorKey = string.Empty;

        ClearThinLineColorAnimations();
        ThinLineAccentStop.Color = _thinLineRouteColor;
        ThinLineEdgeStopL.Color = ThinLineEdgeDefault;
        ThinLineEdgeStopR.Color = ThinLineEdgeDefault;
        ThinLineHalo.BorderBrush = new SolidColorBrush(ThinLineHaloDefault);
        ThinLineReactiveBeam.Visibility = Visibility.Collapsed;
        ThinLineReactiveScale.ScaleX = 0.18;
        ThinLineBar.Opacity = 0.94;
    }

    private void ClearThinLineColorAnimations()
    {
        ThinLineAccentStop.BeginAnimation(GradientStop.ColorProperty, null);
        ThinLineEdgeStopL.BeginAnimation(GradientStop.ColorProperty, null);
        ThinLineEdgeStopR.BeginAnimation(GradientStop.ColorProperty, null);
        ThinLineBeamCore.BeginAnimation(GradientStop.ColorProperty, null);
        ThinLineBeamEdgeL.BeginAnimation(GradientStop.ColorProperty, null);
        ThinLineBeamEdgeR.BeginAnimation(GradientStop.ColorProperty, null);
    }
}
