using System.Windows;
using System.Windows.Media;

namespace AudioSwitch.AudioCore;

public enum SurfaceTheme
{
    MatteObsidian = 0,
    PureOled = 1,
    WarmBraun = 2,
    GraphiteStudio = 3
}

public enum AccentPreset
{
    Vermilion = 0,
    PhosphorGreen = 1,
    Amber = 2,
    Cobalt = 3,
    Monochrome = 4
}

public sealed class ThemePalette
{
    public required SurfaceTheme Theme { get; init; }
    public required AccentPreset Accent { get; init; }
    public required bool IsLight { get; init; }

    public required Color ChassisColor { get; init; }
    public required Color ThinLineShellColor { get; init; }
    public required Color ThinLineHaloColor { get; init; }
    public required Color ThinLineTrackEdge { get; init; }
    public required Color ThinLineTrackCenter { get; init; }
    public required Color ThinLineBeamCore { get; init; }

    public required Color RackColor { get; init; }
    public required Color WellColor { get; init; }
    public required Color DeepWellColor { get; init; }
    public required Color ElevatedColor { get; init; }
    public required Color SegmentActiveColor { get; init; }
    public required Color SegmentActiveBorderColor { get; init; }
    public required Color ControlHoverColor { get; init; }

    public required Color BorderColor { get; init; }
    public required Color ChassisBorderColor { get; init; }
    public required Color ControlBorderColor { get; init; }
    public required Color DividerColor { get; init; }
    public required Color TrackBgColor { get; init; }
    public required Color StepIdleColor { get; init; }
    public required Color TopSheenColor { get; init; }

    public required Color TextPrimaryColor { get; init; }
    public required Color TextSecondaryColor { get; init; }
    public required Color TextMutedColor { get; init; }

    public required Color PlayBtnBgColor { get; init; }
    public required Color PlayBtnFgColor { get; init; }

    public required Color AccentColor { get; init; }
    public required Color AccentBorderColor { get; init; }
    public required Color AccentOnTextColor { get; init; }
    public required Color AccentBadgeBgColor { get; init; }
    public required Color AccentBadgeBorderColor { get; init; }

    public required SolidColorBrush ChassisBrush { get; init; }
    public required SolidColorBrush ThinLineShellBrush { get; init; }
    public required SolidColorBrush ThinLineHaloBrush { get; init; }
    public required SolidColorBrush RackBrush { get; init; }
    public required SolidColorBrush WellBrush { get; init; }
    public required SolidColorBrush DeepWellBrush { get; init; }
    public required SolidColorBrush ElevatedBrush { get; init; }
    public required SolidColorBrush SegmentActiveBrush { get; init; }
    public required SolidColorBrush SegmentActiveBorderBrush { get; init; }
    public required SolidColorBrush ControlHoverBrush { get; init; }
    public required SolidColorBrush BorderBrush { get; init; }
    public required SolidColorBrush ChassisBorderBrush { get; init; }
    public required SolidColorBrush ControlBorderBrush { get; init; }
    public required SolidColorBrush DividerBrush { get; init; }
    public required SolidColorBrush TrackBgBrush { get; init; }
    public required SolidColorBrush StepIdleBrush { get; init; }
    public required SolidColorBrush TopSheenBrush { get; init; }
    public required SolidColorBrush TextPrimaryBrush { get; init; }
    public required SolidColorBrush TextSecondaryBrush { get; init; }
    public required SolidColorBrush TextMutedBrush { get; init; }
    public required SolidColorBrush PlayBtnBgBrush { get; init; }
    public required SolidColorBrush PlayBtnFgBrush { get; init; }
    public required SolidColorBrush AccentBrush { get; init; }
    public required SolidColorBrush AccentBorderBrush { get; init; }
    public required SolidColorBrush AccentOnTextBrush { get; init; }
    public required SolidColorBrush AccentBadgeBgBrush { get; init; }
    public required SolidColorBrush AccentBadgeBorderBrush { get; init; }
}

