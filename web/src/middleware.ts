import { NextRequest, NextResponse } from "next/server";

const KNOWN_HTML_PATHS = new Set([
  "/",
  "/guides",
  "/guides/switch-aux-bluetooth-without-unplugging",
  "/guides/play-music-on-speakers-discord-on-headset",
  "/guides/play-bluetooth-and-wired-headphones-together",
  "/guides/spotify-youtube-music-switcher-synced-lyrics",
  "/about",
  "/contact",
  "/privacy",
]);
const PUBLIC_PASSTHROUGH_PATHS = new Set([
  "/robots.txt",
  "/sitemap.xml",
  "/llms.txt",
  "/llms-full.txt",
  "/opengraph-image",
  "/download",
  "/portable",
  "/download-deb",
  "/download-linux",
  "/a8f4d9c2e1b7403892c5f1a6e3d8b402.txt",
]);

const HOME_MARKDOWN = `# WaveDock — Tactile Top-Edge Audio & Media Dock (v1.5.5)

Still unplugging your 3.5mm AUX cable just to hear an already-connected Bluetooth headset? Don't. Switch from the top edge in one click — plus live custom Surface Themes & Signal Accents, hardware-reactive audio wave & volume HUD sync, per-app Dual Split audio, Spotify/YT Music handoff, inline synced lyrics, draggable song timeline scrubbing, and one-click Windows updates.

- **Homepage:** https://audio-switch.vercel.app
- **Windows Download (\`v1.5.5\`, 74.5 MB, Self-Contained):** https://audio-switch.vercel.app/download
- **Ubuntu / Debian \`.deb\` (\`v1.5.5\`, 36.3 MB):** https://audio-switch.vercel.app/download-deb
- **Linux \`.tar.gz\` (\`v1.5.5\`, 36.3 MB):** https://audio-switch.vercel.app/download-linux
- **Source Code (GitHub):** https://github.com/deshanFdo/bluetooth-AUX
- **Machine-Readable Summary:** https://audio-switch.vercel.app/llms.txt

## Highlights
- **01 / Zero-Unplug Switching & Split Audio:** Switches default outputs & mics via Core Audio COM (\`IPolicyConfig\`) or Linux PipeWire (\`pactl\`), splits apps cleanly (Music -> AUX, Discord -> BT), and mirrors audio with 0–350 ms delay.
- **02 / Spotify & YouTube Music + Hidden Tray:** 1-tap switching with pause handoff, auto-launch on Play, Windows Hidden Icons, and Linux MPRIS2.
- **03 / Persistent Top-Edge Island & Clean Uninstall:** Always-on-top capsule at ~0% idle CPU and clean zero-leftover removal (\`Installed Apps\` / \`apt purge wavedock\`).
`;

function markdownForPath(pathname: string): string {
  if (pathname.startsWith("/guides")) {
    return `# WaveDock Troubleshooting Guides\n\n- Switch AUX & Bluetooth without unplugging: https://audio-switch.vercel.app/guides/switch-aux-bluetooth-without-unplugging\n- Play Spotify on speakers & Discord on headset: https://audio-switch.vercel.app/guides/play-music-on-speakers-discord-on-headset\n- Play Bluetooth & wired headphones simultaneously without echo: https://audio-switch.vercel.app/guides/play-bluetooth-and-wired-headphones-together\n- Spotify & YT Music switcher + synced lyrics: https://audio-switch.vercel.app/guides/spotify-youtube-music-switcher-synced-lyrics\n\nDownload free: https://audio-switch.vercel.app/download\n`;
  }
  if (pathname === "/about") {
    return `# About WaveDock\n\nWaveDock is a free, open-source Windows 10/11 (.NET 8 WPF) & Ubuntu/Debian Linux (.NET 8 Avalonia + PipeWire) Dynamic Island desktop utility built by Deshan Fernando.\n\n- Source: https://github.com/deshanFdo/bluetooth-AUX\n- Windows: https://audio-switch.vercel.app/download\n- Ubuntu / Debian: https://audio-switch.vercel.app/download-deb\n- Technical reference: https://audio-switch.vercel.app/llms-full.txt\n`;
  }
  if (pathname === "/privacy") {
    return `# Privacy — WaveDock\n\nWaveDock runs 100% locally offline with zero analytics or telemetry. Settings stay locally on your device and are removed cleanly on uninstall.\n\n- Homepage: https://audio-switch.vercel.app\n- Source audit: https://github.com/deshanFdo/bluetooth-AUX\n`;
  }
  if (pathname === "/contact") {
    return `# Contact & Support — WaveDock\n\n- GitHub Issues & Source: https://github.com/deshanFdo/bluetooth-AUX/issues\n- Maintainer: Deshan Fernando\n- Diagnostics: WaveDock.exe --diag (Windows) / WaveDock --diag (Linux)\n`;
  }
  return HOME_MARKDOWN;
}

function sanitizePathForText(pathname: string): string {
  return pathname.replace(/[^a-zA-Z0-9/_.\-]/g, "").slice(0, 120) || "/";
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }
  const accept = (req.headers.get("accept") || "").toLowerCase();

  const mdIdx = accept.indexOf("text/markdown");
  const htmlIdx = accept.indexOf("text/html");
  const wantsMarkdown = mdIdx >= 0 && (htmlIdx < 0 || mdIdx < htmlIdx);

  if (wantsMarkdown && !PUBLIC_PASSTHROUGH_PATHS.has(pathname)) {
    if (KNOWN_HTML_PATHS.has(pathname)) {
      return new NextResponse(markdownForPath(pathname), {
        status: 200,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "DENY",
          Vary: "Accept",
        },
      });
    }

    const safePath = sanitizePathForText(pathname);
    return new NextResponse(
      `# 404 Not Found\n\nNo resource exists at \`${safePath}\` on audio-switch.vercel.app.\n\n- Homepage: https://audio-switch.vercel.app\n- Sitemap: https://audio-switch.vercel.app/sitemap.xml\n- Agent documentation: https://audio-switch.vercel.app/llms.txt\n`,
      {
        status: 404,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "DENY",
          Vary: "Accept",
        },
      }
    );
  }

  const res = NextResponse.next();
  res.headers.set("Vary", "Accept");
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api/|favicon.ico).*)"],
};
