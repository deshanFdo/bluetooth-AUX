import React from "react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About — WaveDock",
  description:
    "Architecture and design behind WaveDock for Windows 10/11 (.NET 8 WPF + Core Audio COM) and Ubuntu/Debian Linux (.NET 8 Avalonia + PipeWire).",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#f3f2ee] text-[#141416]">
      <main className="mx-auto max-w-3xl px-6 py-16">
        <Link href="/" className="font-mono text-xs uppercase tracking-wider text-[#66645e] hover:text-[#141416]">
          ← WAVEDOCK / HOME
        </Link>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-[#ff4d29]">
          ARCHITECTURE · HARDWARE AUDIO DOCK
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#141416]">About WaveDock</h1>

        <div className="mt-8 border border-[#d5d2ca] bg-[#eae8e2] p-6 space-y-4">
          <p className="text-sm leading-relaxed text-[#2d2c29]">
            WaveDock was created by Deshan Fernando to solve a daily annoyance across Windows and Linux
            laptops: switching rapidly between wired 3.5mm AUX headphones, Bluetooth headsets, laptop
            speakers, and microphones — or splitting music onto AUX while voice calls stay on
            Bluetooth — without digging through system settings.
          </p>
          <p className="border-t border-[#d5d2ca] pt-4 text-sm leading-relaxed text-[#4f4d47]">
            On <strong className="font-semibold text-[#141416]">Windows 10 / 11</strong> (.NET 8 WPF),
            WaveDock uses Win32 Core Audio COM (<code className="font-mono text-xs text-[#141416]">IMMDeviceEnumerator</code>,{" "}
            <code className="font-mono text-xs text-[#141416]">IPolicyConfig</code>, and <code className="font-mono text-xs text-[#141416]">AudioPolicyConfig</code>),
            user-mode WASAPI loopback with a 0–350 ms FIFO delay compensator, Windows SMTC + Hidden Tray
            hosting for Spotify &amp; YouTube Music, and PnP{" "}
            <code className="font-mono text-xs text-[#141416]">DEVPKEY_Device_ContainerId</code> Bluetooth battery lookup.
          </p>
          <p className="border-t border-[#d5d2ca] pt-4 text-sm leading-relaxed text-[#4f4d47]">
            On <strong className="font-semibold text-[#141416]">Ubuntu / Debian Linux</strong> (.NET 8
            Avalonia), it drives PipeWire / PulseAudio (<code className="font-mono text-xs text-[#141416]">pactl</code>,{" "}
            <code className="font-mono text-xs text-[#141416]">module-loopback</code>, and <code className="font-mono text-xs text-[#141416]">sink-inputs</code>),
            controls Spotify &amp; YouTube Music over <code className="font-mono text-xs text-[#141416]">MPRIS2</code>,
            and reads connected-only headset batteries via <code className="font-mono text-xs text-[#141416]">org.bluez.Battery1</code>{" "}
            and UPower.
          </p>
          <p className="border-t border-[#d5d2ca] pt-4 text-sm leading-relaxed text-[#4f4d47]">
            At rest, background peak meters, timers, and polling loops stop completely — staying unobtrusive
            at ~0% idle CPU, with clean one-click uninstall anytime via Windows Installed Apps or{" "}
            <code className="font-mono text-xs text-[#141416]">sudo apt purge wavedock</code>. Full source is published openly on{" "}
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
