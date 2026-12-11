"use client";

import React from "react";
import { BreakItSwitch } from "./BreakItSwitch";
import { GIT_ZONES, type Depth, type HubCommand } from "./git-commands";
import { RequirementsChecklist } from "./RequirementsChecklist";
import { Terminal } from "./Terminal";
import type { RunView } from "./useHubRunner";
import { ZonePipeline } from "./ZonePipeline";

interface InspectorDrawerProps {
  command: HubCommand | null;
  depth: Depth;
  breakIt: boolean;
  onBreakChange: (next: boolean) => void;
  checked: boolean[];
  onToggleRequirement: (index: number) => void;
  view: RunView;
  onRun: () => void;
}

export function InspectorDrawer({
  command,
  depth,
  breakIt,
  onBreakChange,
  checked,
  onToggleRequirement,
  view,
  onRun,
}: InspectorDrawerProps) {
  return (
    <aside
      aria-label="Command inspector"
      className="hub-glass flex max-h-[calc(100vh-104px)] min-h-[320px] w-full flex-col overflow-hidden rounded-3xl @5xl:w-[440px] @5xl:shrink-0 @7xl:w-[470px]"
    >
      {!command ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl font-mono font-bold"
            style={{
              background: "color-mix(in srgb, var(--hub-accent) 12%, transparent)",
              border: "1px solid color-mix(in srgb, var(--hub-accent) 30%, transparent)",
              color: "var(--hub-accent-text)",
            }}
            aria-hidden="true"
          >
            git
          </div>
          <h2 className="text-base font-semibold" style={{ color: "var(--hub-text)" }}>
            Select a Git Command
          </h2>
          <p className="max-w-xs text-[13px]" style={{ color: "var(--hub-muted)" }}>
            Click the glowing <span className="font-mono" style={{ color: "var(--hub-accent-text)" }}>git</span> hub to
            pop out 7 interactive commands.
          </p>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="border-b px-5 py-4" style={{ borderColor: "var(--hub-glass-border)" }}>
            <div className="mb-1 flex items-center justify-between gap-2">
              <span
                className="hub-chip rounded px-2 py-0.5 font-mono text-[12px]"
                style={{ color: "var(--hub-cyan-text)" }}
              >
                {command.category}
              </span>
              <span className="font-mono text-[12px] uppercase" style={{ color: "var(--hub-muted)" }}>
                {depth}
              </span>
            </div>
            <h2 className="break-words font-mono text-base font-semibold" style={{ color: "var(--hub-text)" }}>
              {command.syntax}
            </h2>
            <p className="mt-1 text-[13px]" style={{ color: "var(--hub-muted)" }}>
              {command.summary}
            </p>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            <section aria-label="When and why" className="hub-row rounded-2xl p-3.5">
              <h3 className="hub-section-title mb-1">When &amp; why</h3>
              <p className="text-[13px] leading-relaxed" style={{ color: "var(--hub-text)" }}>
                {command.whenWhy[depth]}
              </p>
            </section>

            <section aria-label="Requirements">
              <h3 className="hub-section-title mb-1.5">Requirements</h3>
              <RequirementsChecklist
                key={command.id}
                items={command.requirements}
                checked={checked}
                onToggle={onToggleRequirement}
              />
            </section>

            <ZonePipeline
              title="Live 4-Zone Pipeline"
              zones={GIT_ZONES}
              states={view.zones}
              packet={view.packet}
              shakeZone={view.shakeZone}
              onRun={onRun}
              running={view.running}
            >
              <Terminal lines={view.terminal} />
            </ZonePipeline>

            <BreakItSwitch
              checked={breakIt}
              onChange={onBreakChange}
              label={command.breakIt.label}
              fix={command.breakIt.fix}
              fixVisible={view.fixVisible}
            />
          </div>
        </div>
      )}
    </aside>
  );
}
