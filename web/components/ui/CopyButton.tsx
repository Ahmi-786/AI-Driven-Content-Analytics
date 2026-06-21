"use client";

import { useState } from "react";
import { IconCheck, IconScripts } from "@/components/ui/Icons";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked — ignore */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-[12px] font-medium text-muted transition-colors hover:border-line-strong hover:text-ink"
    >
      {copied ? <IconCheck size={14} className="text-positive" /> : <IconScripts size={14} />}
      {copied ? "Copied" : label}
    </button>
  );
}
