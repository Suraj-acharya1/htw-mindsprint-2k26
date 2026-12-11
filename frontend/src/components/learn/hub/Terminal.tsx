"use client";

import React from "react";
import type { TermLine, Tone } from "./git-commands";

// The terminal stays dark in both themes (the --term-* tokens live on .hub-terminal).
const TONE_COLOR: Record<Tone, string> = {
  prompt: "var(--term-info)",
  ok: "var(--term-ok)",
  info: "var(--term-info)",
  warn: "var(--term-warn)",
  err: "var(--term-err)",
  muted: "var(--term-muted)",
  plain: "var(--term-text)",
};

export function Terminal({ lines }: { lines: TermLine[] }) {
  return (
    <div
      role="log"
      aria-live="polite"
      aria-label="Terminal output"
      className="hub-terminal min-h-[72px] overflow-x-auto rounded-xl p-3 font-mono text-[13px] leading-relaxed"
    >
      {lines.map((line, i) => (
        <div key={`${i}-${line.text}`} className="whitespace-pre-wrap break-words" style={{ color: TONE_COLOR[line.tone] }}>
          {line.text}
        </div>
      ))}
    </div>
  );
}
