"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import type { LearnNode } from "@/types/rag";

interface TopicMapProps {
  nodes: LearnNode[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Set while the Start/Break It flow is playing. Index -1 means none. */
  flow?: { activeIndex: number; failedIndex: number; running: boolean };
}

/**
 * Data-driven node map. Every node is a real <button> (keyboard + screen reader friendly).
 * Dashed edges flow between nodes and a packet travels along the edge next to the selected node.
 * On phones the nodes stack vertically; animations stop under prefers-reduced-motion.
 */
export function TopicMap({ nodes, selectedId, onSelect, flow }: TopicMapProps) {
  const selectedIdx = nodes.findIndex((n) => n.id === selectedId);
  // The packet sits on the edge leaving the selected node (or entering it for the last node).
  const flowOn = !!flow && flow.activeIndex >= 0;
  const packetEdge = flowOn
    ? flow.failedIndex >= 0 || flow.activeIndex >= nodes.length - 1
      ? -1
      : flow.activeIndex
    : selectedIdx < 0
      ? -1
      : selectedIdx < nodes.length - 1
        ? selectedIdx
        : selectedIdx - 1;

  return (
    <ol className="htw-map htw-dotgrid" aria-label="Topic map: choose a step to learn">
      {nodes.map((node, idx) => {
        const selected = node.id === selectedId;
        const isLast = idx === nodes.length - 1;
        const failed = flowOn && flow.failedIndex === idx;
        const reached = flowOn && idx < flow.activeIndex && flow.failedIndex < 0;
        return (
          <li key={node.id} className="htw-node-wrap">
            <button
              type="button"
              onClick={() => onSelect(node.id)}
              aria-pressed={selected}
              aria-label={`Step ${node.position}: ${node.name}${node.completed ? " (completed)" : ""}`}
              className={`htw-glass-node flex min-h-[84px] w-full flex-col items-start gap-1 rounded-2xl border p-3 text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-blue)] ${
                failed
                  ? "htw-node-failed border-[var(--badge-error-border)]"
                  : selected
                    ? "htw-node-selected border-[var(--accent-blue)]"
                    : reached
                      ? "border-[var(--badge-success-border)]"
                      : "border-[var(--border-subtle)] hover:border-[var(--border-pill-hover)]"
              }`}
            >
              <span className="flex w-full items-center justify-between gap-2 text-[13px] text-[var(--text-muted)]">
                <span>Step {node.position}</span>
                {failed && <span className="text-[var(--badge-error-text)]">Failed</span>}
                {node.completed && (
                  <span className="inline-flex items-center gap-1 text-[var(--badge-success-text)]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Done
                  </span>
                )}
              </span>
              <span className="text-sm font-semibold text-[var(--text-primary)]">{node.name}</span>
              <span className="text-[13px] text-[var(--text-muted)]">{node.role}</span>
            </button>
            {!isLast && (
              <span
                aria-hidden="true"
                className={`htw-edge ${(idx + 1) % 3 === 0 ? "htw-edge-row-end" : ""}`}
              >
                {idx === packetEdge && <span className="htw-packet" />}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
