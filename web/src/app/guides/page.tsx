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
    <div className="min-h-screen bg-[#f3f2ee] text-[#141416]">
      <main className="mx-auto max-w-4xl px-6 py-16">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(BREADCRUMB_LD).replace(/</g, "\\u003c"),
          }}
        />

        <Link href="/" className="font-mono text-xs uppercase tracking-wider text-[#66645e] hover:text-[#141416]">
          ← WAVEDOCK / HOME
        </Link>

        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-[#ff4d29]">
          INDEX · ROUTING &amp; TROUBLESHOOTING NOTES
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#141416]">
          Audio Routing Guides
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4f4d47]">
          Free hardware-level fixes for everyday Windows 10/11 and Ubuntu/Debian PipeWire audio
          annoyances using WaveDock (open source, self-contained, ~0% idle CPU).
        </p>

        <div className="mt-10 grid border-l border-t border-[#d5d2ca] bg-[#eae8e2] sm:grid-cols-2">
          {GUIDES.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group flex flex-col justify-between border-b border-r border-[#d5d2ca] p-6 transition hover:bg-[#e2dfd7]"
            >
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#ff4d29]">
                  {guide.eyebrow}
                </p>
                <h2 className="mt-2.5 text-base font-semibold leading-snug text-[#141416]">
                  {guide.title}
                </h2>
                <p className="mt-2.5 text-xs leading-relaxed text-[#4f4d47]">
                  {guide.description}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#141416]">
                <Headphones className="h-3.5 w-3.5 text-[#ff4d29]" />
                READ SPEC &amp; DOWNLOAD
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
