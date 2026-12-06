import React from "react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact & Support — WaveDock",
  description:
    "Contact WaveDock maintainer Deshan Fernando, report Windows or Linux audio bugs, or open feature requests on GitHub.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#f3f2ee] text-[#141416]">
      <main className="mx-auto max-w-3xl px-6 py-16">
        <Link href="/" className="font-mono text-xs uppercase tracking-wider text-[#66645e] hover:text-[#141416]">
          ← WAVEDOCK / HOME
        </Link>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-[#ff4d29]">
          MAINTAINER · ISSUE TRACKER
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#141416]">Contact &amp; Support</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#4f4d47]">
          WaveDock is maintained by Deshan Fernando. For bug reports, Bluetooth headset battery
          compatibility logs, multi-output sync delay feedback, or feature requests, reach out using
          any of the channels below.
        </p>
        <div className="mt-6 border border-[#d5d2ca] bg-[#eae8e2] text-sm">
          <div className="border-b border-[#d5d2ca] p-5">
            <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#66645e]">
              GitHub Issues &amp; Source
            </p>
            <a
              href="https://github.com/deshanFdo/bluetooth-AUX/issues"
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block font-medium text-[#141416] underline decoration-[#9e9b93] underline-offset-4 hover:decoration-[#ff4d29]"
            >
              github.com/deshanFdo/bluetooth-AUX/issues
            </a>
          </div>
          <div className="border-b border-[#d5d2ca] p-5">
            <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#66645e]">
              Maintainer Email
            </p>
            <a
              href="https://github.com/deshanFdo/bluetooth-AUX/issues"
              className="mt-1 inline-block font-medium text-[#141416] underline decoration-[#9e9b93] underline-offset-4 hover:decoration-[#ff4d29]"
            >
              github.com/deshanFdo/bluetooth-AUX/issues
            </a>
          </div>
          <div className="p-5">
            <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#66645e]">
              Diagnostic Output Commands
            </p>
            <p className="mt-1.5 font-mono text-xs text-[#141416]">
              Windows: WaveDock-1.5.1.exe --diag · Linux: WaveDock --diag
            </p>
            <p className="mt-1.5 text-xs text-[#595650]">
              Include output from <code className="font-mono text-[#141416]">--diag</code> when reporting
              device detection or Bluetooth battery read issues.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
