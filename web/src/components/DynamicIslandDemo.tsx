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

export default function DynamicIslandDemo() {
  const [stage, setStage] = useState<Stage>("pill");
  const [page, setPage] = useState<Page>(0);
  const [audioTab, setAudioTab] = useState<AudioSubTab>("outputs");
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
  const [dragX, setDragX] = useState(0);
  const dragStart = useRef<number | null>(null);

  const totalSec = 248;

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setSec((s) => (s + 1 >= totalSec ? 0 : s + 1)), 1000);
    return () => clearInterval(t);
  }, [playing]);

  const shiftPage = (delta: number) => {
    setPage((prev) => (((prev + delta + 3) % 3) as Page));
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const tag = (e.target as HTMLElement).tagName.toLowerCase();
    if (["button", "input", "select", "option"].includes(tag)) return;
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
            className="h-2 w-2 rounded-[1.5px] bg-[#ff4d29]"
            aria-hidden="true"
          />
          <span className="font-semibold text-[#141416]">BENCH // WAVEDOCK DOCK UNIT</span>
        </div>
        <div className="flex items-center gap-3 tabular-nums">
          <span>{stage === "rest" ? "STATE: TOP BAR" : stage === "pill" ? "STATE: COMPACT PILL" : "STATE: RACK OPEN"}</span>
          <span className="text-[#8e8d89]">|</span>
          <span>ROUTE: {shortRoute}</span>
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

          {/* ACTUAL WAVEDOCK ANODIZED #0D0D0E UNIT */}
          <div className="mt-1 flex justify-center">
            <div
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
              className={`hardware-chassis relative overflow-hidden text-[#f5f4f0] transition-all duration-300 ease-out ${
                stage === "rest"
                  ? "h-[8px] w-[108px] cursor-pointer rounded-[2px] border-[#262629]"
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
                <div className="flex h-full w-full items-center justify-center bg-[#0d0d0e] px-[2px]">
                  {playing ? (
                    <div className="relative flex h-[3px] w-full items-center justify-center overflow-hidden rounded-[1px] bg-[#2a1511]">
                      <span
                        className="sound-beam h-full w-full rounded-[1px]"
                        style={{
                          background:
                            musicProvider === "spotify"
                              ? "linear-gradient(90deg, rgba(255,77,41,0.35), #ff4d29 50%, rgba(255,77,41,0.35))"
                              : "linear-gradient(90deg, rgba(245,244,240,0.35), #f5f4f0 50%, rgba(245,244,240,0.35))",
                        }}
                      />
                    </div>
                  ) : (
                    <span className="h-[3px] w-full rounded-[1px] bg-[#e4e3df]/40" />
                  )}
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
                    className="flex h-6 w-5 items-center justify-center rounded-[4px] text-[#8e8d89] hover:bg-[#222226] hover:text-[#f5f4f0]"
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
                        <div className="relative flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[5px] border border-[#2e2e33] bg-[#17171a]">
                          {route === "bt" ? (
                            <Bluetooth className="h-3 w-3 text-[#f5f4f0]" />
                          ) : route === "aux" ? (
                            <Headphones className="h-3 w-3 text-[#f5f4f0]" />
                          ) : (
                            <Speaker className="h-3 w-3 text-[#f5f4f0]" />
                          )}
                          <span className="absolute -bottom-0.5 -right-0.5 h-[5px] w-[5px] rounded-[1.5px] bg-[#ff4d29]" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-semibold leading-tight text-[#f5f4f0]">
                            {shortRoute}
                          </p>
                          <p className="truncate font-mono text-[8.5px] leading-tight text-[#8e8d89]">
                            MIC READY
                          </p>
                        </div>
                      </div>
                      <div className="flex h-3 items-end gap-[2.5px]">
                        <span className="eq-1 h-full w-[2.5px] origin-bottom rounded-[1px] bg-[#e4e3df]" />
                        <span className="eq-2 h-full w-[2.5px] origin-bottom rounded-[1px] bg-[#f5f4f0]" />
                        <span className="eq-3 h-full w-[2.5px] origin-bottom rounded-[1px] bg-[#ff4d29]" />
                      </div>
                    </div>
                  )}

                  {page === 1 && (
                    <div className="flex flex-1 flex-col justify-center px-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-semibold leading-tight text-[#f5f4f0]">
                            {musicProvider === "spotify" ? "Teardrop" : "Midnight City"}
                          </p>
                          <p className="truncate text-[9px] leading-tight text-[#8e8d89]">
                            {musicProvider === "spotify" ? "Massive Attack · Spotify" : "M83 · YT Music"}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setPlaying((p) => !p);
                          }}
                          className="flex h-5 w-6 shrink-0 items-center justify-center rounded-[4px] border border-[#2e2e34] bg-[#19191c] text-[#f5f4f0] hover:bg-[#242429]"
                        >
                          {playing ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
                        </button>
                      </div>
                      <div className="mt-1 h-[2px] w-full overflow-hidden rounded-[1px] bg-[#242428]">
                        <div
                          className="h-full bg-[#ff4d29] transition-all duration-500"
                          style={{ width: `${(sec / totalSec) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {page === 2 && (
                    <div className="flex flex-1 items-center justify-center gap-3 font-mono text-[10.5px] tabular-nums">
                      <span className="font-semibold text-[#f5f4f0]">SYS 92%</span>
                      <span className="h-3 w-px bg-[#2a2a2e]" />
                      <span className="font-semibold text-[#ff4d29]">BT 90%</span>
                    </div>
                  )}

                  <div className="flex items-center gap-1">
                    <span className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className={`h-1 w-1 rounded-[1px] ${
                            page === i ? "bg-[#f5f4f0]" : "bg-[#3a3a40]"
                          }`}
                        />
                      ))}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        shiftPage(1);
                      }}
                      className="flex h-6 w-5 items-center justify-center rounded-[4px] text-[#8e8d89] hover:bg-[#222226] hover:text-[#f5f4f0]"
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
                      <span className="flex h-6 w-6 items-center justify-center rounded-[5px] border border-[#2e2e34] bg-[#18181b]">
                        <Volume2 className="h-3 w-3 text-[#f5f4f0]" />
                      </span>
                      <div>
                        <p className="text-[12px] font-bold leading-tight text-[#f5f4f0]">
                          {page === 0
                            ? "Audio Dock"
                            : page === 1
                            ? musicProvider === "spotify"
                              ? "Spotify"
                              : "YouTube Music"
                            : "Power & System"}
                        </p>
                        <p className="text-[9.5px] text-[#8e8d89]">{routeName}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setStage("pill")}
                      className="rounded-[4px] border border-[#2e2e34] bg-[#19191c] px-2 py-0.5 text-[10px] text-[#8e8d89] hover:border-[#4e4e55] hover:text-[#f5f4f0]"
                    >
                      ⌃
                    </button>
                  </div>

                  {/* Segmented 3-Mode Bay Switcher */}
                  <div className="mb-2 grid grid-cols-3 gap-0.5 rounded-[6px] border border-[#262629] bg-[#141416] p-0.5">
                    {[
                      { id: 0 as Page, name: "Audio" },
                      { id: 1 as Page, name: "Media" },
                      { id: 2 as Page, name: "Power" },
                    ].map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setPage(t.id)}
                        className={`h-6 rounded-[4px] text-[10.5px] font-semibold transition ${
                          page === t.id
                            ? "border border-[#3a3a40] bg-[#25252a] text-[#f5f4f0]"
                            : "text-[#8e8d89] hover:text-[#d4d3ce]"
                        }`}
                      >
                        {t.name}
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
                        <div className="grid grid-cols-3 gap-0.5 rounded-[6px] border border-[#262629] bg-[#141416] p-0.5">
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
                                  ? "border border-[#3a3a40] bg-[#25252a] text-[#f5f4f0]"
                                  : "text-[#8e8d89] hover:text-[#f5f4f0]"
                              }`}
                            >
                              {st.label}
                            </button>
                          ))}
                        </div>

                        {audioTab === "outputs" && (
                          <div className="overflow-hidden rounded-[7px] border border-[#262629] bg-[#131315]">
                            {[
                              { key: "aux" as const, title: "AUX", sub: "Realtek HD Audio" },
                              { key: "bt" as const, title: "Bluetooth", sub: "JBL Tune 720BT · 90%" },
                              { key: "speakers" as const, title: "Speakers", sub: "Laptop Array" },
                            ].map((dev) => {
                              const on = route === dev.key;
                              return (
                                <div
                                  key={dev.key}
                                  className="border-b border-[#242427] px-2.5 py-2 transition"
                                  style={{
                                    borderLeft: on ? "2px solid #ff4d29" : "2px solid #242427",
                                  }}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border border-[#2d2d32] bg-[#1a1a1d] text-[#d4d3ce]">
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
                                          <span className="text-[11.2px] font-semibold text-[#f5f4f0]">
                                            {dev.title}
                                          </span>
                                          {on && (
                                            <span className="rounded-[3px] border border-[#ff4d29]/40 bg-[#2d1512] px-1 py-0.5 font-mono text-[7.5px] font-bold text-[#ff4d29]">
                                              ON
                                            </span>
                                          )}
                                        </div>
                                        <p className="truncate text-[9.5px] text-[#8e8d89]">{dev.sub}</p>
                                      </div>
                                    </div>
                                    <button
                                      onClick={() => setRoute(dev.key)}
                                      className={`relative h-[18px] w-[36px] shrink-0 rounded-[4px] border transition ${
                                        on
                                          ? "border-[#ff6e50] bg-[#ff4d29]"
                                          : "border-[#333338] bg-[#1a1a1d]"
                                      }`}
                                      aria-label={`Switch to ${dev.title}`}
                                    >
                                      <span
                                        className={`absolute top-[2px] h-3 w-3 rounded-[2.5px] transition-all ${
                                          on
                                            ? "left-[19px] bg-[#0d0d0e]"
                                            : "left-[2px] bg-[#8e8d89]"
                                        }`}
                                      />
                                    </button>
                                  </div>
                                  {(on || mirror) && (
                                    <div className="mt-1.5 flex items-center gap-2">
                                      <span className="font-mono text-[8.5px] font-semibold text-[#8e8d89]">
                                        VOL
                                      </span>
                                      <input
                                        type="range"
                                        min={0}
                                        max={100}
                                        value={vol}
                                        onChange={(e) => setVol(Number(e.target.value))}
                                        className="h-[2px] flex-1 cursor-pointer accent-[#f5f4f0]"
                                      />
                                      <span className="w-7 text-right font-mono text-[9.5px] text-[#e4e3df] tabular-nums">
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
                                borderLeft: mirror ? "2px solid #ff4d29" : "2px solid transparent",
                              }}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold text-[#f5f4f0]">
                                  Multi-Output
                                </span>
                                <button
                                  onClick={() => setMirror((m) => !m)}
                                  className={`rounded-[4px] border px-2 py-0.5 text-[9.2px] font-semibold transition ${
                                    mirror
                                      ? "border-[#ff4d29] bg-[#2d1512] text-[#ff4d29]"
                                      : "border-[#2e2e34] bg-[#19191c] text-[#f5f4f0] hover:bg-[#242429]"
                                  }`}
                                >
                                  {mirror ? "Single" : "Sync AUX + BT"}
                                </button>
                              </div>
                              {mirror && (
                                <div className="mt-1.5 flex items-center gap-2">
                                  <span className="font-mono text-[8.5px] font-semibold text-[#ff4d29]">
                                    DELAY
                                  </span>
                                  <input
                                    type="range"
                                    min={0}
                                    max={350}
                                    value={delayMs}
                                    onChange={(e) => setDelayMs(Number(e.target.value))}
                                    className="h-[2px] flex-1 cursor-pointer accent-[#ff4d29]"
                                  />
                                  <span className="w-11 text-right font-mono text-[9.5px] text-[#e4e3df] tabular-nums">
                                    {delayMs} ms
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {audioTab === "mics" && (
                          <div className="overflow-hidden rounded-[7px] border border-[#262629] bg-[#131315]">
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
                                    idx < 2 ? "border-b border-[#242427]" : ""
                                  }`}
                                  style={{
                                    borderLeft: on ? "2px solid #ff4d29" : "2px solid #242427",
                                  }}
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-[4px] border border-[#2d2d32] bg-[#1a1a1d] text-[#d4d3ce]">
                                      <Mic className="h-3 w-3" />
                                    </span>
                                    <div>
                                      <p className="text-[11px] font-semibold text-[#f5f4f0]">{m.title}</p>
                                      <p className="text-[9.5px] text-[#8e8d89]">{m.sub}</p>
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => setMicRoute(m.key)}
                                    className={`relative h-[18px] w-[36px] rounded-[4px] border transition ${
                                      on ? "border-[#ff6e50] bg-[#ff4d29]" : "border-[#333338] bg-[#1a1a1d]"
                                    }`}
                                    aria-label={`Use ${m.title}`}
                                  >
                                    <span
                                      className={`absolute top-[2px] h-3 w-3 rounded-[2.5px] transition-all ${
                                        on ? "left-[19px] bg-[#0d0d0e]" : "left-[2px] bg-[#8e8d89]"
                                      }`}
                                    />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {audioTab === "apps" && (
                          <div className="overflow-hidden rounded-[7px] border border-[#262629] bg-[#131315]">
                            <div className="border-b border-[#242427] px-2.5 py-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10.8px] font-semibold text-[#f5f4f0]">
                                  Dual Split
                                </span>
                                <button
                                  onClick={() => {
                                    setSpotifyOut("default");
                                    setDiscordOut("default");
                                  }}
                                  className="rounded-[4px] border border-[#2e2e34] bg-[#19191c] px-2 py-0.5 text-[9px] text-[#e4e3df] hover:bg-[#242429]"
                                >
                                  Reset
                                </button>
                              </div>
                              <button
                                onClick={() => {
                                  setSpotifyOut("aux");
                                  setDiscordOut("bt");
                                }}
                                className="mt-1.5 w-full rounded-[4px] border border-[#2e2e34] bg-[#19191c] py-1 text-[9.8px] font-semibold text-[#f5f4f0] hover:border-[#ff4d29]"
                              >
                                Split: Music to AUX + Calls to Bluetooth
                              </button>
                            </div>

                            <div className="flex items-center justify-between gap-2 border-b border-[#242427] px-2.5 py-2">
                              <div className="min-w-0">
                                <p className="text-[11px] font-semibold text-[#f5f4f0]">Spotify</p>
                                <p className="truncate font-mono text-[8.8px] text-[#ff4d29]">
                                  OUT: {spotifyOut === "aux" ? "AUX (3.5mm)" : spotifyOut === "bt" ? "BT · JBL" : "DEFAULT"}
                                </p>
                              </div>
                              <select
                                value={spotifyOut}
                                onChange={(e) => setSpotifyOut(e.target.value as "default" | "aux" | "bt")}
                                className="rounded-[4px] border border-[#2c2c31] bg-[#141416] px-2 py-1 text-[10px] text-[#f5f4f0]"
                              >
                                <option value="default">Default</option>
                                <option value="aux">AUX (3.5mm)</option>
                                <option value="bt">BT · JBL Tune</option>
                              </select>
                            </div>

                            <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                              <div className="min-w-0">
                                <p className="text-[11px] font-semibold text-[#f5f4f0]">Discord</p>
                                <p className="truncate font-mono text-[8.8px] text-[#8e8d89]">
                                  CALL: {discordOut === "bt" ? "BT · JBL" : discordOut === "aux" ? "AUX (3.5mm)" : "DEFAULT"}
                                </p>
                              </div>
                              <select
                                value={discordOut}
                                onChange={(e) => setDiscordOut(e.target.value as "default" | "aux" | "bt")}
                                className="rounded-[4px] border border-[#2c2c31] bg-[#141416] px-2 py-1 text-[10px] text-[#f5f4f0]"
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
                      <div className="overflow-hidden rounded-[7px] border border-[#262629] bg-[#131315] p-2.5">
                        <div className="mb-2.5 flex items-center justify-between gap-2">
                          <div className="grid flex-1 grid-cols-2 gap-0.5 rounded-[5px] border border-[#262629] bg-[#18181b] p-0.5">
                            <button
                              onClick={() => setMusicProvider("spotify")}
                              className={`h-5 rounded-[3px] text-[9.8px] font-semibold transition ${
                                musicProvider === "spotify"
                                  ? "bg-[#27272c] text-[#f5f4f0]"
                                  : "text-[#8e8d89] hover:text-[#f5f4f0]"
                              }`}
                            >
                              Spotify
                            </button>
                            <button
                              onClick={() => setMusicProvider("ytmusic")}
                              className={`h-5 rounded-[3px] text-[9.8px] font-semibold transition ${
                                musicProvider === "ytmusic"
                                  ? "bg-[#ff4d29] text-[#0d0d0e]"
                                  : "text-[#8e8d89] hover:text-[#f5f4f0]"
                              }`}
                            >
                              YT Music
                            </button>
                          </div>
                          <button
                            onClick={() => setSpotifyInTray((v) => !v)}
                            className="rounded-[4px] border border-[#2e2e34] bg-[#19191c] px-2 py-0.5 text-[9px] font-semibold text-[#f5f4f0]"
                          >
                            {spotifyInTray ? "Show" : "Hide"}
                          </button>
                        </div>

                        <div className="mb-2.5 flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border border-[#2e2e33] bg-[#1a1a1d] font-mono text-base text-[#f5f4f0]">
                            ♪
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-mono text-[8.8px] uppercase text-[#ff4d29]">
                              {musicProvider === "spotify" ? "SPOTIFY" : "YT MUSIC"} ·{" "}
                              {playing ? "PLAYING" : "PAUSED"}
                            </p>
                            <p className="truncate text-[12.5px] font-bold text-[#f5f4f0]">
                              {musicProvider === "spotify" ? "Teardrop" : "Midnight City"}
                            </p>
                            <p className="truncate text-[10px] text-[#8e8d89]">
                              {musicProvider === "spotify" ? "Massive Attack" : "M83"} ·{" "}
                              {spotifyInTray ? "Hidden Tray" : "Taskbar"}
                            </p>
                          </div>
                        </div>

                        <div className="h-[3px] w-full overflow-hidden rounded-[1px] bg-[#252529]">
                          <div
                            className="h-full bg-[#ff4d29] transition-all duration-500"
                            style={{ width: `${(sec / totalSec) * 100}%` }}
                          />
                        </div>
                        <div className="mt-1 flex justify-between font-mono text-[9px] text-[#8e8d89] tabular-nums">
                          <span>{fmt(sec)}</span>
                          <span>{fmt(totalSec)}</span>
                        </div>

                        <div className="relative mt-2.5 flex items-center justify-center gap-2.5">
                          <button
                            onClick={() => setSec(0)}
                            className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#2e2e34] bg-[#19191c] text-[#e4e3df] hover:bg-[#242429]"
                          >
                            <SkipBack className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setPlaying((p) => !p)}
                            className="flex h-9 w-10 items-center justify-center rounded-[5px] bg-[#f5f4f0] text-[#0d0d0e]"
                          >
                            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          </button>
                          <button
                            onClick={() => setSec(140)}
                            className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#2e2e34] bg-[#19191c] text-[#e4e3df] hover:bg-[#242429]"
                          >
                            <SkipForward className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setShowLyrics((v) => !v)}
                            className={`absolute right-0 rounded-[4px] border px-2.5 py-1 text-[9.2px] font-semibold transition ${
                              showLyrics
                                ? "border-[#ff4d29] bg-[#2d1512] text-[#ff4d29]"
                                : "border-[#2e2e34] bg-[#19191c] text-[#f5f4f0]"
                            }`}
                          >
                            Lyrics
                          </button>
                        </div>

                        {showLyrics && (
                          <div className="mt-2.5 space-y-1 rounded-[5px] border border-[#262629] bg-[#0d0d0e] px-2.5 py-2 text-center">
                            {lyricsLines.map((line, idx) => {
                              const nextT = lyricsLines[idx + 1]?.t ?? 9999;
                              const active = sec >= line.t && sec < nextT;
                              return (
                                <p
                                  key={line.t}
                                  className={`text-[10.2px] transition ${
                                    active ? "font-semibold text-[#ff4d29]" : "text-[#7a7975]"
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
                      <div className="overflow-hidden rounded-[7px] border border-[#262629] bg-[#131315] py-4">
                        <div className="flex items-center justify-around">
                          {[
                            { label: "LAPTOP", pct: 92, col: "#f5f4f0" },
                            { label: "JBL TUNE", pct: 90, col: "#ff4d29" },
                            { label: "IDLE CPU", pct: 0, col: "#8e8d89" },
                          ].map((g) => (
                            <div key={g.label} className="flex flex-col items-center">
                              <div
                                className="flex h-12 w-12 items-center justify-center rounded-full border-[3.5px] bg-[#141416] font-mono text-[11px] font-bold text-[#f5f4f0] tabular-nums"
                                style={{ borderColor: g.col }}
                              >
                                {g.pct}%
                              </div>
                              <span className="mt-1.5 font-mono text-[9px] text-[#8e8d89]">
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
              : "Click switches or tabs inside the hardware rack"}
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
