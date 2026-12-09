"use client";

import { useState } from "react";

type PasteToolbarProps = {
  id: string;
  title: string | null;
  content: string;
};

const secondary =
  "inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-[12px] font-bold text-ink transition-colors duration-200 hover:border-soft hover:bg-paper";

const primary =
  "inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[12px] font-bold text-surface transition-colors duration-200 hover:bg-ink-hover";

function safeFilename(name: string): string {
  return name.replace(/[^\w.-]+/g, "_") || "paste";
}

export default function PasteToolbar({
  id,
  title,
  content,
}: PasteToolbarProps) {
  const [copied, setCopied] = useState<"code" | "link" | null>(null);

  async function copy(text: string, kind: "code" | "link") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  }

  function download() {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${safeFilename(title ?? id)}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => copy(`${window.location.origin}/${id}`, "link")}
        className={primary}
      >
        {copied === "link" ? "Link copied!" : "Copy link"}
      </button>
      <button
        type="button"
        onClick={() => copy(content, "code")}
        className={secondary}
      >
        {copied === "code" ? "Copied!" : "Copy code"}
      </button>
      <button type="button" onClick={download} className={secondary}>
        Download
      </button>
      <a
        href={`/${id}/raw`}
        target="_blank"
        rel="noopener noreferrer"
        className={secondary}
      >
        Raw
      </a>
    </div>
  );
}
