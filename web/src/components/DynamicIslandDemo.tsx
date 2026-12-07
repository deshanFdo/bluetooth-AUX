"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bluetooth,
  Headphones,
  Mic,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Speaker,
  Volume2,
} from "lucide-react";

type Stage = "rest" | "pill" | "expanded";
type Page = 0 | 1 | 2;
type AudioSubTab = "outputs" | "mics" | "apps";
type SurfaceThemeId = "obsidian" | "oled" | "braun" | "graphite";
type AccentId = "vermilion" | "green" | "amber" | "cobalt" | "mono";

interface SurfaceThemeDef {
  id: SurfaceThemeId;
  label: string;
  isLight: boolean;
  chassis: string;
  chassisBorder: string;
  rack: string;
  well: string;
  deepWell: string;
  elevated: string;
  segActive: string;
  segBorder: string;
  hover: string;
  border: string;
  ctrlBorder: string;
  divider: string;
  trackBg: string;
  stepIdle: string;
  text: string;
  secondary: string;
  muted: string;
  playBg: string;
  playFg: string;
  beamEdge: string;
  beamCore: string;
}

const SURFACE_THEMES: Record<SurfaceThemeId, SurfaceThemeDef> = {
  obsidian: {
    id: "obsidian",
    label: "Obsidian",
    isLight: false,
    chassis: "#0d0d0e",
    chassisBorder: "#2c2c31",
    rack: "#131315",
    well: "#17171a",
    deepWell: "#0d0d0e",
    elevated: "#1a1a1d",
    segActive: "#25252a",
    segBorder: "#3a3a40",
    hover: "#242429",
    border: "#262629",
    ctrlBorder: "#2e2e34",
    divider: "#242427",
    trackBg: "#252529",
    stepIdle: "#3a3a40",
    text: "#f5f4f0",
    secondary: "#d4d3ce",
    muted: "#8e8d89",
    playBg: "#f5f4f0",
    playFg: "#0d0d0e",
    beamEdge: "#18181b",
    beamCore: "#f5f4f0",
  },
  oled: {
    id: "oled",
    label: "OLED",
    isLight: false,
    chassis: "#000000",
    chassisBorder: "#25252d",
    rack: "#08080a",
    well: "#0f0f13",
    deepWell: "#030304",
    elevated: "#131318",
    segActive: "#1c1c23",
    segBorder: "#32323c",
    hover: "#1f1f26",
    border: "#1e1e24",
    ctrlBorder: "#282832",
    divider: "#19191f",
    trackBg: "#1d1d24",
    stepIdle: "#2d2d36",
    text: "#f7f7f5",
    secondary: "#d6d6d2",
    muted: "#8a8a92",
    playBg: "#f7f7f5",
    playFg: "#050506",
    beamEdge: "#0b0b0e",
    beamCore: "#ffffff",
  },
  braun: {
    id: "braun",
    label: "Braun Light",
    isLight: true,
    chassis: "#f3f2ee",
    chassisBorder: "#b5b1a6",
    rack: "#eae8e1",
    well: "#e0ded5",
    deepWell: "#dfdcd2",
    elevated: "#f7f6f2",
    segActive: "#fbfaf7",
    segBorder: "#c2beb3",
    hover: "#dcd9cf",
    border: "#c8c4ba",
    ctrlBorder: "#bebaaf",
    divider: "#d3cfc5",
    trackBg: "#ccc8bd",
    stepIdle: "#bebaaf",
    text: "#141416",
    secondary: "#363531",
    muted: "#696760",
    playBg: "#141416",
    playFg: "#f5f4f0",
    beamEdge: "#d5d2c8",
    beamCore: "#141416",
  },
  graphite: {
    id: "graphite",
    label: "Graphite",
    isLight: false,
    chassis: "#181a20",
    chassisBorder: "#3b4050",
    rack: "#20232b",
    well: "#262a34",
    deepWell: "#14161c",
    elevated: "#2a2e39",
    segActive: "#333846",
    segBorder: "#495064",
    hover: "#343947",
    border: "#323643",
    ctrlBorder: "#3e4454",
    divider: "#2d313d",
    trackBg: "#313643",
    stepIdle: "#454b5c",
    text: "#f3f4f6",
    secondary: "#d2d5dc",
    muted: "#9197a6",
    playBg: "#f3f4f6",
    playFg: "#14161c",
    beamEdge: "#22252e",
    beamCore: "#f5f6f8",
  },
};

const ACCENT_PRESETS: Record<
  AccentId,
  {
    label: string;
    swatch: string;
    dark: { color: string; border: string; fg: string; badgeBg: string };
    light: { color: string; border: string; fg: string; badgeBg: string };
  }
