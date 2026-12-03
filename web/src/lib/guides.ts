export interface GuideStep {
  name: string;
  text: string;
}

export interface GuideFaq {
  q: string;
  a: string;
}

export interface SeoGuide {
  slug: string;
  eyebrow: string;
  title: string;
  metaTitle: string;
  description: string;
  keywords: string[];
  problemSummary: string;
  howItWorks: string;
  steps: GuideStep[];
  faqs: GuideFaq[];
}

export const SITE_URL = "https://audio-switch.vercel.app";
export const WIN_DOWNLOAD_URL = `${SITE_URL}/download`;
export const DEB_DOWNLOAD_URL = `${SITE_URL}/download-deb`;
export const LINUX_TAR_URL = `${SITE_URL}/download-linux`;
export const REPO_URL = "https://github.com/deshanFdo/bluetooth-AUX";

export const GUIDES: SeoGuide[] = [
  {
    slug: "switch-aux-bluetooth-without-unplugging",
    eyebrow: "GUIDE 01 · ZERO-UNPLUG SWITCHING",
    title:
      "How to Switch Between 3.5mm AUX and Bluetooth Headphones Without Unplugging on Windows 10/11 & Linux",
    metaTitle:
      "Switch Between AUX and Bluetooth Headphones Without Unplugging (Free Tool)",
    description:
      "Stop physically unplugging your 3.5mm AUX cable just to hear an already-connected Bluetooth headset. Switch outputs and mics from a free top-edge Dynamic Island on Windows 10/11 and Ubuntu/Debian Linux.",
    keywords: [
      "switch between aux and bluetooth headphones windows 11 without unplugging",
      "how to use bluetooth headphones without unplugging aux cable",
      "switch wired headphones and bluetooth windows 10 shortcut",
      "ubuntu pipewire switch aux and bluetooth audio",
      "free windows audio switcher taskbar top edge",
    ],
    problemSummary:
      "On most laptops, plugging speakers or wired earbuds into the 3.5mm Realtek AUX jack locks Windows or Linux onto that jack even after your Bluetooth headset connects. Every time you want to swap, you reach behind the laptop or dig three menus deep into Sound Settings.",
    howItWorks:
      "WaveDock puts a subtle resting line at the top edge of your screen (~0% idle CPU). Hover to reveal the compact pill, or click once to swap default playback and microphone endpoints in under 1 ms via Windows Core Audio COM (IPolicyConfig) or PipeWire pactl — while optionally muting the idle device automatically.",
    steps: [
      {
        name: "Download and launch WaveDock (free, no runtime setup)",
        text: "Install WaveDock-1.4.0.exe on Windows 10/11 (or wavedock_1.4.0_amd64.deb on Ubuntu/Debian). No .NET runtime or virtual audio driver install is needed.",
      },
      {
        name: "Hover the top-center edge of your screen",
        text: "Move your cursor to the thin glowing line at the top center of your display to reveal the Dynamic Island capsule, or click to open the full switcher.",
      },
      {
        name: "Toggle Bluetooth, AUX, or Swap in one click",
        text: "Click Bluetooth (or use Swap) to switch default output and mic immediately without touching the 3.5mm plug. WaveDock can auto-mute your idle AUX output so sound never leaks.",
      },
    ],
    faqs: [
      {
        q: "Does this install virtual audio cables or kernel drivers?",
        a: "No. WaveDock switches Windows endpoints using native Win32 Core Audio COM (IPolicyConfig) and Ubuntu/Debian endpoints via PipeWire/PulseAudio (pactl).",
      },
      {
        q: "Why does WaveDock use almost zero CPU while waiting?",
        a: "When the island rests as a thin top bar and music is paused, all timers and background audio meters stop completely.",
      },
    ],
  },
  {
    slug: "play-music-on-speakers-discord-on-headset",
    eyebrow: "GUIDE 02 · PER-APP SPLIT AUDIO",
    title:
      "How to Play Spotify on AUX/Speakers While Keeping Discord Calls on Your Bluetooth Headset",
    metaTitle:
      "Play Spotify on Speakers & Discord on Bluetooth Headset (Free Windows/Linux Fix)",
    description:
      "Split audio per app for free on Windows 11 and Ubuntu Linux: route Spotify, Chrome, or YouTube Music to your 3.5mm AUX speakers while Discord, Teams, or Zoom voice and mic stay isolated on your Bluetooth headset.",
    keywords: [
      "play spotify on speakers and discord on headphones windows 11",
      "route different apps to different audio devices windows 11 free",
      "per app audio routing bluetooth and aux",
      "music on aux discord on bluetooth headset",
      "pipewire split audio per app ubuntu",
    ],
    problemSummary:
      "Windows and Linux normally send every app to a single default output. If you want background music playing on room speakers (AUX) without mixing into your Bluetooth headset during a Discord, Teams, or Zoom call, digging into Volume Mixer resets after restarts.",
    howItWorks:
      "Open the Apps sub-tab inside WaveDock and click Dual Split (Music -> AUX + Calls -> Bluetooth), or pick endpoints per running app. On Windows, WaveDock applies IAudioPolicyConfigFactory across the app's entire child process tree (important for Electron apps like Discord and Spotify); on Linux, it moves live PipeWire sink-inputs and source-outputs via pactl.",
    steps: [
      {
        name: "Open WaveDock and select the Apps tab",
        text: "Click the top-edge island on the Audio page and switch from Outputs to the Apps sub-tab.",
      },
      {
        name: "Click Dual Split or pick app endpoints",
        text: "Use the one-click Dual Split preset to send music apps and browsers to wired AUX while keeping Discord, Teams, or Zoom on Bluetooth.",
      },
      {
        name: "Keep your Bluetooth microphone active for calls",
        text: "Pin your communication app's capture mic to Bluetooth simultaneously so call teammates never hear your room speakers.",
      },
    ],
    faqs: [
      {
        q: "Does splitting Discord or Spotify work for multi-process Electron apps and browsers?",
        a: "Yes. WaveDock propagates audio policy across all related worker PIDs for Spotify, Discord, Brave, Chrome, and Edge.",
      },
      {
        q: "Can I reset every app back to the system default device in one click?",
        a: "Yes. Click Reset in the Apps tab (or exit/uninstall cleanly) to restore Windows default per-app routing immediately.",
      },
    ],
  },
  {
    slug: "play-bluetooth-and-wired-headphones-together",
    eyebrow: "GUIDE 03 · DUAL OUTPUT & SYNC DELAY",
    title:
      "How to Play Audio on Bluetooth Headphones and Wired AUX Simultaneously Without Echo",
    metaTitle:
      "Play Audio on Bluetooth & Wired Headphones at the Same Time Without Echo",
    description:
      "Listen on wired 3.5mm AUX speakers/headphones and a Bluetooth headset simultaneously with a 0-350 ms sync delay slider so Bluetooth wireless lag doesn't cause echo on Windows 11 and Linux.",
    keywords: [
      "play audio on bluetooth and wired headphones at the same time windows 11",
      "use two headphones at once windows 11 free without echo",
      "bluetooth and aux dual output sync delay",
      "fix echo when playing wired and bluetooth speakers together",
      "wasapi loopback audio delay mirror",
    ],
    problemSummary:
      "Enabling 'Stereo Mix' or basic dual-output tools lets two devices play together, but Bluetooth A2DP introduces ~150-220 ms of wireless latency while 3.5mm AUX is instant — producing an annoying slap-back echo in the same room.",
    howItWorks:
      "WaveDock's Multi-Output Mirror captures your primary playback via user-mode WASAPI loopback and buffers checked secondary outputs through a real-time circular FIFO delay line (0-350 ms, 170 ms default). Wired AUX simply waits for the wireless headset so both play in tight acoustic lock. Linux uses PipeWire module-loopback with tunable latency_msec.",
    steps: [
      {
        name: "Keep your primary output active",
        text: "Leave either your Bluetooth headset or wired AUX selected as the primary playback device in WaveDock.",
      },
      {
        name: "Check a second output under Multi-Output Mirror",
        text: "Expand the Audio island, open the Multi-Output Mirror list, and check the extra speaker or headphone you want active simultaneously.",
      },
      {
        name: "Dial out echo with the Sync Delay slider",
        text: "Adjust the 0-350 ms slider (170 ms works well for most Bluetooth headsets) until wired AUX and Bluetooth play cleanly in unison.",
      },
    ],
    faqs: [
      {
        q: "Why shouldn't I use Windows Stereo Mix for dual output?",
        a: "Stereo Mix depends on Realtek driver support, often stays disabled by default, and provides no millisecond delay slider to align wired AUX with Bluetooth A2DP latency.",
      },
      {
        q: "Does Multi-Output Mirror stop consuming CPU when turned off?",
        a: "Yes. Turning mirroring off disposes the loopback capture client immediately and drops background mirror CPU back to zero.",
      },
    ],
  },
  {
    slug: "spotify-youtube-music-switcher-synced-lyrics",
    eyebrow: "GUIDE 04 · MEDIA, SYNCED LYRICS & GLOW",
    title:
      "One-Tap Spotify & YouTube Music Switcher with Synced Lyrics and Hidden Tray on Windows 11",
    metaTitle:
      "Spotify & YouTube Music Switcher + Synced Lyrics Widget for Windows 11 (Free)",
    description:
      "Switch cleanly between Spotify and YouTube Music without both playing at once, auto-resume your latest YT Music track from browser history, tuck windows off your taskbar, and open live synced LRCLIB lyrics inside a top-edge Dynamic Island.",
    keywords: [
      "spotify dynamic island windows 11 free",
      "floating synced lyrics widget spotify youtube music windows 11",
      "youtube music hidden system tray windows 11",
      "switch between spotify and youtube music automatically",
      "hide spotify to system tray windows 11",
    ],
    problemSummary:
      "Having both Spotify and YouTube Music on Windows leads to overlapping playback when media keys trigger the wrong player, cluttered taskbar windows, and switching away from a YouTube Music screen just to read lyrics.",
    howItWorks:
      "Slide to WaveDock's Media island to switch between Spotify and YouTube Music in one tap: WaveDock pauses competing sessions strictly (eliminating shell media-key broadcasts so both never play together), resumes your latest YT Music track via Chromium watch history, tucks windows into Hidden Icons (^), renders inline time-synced LRCLIB lyrics, and pulses the resting top bar outward to sound in your song's album-art color.",
    steps: [
      {
        name: "Slide to the Media island (or hover pill)",
        text: "Click and drag the WaveDock pill/deck horizontally to reach the Media card, then choose Spotify or YT Music.",
      },
      {
        name: "Press Play — even if the app is closed",
        text: "WaveDock pauses the competing service automatically, launches Spotify or YouTube Music (resuming your recent YT Music watch URL if idle), and hides app windows off your taskbar.",
      },
      {
        name: "Click Lyrics inside the Media card",
        text: "Toggle inline synced lyrics anytime without leaving your active workspace. While music plays and you collapse WaveDock, the top resting line expands outward with live sound in your track's album-art color.",
      },
    ],
    faqs: [
      {
        q: "Does the Lyrics button require Spotify Premium or an API key?",
        a: "No. WaveDock looks up synced LRC lyrics on demand via keyless LRCLIB only when you click Lyrics, keeping idle network usage at zero.",
      },
      {
        q: "Can WaveDock update itself when new releases ship?",
        a: "Yes. Open Customize (gear icon) -> Check (or click the green home Update pill when shown) on Windows non-Store builds to download SHA-256 verified updates automatically.",
      },
    ],
  },
];

export function getGuideBySlug(slug: string): SeoGuide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
