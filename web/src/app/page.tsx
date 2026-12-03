import React from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  BatteryCharging,
  Bluetooth,
  CheckCircle2,
  Cpu,
  EyeOff,
  Folder,
  Github,
  Headphones,
  HelpCircle,
  Info,
  Laptop,
  Layers,
  Mail,
  Mic,
  Monitor,
  Music2,
  Package,
  Radio,
  Shield,
  ShieldAlert,
  Sliders,
  Sparkles,
  Split,
  Tag,
  Terminal,
} from "lucide-react";
import DynamicIslandDemo from "@/components/DynamicIslandDemo";
import CopyShaButton from "@/components/CopyShaButton";
import DownloadButton from "@/components/DownloadButton";

const INSTALLER_URL =
  "https://github.com/deshanFdo/bluetooth-AUX/releases/download/v1.3.3/WaveDock-1.3.3.exe";
const DEB_URL =
  "https://github.com/deshanFdo/bluetooth-AUX/releases/download/v1.3.3/wavedock_1.3.3_amd64.deb";
const TAR_LINUX_URL =
  "https://github.com/deshanFdo/bluetooth-AUX/releases/download/v1.3.3/WaveDock-linux-x64.tar.gz";
const GITHUB_URL = "https://github.com/deshanFdo/bluetooth-AUX";
const SHA256_SETUP =
  "1B6C498C51E57120BEC5C983E44AD77CEA3107B413F7790110A05E9169DA7EB0";
const SHA256_DEB =
  "B7E495AE053F2F9B8541A131B9D7782D9B8387F6DFF16CD7CBDD0E7D27CC48C0";
