"use client";

import React from "react";
import type { RichPart } from "./git-commands";

interface BreakItSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  fix: RichPart[];
  /** the fix tip appears only after a broken run has finished */
  fixVisible: boolean;
}

export function BreakItSwitch({ checked, onChange, label, fix, fixVisible }: BreakItSwitchProps) {
  return (
    <section aria-label="Break it mode" className="hub-break-box space-y-2.5 rounded-2xl p-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="font-mono text-[12px] font-bold tracking-wide" style={{ color: "var(--hub-red-text)" }}>
            ⚡ BREAK IT MODE
          </div>
          <div id="hub-break-label" className="text-[13px]" style={{ color: "var(--hub-text)" }}>
            {label}
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-labelledby="hub-break-label"
          onClick={() => onChange(!checked)}
          className="hub-focus relative h-6 w-11 shrink-0 rounded-full cursor-pointer"
          style={{
            background: checked ? "var(--hub-red)" : "var(--hub-chip-bg)",
            border: `1px solid ${checked ? "var(--hub-red)" : "var(--hub-chip-border)"}`,
          }}
        >
          <span
            aria-hidden="true"
            className="hub-switch-thumb absolute left-0.5 top-0.5 h-[18px] w-[18px] rounded-full"
            style={{
              background: "var(--hub-text)",
              transform: checked ? "translateX(20px)" : "translateX(0)",
            }}
          />
        </button>
      </div>
      {checked && fixVisible && (
        <div
          role="status"
          className="hub-row rounded-xl p-2.5 text-[13px] leading-relaxed"
          style={{ color: "var(--hub-text)" }}
        >
          <span className="font-mono font-semibold" style={{ color: "var(--hub-green-text)" }}>
            How to fix:{" "}
          </span>
          {fix.map((part, i) =>
            "code" in part ? (
              <code
                key={i}
                className="hub-chip rounded px-1 py-0.5 font-mono text-[12px]"
                style={{ color: "var(--hub-cyan-text)" }}
              >
                {part.code}
              </code>
            ) : (
              <span key={i}>{part.t}</span>
            )
          )}
        </div>
      )}
    </section>
  );
}