> = {
  vermilion: {
    label: "Vermilion",
    swatch: "#ff4d29",
    dark: { color: "#ff4d29", border: "#ff6e50", fg: "#0d0d0e", badgeBg: "#2d1512" },
    light: { color: "#dc3b18", border: "#ea580c", fg: "#fff8f6", badgeBg: "#ebd6ce" },
  },
  green: {
    label: "Phosphor Green",
    swatch: "#22c55e",
    dark: { color: "#22c55e", border: "#4ade80", fg: "#08140c", badgeBg: "#12291a" },
    light: { color: "#15803d", border: "#16a34a", fg: "#f5f4f0", badgeBg: "#d2e2d4" },
  },
  amber: {
    label: "Amber",
    swatch: "#f59e0b",
    dark: { color: "#f59e0b", border: "#fbbf24", fg: "#140d02", badgeBg: "#2b2110" },
    light: { color: "#c26a04", border: "#d97706", fg: "#fffbf2", badgeBg: "#e8ddcc" },
  },
  cobalt: {
    label: "Cobalt",
    swatch: "#3b82f6",
    dark: { color: "#3b82f6", border: "#60a5fa", fg: "#f8fafc", badgeBg: "#151f33" },
    light: { color: "#1d4ed8", border: "#2563eb", fg: "#f8fafc", badgeBg: "#d2daea" },
  },
  mono: {
    label: "Monochrome",
    swatch: "#e4e3df",
    dark: { color: "#f5f4f0", border: "#ffffff", fg: "#0d0d0e", badgeBg: "#27272c" },
    light: { color: "#18181b", border: "#3f3f46", fg: "#f5f4f0", badgeBg: "#d4d2cb" },
  },
};

