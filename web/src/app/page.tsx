import React from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowRight,
  CheckCircle2,
  Github,
  Package,
  Terminal,
} from "lucide-react";
import DynamicIslandDemo from "@/components/DynamicIslandDemo";
import CopyShaButton from "@/components/CopyShaButton";
import DownloadButton from "@/components/DownloadButton";

const INSTALLER_URL =
  "https://github.com/deshanFdo/bluetooth-AUX/releases/download/v1.5.4/WaveDock-1.5.4.exe";
const DEB_URL =
  "https://github.com/deshanFdo/bluetooth-AUX/releases/download/v1.5.4/wavedock_1.5.4_amd64.deb";
const TAR_LINUX_URL =
  "https://github.com/deshanFdo/bluetooth-AUX/releases/download/v1.5.4/WaveDock-linux-x64.tar.gz";
const GITHUB_URL = "https://github.com/deshanFdo/bluetooth-AUX";
const SHA256_SETUP =
  "D2001DB7AD725262352DADE3356A0BF175546E663850415B78D37225568204C5";
const SHA256_DEB =
  "C9D669AB1B5F36DA0C631AE4484DD9AD064F85DD0C82CB057A8C40A4D24DEF40";
const SHA256_TAR_LINUX =
  "5825360CEB32DF87E4C3807E3FA58591EA29C7D268A760EF0F96E80F6293E5C1";

