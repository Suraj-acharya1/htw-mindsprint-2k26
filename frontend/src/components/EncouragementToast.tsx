"use client";

import React, { useEffect } from "react";
import { Flame, Heart, Sparkles, Trophy, X } from "lucide-react";
import type { Tone } from "@/lib/encouragement";

export type ToastKind = Tone | "streak";

interface EncouragementToastProps {
  kind: ToastKind;
  title: string;
  body: string;
  onDismiss: () => void;
  /** Optional main button, e.g. "Keep my streak". */
  action?: { label: string; onClick: () => void };
  /** Offers "Don't remind me again" (streak reminders only). */
  onMute?: () => void;
}

const LOOK: Record<ToastKind, { chip: string; Icon: typeof Sparkles }> = {
  celebrate: { chip: "success", Icon: Trophy },
  good: { chip: "info", Icon: Sparkles },
  "keep-going": { chip: "info", Icon: Sparkles },
  gentle: { chip: "info", Icon: Heart },
  streak: { chip: "warn", Icon: Flame },
};

/**
 * A small, polite pop-up. It does not steal focus or block the page (role="status"),
 * has no timer so nobody is rushed, and closes with its button or the Escape key.
 */
export function EncouragementToast({ kind, title, body, onDismiss, action, onMute }: EncouragementToastProps) {
  const { chip, Icon } = LOOK[kind];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onDismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="encouragement-toast"
      data-kind={kind}
      className="htw-toast fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-md gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xl sm:left-auto sm:right-5"
    >
      <span
        aria-hidden="true"
        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border"
        style={{
          backgroundColor: `var(--badge-${chip}-bg)`,
          borderColor: `var(--badge-${chip}-border)`,
          color: `var(--badge-${chip}-text)`,
        }}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="text-sm font-semibold text-[var(--text-primary)]">{title}</p>
        <p className="text-sm text-[var(--text-muted)]">{body}</p>
        {(action || onMute) && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
            {action && (
              <button
                type="button"
                onClick={action.onClick}
                className="rounded-xl bg-[var(--accent-blue)] px-3 py-1.5 text-sm font-medium text-white cursor-pointer"
              >
                {action.label}
              </button>
            )}
            {onMute && (
              <button
                type="button"
                onClick={onMute}
                className="text-xs text-[var(--text-muted)] underline hover:text-[var(--text-primary)] cursor-pointer"
              >
                Don&apos;t remind me again
              </button>
            )}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="h-8 w-8 shrink-0 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
      >
        <X className="mx-auto h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
