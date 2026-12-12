"use client";

import { useCallback, useEffect, useState } from "react";

export type FlowPhase = "idle" | "running" | "paused" | "done" | "failed";

export interface FlowSim {
  phase: FlowPhase;
  /** Index of the node the packet is on, or -1 before the first step. */
  index: number;
  start: () => void;
  pauseResume: () => void;
  step: () => void;
  reset: () => void;
}

const HOP_MS = 900;

/**
 * Walks a packet through `count` nodes in order. If `failIndex` is set, the walk stops there with
 * the phase "failed". Timers are cleared on pause, reset, change of inputs and unmount.
 */
export function useFlowSim(count: number, failIndex: number): FlowSim {
  const [phase, setPhase] = useState<FlowPhase>("idle");
  const [index, setIndex] = useState(-1);

  const advance = useCallback(
    (from: number): { phase: FlowPhase; index: number } => {
      if (from === failIndex) return { phase: "failed", index: from };
      if (from >= count - 1) return { phase: "done", index: from };
      return { phase: "running", index: from + 1 };
    },
    [count, failIndex]
  );

  useEffect(() => {
    if (phase !== "running") return;
    const timer = window.setTimeout(() => {
      const next = advance(index);
      setPhase(next.phase);
      setIndex(next.index);
    }, HOP_MS);
    return () => window.clearTimeout(timer);
  }, [phase, index, advance]);

  // A changed scenario or topic always starts the walk over.
  useEffect(() => {
    setPhase("idle");
    setIndex(-1);
  }, [count, failIndex]);

  const reset = useCallback(() => {
    setPhase("idle");
    setIndex(-1);
  }, []);

  const start = useCallback(() => {
    setIndex(0);
    setPhase("running");
  }, []);

  const pauseResume = useCallback(() => {
    setPhase((p) => (p === "running" ? "paused" : p === "paused" ? "running" : p));
  }, []);

  const step = useCallback(() => {
    if (phase === "idle" || phase === "done" || phase === "failed") {
      setIndex(0);
      setPhase("paused");
      return;
    }
    const next = advance(index);
    setIndex(next.index);
    setPhase(next.phase === "running" ? "paused" : next.phase);
  }, [phase, index, advance]);

  return { phase, index, start, pauseResume, step, reset };
}
