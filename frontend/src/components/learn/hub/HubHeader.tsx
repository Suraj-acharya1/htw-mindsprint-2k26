"use client";

import React from "react";
import { GitBranch, RotateCcw } from "lucide-react";
import { DepthToggle } from "./DepthToggle";
import type { Depth } from "./git-commands";

interface HubHeaderProps {
  depth: Depth;
  onDepthChange: (depth: Depth) => void;
  onReset: () => void;
}

export function HubHeader({ depth, onDepthChange, onReset }: HubHeaderProps) {
  return (
    <header className="relative z-40 flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
      <div className="hub-glass flex items-center gap-2.5 rounded-2xl px-3.5 py-2">
        <span className="hub-brand-tile flex h-7 w-7 shrink-0 items-center justify-center rounded-lg">
          <GitBranch className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="text-[13px] font-bold leading-none" style={{ color: "var(--hub-text)" }}>
            You Know How Things Work
          </div>
          <div
            className="mt-1 flex items-center gap-1.5 font-mono text-[12px] leading-none"
            style={{ color: "var(--hub-accent-text)" }}
          >
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span
                className="hub-pulse-ring absolute inline-flex h-full w-full rounded-full"
                style={{ background: "var(--hub-accent)" }}
              />
              <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: "var(--hub-accent)" }} />
            </span>
            Radial Git Hub
          </div>
        </div>
      </div>

      <div className="hub-glass flex items-center gap-1.5 rounded-2xl p-1.5">
        <DepthToggle depth={depth} onChange={onDepthChange} />
        <button
          type="button"
          onClick={onReset}
          className="hub-focus inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[13px] font-medium cursor-pointer"
          style={{ color: "var(--hub-muted)" }}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Hub
        </button>
      </div>
    </header>
  );
}
