"use client";

import React from "react";
import { Play } from "lucide-react";

export type ZoneState = "idle" | "active" | "ok" | "err" | "warn";

export interface ZoneDef {
  id: string;
  label: string;
  sub: string;
}

export interface PacketView {
  /** zone index the packet sits on, or null to hide it */
  zone: number | null;
  tone: "run" | "ok" | "err";
}

const STATE_CLASS: Record<ZoneState, string> = {
  idle: "",
  active: "is-active",
  ok: "is-ok",
  err: "is-err",
  warn: "is-warn",
};
// Words as well as colour, so state is never shown by colour alone.
const STATE_TEXT: Record<ZoneState, string | null> = {
  idle: null,
  active: "working…",
  ok: "✓ done",
  err: "✕ failed",
  warn: "! warning",
};
const STATE_COLOR: Record<ZoneState, string> = {
  idle: "var(--hub-muted)",
  active: "var(--hub-cyan-text)",
  ok: "var(--hub-green-text)",
  err: "var(--hub-red-text)",
  warn: "var(--hub-amber-text)",
};
const PACKET_COLOR: Record<PacketView["tone"], string> = {
  run: "var(--hub-cyan)",
  ok: "var(--hub-green)",
  err: "var(--hub-red)",
};

interface ZonePipelineProps {
  title: string;
  zones: ZoneDef[];
  states: ZoneState[];
  packet: PacketView;
  shakeZone: number | null;
  onRun: () => void;
  running: boolean;
  children?: React.ReactNode; // the terminal
}

/** Generic zone strip: pass any zones array (Git today, Browser/DNS/Server/Database later). */
export function ZonePipeline({
  title,
  zones,
  states,
  packet,
  shakeZone,
  onRun,
  running,
  children,
}: ZonePipelineProps) {
  const n = zones.length;
  const centre = (i: number) => `${((i + 0.5) / n) * 100}%`;
  const packetColor = PACKET_COLOR[packet.tone];

  return (
    <section
      aria-label={title}
      className="space-y-3 rounded-2xl p-4"
      style={{ background: "var(--hub-chip-bg)", border: "1px solid var(--hub-chip-border)" }}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="hub-section-title" style={{ color: "var(--hub-green-text)" }}>
          {title}
        </h3>
        <button
          type="button"
          onClick={onRun}
          aria-busy={running}
          className="hub-run-btn hub-focus inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-[13px] font-semibold cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          {running ? "Running…" : "Run"}
        </button>
      </div>

      {/* Packet track: same column centres as the zone cards below. */}
      <div className="relative h-5" aria-hidden="true">
        <div
          className="hub-track-line absolute top-1/2 h-0.5 -translate-y-1/2"
          style={{ left: centre(0), right: `calc(100% - ${centre(n - 1)})` }}
        />
        <span
          className="hub-packet absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            left: packet.zone === null ? centre(0) : centre(packet.zone),
            opacity: packet.zone === null ? 0 : 1,
            backgroundColor: packetColor,
            border: "2px solid var(--hub-text)",
            boxShadow: `0 0 12px color-mix(in srgb, ${packetColor} 60%, transparent)`,
          }}
        />
      </div>

      <ol className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {zones.map((z, i) => {
          const state = states[i] ?? "idle";
          return (
            <li
              key={z.id}
              className={`hub-zone rounded-xl px-1.5 py-2 text-center ${STATE_CLASS[state]} ${
                shakeZone === i ? "hub-shake" : ""
              }`}
            >
              <span className="block text-[12px] font-semibold leading-tight" style={{ color: "var(--hub-text)" }}>
                {z.label}
              </span>
              <span className="mt-0.5 block text-[12px] leading-tight" style={{ color: STATE_COLOR[state] }}>
                {STATE_TEXT[state] ?? z.sub}
              </span>
            </li>
          );
        })}
      </ol>

      {children}
    </section>
  );
}
