"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HubCommand, TermLine } from "./git-commands";
import type { PacketView, ZoneState } from "./ZonePipeline";

export interface RunView {
  zones: ZoneState[];
  packet: PacketView;
  terminal: TermLine[];
  /** index of the zone card that is shaking right now (error), or null */
  shakeZone: number | null;
  /** the "How to fix" tip is shown only after a broken run has finished */
  fixVisible: boolean;
  running: boolean;
}

const READY: TermLine[] = [{ text: "$ Ready…", tone: "muted" }];

export function idleView(zoneCount: number): RunView {
  return {
    zones: Array.from({ length: zoneCount }, () => "idle" as ZoneState),
    packet: { zone: null, tone: "run" },
    terminal: READY,
    shakeZone: null,
    fixVisible: false,
    running: false,
  };
}

// Timing from the design spec (milliseconds).
const START = 60;
const HOP = 680;
const MID_PAUSE = 220;
const MERGE = 550;
const BOUNCE = 260;
const SHAKE = 400;

/**
 * Runs one command animation. Every timeout lives in one ref, so selecting a command,
 * toggling Break It, Reset Hub, starting a new run and unmounting all cancel pending timers.
 */
export function useHubRunner(zoneCount: number) {
  const [view, setView] = useState<RunView>(() => idleView(zoneCount));
  const timers = useRef<number[]>([]);

  const cancel = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  useEffect(() => cancel, [cancel]); // unmount

  const reset = useCallback(() => {
    cancel();
    setView(idleView(zoneCount));
  }, [cancel, zoneCount]);

  const run = useCallback(
    (cmd: HubCommand, broken: boolean, reducedMotion: boolean) => {
      cancel();
      const { anim, breakIt } = cmd;
      const failTone: ZoneState = breakIt.isWarn ? "warn" : "err";
      const stalls = broken && anim.stallZone !== undefined;
      const from = stalls ? (anim.stallZone as number) : anim.startZone;
      const travels = anim.type === "move" || anim.type === "pull";
      const zonesWith = (patch: Record<number, ZoneState>): ZoneState[] =>
        Array.from({ length: zoneCount }, (_, i) => patch[i] ?? "idle");

      // The zone that shows the outcome, and where the packet ends up.
      let outcomeZone = anim.endZone;
      let finalPacket: PacketView = { zone: null, tone: broken ? "err" : "ok" };
      if (stalls) {
        outcomeZone = from;
        finalPacket = { zone: from, tone: "err" };
      } else if (anim.type === "move") {
        // A failed hop bounces back to where it started; a good one stays at the end.
        finalPacket = { zone: broken ? anim.startZone : anim.endZone, tone: broken ? "err" : "ok" };
      } else if (anim.type === "pull") {
        finalPacket = { zone: anim.endZone, tone: broken ? "err" : "ok" };
      }
      const shakeIndex = broken && !breakIt.isWarn ? outcomeZone : null;
      const finalView = (shake: number | null): RunView => ({
        zones: zonesWith({ [outcomeZone]: broken ? failTone : "ok" }),
        packet: finalPacket,
        terminal: broken ? breakIt.output : cmd.ok,
        shakeZone: shake,
        fixVisible: broken,
        running: false,
      });
      const finish = () => {
        setView(finalView(shakeIndex));
        if (shakeIndex !== null) {
          later(() => setView((v) => ({ ...v, shakeZone: null })), SHAKE);
        }
      };

      // Reduced motion: no waiting, no shake, jump straight to the final state.
      if (reducedMotion) {
        setView(finalView(null));
        return;
      }

      const startPatch: Record<number, ZoneState> = travels || stalls ? { [from]: "active" } : {};
      setView({
        zones: zonesWith(startPatch),
        packet: travels || stalls ? { zone: from, tone: "run" } : { zone: null, tone: "run" },
        terminal: cmd.ok.slice(0, 1),
        shakeZone: null,
        fixVisible: false,
        running: true,
      });

      if (anim.type === "init" || anim.type === "branch") {
        later(finish, START);
      } else if (anim.type === "merge") {
        later(() => setView((v) => ({ ...v, zones: zonesWith({ [anim.endZone]: "active" }) })), START);
        later(finish, START + MERGE);
      } else if (stalls) {
        later(finish, START);
      } else if (anim.type === "move") {
        later(() => setView((v) => ({ ...v, packet: { zone: anim.endZone, tone: "run" } })), START);
        later(() => {
          if (!broken) {
            finish();
            return;
          }
          // Arrive, show the error, then bounce back.
          setView({ ...finalView(shakeIndex), packet: { zone: anim.endZone, tone: "err" } });
          if (shakeIndex !== null) {
            later(() => setView((v) => ({ ...v, shakeZone: null })), SHAKE);
          }
          later(() => setView((v) => ({ ...v, packet: { zone: anim.startZone, tone: "err" } })), BOUNCE);
        }, START + HOP);
      } else {
        // pull: Remote -> Local Repo (short pause) -> Working Dir
        const mid = anim.midZone ?? anim.startZone;
        later(() => setView((v) => ({ ...v, packet: { zone: mid, tone: "run" } })), START);
        later(() => setView((v) => ({ ...v, zones: zonesWith({ [mid]: "active" }) })), START + HOP);
        later(
          () => setView((v) => ({ ...v, packet: { zone: anim.endZone, tone: "run" } })),
          START + HOP + MID_PAUSE
        );
        later(finish, START + HOP + MID_PAUSE + HOP);
      }
    },
    [cancel, later, zoneCount]
  );

  return { view, run, reset };
}
