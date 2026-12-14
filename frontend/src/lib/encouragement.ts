// Encouragement after a quiz, and a gentle once-a-day streak reminder.
// Pure functions with no React, so they can be unit tested:
//   node --test src/lib/encouragement.test.ts   (from frontend/, Node 22.6+)
// All lines are our own wording. Nothing here is a quotation, so nothing is attributed to anyone.

export type Tone = "celebrate" | "good" | "keep-going" | "gentle";

export interface Feedback {
  tone: Tone;
  title: string;
  body: string;
}

export interface QuizFeedbackOptions {
  /** Percent on the attempt before this one, for the same topic, if any. */
  previousPercent?: number | null;
  /** Used only to pick between equally good lines, so the same attempt always reads the same. */
  variant?: number;
}

const CELEBRATE = [
  "Outstanding. You clearly know how this works.",
  "Top marks territory. That is real understanding, not luck.",
  "Brilliant work. Try the next topic while it is fresh.",
];
const GOOD = [
  "Solid result. A quick look at the misses and you will have it.",
  "Nicely done. You are most of the way there.",
  "Good going. The explanations below will close the gap.",
];
const KEEP_GOING = [
  "You are building it. Read the explanations, then try again.",
  "Halfway is a real start. Every miss shows you what to review.",
  "Keep going. Each attempt makes the idea clearer.",
];
const GENTLE = [
  "Better luck next time. A hard first try is how learning starts.",
  "Better luck next time. Read the explanations below and go again, no pressure.",
  "Not yet, and that is fine. Your score is private and only you see it.",
];

function pick(lines: string[], variant: number): string {
  return lines[Math.abs(Math.trunc(variant)) % lines.length];
}

export function toneForPercent(percent: number): Tone {
  if (percent >= 90) return "celebrate";
  if (percent >= 70) return "good";
  if (percent >= 40) return "keep-going";
  return "gentle";
}

export function quizFeedback(percent: number, options: QuizFeedbackOptions = {}): Feedback {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  const tone = toneForPercent(p);
  const variant = options.variant ?? p;
  const lines = { celebrate: CELEBRATE, good: GOOD, "keep-going": KEEP_GOING, gentle: GENTLE }[tone];
  const titles: Record<Tone, string> = {
    celebrate: `${p}%. Excellent!`,
    good: `${p}%. Well done!`,
    "keep-going": `${p}%. Good effort!`,
    gentle: `${p}%. Better luck next time`,
  };

  let body = pick(lines, variant);
  const prev = options.previousPercent;
  if (typeof prev === "number") {
    const before = Math.round(prev);
    if (p > before) body = `Up from ${before}% last time. That is real progress. ${body}`;
    else if (p === before && p < 100) body = `Same as last time (${before}%). ${body}`;
  }
  return { tone, title: titles[tone], body };
}

// ---------------------------------------------------------------- streak reminder

export interface StreakState {
  streakDays: number;
  longestStreak: number;
  activeToday: boolean;
  atRisk: boolean;
}

export interface Nudge {
  title: string;
  body: string;
  cta: string;
}

/** What to say when the user opens the app today. Returns null when there is nothing worth interrupting for. */
export function streakNudge(s: StreakState): Nudge | null {
  if (s.activeToday) return null;
  if (s.atRisk && s.streakDays > 0) {
    const days = s.streakDays === 1 ? "1-day" : `${s.streakDays}-day`;
    return {
      title: `Your ${days} streak is waiting`,
      body:
        s.streakDays >= 7
          ? `${s.streakDays} days in a row is a real habit. One short quiz or one tutor question keeps it going today.`
          : "One short quiz or one tutor question keeps it going. It takes about two minutes.",
      cta: "Keep my streak",
    };
  }
  if (s.longestStreak > 0) {
    return {
      title: "Welcome back",
      body: `Your best run was ${s.longestStreak} ${s.longestStreak === 1 ? "day" : "days"}. Finish one step today to start a new one.`,
      cta: "Start a new streak",
    };
  }
  return null; // brand new: they are already here, so no pop-up. The streak card explains how to start.
}

/** Show at most one reminder per local calendar day, and never to someone who muted them. */
export function shouldShowNudge(lastShownDay: string | null, today: string, muted: boolean): boolean {
  return !muted && lastShownDay !== today;
}

/** The user's own calendar day as YYYY-MM-DD (not UTC). */
export function localDay(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Minutes east of UTC, which is what the backend expects (India = 330). */
export function tzOffsetMinutes(now: Date = new Date()): number {
  return -now.getTimezoneOffset();
}
