"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyShaButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#c7c3b9] bg-[#f3f2ee] px-2.5 py-1 font-mono text-[11px] font-medium text-[#141416] transition hover:border-[#141416] hover:bg-white"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-[#ff4d29]" />
          COPIED
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          COPY SHA
        </>
      )}
    </button>
  );
}
