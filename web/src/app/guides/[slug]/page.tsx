import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowDownToLine, CheckCircle2, Github, Terminal } from "lucide-react";
import {
  DEB_DOWNLOAD_URL,
  GUIDES,
  REPO_URL,
  SITE_URL,
  WIN_DOWNLOAD_URL,
  getGuideBySlug,
} from "@/lib/guides";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};

  const canonical = `${SITE_URL}/guides/${guide.slug}`;
  return {
    title: guide.metaTitle,
    description: guide.description,
    keywords: guide.keywords,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: guide.metaTitle,
      description: guide.description,
      siteName: "WaveDock",
    },
    twitter: {
      card: "summary_large_image",
      title: guide.metaTitle,
      description: guide.description,
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const url = `${SITE_URL}/guides/${guide.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "WaveDock", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
          { "@type": "ListItem", position: 3, name: guide.title, item: url },
        ],
      },
      {
        "@type": "HowTo",
        name: guide.title,
        description: guide.description,
        tool: [{ "@type": "HowToTool", name: "WaveDock v1.3.3 (Free, Windows & Linux)" }],
        step: guide.steps.map((s, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          name: s.name,
          text: s.text,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: guide.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  const related = GUIDES.filter((g) => g.slug !== guide.slug);

  return (
    <main className="mx-auto min-h-screen max-w-3xl bg-[#050507] px-6 py-16 text-[#f4f4f6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="flex items-center gap-3 font-mono text-xs text-neutral-400">
        <Link href="/" className="hover:text-white">
          ← WaveDock
        </Link>
        <span>/</span>
        <Link href="/guides" className="hover:text-white">
          Guides
        </Link>
      </div>

      <p className="mt-7 font-mono text-xs text-emerald-400">{guide.eyebrow}</p>
      <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        {guide.title}
      </h1>

      <section className="mt-8 space-y-4 rounded-2xl border border-white/[0.09] bg-[#0a0c10] p-6">
        <div>
          <h2 className="text-sm font-semibold text-white">Why this happens</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">{guide.problemSummary}</p>
        </div>
        <div className="border-t border-white/[0.07] pt-4">
          <h2 className="text-sm font-semibold text-white">How WaveDock fixes it for free</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-300">{guide.howItWorks}</p>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-white">Step-by-step setup</h2>
        <ol className="mt-4 space-y-3.5">
          {guide.steps.map((step, i) => (
            <li
              key={step.name}
              className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 font-mono text-xs font-semibold text-emerald-300">
                {i + 1}
              </span>
              <div>
                <h3 className="text-sm font-medium text-white">{step.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-neutral-400">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10 rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] p-6">
        <div className="flex items-center gap-2 text-xs font-mono text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          FREE &amp; OPEN SOURCE · NO VIRTUAL DRIVERS · ~0% IDLE CPU
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={WIN_DOWNLOAD_URL}
            download="WaveDock-1.3.3.exe"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-200"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" />
            Download for Windows (74.5 MB)
          </a>
          <a
            href={DEB_DOWNLOAD_URL}
            download="wavedock_1.3.3_amd64.deb"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25"
          >
            <Terminal className="h-3.5 w-3.5" />
            Ubuntu / Debian .deb
          </a>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-xs text-neutral-300 hover:text-white"
          >
            <Github className="h-3.5 w-3.5" />
            Source Code
          </a>
        </div>
      </section>

      <section className="mt-10 border-t border-white/[0.08] pt-8">
        <h2 className="text-base font-semibold text-white">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">
          {guide.faqs.map((faq) => (
            <div key={faq.q}>
              <h3 className="text-sm font-medium text-neutral-100">{faq.q}</h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-400">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 border-t border-white/[0.08] pt-8">
        <h2 className="font-mono text-xs uppercase tracking-wider text-neutral-500">
          More Audio Fixes
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {related.map((r) => (
            <Link
              key={r.slug}
              href={`/guides/${r.slug}`}
              className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5 text-xs text-neutral-300 hover:border-white/25 hover:text-white"
            >
              {r.title}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