export default function DynamicIslandDemo() {
  const [stage, setStage] = useState<Stage>("pill");
  const [page, setPage] = useState<Page>(0);
  const [audioTab, setAudioTab] = useState<AudioSubTab>("outputs");
  const [themeId, setThemeId] = useState<SurfaceThemeId>("obsidian");
  const [accentId, setAccentId] = useState<AccentId>("vermilion");
  const [route, setRoute] = useState<"aux" | "bt" | "speakers">("bt");
  const [micRoute, setMicRoute] = useState<"bt" | "laptop" | "aux">("bt");
  const [spotifyOut, setSpotifyOut] = useState<"default" | "aux" | "bt">("aux");
  const [discordOut, setDiscordOut] = useState<"default" | "aux" | "bt">("bt");
  const [musicProvider, setMusicProvider] = useState<"spotify" | "ytmusic">("spotify");
  const [spotifyInTray, setSpotifyInTray] = useState(true);
  const [mirror, setMirror] = useState(false);
  const [vol, setVol] = useState(68);
  const [delayMs, setDelayMs] = useState(170);
  const [playing, setPlaying] = useState(true);
  const [showLyrics, setShowLyrics] = useState(false);
  const [sec, setSec] = useState(84);
  const [scrubbing, setScrubbing] = useState(false);
  const [dragX, setDragX] = useState(0);
  const dragStart = useRef<number | null>(null);
  const scrubberRef = useRef<HTMLDivElement | null>(null);

  const totalSec = 248;

  const t = SURFACE_THEMES[themeId];
  const a = t.isLight ? ACCENT_PRESETS[accentId].light : ACCENT_PRESETS[accentId].dark;

  const themeVars = {
    "--dock-chassis": t.chassis,
    "--dock-chassis-border": t.chassisBorder,
    "--dock-rack": t.rack,
    "--dock-well": t.well,
    "--dock-deep-well": t.deepWell,
    "--dock-elevated": t.elevated,
    "--dock-seg-active": t.segActive,
    "--dock-seg-border": t.segBorder,
    "--dock-hover": t.hover,
    "--dock-border": t.border,
    "--dock-ctrl-border": t.ctrlBorder,
    "--dock-divider": t.divider,
    "--dock-track": t.trackBg,
    "--dock-step-idle": t.stepIdle,
    "--dock-text": t.text,
    "--dock-secondary": t.secondary,
    "--dock-muted": t.muted,
    "--dock-play-bg": t.playBg,
    "--dock-play-fg": t.playFg,
    "--dock-accent": a.color,
    "--dock-accent-border": a.border,
    "--dock-accent-fg": a.fg,
    "--dock-badge-bg": a.badgeBg,
  } as React.CSSProperties;

  useEffect(() => {
    if (!playing || scrubbing) return;
    const timer = setInterval(() => setSec((s) => (s + 1 >= totalSec ? 0 : s + 1)), 1000);
    return () => clearInterval(timer);
  }, [playing, scrubbing]);

  const seekFromClientX = (clientX: number) => {
    const el = scrubberRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setSec(Math.round(ratio * totalSec));
  };

  const shiftPage = (delta: number) => {
    setPage((prev) => (((prev + delta + 3) % 3) as Page));
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const targetEl = e.target as HTMLElement;
    const tag = targetEl.tagName.toLowerCase();
    if (["button", "input", "select", "option"].includes(tag) || targetEl.closest("[data-scrubber='true']")) return;
    dragStart.current = e.clientX;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (dragStart.current === null) return;
    setDragX(Math.max(-55, Math.min(55, e.clientX - dragStart.current)));
  };
  const onPointerUp = () => {
    if (dragStart.current === null) return;
    if (dragX > 28) shiftPage(-1);
    else if (dragX < -28) shiftPage(1);
    dragStart.current = null;
    setDragX(0);
  };

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const routeName = mirror
    ? "Mirror: AUX + Bluetooth"
    : route === "aux"
    ? "AUX · Realtek Wired"
    : route === "bt"
    ? "Bluetooth · JBL Tune"
    : "Speakers · Laptop Array";

  const shortRoute = mirror
    ? "MIX // AUX + BT"
    : route === "aux"
    ? "AUX"
    : route === "bt"
    ? "BT · JBL Tune"
    : "SPEAKERS";

  const lyricsLines =
    musicProvider === "spotify"
      ? [
          { t: 74, text: "Love, love is a verb" },
          { t: 81, text: "Love is a doing word" },
          { t: 87, text: "Fearless on my breath" },
          { t: 94, text: "Gentle impulsion" },
        ]
      : [
          { t: 74, text: "Waiting in a car" },
          { t: 81, text: "Waiting for a ride in the dark" },
          { t: 87, text: "The night city grows" },
          { t: 94, text: "Look and see her eyes, they glow" },
        ];

  return (
    <div className="mx-auto w-full max-w-[780px] select-none border border-[#c8c4ba] bg-[#eae8e1]">
      {/* Hardware Test-Bench Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8c4ba] bg-[#e2dfd7] px-4 py-2 font-mono text-[10.5px] uppercase tracking-wider text-[#4f4d47]">
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-[1.5px] transition-colors"
            style={{ backgroundColor: a.color }}
            aria-hidden="true"
          />
          <span className="font-semibold text-[#141416]">BENCH // WAVEDOCK DOCK UNIT</span>
        </div>
        <div className="flex items-center gap-3 tabular-nums">
          <span>
            {t.label.toUpperCase()} / {ACCENT_PRESETS[accentId].label.toUpperCase()}
          </span>
          <span className="text-[#8e8d89]">|</span>
          <span>{stage === "rest" ? "STATE: TOP BAR" : stage === "pill" ? "STATE: COMPACT PILL" : "STATE: RACK OPEN"}</span>
          <span className="text-[#8e8d89]">|</span>
          <span>ROUTE: {shortRoute}</span>
        </div>
      </div>

      {/* Live Finish & Accent Customizer Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c8c4ba] bg-[#efede6] px-4 py-2 font-mono text-[10px]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-semibold uppercase tracking-wider text-[#595650]">FINISH</span>
          {(Object.keys(SURFACE_THEMES) as SurfaceThemeId[]).map((id) => {
            const active = themeId === id;
            return (
              <button
                key={id}
                onClick={() => setThemeId(id)}
                className={`rounded-[3px] border px-2 py-0.5 text-[10px] font-semibold transition ${
                  active
                    ? "border-[#141416] bg-[#141416] text-[#f3f2ee]"
                    : "border-[#c8c4ba] bg-[#e6e3db] text-[#4f4d47] hover:border-[#8e8d89] hover:text-[#141416]"
                }`}
              >
                {SURFACE_THEMES[id].label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="mr-1 font-semibold uppercase tracking-wider text-[#595650]">SIGNAL</span>
          {(Object.keys(ACCENT_PRESETS) as AccentId[]).map((id) => {
            const active = accentId === id;
            const swatchCol =
              id === "mono" && t.isLight ? "#18181b" : ACCENT_PRESETS[id].swatch;
            return (
              <button
                key={id}
                onClick={() => setAccentId(id)}
                title={`${ACCENT_PRESETS[id].label} accent`}
                aria-label={`${ACCENT_PRESETS[id].label} accent`}
                className={`flex h-5 items-center gap-1 rounded-[3px] border px-1.5 transition ${
                  active
                    ? "border-[#141416] bg-[#ffffff] shadow-sm"
                    : "border-[#c8c4ba] bg-[#e6e3db] hover:border-[#8e8d89]"
                }`}
              >
                <span
                  className="h-2.5 w-3.5 rounded-[1.5px] border border-black/15"
                  style={{ backgroundColor: swatchCol }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Simulated Top-of-Display Edge Viewport */}
      <div className="bench-grid relative flex min-h-[410px] flex-col justify-between p-4 sm:p-6">
        {/* Top Screen Bezel Rule */}
        <div className="flex flex-col items-center">
          <div className="mb-1 flex w-full max-w-[520px] items-center justify-between border-b border-[#c8c4ba]/80 pb-1.5 font-mono text-[9.5px] uppercase tracking-wider text-[#727069]">
            <span>DISPLAY TOP EDGE (0px Y-ANCHOR)</span>
            <span>WIN 11 / PIPEWIRE</span>
          </div>

          {/* ACTUAL WAVEDOCK CONFIGURABLE HARDWARE UNIT */}
          <div className="mt-1 flex justify-center">
            <div
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
              style={{
                ...themeVars,
                backgroundColor: "var(--dock-chassis)",
                borderColor: "var(--dock-chassis-border)",
                color: "var(--dock-text)",
              }}
              className={`hardware-chassis relative overflow-hidden transition-all duration-300 ease-out ${
                stage === "rest"
                  ? "h-[9px] w-[144px] cursor-pointer rounded-[2px]"
                  : stage === "pill"
                  ? "h-[36px] w-[308px] cursor-pointer rounded-[10px]"
                  : "w-[338px] max-w-full rounded-[12px] sm:w-[348px]"
              }`}
              onClick={() => {
                if (stage === "rest") setStage("pill");
                else if (stage === "pill") setStage("expanded");
              }}
              role="region"
              aria-label="Interactive WaveDock desktop unit"
            >
              {/* STATE 0: RESTING AUDIO-REACTIVE CENTER-OUTWARD LINE */}
              {stage === "rest" && (
                <div
                  className="flex h-full w-full items-center justify-center px-[3px]"
                  style={{ backgroundColor: "var(--dock-chassis)" }}
                >
                  <div
                    className="relative flex h-[4px] w-full items-center justify-center overflow-hidden rounded-[1.5px]"
                    style={{ backgroundColor: t.beamEdge }}
                  >
                    <span
                      className={`${playing ? "sound-beam" : "sound-idle"} h-full w-full rounded-[1.5px]`}
                      style={{
                        background:
                          playing && musicProvider === "ytmusic"
                            ? `linear-gradient(90deg, rgba(255,59,59,0.88), ${t.beamCore} 50%, rgba(255,59,59,0.88))`
                            : `linear-gradient(90deg, ${a.color}, ${t.beamCore} 50%, ${a.color})`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* STATE 1: COMPACT HARDWARE TELEMETRY BAR (PILL) */}
              {stage === "pill" && (
                <div className="flex h-full items-center justify-between px-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      shiftPage(-1);
                    }}
                    className="flex h-6 w-5 items-center justify-center rounded-[4px] text-[var(--dock-muted)] hover:bg-[var(--dock-hover)] hover:text-[var(--dock-text)]"
                    aria-label="Previous island"
                  >
                    ‹
                  </button>

                  {page === 0 && (
                    <div
                      className="flex flex-1 items-center justify-between gap-2 px-1.5 transition-transform duration-150"
                      style={{ transform: `translateX(${dragX}px)` }}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="relative flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[5px] border border-[var(--dock-ctrl-border)] bg-[var(--dock-well)]">
                          {route === "bt" ? (
                            <Bluetooth className="h-3 w-3 text-[var(--dock-text)]" />
                          ) : route === "aux" ? (
                            <Headphones className="h-3 w-3 text-[var(--dock-text)]" />
                          ) : (
                            <Speaker className="h-3 w-3 text-[var(--dock-text)]" />
                          )}
                          <span
                            className="absolute -bottom-0.5 -right-0.5 h-[5px] w-[5px] rounded-[1.5px]"
                            style={{ backgroundColor: "var(--dock-accent)" }}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-semibold leading-tight text-[var(--dock-text)]">
                            {shortRoute}
                          </p>
                          <p className="truncate font-mono text-[8.5px] leading-tight text-[var(--dock-muted)]">
                            MIC READY
                          </p>
                        </div>
                      </div>
                      <div className="flex h-3 items-end gap-[2.5px]">
                        <span className="eq-1 h-full w-[2.5px] origin-bottom rounded-[1px] bg-[var(--dock-secondary)]" />
                        <span className="eq-2 h-full w-[2.5px] origin-bottom rounded-[1px] bg-[var(--dock-text)]" />
                        <span className="eq-3 h-full w-[2.5px] origin-bottom rounded-[1px] bg-[var(--dock-accent)]" />
                      </div>
                    </div>
                  )}

                  {page === 1 && (
                    <div className="flex flex-1 flex-col justify-center px-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-semibold leading-tight text-[var(--dock-text)]">
                            {musicProvider === "spotify" ? "Teardrop" : "Midnight City"}
                          </p>
                          <p className="truncate text-[9px] leading-tight text-[var(--dock-muted)]">
                            {musicProvider === "spotify" ? "Massive Attack · Spotify" : "M83 · YT Music"}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setPlaying((p) => !p);
                          }}
                          className="flex h-5 w-6 shrink-0 items-center justify-center rounded-[4px] border border-[var(--dock-ctrl-border)] bg-[var(--dock-well)] text-[var(--dock-text)] hover:bg-[var(--dock-hover)]"
                        >
                          {playing ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
                        </button>
                      </div>
                      <div className="mt-1 h-[2px] w-full overflow-hidden rounded-[1px] bg-[var(--dock-track)]">
                        <div
                          className="h-full transition-all duration-500"
                          style={{
                            width: `${(sec / totalSec) * 100}%`,
                            backgroundColor: "var(--dock-accent)",
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {page === 2 && (
                    <div className="flex flex-1 items-center justify-center gap-3 font-mono text-[10.5px] tabular-nums">
                      <span className="font-semibold text-[var(--dock-text)]">SYS 92%</span>
                      <span className="h-3 w-px bg-[var(--dock-divider)]" />
                      <span className="font-semibold text-[var(--dock-accent)]">BT 90%</span>
                    </div>
                  )}

                  <div className="flex items-center gap-1">
                    <span className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="h-1 w-1 rounded-[1px]"
                          style={{
                            backgroundColor:
                              page === i ? "var(--dock-text)" : "var(--dock-step-idle)",
                          }}
                        />
                      ))}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        shiftPage(1);
                      }}
                      className="flex h-6 w-5 items-center justify-center rounded-[4px] text-[var(--dock-muted)] hover:bg-[var(--dock-hover)] hover:text-[var(--dock-text)]"
                      aria-label="Next island"
                    >
                      ›
                    </button>
                  </div>
                </div>
              )}

              {/* STATE 2: EXPANDED RACK CHASSIS */}
              {stage === "expanded" && (
                <div className="p-2.5">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-[5px] border border-[var(--dock-ctrl-border)] bg-[var(--dock-elevated)]">
                        <Volume2 className="h-3 w-3 text-[var(--dock-text)]" />
                      </span>
                      <div>
                        <p className="text-[12px] font-bold leading-tight text-[var(--dock-text)]">
                          {page === 0
                            ? "Audio Dock"
                            : page === 1
                            ? musicProvider === "spotify"
                              ? "Spotify"
                              : "YouTube Music"
                            : "Power & System"}
                        </p>
                        <p className="text-[9.5px] text-[var(--dock-muted)]">{routeName}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setStage("pill")}
                      className="rounded-[4px] border border-[var(--dock-ctrl-border)] bg-[var(--dock-well)] px-2 py-0.5 text-[10px] text-[var(--dock-muted)] hover:text-[var(--dock-text)]"
                    >
                      ⌃
                    </button>
                  </div>

                  {/* Segmented 3-Mode Bay Switcher */}
                  <div className="mb-2 grid grid-cols-3 gap-0.5 rounded-[6px] border border-[var(--dock-border)] bg-[var(--dock-well)] p-0.5">
                    {[
                      { id: 0 as Page, name: "Audio" },
                      { id: 1 as Page, name: "Media" },
                      { id: 2 as Page, name: "Power" },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setPage(tab.id)}
                        className={`h-6 rounded-[4px] text-[10.5px] font-semibold transition ${
                          page === tab.id
                            ? "border border-[var(--dock-seg-border)] bg-[var(--dock-seg-active)] text-[var(--dock-text)]"
                            : "text-[var(--dock-muted)] hover:text-[var(--dock-secondary)]"
                        }`}
                      >
                        {tab.name}
                      </button>
                    ))}
                  </div>

                  <div
                    className="transition-transform duration-150"
                    style={{
                      transform: `translateX(${dragX}px)`,
                      opacity: Math.max(0.42, 1 - Math.abs(dragX) / 140),
                    }}
                  >
                    {page === 0 && (
                      <div className="space-y-1.5">
                        {/* Outputs | Microphones | Apps sub-tabs */}
                        <div className="grid grid-cols-3 gap-0.5 rounded-[6px] border border-[var(--dock-border)] bg-[var(--dock-well)] p-0.5">
                          {(
                            [
                              { id: "outputs", label: "Outputs" },
                              { id: "mics", label: "Microphones" },
                              { id: "apps", label: "Apps" },
                            ] as { id: AudioSubTab; label: string }[]
                          ).map((st) => (
                            <button
                              key={st.id}
                              onClick={() => setAudioTab(st.id)}
                              className={`h-[21px] rounded-[4px] text-[10px] font-semibold transition ${
                                audioTab === st.id
                                  ? "border border-[var(--dock-seg-border)] bg-[var(--dock-seg-active)] text-[var(--dock-text)]"
                                  : "text-[var(--dock-muted)] hover:text-[var(--dock-text)]"
                              }`}
                            >
                              {st.label}
                            </button>
                          ))}
                        </div>

                        {audioTab === "outputs" && (
                          <div className="overflow-hidden rounded-[7px] border border-[var(--dock-border)] bg-[var(--dock-rack)]">
                            {[
                              { key: "aux" as const, title: "AUX", sub: "Realtek HD Audio" },
                              { key: "bt" as const, title: "Bluetooth", sub: "JBL Tune 720BT · 90%" },
                              { key: "speakers" as const, title: "Speakers", sub: "Laptop Array" },
                            ].map((dev) => {
                              const on = route === dev.key;
                              return (
                                <div
                                  key={dev.key}
                                  className="border-b border-[var(--dock-divider)] px-2.5 py-2 transition"
                                  style={{
                                    borderLeft: on
                                      ? "2px solid var(--dock-accent)"
                                      : "2px solid var(--dock-divider)",
                                  }}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex min-w-0 items-center gap-2">
                                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border border-[var(--dock-ctrl-border)] bg-[var(--dock-elevated)] text-[var(--dock-secondary)]">
                                        {dev.key === "aux" ? (
                                          <Headphones className="h-3 w-3" />
                                        ) : dev.key === "bt" ? (
                                          <Bluetooth className="h-3 w-3" />
                                        ) : (
                                          <Speaker className="h-3 w-3" />
                                        )}
                                      </span>
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-[11.2px] font-semibold text-[var(--dock-text)]">
                                            {dev.title}
                                          </span>
                                          {on && (
                                            <span
                                              className="rounded-[3px] border px-1 py-0.5 font-mono text-[7.5px] font-bold"
                                              style={{
                                                borderColor: "var(--dock-accent)",
                                                backgroundColor: "var(--dock-badge-bg)",
                                                color: "var(--dock-accent)",
                                              }}
                                            >
                                              ON
                                            </span>
                                          )}
                                        </div>
                                        <p className="truncate text-[9.5px] text-[var(--dock-muted)]">{dev.sub}</p>
                                      </div>
                                    </div>
                                    <button
                                      onClick={() => setRoute(dev.key)}
                                      className="relative h-[18px] w-[36px] shrink-0 rounded-[4px] border transition"
                                      style={{
                                        borderColor: on ? "var(--dock-accent-border)" : "var(--dock-ctrl-border)",
                                        backgroundColor: on ? "var(--dock-accent)" : "var(--dock-elevated)",
                                      }}
                                      aria-label={`Switch to ${dev.title}`}
                                    >
                                      <span
                                        className={`absolute top-[2px] h-3 w-3 rounded-[2.5px] transition-all ${
                                          on ? "left-[19px]" : "left-[2px]"
                                        }`}
                                        style={{
                                          backgroundColor: on ? "var(--dock-accent-fg)" : "var(--dock-muted)",
                                        }}
                                      />
                                    </button>
                                  </div>
                                  {(on || mirror) && (
                                    <div className="mt-1.5 flex items-center gap-2">
                                      <span className="font-mono text-[8.5px] font-semibold text-[var(--dock-muted)]">
                                        VOL
                                      </span>
                                      <input
                                        type="range"
                                        min={0}
                                        max={100}
                                        value={vol}
                                        onChange={(e) => setVol(Number(e.target.value))}
                                        className="h-[2px] flex-1 cursor-pointer"
                                        style={{ accentColor: "var(--dock-accent)" }}
                                      />
                                      <span className="w-7 text-right font-mono text-[9.5px] text-[var(--dock-secondary)] tabular-nums">
                                        {vol}%
                                      </span>
                                    </div>
                                  )}
                                </div>
                              );
                            })}

                            <div
                              className="px-2.5 py-2"
                              style={{
                                borderLeft: mirror
                                  ? "2px solid var(--dock-accent)"
                                  : "2px solid transparent",
                              }}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold text-[var(--dock-text)]">
                                  Multi-Output
                                </span>
                                <button
                                  onClick={() => setMirror((m) => !m)}
                                  className="rounded-[4px] border px-2 py-0.5 text-[9.2px] font-semibold transition"
                                  style={
                                    mirror
                                      ? {
                                          borderColor: "var(--dock-accent)",
                                          backgroundColor: "var(--dock-badge-bg)",
                                          color: "var(--dock-accent)",
                                        }
                                      : {
                                          borderColor: "var(--dock-ctrl-border)",
                                          backgroundColor: "var(--dock-well)",
                                          color: "var(--dock-text)",
                                        }
                                  }
                                >
                                  {mirror ? "Single" : "Sync AUX + BT"}
                                </button>
                              </div>
                              {mirror && (
                                <div className="mt-1.5 flex items-center gap-2">
                                  <span className="font-mono text-[8.5px] font-semibold text-[var(--dock-accent)]">
                                    DELAY
                                  </span>
                                  <input
                                    type="range"
                                    min={0}
                                    max={350}
                                    value={delayMs}
                                    onChange={(e) => setDelayMs(Number(e.target.value))}
                                    className="h-[2px] flex-1 cursor-pointer"
                                    style={{ accentColor: "var(--dock-accent)" }}
                                  />
                                  <span className="w-11 text-right font-mono text-[9.5px] text-[var(--dock-secondary)] tabular-nums">
                                    {delayMs} ms
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {audioTab === "mics" && (
                          <div className="overflow-hidden rounded-[7px] border border-[var(--dock-border)] bg-[var(--dock-rack)]">
                            {[
                              { key: "bt" as const, title: "Bluetooth Mic", sub: "JBL Tune 720BT Hands-Free" },
                              { key: "laptop" as const, title: "Laptop Mic", sub: "Realtek Microphone Array" },
                              { key: "aux" as const, title: "AUX Mic", sub: "Wired 3.5mm Headset" },
                            ].map((m, idx) => {
                              const on = micRoute === m.key;
                              return (
                                <div
                                  key={m.key}
                                  className={`flex items-center justify-between px-2.5 py-2 ${
                                    idx < 2 ? "border-b border-[var(--dock-divider)]" : ""
                                  }`}
                                  style={{
                                    borderLeft: on
                                      ? "2px solid var(--dock-accent)"
                                      : "2px solid var(--dock-divider)",
                                  }}
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-[4px] border border-[var(--dock-ctrl-border)] bg-[var(--dock-elevated)] text-[var(--dock-secondary)]">
                                      <Mic className="h-3 w-3" />
                                    </span>
                                    <div>
                                      <p className="text-[11px] font-semibold text-[var(--dock-text)]">{m.title}</p>
                                      <p className="text-[9.5px] text-[var(--dock-muted)]">{m.sub}</p>
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => setMicRoute(m.key)}
                                    className="relative h-[18px] w-[36px] rounded-[4px] border transition"
                                    style={{
                                      borderColor: on ? "var(--dock-accent-border)" : "var(--dock-ctrl-border)",
                                      backgroundColor: on ? "var(--dock-accent)" : "var(--dock-elevated)",
                                    }}
                                    aria-label={`Use ${m.title}`}
                                  >
                                    <span
                                      className={`absolute top-[2px] h-3 w-3 rounded-[2.5px] transition-all ${
                                        on ? "left-[19px]" : "left-[2px]"
                                      }`}
                                      style={{
                                        backgroundColor: on ? "var(--dock-accent-fg)" : "var(--dock-muted)",
                                      }}
                                    />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {audioTab === "apps" && (
                          <div className="overflow-hidden rounded-[7px] border border-[var(--dock-border)] bg-[var(--dock-rack)]">
                            <div className="border-b border-[var(--dock-divider)] px-2.5 py-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10.8px] font-semibold text-[var(--dock-text)]">
                                  Dual Split
                                </span>
                                <button
                                  onClick={() => {
                                    setSpotifyOut("default");
                                    setDiscordOut("default");
                                  }}
                                  className="rounded-[4px] border border-[var(--dock-ctrl-border)] bg-[var(--dock-well)] px-2 py-0.5 text-[9px] text-[var(--dock-secondary)] hover:bg-[var(--dock-hover)]"
                                >
                                  Reset
                                </button>
                              </div>
                              <button
                                onClick={() => {
                                  setSpotifyOut("aux");
                                  setDiscordOut("bt");
                                }}
                                className="mt-1.5 w-full rounded-[4px] border border-[var(--dock-ctrl-border)] bg-[var(--dock-well)] py-1 text-[9.8px] font-semibold text-[var(--dock-text)] hover:opacity-90"
                              >
                                Split: Music to AUX + Calls to Bluetooth
                              </button>
                            </div>

                            <div className="flex items-center justify-between gap-2 border-b border-[var(--dock-divider)] px-2.5 py-2">
                              <div className="min-w-0">
                                <p className="text-[11px] font-semibold text-[var(--dock-text)]">Spotify</p>
                                <p className="truncate font-mono text-[8.8px] text-[var(--dock-accent)]">
                                  OUT: {spotifyOut === "aux" ? "AUX (3.5mm)" : spotifyOut === "bt" ? "BT · JBL" : "DEFAULT"}
                                </p>
                              </div>
                              <select
                                value={spotifyOut}
                                onChange={(e) => setSpotifyOut(e.target.value as "default" | "aux" | "bt")}
                                className="rounded-[4px] border border-[var(--dock-ctrl-border)] bg-[var(--dock-well)] px-2 py-1 text-[10px] text-[var(--dock-text)]"
                              >
                                <option value="default">Default</option>
                                <option value="aux">AUX (3.5mm)</option>
                                <option value="bt">BT · JBL Tune</option>
                              </select>
                            </div>

                            <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                              <div className="min-w-0">
                                <p className="text-[11px] font-semibold text-[var(--dock-text)]">Discord</p>
                                <p className="truncate font-mono text-[8.8px] text-[var(--dock-muted)]">
                                  CALL: {discordOut === "bt" ? "BT · JBL" : discordOut === "aux" ? "AUX (3.5mm)" : "DEFAULT"}
                                </p>
                              </div>
                              <select
                                value={discordOut}
                                onChange={(e) => setDiscordOut(e.target.value as "default" | "aux" | "bt")}
                                className="rounded-[4px] border border-[var(--dock-ctrl-border)] bg-[var(--dock-well)] px-2 py-1 text-[10px] text-[var(--dock-text)]"
                              >
                                <option value="default">Default</option>
                                <option value="bt">BT · JBL Tune</option>
                                <option value="aux">AUX (3.5mm)</option>
                              </select>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {page === 1 && (
                      <div className="overflow-hidden rounded-[7px] border border-[var(--dock-border)] bg-[var(--dock-rack)] p-2.5">
                        <div className="mb-2.5 flex items-center justify-between gap-2">
                          <div className="grid flex-1 grid-cols-2 gap-0.5 rounded-[5px] border border-[var(--dock-border)] bg-[var(--dock-elevated)] p-0.5">
                            <button
                              onClick={() => setMusicProvider("spotify")}
                              className={`h-5 rounded-[3px] text-[9.8px] font-semibold transition ${
                                musicProvider === "spotify"
                                  ? "bg-[var(--dock-seg-active)] text-[var(--dock-text)]"
                                  : "text-[var(--dock-muted)] hover:text-[var(--dock-text)]"
                              }`}
                            >
                              Spotify
                            </button>
                            <button
                              onClick={() => setMusicProvider("ytmusic")}
                              className="h-5 rounded-[3px] text-[9.8px] font-semibold transition"
                              style={
                                musicProvider === "ytmusic"
                                  ? { backgroundColor: "var(--dock-accent)", color: "var(--dock-accent-fg)" }
                                  : { color: "var(--dock-muted)" }
                              }
                            >
                              YT Music
                            </button>
                          </div>
                          <button
                            onClick={() => setSpotifyInTray((v) => !v)}
                            className="rounded-[4px] border border-[var(--dock-ctrl-border)] bg-[var(--dock-well)] px-2 py-0.5 text-[9px] font-semibold text-[var(--dock-text)]"
                          >
                            {spotifyInTray ? "Show" : "Hide"}
                          </button>
                        </div>

                        <div className="mb-2.5 flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border border-[var(--dock-ctrl-border)] bg-[var(--dock-elevated)] font-mono text-base text-[var(--dock-text)]">
                            ♪
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-mono text-[8.8px] uppercase text-[var(--dock-accent)]">
                              {musicProvider === "spotify" ? "SPOTIFY" : "YT MUSIC"} ·{" "}
                              {playing ? "PLAYING" : "PAUSED"}
                            </p>
                            <p className="truncate text-[12.5px] font-bold text-[var(--dock-text)]">
                              {musicProvider === "spotify" ? "Teardrop" : "Midnight City"}
                            </p>
                            <p className="truncate text-[10px] text-[var(--dock-muted)]">
                              {musicProvider === "spotify" ? "Massive Attack" : "M83"} ·{" "}
                              {spotifyInTray ? "Hidden Tray" : "Taskbar"}
                            </p>
                          </div>
                        </div>

                        <div
                          ref={scrubberRef}
                          data-scrubber="true"
                          role="slider"
                          aria-label="Seek song timeline"
                          aria-valuemin={0}
                          aria-valuemax={totalSec}
                          aria-valuenow={sec}
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "ArrowLeft") setSec((s) => Math.max(0, s - 5));
                            if (e.key === "ArrowRight") setSec((s) => Math.min(totalSec, s + 5));
                          }}
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            setScrubbing(true);
                            e.currentTarget.setPointerCapture(e.pointerId);
                            seekFromClientX(e.clientX);
                          }}
                          onPointerMove={(e) => {
                            if (!scrubbing) return;
                            e.stopPropagation();
                            seekFromClientX(e.clientX);
                          }}
                          onPointerUp={(e) => {
                            if (!scrubbing) return;
                            e.stopPropagation();
                            seekFromClientX(e.clientX);
                            setScrubbing(false);
                            setPlaying(true);
                          }}
                          onPointerCancel={() => setScrubbing(false)}
                          className="group relative flex h-4 w-full cursor-pointer touch-none items-center"
                          title="Click or drag to play from any point"
                        >
                          <div
                            className={`w-full overflow-hidden rounded-[1.5px] bg-[var(--dock-track)] transition-[height] duration-150 ${
                              scrubbing ? "h-[4.5px]" : "h-[3px] group-hover:h-[4.5px]"
                            }`}
                          >
                            <div
                              className={`h-full ${scrubbing ? "" : "transition-all duration-300"}`}
                              style={{
                                width: `${(sec / totalSec) * 100}%`,
                                backgroundColor: "var(--dock-accent)",
                              }}
                            />
                          </div>
                          <span
                            className={`pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 rounded-full border-[1.5px] shadow transition-opacity duration-150 ${
                              scrubbing ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                            }`}
                            style={{
                              left: `${Math.max(2, Math.min(98, (sec / totalSec) * 100))}%`,
                              backgroundColor: "var(--dock-text)",
                              borderColor: "var(--dock-accent)",
                            }}
                          />
                        </div>
                        <div className="mt-1 flex justify-between font-mono text-[9px] text-[var(--dock-muted)] tabular-nums">
                          <span>{fmt(sec)}</span>
                          <span>{fmt(totalSec)}</span>
                        </div>

                        <div className="relative mt-2.5 flex items-center justify-center gap-2.5">
                          <button
                            onClick={() => setSec(0)}
                            className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-[var(--dock-ctrl-border)] bg-[var(--dock-well)] text-[var(--dock-secondary)] hover:bg-[var(--dock-hover)]"
                          >
                            <SkipBack className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setPlaying((p) => !p)}
                            className="flex h-9 w-10 items-center justify-center rounded-[5px]"
                            style={{ backgroundColor: "var(--dock-play-bg)", color: "var(--dock-play-fg)" }}
                          >
                            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          </button>
                          <button
                            onClick={() => setSec(140)}
                            className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-[var(--dock-ctrl-border)] bg-[var(--dock-well)] text-[var(--dock-secondary)] hover:bg-[var(--dock-hover)]"
                          >
                            <SkipForward className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setShowLyrics((v) => !v)}
                            className="absolute right-0 rounded-[4px] border px-2.5 py-1 text-[9.2px] font-semibold transition"
                            style={
                              showLyrics
                                ? {
                                    borderColor: "var(--dock-accent)",
                                    backgroundColor: "var(--dock-badge-bg)",
                                    color: "var(--dock-accent)",
                                  }
                                : {
                                    borderColor: "var(--dock-ctrl-border)",
                                    backgroundColor: "var(--dock-well)",
                                    color: "var(--dock-text)",
                                  }
                            }
                          >
                            Lyrics
                          </button>
                        </div>

                        {showLyrics && (
                          <div className="mt-2.5 space-y-1 rounded-[5px] border border-[var(--dock-border)] bg-[var(--dock-deep-well)] px-2.5 py-2 text-center">
                            {lyricsLines.map((line, idx) => {
                              const nextT = lyricsLines[idx + 1]?.t ?? 9999;
                              const active = sec >= line.t && sec < nextT;
                              return (
                                <p
                                  key={line.t}
                                  className={`text-[10.2px] transition ${
                                    active ? "font-semibold text-[var(--dock-accent)]" : "text-[var(--dock-muted)]"
                                  }`}
                                >
                                  {line.text}
                                </p>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {page === 2 && (
                      <div className="overflow-hidden rounded-[7px] border border-[var(--dock-border)] bg-[var(--dock-rack)] py-4">
                        <div className="flex items-center justify-around">
                          {[
                            { label: "LAPTOP", pct: 92, col: "var(--dock-text)" },
                            { label: "JBL TUNE", pct: 90, col: "var(--dock-accent)" },
                            { label: "IDLE CPU", pct: 0, col: "var(--dock-muted)" },
                          ].map((g) => (
                            <div key={g.label} className="flex flex-col items-center">
                              <div
                                className="flex h-12 w-12 items-center justify-center rounded-full border-[3.5px] bg-[var(--dock-well)] font-mono text-[11px] font-bold text-[var(--dock-text)] tabular-nums"
                                style={{ borderColor: g.col }}
                              >
                                {g.pct}%
                              </div>
                              <span className="mt-1.5 font-mono text-[9px] text-[var(--dock-muted)]">
                                {g.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bench Bottom Stage Switcher */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#c8c4ba] pt-3">
          <span className="font-mono text-[11px] text-[#4f4d47]">
            {stage === "rest"
              ? playing
                ? "Audio-reactive resting top bar (center outward) — click to reveal pill"
                : "Resting top bar (~0% idle CPU) — hover or click to reveal"
              : stage === "pill"
              ? "Click pill to expand rack · drag or arrows switch Audio / Media / Power"
              : "Click switches or tabs inside the hardware rack · try Finish & Signal presets above"}
          </span>
          <div className="flex items-center gap-1 rounded-[4px] border border-[#c8c4ba] bg-[#f3f2ee] p-0.5 font-mono text-[10.5px]">
            {(["rest", "pill", "expanded"] as Stage[]).map((s) => (
              <button
                key={s}
                onClick={() => setStage(s)}
                className={`rounded-[3px] px-2.5 py-1 font-medium uppercase transition ${
                  stage === s
                    ? "bg-[#141416] text-[#f3f2ee]"
                    : "text-[#595650] hover:text-[#141416]"
                }`}
              >
                {s === "rest" ? "01 Idle" : s === "pill" ? "02 Pill" : "03 Dock"}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
