"use client";

import React from "react";
import type { HubCommand } from "./git-commands";

export interface RingMetrics {
  stage: number; // square stage size in px
  radius: number; // ring radius in px
  bubble: number; // bubble diameter in px
  core: number; // centre button diameter in px
}

interface RadialHubProps {
  commands: HubCommand[];
  metrics: RingMetrics;
  expanded: boolean;
  onToggle: () => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** Centre "git" button, seven command bubbles and the SVG lines joining them. */
export function RadialHub({ commands, metrics, expanded, onToggle, selectedId, onSelect }: RadialHubProps) {
  const { stage, radius, bubble, core } = metrics;
  const half = stage / 2;

  return (
    <div className="relative shrink-0" style={{ width: stage, height: stage }}>
      {/* 1 SVG unit = 1 px, so the lines always end exactly at the bubbles. */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        viewBox={`${-half} ${-half} ${stage} ${stage}`}
        aria-hidden="true"
      >
        {commands.map((c, i) => {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / commands.length;
          const selected = c.id === selectedId;
          return (
            <line
              key={c.id}
              className={`hub-line ${expanded ? "is-open" : ""}`}
              x1={0}
              y1={0}
              x2={Math.cos(a) * radius}
              y2={Math.sin(a) * radius}
              strokeWidth={selected ? 2.4 : 1.8}
              style={{
                stroke: selected ? "var(--hub-accent)" : selectedId ? "var(--hub-line-dim)" : "var(--hub-line)",
              }}
            />
          );
        })}
      </svg>

      <div id="hub-ring" role="group" aria-label="Git commands" className="absolute inset-0" inert={!expanded}>
        {commands.map((c, i) => {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / commands.length;
          const x = Math.cos(a) * radius;
          const y = Math.sin(a) * radius;
          const selected = c.id === selectedId;
          const dimmed = selectedId !== null && !selected;
          const sub = c.name.replace(/^git\s+/, "");
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={selected}
              aria-label={`${c.name}: ${c.summary}`}
              onClick={() => onSelect(c.id)}
              className={`hub-bubble hub-focus flex flex-col items-center justify-center rounded-full cursor-pointer ${
                selected ? "is-selected" : ""
              } ${dimmed ? "is-dimmed" : ""}`}
              style={{
                width: bubble,
                height: bubble,
                transform: expanded
                  ? `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(1)`
                  : "translate(-50%, -50%) scale(0.35)",
                opacity: expanded ? 1 : 0,
                // stagger on open, none on close
                transitionDelay: expanded ? `${i * 35}ms` : "0ms",
              }}
            >
              <span
                aria-hidden="true"
                className="mb-0.5 h-2 w-2 rounded-full"
                style={{ background: c.color }}
              />
              <span className="font-mono text-[12px] leading-none" style={{ color: "var(--hub-muted)" }}>
                git
              </span>
              <span className="mt-0.5 font-mono text-[13px] font-semibold leading-none" style={{ color: "var(--hub-text)" }}>
                {sub}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls="hub-ring"
        aria-label={expanded ? "Close the command ring" : "Open the command ring"}
        className="hub-core hub-focus absolute left-1/2 top-1/2 z-30 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-1 rounded-full cursor-pointer"
        style={{ width: core, height: core }}
      >
        {!expanded && (
          <span
            aria-hidden="true"
            className="hub-pulse-ring pointer-events-none absolute inset-0 rounded-full"
            style={{ border: "2px solid color-mix(in srgb, var(--hub-accent) 70%, transparent)" }}
          />
        )}
        <span className="font-mono text-2xl font-bold" style={{ color: "var(--hub-accent-text)" }}>
          git
        </span>
        <span className="text-[12px]" style={{ color: "var(--hub-muted)" }}>
          {expanded ? "Close" : "Tap Hub"}
        </span>
      </button>

      {!expanded && (
        <p
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[13px]"
          style={{ top: `calc(50% + ${core / 2 + 20}px)`, color: "var(--hub-muted)" }}
        >
          Click to explore commands
        </p>
      )}
    </div>
  );
}