public static class ThemeManager
{
    public static readonly string[] RequiredResourceKeys =
    [
        "BrushChassis",
        "BrushThinLineShell",
        "BrushThinLineHalo",
        "BrushRack",
        "BrushWell",
        "BrushDeepWell",
        "BrushElevated",
        "BrushSegmentActive",
        "BrushSegmentActiveBorder",
        "BrushControlHover",
        "BrushBorder",
        "BrushChassisBorder",
        "BrushControlBorder",
        "BrushDivider",
        "BrushTrackBg",
        "BrushStepIdle",
        "BrushTopSheen",
        "BrushTextPrimary",
        "BrushTextSecondary",
        "BrushTextMuted",
        "BrushPlayBtnBg",
        "BrushPlayBtnFg",
        "BrushAccent",
        "BrushAccentBorder",
        "BrushAccentOnText",
        "BrushAccentBadgeBg",
        "BrushAccentBadgeBorder"
    ];

    public static ThemePalette Current { get; private set; } =
        BuildPalette(SurfaceTheme.MatteObsidian, AccentPreset.Vermilion);

    public static ThemePalette Apply(ResourceDictionary? resources, SurfaceTheme theme, AccentPreset accent)
    {
        var palette = BuildPalette(theme, accent);
        Current = palette;

        if (resources != null)
        {
            WriteResources(resources, palette);
        }

        return palette;
    }

    public static void WriteResources(ResourceDictionary resources, ThemePalette p)
    {
        resources["BrushChassis"] = p.ChassisBrush;
        resources["BrushThinLineShell"] = p.ThinLineShellBrush;
        resources["BrushThinLineHalo"] = p.ThinLineHaloBrush;
        resources["BrushRack"] = p.RackBrush;
        resources["BrushWell"] = p.WellBrush;
        resources["BrushDeepWell"] = p.DeepWellBrush;
        resources["BrushElevated"] = p.ElevatedBrush;
        resources["BrushSegmentActive"] = p.SegmentActiveBrush;
        resources["BrushSegmentActiveBorder"] = p.SegmentActiveBorderBrush;
        resources["BrushControlHover"] = p.ControlHoverBrush;
        resources["BrushBorder"] = p.BorderBrush;
        resources["BrushChassisBorder"] = p.ChassisBorderBrush;
        resources["BrushControlBorder"] = p.ControlBorderBrush;
        resources["BrushDivider"] = p.DividerBrush;
        resources["BrushTrackBg"] = p.TrackBgBrush;
        resources["BrushStepIdle"] = p.StepIdleBrush;
        resources["BrushTopSheen"] = p.TopSheenBrush;
        resources["BrushTextPrimary"] = p.TextPrimaryBrush;
        resources["BrushTextSecondary"] = p.TextSecondaryBrush;
        resources["BrushTextMuted"] = p.TextMutedBrush;
        resources["BrushPlayBtnBg"] = p.PlayBtnBgBrush;
        resources["BrushPlayBtnFg"] = p.PlayBtnFgBrush;
        resources["BrushAccent"] = p.AccentBrush;
        resources["BrushAccentBorder"] = p.AccentBorderBrush;
        resources["BrushAccentOnText"] = p.AccentOnTextBrush;
        resources["BrushAccentBadgeBg"] = p.AccentBadgeBgBrush;
        resources["BrushAccentBadgeBorder"] = p.AccentBadgeBorderBrush;
    }

