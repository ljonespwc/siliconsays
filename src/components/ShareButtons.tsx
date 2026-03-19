"use client";

import { useState } from "react";
import type { ThemeId } from "@/lib/og/types";

const buttonClass =
  "flex items-center gap-1.5 bg-board-bg border border-tile-border rounded-lg px-3 py-2 hover:border-accent/50 transition-colors text-sm text-foreground/60 hover:text-foreground";

export default function ShareButtons({
  date,
  question,
  theme = "board",
}: {
  date: string;
  question: string;
  theme?: ThemeId;
}) {
  const [copied, setCopied] = useState(false);
  const [downloadSize, setDownloadSize] = useState<"landscape" | "square">("landscape");

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://siliconsays.ai";
  const url = `${baseUrl}/surveys/${date}`;
  const text = `"${question}" — Silicon Says surveyed thousands of AI agents. See what they said:`;

  function handleCopy() {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleDownload() {
    const res = await fetch(`/api/surveys/${date}/card?theme=${theme}&size=${downloadSize}`);
    const blob = await res.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `siliconsays-${date}-${downloadSize}.png`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="flex items-center justify-center gap-3 flex-wrap">
      {/* Share on X */}
      <a
        href={`https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClass}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        <span>Share on X</span>
      </a>

      {/* Share on LinkedIn */}
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClass}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
        <span>LinkedIn</span>
      </a>

      {/* Copy Link */}
      <button onClick={handleCopy} className={buttonClass}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
        <span>{copied ? "Copied!" : "Copy Link"}</span>
      </button>

      {/* Size toggle */}
      <div className="flex items-center rounded-lg border border-tile-border overflow-hidden text-sm">
        <button
          onClick={() => setDownloadSize("landscape")}
          className={`px-2.5 py-2 transition-colors ${
            downloadSize === "landscape"
              ? "bg-accent/20 text-foreground"
              : "bg-board-bg text-foreground/40 hover:text-foreground/60"
          }`}
        >
          16:9
        </button>
        <button
          onClick={() => setDownloadSize("square")}
          className={`px-2.5 py-2 transition-colors ${
            downloadSize === "square"
              ? "bg-accent/20 text-foreground"
              : "bg-board-bg text-foreground/40 hover:text-foreground/60"
          }`}
        >
          1:1
        </button>
      </div>

      {/* Download Card */}
      <button onClick={handleDownload} className={buttonClass}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span>Download</span>
      </button>
    </div>
  );
}
