import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Headphones } from "lucide-react";
import { GUIDES, SITE_URL } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Guides — Fix AUX, Bluetooth, Split Audio & Lyrics on Windows & Linux",
  description:
    "Step-by-step free fixes for switching AUX and Bluetooth headphones without unplugging, splitting Spotify on speakers and Discord on headset, dual output without echo, and synced desktop lyrics.",
  alternates: { canonical: "/guides" },
};

const BREADCRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "WaveDock", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
  ],
};

export default function GuidesIndexPage() {
  return (
    <main className="mx-auto min-h-screen max-w-4xl bg-[#050507] px-6 py-16 text-[#f4f4f6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(BREADCRUMB_LD).replace(/</g, "\\u003c"),
        }}
      />

      <Link href="/" className="font-mono text-xs text-neutral-400 hover:text-white">
        ← WaveDock Home
      </Link>

      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-white">
        Troubleshooting &amp; Audio Routing Guides
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400">
        Free fixes for everyday Windows 10/11 and Ubuntu/Debian PipeWire audio annoyances using
        WaveDock (open source, self-contained, ~0% idle CPU).
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#0a0c10] p-6 transition hover:border-white/25"
          >
            <div>
              <p className="font-mono text-[11px] text-emerald-400">{guide.eyebrow}</p>
              <h2 className="mt-2.5 text-base font-semibold leading-snug text-white group-hover:text-emerald-300">
                {guide.title}
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-neutral-400">
                {guide.description}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs text-neutral-300 group-hover:text-white">
              <Headphones className="h-3.5 w-3.5 text-emerald-400" />
              Read fix &amp; download
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
