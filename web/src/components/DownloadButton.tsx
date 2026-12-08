"use client";

import React, { useState } from "react";
import { track } from "@vercel/analytics";
import { ArrowDownToLine, Check, Loader2 } from "lucide-react";

export default function DownloadButton({
  href,
  filename,
  label,
  sizeBadge,
}: {
  href: string;
  filename: string;
  label: string;
  sizeBadge: string;
}) {
  const [state, setState] = useState<"idle" | "starting" | "started">("idle");

  const handleClick = () => {
    track("download_click", { asset: filename });
    setState("starting");
    setTimeout(() => setState("started"), 700);
    setTimeout(() => setState("idle"), 4000);
  };

  return (
    <a
      href={href}
      download={filename}
      onClick={handleClick}
      className="inline-flex items-center justify-center gap-2.5 rounded-[5px] border border-[#141416] bg-[#141416] px-5 py-3 text-sm font-semibold text-[#f3f2ee] transition hover:bg-[#27272a]"
    >
      <span className="h-2 w-2 rounded-[1.5px] bg-[#ff4d29]" aria-hidden="true" />
      {state === "idle" && <ArrowDownToLine className="h-4 w-4 text-[#f3f2ee]" />}
      {state === "starting" && <Loader2 className="h-4 w-4 animate-spin text-[#ff4d29]" />}
      {state === "started" && <Check className="h-4 w-4 text-[#ff4d29]" />}
      <span>
        {state === "starting"
          ? "Starting download..."
          : state === "started"
          ? "Downloading..."
          : label}
      </span>
      <span className="border-l border-white/20 pl-2.5 font-mono text-xs font-normal text-[#b5b4af]">
        {sizeBadge}
      </span>
    </a>
  );
}
