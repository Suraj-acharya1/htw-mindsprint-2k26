"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Pause, Play, RotateCcw, SkipForward, Zap } from "lucide-react";
import { TopicMap } from "@/components/learn/TopicMap";
import { FLOW_SCENARIOS } from "@/lib/flowScenarios";
import { useFlowSim } from "@/lib/useFlowSim";
import type { LearnTopic } from "@/types/rag";

interface FlowMapProps {
  topic: LearnTopic;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const BTN =
  "inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-blue)]";

/**
 * Start / Pause / Step / Reset controls plus "Break It" toggles on top of the topic map.
 * Start sends a packet through the steps in order and the inspector follows it.
 * Break It makes one chosen step fail, so the flow stops there and explains the fix.
 */
export function FlowMap({ topic, selectedId, onSelect }: FlowMapProps) {
  const scenarios = useMemo(
    () =>
      (FLOW_SCENARIOS[topic.id] ?? []).filter((s) => topic.nodes.some((n) => n.id === s.nodeId)),
    [topic]
  );
  const [breakId, setBreakId] = useState<string | null>(null);
  const scenario = scenarios.find((s) => s.id === breakId) ?? null;
  const failIndex = scenario ? topic.nodes.findIndex((n) => n.id === scenario.nodeId) : -1;
  const sim = useFlowSim(topic.nodes.length, failIndex);

  // The inspector follows the packet.
  const activeNode = sim.index >= 0 ? topic.nodes[sim.index] : null;
  useEffect(() => {
    if (activeNode && activeNode.id !== selectedId) onSelect(activeNode.id);
    // Only react to the packet moving, not to the user selecting another node.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeNode?.id]);

  const running = sim.phase === "running";
  const startLabel = running ? "Pause" : sim.phase === "paused" ? "Resume" : "Start";
  const active = sim.phase !== "idle";

  function onStart() {
    if (sim.phase === "running" || sim.phase === "paused") sim.pauseResume();
    else sim.start();
  }

  let status = "Ready. Press Start to follow a request through every step.";
  if (activeNode && sim.phase === "running") status = `Step ${activeNode.position}: ${activeNode.name} is working…`;
  else if (activeNode && sim.phase === "paused") status = `Paused at step ${activeNode.position}: ${activeNode.name}.`;
  else if (sim.phase === "done") status = "Done. The request made it through every step.";
  else if (sim.phase === "failed" && activeNode) status = `Stopped at step ${activeNode.position}: ${activeNode.name}.`;

  return (
    <div className="space-y-3">
      <div
        role="group"
        aria-label="Flow controls"
        className="htw-glass flex flex-wrap items-center gap-2 rounded-2xl p-2.5"
      >
        <button type="button" onClick={onStart} className={BTN}>
          {running ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
          {startLabel}
        </button>
        <button type="button" onClick={sim.step} className={BTN}>
          <SkipForward className="h-4 w-4" aria-hidden="true" /> Step
        </button>
        <button type="button" onClick={sim.reset} disabled={!active} className={BTN}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset
        </button>
        <p role="status" aria-live="polite" className="min-w-[12rem] flex-1 text-sm text-[var(--text-muted)]">
          {status}
        </p>
      </div>

      {scenarios.length > 0 && (
        <div
          role="group"
          aria-label="Break it"
          className="htw-glass flex flex-wrap items-center gap-2 rounded-2xl p-2.5"
        >
          <span className="inline-flex items-center gap-1.5 pr-1 text-[13px] font-semibold text-[var(--badge-error-text)]">
            <Zap className="h-4 w-4" aria-hidden="true" /> Break It
          </span>
          {scenarios.map((s) => {
            const on = s.id === breakId;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => setBreakId(on ? null : s.id)}
                className={`inline-flex min-h-[44px] items-center rounded-full border px-3 text-sm cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-blue)] ${
                  on
                    ? "border-[var(--badge-error-border)] bg-[var(--badge-error-bg)] font-medium text-[var(--badge-error-text)]"
                    : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      )}

      <TopicMap
        nodes={topic.nodes}
        selectedId={selectedId}
        onSelect={onSelect}
        flow={{ activeIndex: sim.index, failedIndex: sim.phase === "failed" ? sim.index : -1, running }}
      />

      {sim.phase === "failed" && scenario && (
        <div
          role="alert"
          className="space-y-1.5 rounded-2xl border border-[var(--badge-error-border)] bg-[var(--badge-error-bg)] p-3 text-sm text-[var(--text-primary)]"
        >
          <p className="inline-flex items-center gap-2 font-semibold text-[var(--badge-error-text)]">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" /> {scenario.label}
          </p>
          <p>{scenario.what}</p>
          <p>
            <strong>How to fix it:</strong> {scenario.fix}
          </p>
        </div>
      )}
      {sim.phase === "done" && (
        <p className="inline-flex items-center gap-2 text-sm text-[var(--badge-success-text)]">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Try a Break It button, then press Start again to see what
          fails.
        </p>
      )}
    </div>
  );
}