const SHA256_TAR_LINUX =
  "5F5C7C0AC05D8369CCCAD5817A9F349FE47727991F6E2E6F96D9D1B8B50622C2";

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
    a: "WaveDock Linux v1.3.3 uses Avalonia (.NET 8 self-contained linux-x64), PipeWire/PulseAudio (pactl + module-loopback), MPRIS2 over D-Bus (gdbus), and BlueZ org.bluez.Battery1 / UPower. X11 docks cleanly at the top edge; GNOME Wayland shows the top-center capsule and full tray icon.",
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
      softwareVersion: "1.3.3",
      fileSize: "36.3MB (Linux) / 74.5MB (Windows)",
      isAccessibleForFree: true,
      license: GITHUB_URL,
      screenshot: "https://audio-switch.vercel.app/opengraph-image",
      releaseNotes: "https://github.com/deshanFdo/bluetooth-AUX/releases/tag/v1.3.3",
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
          text: "Run WaveDock-1.3.3.exe on Windows 10/11 or install wavedock_1.3.3_amd64.deb on Ubuntu/Debian.",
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
    <div className="min-h-screen overflow-x-hidden bg-[#050507] text-[#f4f4f6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c"),
        }}
      />
      {/* Minimal Top Bar */}
      <header className="border-b border-white/[0.07]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04]">
              <Headphones className="h-3.5 w-3.5 text-emerald-400" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-white">WaveDock</span>
            <span className="rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10.5px] text-neutral-400">
              v1.3.3
            </span>
          </div>

          <div className="flex items-center gap-5 text-xs text-neutral-400">
            <a
              href="#how-it-works"
              className="hidden items-center gap-1.5 transition hover:text-white sm:inline-flex"
            >
              <Sliders className="h-3.5 w-3.5" />
              Capabilities
            </a>
            <a
              href="#install"
              className="hidden items-center gap-1.5 transition hover:text-white sm:inline-flex"
            >
              <Package className="h-3.5 w-3.5" />
              Install
            </a>
            <Link
              href="/guides"
              className="hidden items-center gap-1.5 transition hover:text-white sm:inline-flex"
            >
              Guides
            </Link>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 transition hover:text-white sm:inline-flex"
            >
              <Github className="h-3.5 w-3.5" />
              GitHub
            </a>
            <a
              href={INSTALLER_URL}
              download="WaveDock-1.3.3.exe"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black transition hover:bg-neutral-200"
            >
              <ArrowDownToLine className="h-3.5 w-3.5" />
              Download
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-24 pt-14 md:pt-20">
        {/* Centered Editorial Hero */}
        <section className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 font-mono text-xs tracking-wide text-neutral-400">
            <Laptop className="h-3.5 w-3.5 text-neutral-500" />
            WINDOWS 10/11 &amp; UBUNTU / DEBIAN LINUX (x64) · SELF-CONTAINED
          </p>

          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.035em] text-white sm:text-5xl md:text-[3.1rem] md:leading-[1.08]">
            Still unplugging your 3.5mm AUX cable just to hear an already-connected Bluetooth headset?
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-[15.5px] leading-relaxed text-neutral-400">
            Don&apos;t. Switch outputs &amp; mics from the top edge in one click, split music onto
            AUX while Discord stays on Bluetooth, follow live synced lyrics, and watch the top line
            react outward to your song&apos;s sound on Windows and Ubuntu/Debian Linux.
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <DownloadButton
              href={INSTALLER_URL}
              filename="WaveDock-1.3.3.exe"
              label="Download for Windows"
              sizeBadge="74.5 MB"
            />

            <a
              href={DEB_URL}
              download="wavedock_1.3.3_amd64.deb"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-5 py-3 text-sm font-medium text-emerald-200 transition hover:border-emerald-400/60 hover:bg-emerald-400/20 hover:text-white"
            >
              <Terminal className="h-4 w-4 text-emerald-400" />
              Ubuntu / Debian .deb
              <span className="font-mono text-xs text-emerald-300/80">36.3 MB</span>
            </a>

            <a
              href={TAR_LINUX_URL}
              download="WaveDock-linux-x64.tar.gz"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-3 text-sm font-medium text-neutral-200 transition hover:border-white/30 hover:text-white"
            >
              <Package className="h-4 w-4 text-neutral-400" />
              Linux .tar.gz
            </a>
          </div>

          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-neutral-500">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400/80" />
            Runtime bundled (.NET 8) — no extra dependencies. Clean one-click &amp; apt purge removal.
          </p>
        </section>

        {/* Live Desktop Stage */}
        <section className="mx-auto mt-12 max-w-3xl">
          <DynamicIslandDemo />
        </section>

        {/* Clean 6-Capability Engineering Grid */}
        <section id="how-it-works" className="mt-24 border-t border-white/[0.08] pt-14">
          <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-500">
                <Headphones className="h-3.5 w-3.5 text-emerald-400" />
                <Bluetooth className="h-3.5 w-3.5 text-blue-400" />
                <span>01 / ZERO-UNPLUG ROUTING</span>
              </div>
              <h2 className="mt-2.5 text-base font-semibold text-white">
                Instant AUX, BT &amp; Mic switching
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                Uses native Windows Core Audio COM (<code className="text-neutral-300">IPolicyConfig</code>)
                or Linux PipeWire / PulseAudio (<code className="text-neutral-300">pactl</code>) for
                instant output and mic switching — so you never pull your 3.5mm plug again.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-500">
                <Split className="h-3.5 w-3.5 text-cyan-400" />
                <Mic className="h-3.5 w-3.5 text-purple-400" />
                <span>02 / PER-APP SPLIT AUDIO</span>
              </div>
              <h2 className="mt-2.5 text-base font-semibold text-white">
                Songs on AUX, Discord on headset
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                Inside the <strong className="font-medium text-neutral-200">Apps</strong> tab, one
                click splits Spotify or browsers to wired AUX while routing Discord, Teams, or Zoom
                voice and mic to Bluetooth (<code className="text-neutral-300">AudioPolicyConfig</code> / PipeWire).
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-500">
                <Radio className="h-3.5 w-3.5 text-cyan-400" />
                <span>03 / MULTI-OUTPUT MIRROR</span>
              </div>
              <h2 className="mt-2.5 text-base font-semibold text-white">
                Play AUX + Bluetooth in sync
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                Mirrors primary audio via user-mode WASAPI loopback or PipeWire{" "}
                <code className="text-neutral-300">module-loopback</code> with a{" "}
                <code className="text-neutral-300">0–350 ms</code> delay slider (170 ms default)
                to match Bluetooth latency.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-500">
                <Music2 className="h-3.5 w-3.5 text-green-400" />
                <EyeOff className="h-3.5 w-3.5 text-emerald-400" />
                <span>04 / SPOTIFY &amp; YT MUSIC TRAY</span>
              </div>
              <h2 className="mt-2.5 text-base font-semibold text-white">
                Spotify, YT Music &amp; Synced Lyrics
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                Switch players with single-player lock (never playing both together), resume
                YouTube Music from history, tuck windows into Hidden Icons, and open live synced
                LRCLIB lyrics inside the card.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-500">
                <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" />
                <span>05 / CONNECTED BATTERIES</span>
              </div>
              <h2 className="mt-2.5 text-base font-semibold text-white">
                Live headset &amp; system rings
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                Drag across the capsule to inspect laptop charge, RAM, CPU, clock, and connected-only
                Bluetooth headset battery levels via PnP or{" "}
                <code className="text-neutral-300">org.bluez.Battery1</code>.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-500">
                <Cpu className="h-3.5 w-3.5 text-blue-400" />
                <span>06 / PERSISTENT &amp; ~0% IDLE</span>
              </div>
              <h2 className="mt-2.5 text-base font-semibold text-white">
                Audio-reactive glow &amp; auto-update
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                Expands from center to both sides with live audio in your album art&apos;s color
                while playing, parks at ~0% CPU when paused, and checks/installs signed GitHub
                releases in one click.
              </p>
            </div>
          </div>
        </section>

        {/* Specs & Install Sheet */}
        <section
          id="install"
          className="mt-20 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0a0c10] p-5 sm:p-8"
        >
          <div className="grid gap-8 md:grid-cols-2">
            <div className="min-w-0">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                <Layers className="h-4 w-4 text-neutral-400" />
                Install on Windows &amp; Ubuntu / Debian
              </h2>
              <ol className="mt-4 space-y-3.5 text-sm text-neutral-300">
                <li className="flex items-start gap-2.5">
                  <ArrowDownToLine className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                  <span>
                    <strong className="font-medium text-white">Windows (v1.3.3):</strong> Download{" "}
                    <a
                      href={INSTALLER_URL}
                      download="WaveDock-1.3.3.exe"
                      className="break-words underline decoration-white/30 underline-offset-4 hover:text-white"
                    >
                      WaveDock-1.3.3.exe
                    </a>
                    , choose <strong className="font-medium text-white">More info → Run anyway</strong>{" "}
                    if SmartScreen prompts, and click Install.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    <strong className="font-medium text-white">Ubuntu / Debian Linux (v1.3.3):</strong>{" "}
                    Download{" "}
                    <a
                      href={DEB_URL}
                      download="wavedock_1.3.3_amd64.deb"
                      className="break-words underline decoration-white/30 underline-offset-4 hover:text-white"
                    >
                      wavedock_1.3.3_amd64.deb
                    </a>{" "}
                    and run{" "}
                    <code className="break-all rounded bg-white/[0.06] px-1.5 py-0.5 text-xs text-emerald-300">
                      sudo apt install ./wavedock_1.3.3_amd64.deb
                    </code>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                  <span>
                    <strong className="font-medium text-white">Generic Linux Tarball:</strong> Extract{" "}
                    <a
                      href={TAR_LINUX_URL}
                      download="WaveDock-linux-x64.tar.gz"
                      className="break-words underline decoration-white/30 underline-offset-4 hover:text-white"
                    >
                      WaveDock-linux-x64.tar.gz
                    </a>{" "}
                    and run <code className="text-neutral-200">./install.sh</code> (no sudo).
                  </span>
                </li>
              </ol>
            </div>

            <div className="flex min-w-0 flex-col justify-between gap-4 border-t border-white/[0.07] pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
              <dl className="grid grid-cols-1 gap-y-3 text-xs sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-x-4">
                <dt className="flex items-center gap-1.5 text-neutral-500">
                  <Folder className="h-3.5 w-3.5" />
                  Install paths
                </dt>
                <dd className="min-w-0 break-all font-mono text-neutral-200">
                  %LocalAppData%\Programs\WaveDock · /usr/lib/wavedock
                </dd>
                <dt className="flex items-center gap-1.5 text-neutral-500">
                  <Monitor className="h-3.5 w-3.5" />
                  Architectures
                </dt>
                <dd className="min-w-0 text-neutral-200">
                  Windows 10/11 (x64) · Ubuntu / Debian (amd64)
                </dd>
                <dt className="flex items-center gap-1.5 text-neutral-500">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Clean uninstall
                </dt>
                <dd className="min-w-0 font-mono text-neutral-200">
                  Installed Apps · sudo apt purge wavedock
                </dd>
                <dt className="flex items-center gap-1.5 text-neutral-500">
                  <Tag className="h-3.5 w-3.5" />
                  License / Cost
                </dt>
                <dd className="min-w-0 text-neutral-200">Free · Open Source</dd>
              </dl>

              <div className="space-y-2.5">
                <div className="min-w-0 rounded-xl border border-white/[0.08] bg-black/50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                      <Terminal className="h-3 w-3" />
                      SHA-256 (Windows v1.3.3 EXE)
                    </span>
                    <CopyShaButton value={SHA256_SETUP} />
                  </div>
                  <p className="mt-1.5 break-all font-mono text-[11px] text-neutral-300">
                    {SHA256_SETUP}
                  </p>
                </div>

                <div className="min-w-0 rounded-xl border border-white/[0.08] bg-black/50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                      <Terminal className="h-3 w-3 text-emerald-400" />
                      SHA-256 (Ubuntu / Debian v1.3.3 .deb)
                    </span>
                    <CopyShaButton value={SHA256_DEB} />
                  </div>
                  <p className="mt-1.5 break-all font-mono text-[11px] text-neutral-300">
                    {SHA256_DEB}
                  </p>
                </div>

                <div className="min-w-0 rounded-xl border border-white/[0.08] bg-black/50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                      <Terminal className="h-3 w-3 text-cyan-400" />
                      SHA-256 (Linux v1.3.3 .tar.gz)
                    </span>
                    <CopyShaButton value={SHA256_TAR_LINUX} />
                  </div>
                  <p className="mt-1.5 break-all font-mono text-[11px] text-neutral-300">
                    {SHA256_TAR_LINUX}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Concise FAQ */}
        <section id="faq" className="mt-16 border-t border-white/[0.08] pt-12">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <HelpCircle className="h-4 w-4 text-neutral-400" />
            Frequently asked questions
          </h2>
          <div className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2">
            {FAQS.map((item) => (
              <div key={item.q}>
                <h3 className="text-sm font-medium text-neutral-100">{item.q}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.07] py-6 text-center text-xs text-neutral-500">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6">
          <span>WaveDock v1.3.3 · Windows &amp; Ubuntu/Debian Linux · Deshan Fernando</span>
          <Link href="/guides" className="inline-flex items-center gap-1 hover:text-neutral-300">
            Guides
          </Link>
          <Link href="/guides/switch-aux-bluetooth-without-unplugging" className="hover:text-neutral-300">
            AUX ↔ BT Fix
          </Link>
          <Link href="/guides/play-music-on-speakers-discord-on-headset" className="hover:text-neutral-300">
            Split Audio
          </Link>
          <Link href="/about" className="inline-flex items-center gap-1 hover:text-neutral-300">
            <Info className="h-3 w-3" />
            About
          </Link>
          <Link href="/privacy" className="inline-flex items-center gap-1 hover:text-neutral-300">
            <Shield className="h-3 w-3" />
            Privacy
          </Link>
          <Link href="/contact" className="inline-flex items-center gap-1 hover:text-neutral-300">
            <Mail className="h-3 w-3" />
            Contact
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-neutral-300"
          >
            <Github className="h-3 w-3" />
            GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
