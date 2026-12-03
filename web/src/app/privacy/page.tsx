import React from "react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy — WaveDock",
  description:
    "WaveDock runs 100% locally offline on Windows and Ubuntu/Debian Linux with zero telemetry, zero analytics SDKs, and zero network accounts.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl bg-[#050507] px-6 py-16 text-[#f4f4f6]">
      <Link href="/" className="font-mono text-xs text-neutral-400 hover:text-white">
        ← WaveDock
      </Link>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-white">Privacy Policy</h1>
      <p className="mt-4 text-sm leading-relaxed text-neutral-300">
        WaveDock operates strictly offline on your local Windows or Ubuntu / Debian Linux
        machine. The desktop app does not contain telemetry SDKs, analytics trackers, crash-upload
        beacons, ads, or user accounts, and it never records or transmits microphone input, system
        audio streams, or media playback history over the network.
      </p>
      <p className="mt-4 text-sm leading-relaxed text-neutral-400">
        Preferences are stored locally on your machine only. Multi-output audio mirroring processes
        audio buffers purely in memory to route them to your selected secondary output and discards
        frames immediately afterward. Uninstalling via Windows Installed Apps,{" "}
        <code className="text-neutral-200">sudo apt purge wavedock</code>, or{" "}
        <code className="text-neutral-200">--uninstall</code> removes all application files and local
        configuration cleanly.
      </p>
      <p className="mt-4 text-sm leading-relaxed text-neutral-400">
        This website (<code className="text-neutral-200">audio-switch.vercel.app</code>) serves
        static documentation and direct download links without tracking cookies. Full source code
        is auditable anytime on{" "}
        <a
          href="https://github.com/deshanFdo/bluetooth-AUX"
          target="_blank"
          rel="noreferrer"
          className="text-white underline decoration-white/30 underline-offset-4"
        >
          GitHub
        </a>
        .
      </p>
    </main>
  );
}
