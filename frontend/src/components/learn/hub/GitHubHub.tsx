"use client";

import "./hub.css";
import "./hub-extra.css";
import React, { useState } from "react";
import { DEPTHS, GIT_COMMANDS, GIT_ZONES, type Depth } from "./git-commands";
import { HubHeader } from "./HubHeader";
import { InspectorDrawer } from "./InspectorDrawer";
import { RadialHub, type RingMetrics } from "./RadialHub";
import { useHubRunner } from "./useHubRunner";
import { useMediaQuery } from "./useMediaQuery";

// Ring size below 640px wide is smaller so the whole ring fits on a phone.
const PHONE: RingMetrics = { stage: 340, radius: 128, bubble: 76, core: 112 };
const DESKTOP: RingMetrics = { stage: 460, radius: 172, bubble: 88, core: 128 };

const GLOWS = [
  { pos: "-left-32 -top-40 h-[480px] w-[480px]", token: "--hub-glow-1" },
  { pos: "right-0 top-1/4 h-[420px] w-[420px]", token: "--hub-glow-2" },
  { pos: "left-1/3 top-1/2 h-[380px] w-[380px]", token: "--hub-glow-3" },
  { pos: "-bottom-40 -right-24 h-[460px] w-[460px]", token: "--hub-glow-4" },
];

/** Interactive Git command hub: a ring of 7 commands, an inspector with a live 4-zone pipeline, and Break It mode. */
export default function GitHubHub() {
  const isPhone = useMediaQuery("(max-width: 639px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const metrics = isPhone ? PHONE : DESKTOP;

  const [depth, setDepth] = useState<Depth>("student");
  const [expanded, setExpanded] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [breakIt, setBreakIt] = useState(false);
  const [checked, setChecked] = useState<boolean[]>([]);
  const { view, run, reset } = useHubRunner(GIT_ZONES.length);

  const selected = GIT_COMMANDS.find((c) => c.id === selectedId) ?? null;

  function selectCommand(id: string) {
    const cmd = GIT_COMMANDS.find((c) => c.id === id);
    reset(); // cancels pending timers and clears the pipeline
    setSelectedId(id);
    setBreakIt(false);
    setChecked(new Array(cmd?.requirements.length ?? 0).fill(false));
  }

  function changeBreakIt(next: boolean) {
    reset();
    setBreakIt(next);
  }

  function resetHub() {
    reset();
    setExpanded(false);
    setSelectedId(null);
    setBreakIt(false);
    setChecked([]);
  }

  function runSelected() {
    if (selected) run(selected, breakIt, reducedMotion);
  }

  return (
    <div
      className="hub-root @container relative isolate overflow-hidden rounded-3xl"
      style={{ border: "1px solid var(--hub-glass-border)" }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && expanded) setExpanded(false);
      }}
    >
      {/* Spatial canvas: four soft glows and a 24px dot grid. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {GLOWS.map((g) => (
          <div
            key={g.token}
            className={`absolute rounded-full blur-[110px] ${g.pos}`}
            style={{ background: `var(${g.token})` }}
          />
        ))}
      </div>
      <div aria-hidden="true" className="hub-grid pointer-events-none absolute inset-0 -z-10" />

      <HubHeader depth={depth} onDepthChange={setDepth} onReset={resetHub} />

      <div className="relative z-10 flex flex-col gap-4 p-4 @5xl:flex-row">
        <div className="flex min-h-[420px] flex-1 items-center justify-center">
          <RadialHub
            commands={GIT_COMMANDS}
            metrics={metrics}
            expanded={expanded}
            onToggle={() => setExpanded((v) => !v)}
            selectedId={selectedId}
            onSelect={selectCommand}
          />
        </div>

        <InspectorDrawer
          command={selected}
          depth={depth}
          breakIt={breakIt}
          onBreakChange={changeBreakIt}
          checked={checked}
          onToggleRequirement={(i) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)))}
          view={view}
          onRun={runSelected}
        />
      </div>

      <p className="sr-only" aria-live="polite">
        {selected ? `${selected.name} selected, ${DEPTHS.find((d) => d.id === depth)?.label} level.` : "No command selected."}
      </p>
    </div>
  );
}
