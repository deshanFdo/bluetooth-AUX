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
    <div className="min-h-screen bg-[#f3f2ee] text-[#141416]">
      <main className="mx-auto max-w-3xl px-6 py-16">
        <Link href="/" className="font-mono text-xs uppercase tracking-wider text-[#66645e] hover:text-[#141416]">
          ← WAVEDOCK / HOME
        </Link>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-[#ff4d29]">
          LOCAL EXECUTION · ZERO TELEMETRY
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#141416]">Privacy Policy</h1>
        <div className="mt-8 border border-[#d5d2ca] bg-[#eae8e2] p-6 space-y-4">
          <p className="text-sm leading-relaxed text-[#2d2c29]">
            WaveDock operates strictly offline on your local Windows or Ubuntu / Debian Linux
            machine. The desktop app does not contain telemetry SDKs, analytics trackers, crash-upload
            beacons, ads, or user accounts, and it never records or transmits microphone input, system
            audio streams, or media playback history over the network.
          </p>
          <p className="border-t border-[#d5d2ca] pt-4 text-sm leading-relaxed text-[#4f4d47]">
            Preferences are stored locally on your machine only. Multi-output audio mirroring processes
            audio buffers purely in memory to route them to your selected secondary output and discards
            frames immediately afterward. Uninstalling via Windows Installed Apps,{" "}
            <code className="font-mono text-xs text-[#141416]">sudo apt purge wavedock</code>, or{" "}
            <code className="font-mono text-xs text-[#141416]">--uninstall</code> removes all application files and local
            configuration cleanly.
          </p>
          <p className="border-t border-[#d5d2ca] pt-4 text-sm leading-relaxed text-[#4f4d47]">
            This website (<code className="font-mono text-xs text-[#141416]">audio-switch.vercel.app</code>) serves
            static documentation and direct download links without tracking cookies. Full source code
            is auditable anytime on{" "}
            <a
              href="https://github.com/deshanFdo/bluetooth-AUX"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#141416] underline decoration-[#9e9b93] underline-offset-4 hover:decoration-[#ff4d29]"
            >
              GitHub
            </a>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
