"use client";

import React, { useRef } from "react";
import { DEPTHS, type Depth } from "./git-commands";

interface DepthToggleProps {
  depth: Depth;
  onChange: (depth: Depth) => void;
}

/** ELI5 / Student / Engineer as a radio group (arrow keys move the choice). */
export function DepthToggle({ depth, onChange }: DepthToggleProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    let next = index;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % DEPTHS.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + DEPTHS.length) % DEPTHS.length;
    else return;
    e.preventDefault();
    onChange(DEPTHS[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div role="radiogroup" aria-label="Explanation level" className="hub-chip flex items-center rounded-xl p-0.5">
      {DEPTHS.map((d, i) => {
        const active = depth === d.id;
        return (
          <button
            key={d.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            title={d.hint}
            onClick={() => onChange(d.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`hub-focus rounded-lg px-2.5 py-1 text-[13px] font-medium cursor-pointer ${
              active ? "hub-seg-active" : ""
            }`}
            style={active ? undefined : { color: "var(--hub-muted)" }}
          >
            {d.label}
          </button>
        );
      })}
    </div>
  );
}