const FAQS = [
  {
    q: "How do I listen through an already-connected Bluetooth headset without unplugging my AUX cable?",
    a: "Hover the top edge of your screen, click the WaveDock pill, and toggle Bluetooth on. It switches your default output in <1ms on Windows (<5ms on PipeWire) and can mute the idle 3.5mm jack automatically — so you never have to unplug your AUX cable again.",
  },
  {
    q: "Can I play songs on AUX while using my Bluetooth headset and mic for a Discord call?",
    a: "Yes. Open the Apps tab inside WaveDock and click Dual Split (Music → AUX + Calls → Bluetooth), or pick endpoints per app. Windows uses AudioPolicyConfig across child PIDs; Ubuntu/Debian Linux moves live PipeWire/PulseAudio sink-inputs and source-outputs via pactl.",
  },
  {
    q: "What happens if I click Play or switch between Spotify and YouTube Music?",
    a: "Pick Spotify or YT Music in the Media card to pause the other player automatically (never starting both together), resume recent YouTube Music tracks from browser history, launch either app when closed, click Lyrics for live synced lines, and watch the resting top line move outward to your song's sound.",
  },
  {
    q: "Does WaveDock require installing .NET Runtime or virtual cables, and how do I uninstall?",
    a: "No runtime or virtual audio cable is needed — both Windows (74.5 MB, with one-click in-app updates plus manual Check in Settings) and Linux (.deb / .tar.gz, 36.3 MB) are self-contained. Uninstall cleanly anytime via Windows Installed Apps, sudo apt purge wavedock, or --uninstall with zero leftover files.",
  },
  {
    q: "How does Ubuntu / Debian Linux support work, and what desktop sessions are supported?",
    a: "WaveDock Linux v1.5.4 uses Avalonia (.NET 8 self-contained linux-x64), PipeWire/PulseAudio (pactl + module-loopback), MPRIS2 over D-Bus (gdbus), and BlueZ org.bluez.Battery1 / UPower. X11 docks cleanly at the top edge; GNOME Wayland shows the top-center capsule and full tray icon.",
  },
  {
    q: "How do I play the same audio on Bluetooth headphones and wired AUX together without echo?",
    a: "Use Multi-Output Mirror under Outputs. Windows captures via user-mode WASAPI loopback with a 0–350 ms FIFO buffer; Linux spawns module-loopback with configurable latency_msec (170 ms default) so wired AUX aligns with wireless Bluetooth latency.",
  },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "WaveDock",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Windows 10, Windows 11, Ubuntu / Debian Linux (x64)",
      softwareVersion: "1.5.4",
      fileSize: "36.3MB (Linux) / 74.5MB (Windows)",
      isAccessibleForFree: true,
      license: GITHUB_URL,
      screenshot: "https://audio-switch.vercel.app/opengraph-image",
      releaseNotes: "https://github.com/deshanFdo/bluetooth-AUX/releases/tag/v1.5.4",
      downloadUrl: INSTALLER_URL,
      url: "https://audio-switch.vercel.app",
      sameAs: [GITHUB_URL],
      description:
        "Free Dynamic Island for Windows 10/11 and Ubuntu/Debian Linux: switch AUX headphones, Bluetooth headsets, speakers, and microphones without unplugging cables, split Spotify/browser music onto AUX while Discord calls use Bluetooth, switch cleanly between Spotify and YouTube Music with synced lyrics, mirror multi-output audio with sync delay, and view audio-reactive resting glow at ~0% idle CPU.",
      author: {
        "@type": "Person",
        name: "Deshan Fernando",
      },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Instant AUX wired headphone, Bluetooth headset, speaker, and microphone switching without unplugging cables",
        "Live customizable Surface Themes (Matte Obsidian, Pure OLED, Warm Braun Light, Graphite) and 5 Signal Accents",
        "Per-app split audio routing (play music on AUX while Discord uses your Bluetooth headset and mic)",
        "Single-player Spotify and YouTube Music switching with browser-history resume, inline synced LRCLIB lyrics, and hidden tray",
        "Simultaneous multi-output mirroring with 0-350ms sync delay compensation",
        "Audio-reactive center-outward song-colored resting line (~0% idle CPU when paused)",
        "One-click in-app updates (SHA-256 verified) and clean zero-leftover removal",
      ],
    },
    {
      "@type": "HowTo",
      name: "How to switch between AUX and Bluetooth headphones on Windows without unplugging",
      description: "Use WaveDock to swap wired 3.5mm AUX and Bluetooth audio endpoints in one click.",
      tool: [{ "@type": "HowToTool", name: "WaveDock (Free Windows/Linux utility)" }],
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Download WaveDock",
          text: "Run WaveDock-1.5.4.exe on Windows 10/11 or install wavedock_1.5.4_amd64.deb on Ubuntu/Debian.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Hover the top-edge bar",
          text: "Move your cursor to the top-center glowing line to reveal the Dynamic Island switcher.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Switch AUX, Bluetooth, or split apps",
          text: "Toggle Bluetooth or AUX in one click, or open the Apps tab to split music onto AUX while Discord stays on your headset.",
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ],
};

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f3f2ee] text-[#141416]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c"),
        }}
      />

      {/* Minimal Architectural Header */}
      <header className="border-b border-[#d5d2ca] bg-[#eae8e2]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-[1.5px] bg-[#ff4d29]" aria-hidden="true" />
            <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#141416]">
              WAVEDOCK
            </span>
            <span className="border border-[#c7c3b9] bg-[#f3f2ee] px-1.5 py-0.5 font-mono text-[10px] text-[#595650]">
              v1.5.4
            </span>
          </div>

          <nav className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-wider text-[#595650]">
            <a href="#how-it-works" className="hidden transition hover:text-[#141416] sm:inline-block">
              Spec
            </a>
            <a href="#install" className="hidden transition hover:text-[#141416] sm:inline-block">
              Install
            </a>
            <Link href="/guides" className="hidden transition hover:text-[#141416] sm:inline-block">
              Guides
            </Link>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 transition hover:text-[#141416] sm:inline-flex"
            >
              <Github className="h-3.5 w-3.5" />
              GitHub
            </a>
            <a
              href={INSTALLER_URL}
              download="WaveDock-1.5.4.exe"
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#141416] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#f3f2ee] transition hover:bg-[#27272a]"
            >
              <ArrowDownToLine className="h-3 w-3 text-[#ff4d29]" />
              GET .EXE
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-24 pt-12 md:pt-16">
        {/* Hardware Spec Sheet Hero */}
        <section className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#ff4d29]">
            WINDOWS 10/11 &amp; UBUNTU / DEBIAN LINUX (X64) · CORE AUDIO + PIPEWIRE
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#141416] sm:text-5xl sm:leading-[1.08]">
            Still unplugging your 3.5mm AUX cable just to hear an already-connected Bluetooth headset?
          </h1>

          <p className="mt-5 max-w-2xl text-[15.5px] leading-relaxed text-[#4f4d47]">
            Don&apos;t. Switch outputs &amp; mics from a matte top-edge dock in one click, split
            Spotify onto wired AUX while Discord stays on Bluetooth, follow live synced lyrics, and
            watch the top bar react outward to your music — then drop to ~0% CPU the moment audio stops.
          </p>

          <div className="mt-7 flex flex-col items-stretch gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <DownloadButton
              href={INSTALLER_URL}
              filename="WaveDock-1.5.4.exe"
              label="Download for Windows"
              sizeBadge="74.5 MB"
            />

            <a
              href={DEB_URL}
              download="wavedock_1.5.4_amd64.deb"
              className="inline-flex items-center justify-center gap-2 rounded-[5px] border border-[#141416] bg-[#eae8e2] px-4 py-3 text-sm font-semibold text-[#141416] transition hover:bg-[#e1dfd7]"
            >
              <Terminal className="h-4 w-4 text-[#ff4d29]" />
              Ubuntu / Debian .deb
              <span className="border-l border-[#c7c3b9] pl-2 font-mono text-xs font-normal text-[#595650]">
                36.3 MB
              </span>
            </a>

            <a
              href={TAR_LINUX_URL}
              download="WaveDock-linux-x64.tar.gz"
              className="inline-flex items-center justify-center gap-2 rounded-[5px] border border-[#c7c3b9] bg-[#f3f2ee] px-4 py-3 text-sm font-medium text-[#3f3e3a] transition hover:border-[#141416] hover:text-[#141416]"
            >
              <Package className="h-4 w-4 text-[#595650]" />
              Linux .tar.gz
            </a>
          </div>

          <p className="mt-3.5 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#595650]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#ff4d29]" />
            SELF-CONTAINED .NET 8 BINARY · ZERO VIRTUAL AUDIO DRIVERS · ONE-CLICK UNINSTALL
          </p>
        </section>

        {/* Parameter Telemetry Strip */}
        <section className="mt-10 grid grid-cols-2 border-l border-t border-[#d5d2ca] bg-[#eae8e2] font-mono sm:grid-cols-4">
          {[
            { k: "SWITCH PATH", v: "< 1 ms COM" },
            { k: "IDLE CPU", v: "~0% REST" },
            { k: "PER-APP BUS", v: "AUX + BT SPLIT" },
            { k: "MIRROR SYNC", v: "0–350 ms FIFO" },
          ].map((stat) => (
            <div key={stat.k} className="border-b border-r border-[#d5d2ca] px-4 py-3">
              <p className="text-[10px] uppercase tracking-wider text-[#66645e]">{stat.k}</p>
              <p className="mt-0.5 text-sm font-semibold text-[#141416]">{stat.v}</p>
            </div>
          ))}
        </section>

        {/* Live Interactive Hardware Stage */}
        <section className="mt-12">
          <div className="mb-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#66645e]">
            <span>INTERACTIVE SIMULATOR // TOP-EDGE DOCK</span>
            <span className="hidden sm:inline">CLICK UNIT OR DRAG BETWEEN AUDIO / MEDIA / POWER</span>
          </div>
          <DynamicIslandDemo />
        </section>

        {/* Exposed 1px Architectural Specification Grid */}
        <section id="how-it-works" className="mt-20">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-[#141416] pb-3">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#ff4d29]">
                CAPABILITY MATRIX
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#141416]">
                Hardware routing built for daily headset &amp; cable friction
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[#66645e]">06 CORE SUBSYSTEMS</span>
          </div>

          <div className="grid border-l border-t border-[#d5d2ca] bg-[#eae8e2] sm:grid-cols-2 lg:grid-cols-3">
            <div className="border-b border-r border-[#d5d2ca] p-6">
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#ff4d29]">
                01 / ZERO-UNPLUG ROUTING
              </p>
              <h3 className="mt-2 text-base font-semibold text-[#141416]">
                Instant AUX, BT &amp; Mic switching
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4f4d47]">
                Drives native Win32 Core Audio COM (
                <code className="font-mono text-xs text-[#141416]">IPolicyConfig</code>) or Linux
                PipeWire (<code className="font-mono text-xs text-[#141416]">pactl</code>) for
                instant output and mic swapping without touching your 3.5mm jack.
              </p>
            </div>

            <div className="border-b border-r border-[#d5d2ca] p-6">
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#ff4d29]">
                02 / PER-APP SPLIT AUDIO
              </p>
              <h3 className="mt-2 text-base font-semibold text-[#141416]">
                Songs on AUX, Discord on headset
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4f4d47]">
                Inside the <strong className="font-semibold text-[#141416]">Apps</strong> tab, one
                click splits Spotify or browsers onto wired AUX while keeping Discord, Teams, or Zoom
                isolated on Bluetooth (
                <code className="font-mono text-xs text-[#141416]">AudioPolicyConfig</code>).
              </p>
            </div>

            <div className="border-b border-r border-[#d5d2ca] p-6">
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#ff4d29]">
                03 / MULTI-OUTPUT MIRROR
              </p>
              <h3 className="mt-2 text-base font-semibold text-[#141416]">
                Play AUX + Bluetooth in sync
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4f4d47]">
                Mirrors audio via user-mode WASAPI loopback or PipeWire{" "}
                <code className="font-mono text-xs text-[#141416]">module-loopback</code> with a{" "}
                <code className="font-mono text-xs text-[#141416]">0–350 ms</code> FIFO delay slider
                (170 ms default) to eliminate Bluetooth echo.
              </p>
            </div>

            <div className="border-b border-r border-[#d5d2ca] p-6">
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#ff4d29]">
                04 / MEDIA &amp; HIDDEN TRAY
              </p>
              <h3 className="mt-2 text-base font-semibold text-[#141416]">
                Spotify, YT Music &amp; Synced Lyrics
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4f4d47]">
                Switch players with single-player lock (never playing both together), resume YouTube
                Music from history, tuck windows into Hidden Icons, and follow live synced LRCLIB
                lyrics inside the dock.
              </p>
            </div>

            <div className="border-b border-r border-[#d5d2ca] p-6">
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#ff4d29]">
                05 / CONNECTED TELEMETRY
              </p>
              <h3 className="mt-2 text-base font-semibold text-[#141416]">
                Live headset &amp; system gauges
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4f4d47]">
                Slide or scroll to inspect laptop charge, RAM, CPU, clock, and connected-only
                Bluetooth headset battery levels via PnP or{" "}
                <code className="font-mono text-xs text-[#141416]">org.bluez.Battery1</code>.
              </p>
            </div>

            <div className="border-b border-r border-[#d5d2ca] p-6">
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#ff4d29]">
                06 / AUDIO-REACTIVE IDLE
              </p>
              <h3 className="mt-2 text-base font-semibold text-[#141416]">
                Center-outward bar &amp; auto-update
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4f4d47]">
                Expands from center toward left &amp; right edges with live output peaks in your
                song&apos;s album color while playing, drops to ~0% CPU when paused, and supports
                one-click signed updates.
              </p>
            </div>
          </div>
        </section>

        {/* Direct Troubleshooting Fix Index */}
        <section className="mt-14">
          <div className="mb-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#66645e]">
            <span>FIELD NOTES &amp; DIRECT FIX GUIDES</span>
            <Link href="/guides" className="inline-flex items-center gap-1 text-[#141416] hover:text-[#ff4d29]">
              ALL GUIDES <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid border-l border-t border-[#d5d2ca] bg-[#f3f2ee] sm:grid-cols-2">
            {[
              {
                href: "/guides/switch-aux-bluetooth-without-unplugging",
                tag: "FIX 01",
                title: "Switch AUX & Bluetooth without unplugging the 3.5mm cable",
              },
              {
                href: "/guides/play-music-on-speakers-discord-on-headset",
                tag: "FIX 02",
                title: "Play Spotify on speakers while Discord stays on headset",
              },
              {
                href: "/guides/play-bluetooth-and-wired-headphones-together",
                tag: "FIX 03",
                title: "Listen on wired AUX & Bluetooth simultaneously without echo",
              },
              {
                href: "/guides/spotify-youtube-music-switcher-synced-lyrics",
                tag: "FIX 04",
                title: "Auto-syncing Spotify / YT Music lyrics in a compact top dock",
              },
            ].map((g) => (
              <Link
                key={g.href}
                href={g.href}
                className="group flex items-center justify-between gap-3 border-b border-r border-[#d5d2ca] px-4 py-3.5 transition hover:bg-[#eae8e2]"
              >
                <div className="min-w-0">
                  <span className="font-mono text-[10px] text-[#ff4d29]">{g.tag}</span>
                  <p className="truncate text-xs font-medium text-[#141416]">{g.title}</p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#66645e] transition-transform group-hover:translate-x-0.5 group-hover:text-[#141416]" />
              </Link>
            ))}
          </div>
        </section>

        {/* Specs & Verification Bench */}
        <section id="install" className="mt-20 border border-[#c8c4ba] bg-[#eae8e2]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8c4ba] bg-[#e2dfd7] px-6 py-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#141416]">
              INSTALL BENCH // WINDOWS &amp; UBUNTU / DEBIAN
            </h2>
            <span className="font-mono text-[10.5px] text-[#595650]">VERIFIED SHA-256 CHECKSUMS</span>
          </div>

          <div className="grid md:grid-cols-2">
            <div className="min-w-0 border-b border-[#d5d2ca] p-6 md:border-b-0 md:border-r">
              <ol className="space-y-4 text-sm text-[#3f3e3a]">
                <li>
                  <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#ff4d29]">
                    01 · Windows 10/11 (x64)
                  </p>
                  <p className="mt-1 leading-relaxed">
                    Download{" "}
                    <a
                      href={INSTALLER_URL}
                      download="WaveDock-1.5.4.exe"
                      className="font-semibold text-[#141416] underline decoration-[#9e9b93] underline-offset-4 hover:decoration-[#ff4d29]"
                    >
                      WaveDock-1.5.4.exe
                    </a>
                    , choose <strong className="font-semibold text-[#141416]">More info → Run anyway</strong>{" "}
                    if SmartScreen prompts, and click Install.
                  </p>
                </li>

                <li className="border-t border-[#d5d2ca] pt-4">
                  <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#ff4d29]">
                    02 · Ubuntu / Debian (amd64)
                  </p>
                  <p className="mt-1 leading-relaxed">
                    Download{" "}
                    <a
                      href={DEB_URL}
                      download="wavedock_1.5.4_amd64.deb"
                      className="font-semibold text-[#141416] underline decoration-[#9e9b93] underline-offset-4 hover:decoration-[#ff4d29]"
                    >
                      wavedock_1.5.4_amd64.deb
                    </a>{" "}
                    and run:
                  </p>
                  <pre className="mt-2 overflow-x-auto border border-[#c8c4ba] bg-[#f3f2ee] px-3 py-2 font-mono text-xs text-[#141416]">
                    sudo apt install ./wavedock_1.5.4_amd64.deb
                  </pre>
                </li>

                <li className="border-t border-[#d5d2ca] pt-4">
                  <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#ff4d29]">
                    03 · Portable Linux Tarball
                  </p>
                  <p className="mt-1 leading-relaxed">
                    Extract{" "}
                    <a
                      href={TAR_LINUX_URL}
                      download="WaveDock-linux-x64.tar.gz"
                      className="font-semibold text-[#141416] underline decoration-[#9e9b93] underline-offset-4 hover:decoration-[#ff4d29]"
                    >
                      WaveDock-linux-x64.tar.gz
                    </a>{" "}
                    and run <code className="font-mono text-xs text-[#141416]">./install.sh</code> (no sudo required).
                  </p>
                </li>
              </ol>

              <dl className="mt-6 grid grid-cols-1 gap-y-2.5 border-t border-[#d5d2ca] pt-5 text-xs sm:grid-cols-[130px_minmax(0,1fr)] sm:gap-x-3">
                <dt className="font-mono uppercase text-[#66645e]">Paths</dt>
                <dd className="break-all font-mono text-[#141416]">
                  %LocalAppData%\Programs\WaveDock · /usr/lib/wavedock
                </dd>
                <dt className="font-mono uppercase text-[#66645e]">Uninstall</dt>
                <dd className="font-mono text-[#141416]">
                  Windows Installed Apps · sudo apt purge wavedock
                </dd>
                <dt className="font-mono uppercase text-[#66645e]">License</dt>
                <dd className="font-medium text-[#141416]">MIT · 100% Free &amp; Open Source</dd>
              </dl>
            </div>

            <div className="min-w-0 space-y-3 p-6">
              {[
                { label: "SHA-256 · WINDOWS v1.5.4 EXE", value: SHA256_SETUP },
                { label: "SHA-256 · UBUNTU / DEBIAN v1.5.4 .DEB", value: SHA256_DEB },
                { label: "SHA-256 · LINUX v1.5.4 .TAR.GZ", value: SHA256_TAR_LINUX },
              ].map((sha) => (
                <div key={sha.label} className="border border-[#c8c4ba] bg-[#f3f2ee] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#595650]">
                      {sha.label}
                    </span>
                    <CopyShaButton value={sha.value} />
                  </div>
                  <p className="mt-2 break-all font-mono text-[11px] text-[#141416]">{sha.value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Technical FAQ Ledger */}
        <section id="faq" className="mt-16 border-t border-[#141416] pt-10">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#ff4d29]">
            QUESTIONS &amp; DIAGNOSTICS
          </p>
          <h2 className="mt-1 text-xl font-semibold text-[#141416]">Frequently asked questions</h2>
          <div className="mt-6 grid border-l border-t border-[#d5d2ca] md:grid-cols-2">
            {FAQS.map((item) => (
              <div key={item.q} className="border-b border-r border-[#d5d2ca] bg-[#f3f2ee] p-5">
                <h3 className="text-sm font-semibold text-[#141416]">{item.q}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4f4d47]">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#d5d2ca] bg-[#eae8e2] py-6 font-mono text-[11px] text-[#595650]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6">
          <span>WAVEDOCK v1.5.4 · WINDOWS &amp; LINUX · DESHAN FERNANDO</span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 uppercase">
            <Link href="/guides" className="hover:text-[#141416]">
              Guides
            </Link>
            <Link href="/about" className="hover:text-[#141416]">
              About
            </Link>
            <Link href="/privacy" className="hover:text-[#141416]">
              Privacy
            </Link>
            <Link href="/contact" className="hover:text-[#141416]">
              Contact
            </Link>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-[#141416]">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