    public static ThemePalette BuildPalette(SurfaceTheme theme, AccentPreset accent)
    {
        if (!Enum.IsDefined(theme)) theme = SurfaceTheme.MatteObsidian;
        if (!Enum.IsDefined(accent)) accent = AccentPreset.Vermilion;

        bool isLight = theme == SurfaceTheme.WarmBraun;

        Color chassis, thinShell, thinHalo, thinEdge, thinCenter, thinCore;
        Color rack, well, deepWell, elevated, segActive, segBorder, hover;
        Color border, chassisBorder, ctrlBorder, divider, trackBg, stepIdle, sheen;
        Color textPrimary, textSecondary, textMuted, playBg, playFg;

        switch (theme)
        {
            case SurfaceTheme.PureOled:
                chassis = Hex(0xFC, 0x00, 0x00, 0x00);
                thinShell = Hex(0xF6, 0x00, 0x00, 0x00);
                thinHalo = Hex(0x70, 0x24, 0x24, 0x2A);
                thinEdge = Rgb(0x0B, 0x0B, 0x0E);
                thinCenter = Rgb(0x22, 0x22, 0x29);
                thinCore = Rgb(0xFF, 0xFF, 0xFF);
                rack = Rgb(0x08, 0x08, 0x0A);
                well = Rgb(0x0F, 0x0F, 0x13);
                deepWell = Rgb(0x03, 0x03, 0x04);
                elevated = Rgb(0x13, 0x13, 0x18);
                segActive = Rgb(0x1C, 0x1C, 0x23);
                segBorder = Rgb(0x32, 0x32, 0x3C);
                hover = Rgb(0x1F, 0x1F, 0x26);
                border = Rgb(0x1E, 0x1E, 0x24);
                chassisBorder = Rgb(0x25, 0x25, 0x2D);
                ctrlBorder = Rgb(0x28, 0x28, 0x32);
                divider = Rgb(0x19, 0x19, 0x1F);
                trackBg = Rgb(0x1D, 0x1D, 0x24);
                stepIdle = Rgb(0x2D, 0x2D, 0x36);
                sheen = Hex(0x16, 0xFF, 0xFF, 0xFF);
                textPrimary = Rgb(0xF7, 0xF7, 0xF5);
                textSecondary = Rgb(0xD6, 0xD6, 0xD2);
                textMuted = Rgb(0x8A, 0x8A, 0x92);
                playBg = Rgb(0xF7, 0xF7, 0xF5);
                playFg = Rgb(0x05, 0x05, 0x06);
                break;

            case SurfaceTheme.WarmBraun:
                chassis = Hex(0xFC, 0xF3, 0xF2, 0xEE);
                thinShell = Hex(0xF5, 0xEE, 0xEC, 0xE6);
                thinHalo = Hex(0x88, 0xB8, 0xB4, 0xAA);
                thinEdge = Rgb(0xD5, 0xD2, 0xC8);
                thinCenter = Rgb(0xB6, 0xB2, 0xA6);
                thinCore = Rgb(0x14, 0x14, 0x16);
                rack = Rgb(0xEA, 0xE8, 0xE1);
                well = Rgb(0xE0, 0xDE, 0xD5);
                deepWell = Rgb(0xDF, 0xDC, 0xD2);
                elevated = Rgb(0xF7, 0xF6, 0xF2);
                segActive = Rgb(0xFB, 0xFA, 0xF7);
                segBorder = Rgb(0xC2, 0xBE, 0xB3);
                hover = Rgb(0xDC, 0xD9, 0xCF);
                border = Rgb(0xC8, 0xC4, 0xBA);
                chassisBorder = Rgb(0xB5, 0xB1, 0xA6);
                ctrlBorder = Rgb(0xBE, 0xBA, 0xAF);
                divider = Rgb(0xD3, 0xCF, 0xC5);
                trackBg = Rgb(0xCC, 0xC8, 0xBD);
                stepIdle = Rgb(0xBE, 0xBA, 0xAF);
                sheen = Hex(0x70, 0xFF, 0xFF, 0xFF);
                textPrimary = Rgb(0x14, 0x14, 0x16);
                textSecondary = Rgb(0x36, 0x35, 0x31);
                textMuted = Rgb(0x69, 0x67, 0x60);
                playBg = Rgb(0x14, 0x14, 0x16);
                playFg = Rgb(0xF5, 0xF4, 0xF0);
                break;

            case SurfaceTheme.GraphiteStudio:
                chassis = Hex(0xFA, 0x18, 0x1A, 0x20);
                thinShell = Hex(0xF0, 0x18, 0x1A, 0x20);
                thinHalo = Hex(0x6E, 0x3D, 0x43, 0x52);
                thinEdge = Rgb(0x22, 0x25, 0x2E);
                thinCenter = Rgb(0x3A, 0x3F, 0x4E);
                thinCore = Rgb(0xF5, 0xF6, 0xF8);
                rack = Rgb(0x20, 0x23, 0x2B);
                well = Rgb(0x26, 0x2A, 0x34);
                deepWell = Rgb(0x14, 0x16, 0x1C);
                elevated = Rgb(0x2A, 0x2E, 0x39);
                segActive = Rgb(0x33, 0x38, 0x46);
                segBorder = Rgb(0x49, 0x50, 0x64);
                hover = Rgb(0x34, 0x39, 0x47);
                border = Rgb(0x32, 0x36, 0x43);
                chassisBorder = Rgb(0x3B, 0x40, 0x50);
                ctrlBorder = Rgb(0x3E, 0x44, 0x54);
                divider = Rgb(0x2D, 0x31, 0x3D);
                trackBg = Rgb(0x31, 0x36, 0x43);
                stepIdle = Rgb(0x45, 0x4B, 0x5C);
                sheen = Hex(0x22, 0xFF, 0xFF, 0xFF);
                textPrimary = Rgb(0xF3, 0xF4, 0xF6);
                textSecondary = Rgb(0xD2, 0xD5, 0xDC);
                textMuted = Rgb(0x91, 0x97, 0xA6);
                playBg = Rgb(0xF3, 0xF4, 0xF6);
                playFg = Rgb(0x14, 0x16, 0x1C);
                break;

            case SurfaceTheme.MatteObsidian:
            default:
                chassis = Hex(0xFA, 0x0D, 0x0D, 0x0E);
                thinShell = Hex(0xEE, 0x0D, 0x0D, 0x0E);
                thinHalo = Hex(0x66, 0x32, 0x32, 0x38);
                thinEdge = Rgb(0x18, 0x18, 0x1B);
                thinCenter = Rgb(0x2E, 0x2E, 0x35);
                thinCore = Rgb(0xF5, 0xF4, 0xF0);
                rack = Rgb(0x13, 0x13, 0x15);
                well = Rgb(0x17, 0x17, 0x1A);
                deepWell = Rgb(0x0D, 0x0D, 0x0E);
                elevated = Rgb(0x1A, 0x1A, 0x1D);
                segActive = Rgb(0x25, 0x25, 0x2A);
                segBorder = Rgb(0x3A, 0x3A, 0x40);
                hover = Rgb(0x24, 0x24, 0x29);
                border = Rgb(0x26, 0x26, 0x29);
                chassisBorder = Rgb(0x2C, 0x2C, 0x31);
                ctrlBorder = Rgb(0x2E, 0x2E, 0x34);
                divider = Rgb(0x24, 0x24, 0x27);
                trackBg = Rgb(0x25, 0x25, 0x29);
                stepIdle = Rgb(0x3A, 0x3A, 0x40);
                sheen = Hex(0x1C, 0xFF, 0xFF, 0xFF);
                textPrimary = Rgb(0xF5, 0xF4, 0xF0);
                textSecondary = Rgb(0xD4, 0xD3, 0xCE);
                textMuted = Rgb(0x8E, 0x8D, 0x89);
                playBg = Rgb(0xF5, 0xF4, 0xF0);
                playFg = Rgb(0x0D, 0x0D, 0x0E);
                break;
        }

        Color accentCol, accentBorder, accentOnText;
        switch (accent)
        {
            case AccentPreset.PhosphorGreen:
                accentCol = isLight ? Rgb(0x15, 0x80, 0x3D) : Rgb(0x22, 0xC5, 0x5E);
                accentBorder = isLight ? Rgb(0x16, 0xA3, 0x4A) : Rgb(0x4A, 0xDE, 0x80);
                accentOnText = isLight ? Rgb(0xF5, 0xF4, 0xF0) : Rgb(0x08, 0x14, 0x0C);
                break;

            case AccentPreset.Amber:
                accentCol = isLight ? Rgb(0xC2, 0x6A, 0x04) : Rgb(0xF5, 0x9E, 0x0B);
                accentBorder = isLight ? Rgb(0xD9, 0x77, 0x06) : Rgb(0xFB, 0xBF, 0x24);
                accentOnText = isLight ? Rgb(0xFF, 0xFB, 0xF2) : Rgb(0x14, 0x0D, 0x02);
                break;

            case AccentPreset.Cobalt:
                accentCol = isLight ? Rgb(0x1D, 0x4E, 0xD8) : Rgb(0x3B, 0x82, 0xF6);
                accentBorder = isLight ? Rgb(0x25, 0x63, 0xEB) : Rgb(0x60, 0xA5, 0xFA);
                accentOnText = Rgb(0xF8, 0xFA, 0xFC);
                break;

            case AccentPreset.Monochrome:
                accentCol = isLight ? Rgb(0x18, 0x18, 0x1B) : Rgb(0xF5, 0xF4, 0xF0);
                accentBorder = isLight ? Rgb(0x3F, 0x3F, 0x46) : Rgb(0xFF, 0xFF, 0xFF);
                accentOnText = isLight ? Rgb(0xF5, 0xF4, 0xF0) : Rgb(0x0D, 0x0D, 0x0E);
                break;

            case AccentPreset.Vermilion:
            default:
                accentCol = isLight ? Rgb(0xDC, 0x3B, 0x18) : Rgb(0xFF, 0x4D, 0x29);
                accentBorder = isLight ? Rgb(0xEA, 0x58, 0x0C) : Rgb(0xFF, 0x6E, 0x50);
                accentOnText = isLight ? Rgb(0xFF, 0xF8, 0xF6) : Rgb(0x0D, 0x0D, 0x0E);
                break;
        }

        Color badgeBg = Blend(rack, accentCol, isLight ? 0.14 : 0.18);
        Color badgeBorder = Hex(isLight ? (byte)0x80 : (byte)0x72, accentCol.R, accentCol.G, accentCol.B);

        return new ThemePalette
        {
            Theme = theme,
            Accent = accent,
            IsLight = isLight,
            ChassisColor = chassis,
            ThinLineShellColor = thinShell,
            ThinLineHaloColor = thinHalo,
            ThinLineTrackEdge = thinEdge,
            ThinLineTrackCenter = thinCenter,
            ThinLineBeamCore = thinCore,
            RackColor = rack,
            WellColor = well,
            DeepWellColor = deepWell,
            ElevatedColor = elevated,
            SegmentActiveColor = segActive,
            SegmentActiveBorderColor = segBorder,
            ControlHoverColor = hover,
            BorderColor = border,
            ChassisBorderColor = chassisBorder,
            ControlBorderColor = ctrlBorder,
            DividerColor = divider,
            TrackBgColor = trackBg,
            StepIdleColor = stepIdle,
            TopSheenColor = sheen,
            TextPrimaryColor = textPrimary,
            TextSecondaryColor = textSecondary,
            TextMutedColor = textMuted,
            PlayBtnBgColor = playBg,
            PlayBtnFgColor = playFg,
            AccentColor = accentCol,
            AccentBorderColor = accentBorder,
            AccentOnTextColor = accentOnText,
            AccentBadgeBgColor = badgeBg,
            AccentBadgeBorderColor = badgeBorder,

            ChassisBrush = Freeze(chassis),
            ThinLineShellBrush = Freeze(thinShell),
            ThinLineHaloBrush = Freeze(thinHalo),
            RackBrush = Freeze(rack),
            WellBrush = Freeze(well),
            DeepWellBrush = Freeze(deepWell),
            ElevatedBrush = Freeze(elevated),
            SegmentActiveBrush = Freeze(segActive),
            SegmentActiveBorderBrush = Freeze(segBorder),
            ControlHoverBrush = Freeze(hover),
            BorderBrush = Freeze(border),
            ChassisBorderBrush = Freeze(chassisBorder),
            ControlBorderBrush = Freeze(ctrlBorder),
            DividerBrush = Freeze(divider),
            TrackBgBrush = Freeze(trackBg),
            StepIdleBrush = Freeze(stepIdle),
            TopSheenBrush = Freeze(sheen),
            TextPrimaryBrush = Freeze(textPrimary),
            TextSecondaryBrush = Freeze(textSecondary),
            TextMutedBrush = Freeze(textMuted),
            PlayBtnBgBrush = Freeze(playBg),
            PlayBtnFgBrush = Freeze(playFg),
            AccentBrush = Freeze(accentCol),
            AccentBorderBrush = Freeze(accentBorder),
            AccentOnTextBrush = Freeze(accentOnText),
            AccentBadgeBgBrush = Freeze(badgeBg),
            AccentBadgeBorderBrush = Freeze(badgeBorder)
        };
    }

    private static Color Rgb(byte r, byte g, byte b) => Color.FromRgb(r, g, b);
    private static Color Hex(byte a, byte r, byte g, byte b) => Color.FromArgb(a, r, g, b);

    private static Color Blend(Color baseColor, Color tint, double amount)
    {
        byte r = (byte)Math.Clamp(Math.Round(baseColor.R + (tint.R - baseColor.R) * amount), 0, 255);
        byte g = (byte)Math.Clamp(Math.Round(baseColor.G + (tint.G - baseColor.G) * amount), 0, 255);
        byte b = (byte)Math.Clamp(Math.Round(baseColor.B + (tint.B - baseColor.B) * amount), 0, 255);
        return Color.FromRgb(r, g, b);
    }

    private static SolidColorBrush Freeze(Color color)
    {
        var b = new SolidColorBrush(color);
        b.Freeze();
        return b;
    }
}
