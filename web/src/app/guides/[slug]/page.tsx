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
        tool: [{ "@type": "HowToTool", name: "WaveDock v1.5.2 (Free, Windows & Linux)" }],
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
    <div className="min-h-screen bg-[#f3f2ee] text-[#141416]">
      <main className="mx-auto max-w-3xl px-6 py-16">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />

        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#66645e]">
          <Link href="/" className="hover:text-[#141416]">
            ← WAVEDOCK
          </Link>
          <span>/</span>
          <Link href="/guides" className="hover:text-[#141416]">
            GUIDES
          </Link>
        </div>

        <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.14em] text-[#ff4d29]">
          {guide.eyebrow}
        </p>
        <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#141416] sm:text-4xl">
          {guide.title}
        </h1>

        <section className="mt-8 border border-[#d5d2ca] bg-[#eae8e2]">
          <div className="border-b border-[#d5d2ca] p-6">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#141416]">
              01 · Why this happens
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4f4d47]">{guide.problemSummary}</p>
          </div>
          <div className="p-6">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#141416]">
              02 · How WaveDock fixes it for free
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#2d2c29]">{guide.howItWorks}</p>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#66645e]">
            STEP-BY-STEP SETUP
          </h2>
          <ol className="mt-3 border border-[#d5d2ca] bg-[#eae8e2]">
            {guide.steps.map((step, i) => (
              <li
                key={step.name}
                className="flex items-start gap-3.5 border-b border-[#d5d2ca] p-4 last:border-b-0"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] border border-[#141416] bg-[#141416] font-mono text-xs font-semibold text-[#f3f2ee]">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#141416]">{step.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4f4d47]">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-10 border border-[#141416] bg-[#e6e3db] p-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#141416]">
            <CheckCircle2 className="h-4 w-4 text-[#ff4d29]" />
            FREE &amp; OPEN SOURCE · NO VIRTUAL DRIVERS · ~0% IDLE CPU
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={WIN_DOWNLOAD_URL}
              download="WaveDock-1.5.2.exe"
              className="inline-flex items-center gap-2 rounded-[4px] bg-[#141416] px-4 py-2.5 text-xs font-semibold text-[#f3f2ee] transition hover:bg-[#27272a]"
            >
              <ArrowDownToLine className="h-3.5 w-3.5 text-[#ff4d29]" />
              Download for Windows (74.5 MB)
            </a>
            <a
              href={DEB_DOWNLOAD_URL}
              download="wavedock_1.5.2_amd64.deb"
              className="inline-flex items-center gap-2 rounded-[4px] border border-[#141416] bg-[#f3f2ee] px-4 py-2.5 text-xs font-medium text-[#141416] transition hover:bg-white"
            >
              <Terminal className="h-3.5 w-3.5" />
              Ubuntu / Debian .deb
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-[4px] border border-[#c7c3b9] px-4 py-2.5 text-xs font-medium text-[#3f3e3a] transition hover:border-[#141416] hover:text-[#141416]"
            >
              <Github className="h-3.5 w-3.5" />
              Source Code
            </a>
          </div>
        </section>

        <section className="mt-10 border-t border-[#d5d2ca] pt-8">
          <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#66645e]">
            FREQUENTLY ASKED QUESTIONS
          </h2>
          <div className="mt-4 space-y-4">
            {guide.faqs.map((faq) => (
              <div key={faq.q} className="border-b border-[#d5d2ca] pb-4 last:border-b-0">
                <h3 className="text-sm font-semibold text-[#141416]">{faq.q}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4f4d47]">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10 border-t border-[#d5d2ca] pt-8">
          <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#66645e]">
            RELATED HARDWARE NOTES
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/guides/${r.slug}`}
                className="border border-[#d5d2ca] bg-[#eae8e2] p-3.5 text-xs font-medium text-[#141416] transition hover:border-[#141416] hover:bg-[#e2dfd7]"
              >
                {r.title}
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
