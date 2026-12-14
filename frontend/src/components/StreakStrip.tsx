"use client";

import React from "react";
import { Check, Flame } from "lucide-react";
import type { StreakDay } from "@/types/rag";

interface StreakStripProps {
  streakDays: number;
  longestStreak?: number;
  activeToday?: boolean;
  atRisk?: boolean;
  days?: StreakDay[];
}

const LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

/** Flame, current and best streak, and the last seven days as dots. Used on Learn home and the dashboard. */
export function StreakStrip({ streakDays, longestStreak, activeToday, atRisk, days = [] }: StreakStripProps) {
  const activeCount = days.filter((d) => d.active).length;
  const status = activeToday
    ? "Done for today. See you tomorrow."
    : atRisk
      ? "Not done today yet. One quiz or one tutor question keeps your streak."
      : "Finish one step or take one quiz today to start a streak.";

  return (
    <div data-testid="streak-strip" className="space-y-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--text-primary)]">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Flame className="h-4 w-4 text-[var(--accent-coral)]" aria-hidden="true" />
          {streakDays}-day streak
        </span>
        {typeof longestStreak === "number" && (
          <span className="text-[var(--text-muted)]">
            Best: {Math.max(longestStreak, streakDays)} {Math.max(longestStreak, streakDays) === 1 ? "day" : "days"}
          </span>
        )}
      </div>

      {days.length > 0 && (
        <ol
          aria-label={`Last 7 days: active on ${activeCount} of ${days.length} days`}
          className="flex items-center gap-1.5"
        >
          {days.map((d, i) => {
            const isToday = i === days.length - 1;
            const letter = LETTERS[new Date(`${d.date}T00:00:00`).getDay()];
            return (
              <li key={d.date} className="flex flex-col items-center gap-1">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] ${
                    d.active
                      ? "border-[var(--badge-success-border)] bg-[var(--badge-success-bg)] text-[var(--badge-success-text)]"
                      : isToday
                        ? "border-[var(--accent-blue)] text-[var(--text-muted)]"
                        : "border-[var(--border-subtle)] text-[var(--text-muted)]"
                  }`}
                >
                  {d.active ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                  <span className="sr-only">
                    {d.date}: {d.active ? "active" : "not active"}
                  </span>
                </span>
                <span aria-hidden="true" className="text-[10px] text-[var(--text-muted)]">
                  {letter}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      <p className="text-xs text-[var(--text-muted)]">{status}</p>
    </div>
  );
}
