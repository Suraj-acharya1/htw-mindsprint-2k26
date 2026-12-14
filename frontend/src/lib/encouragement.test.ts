// Run with: node --test src/lib/encouragement.test.ts   (from frontend/, Node 22.6+)
import test from "node:test";
import assert from "node:assert/strict";
import {
  localDay,
  quizFeedback,
  shouldShowNudge,
  streakNudge,
  toneForPercent,
  tzOffsetMinutes,
} from "./encouragement.ts";

test("tone follows the score bands", () => {
  assert.equal(toneForPercent(100), "celebrate");
  assert.equal(toneForPercent(90), "celebrate");
  assert.equal(toneForPercent(89), "good");
  assert.equal(toneForPercent(70), "good");
  assert.equal(toneForPercent(69), "keep-going");
  assert.equal(toneForPercent(40), "keep-going");
  assert.equal(toneForPercent(39), "gentle");
  assert.equal(toneForPercent(0), "gentle");
});

test("a low score gets a kind message and never a harsh one", () => {
  const f = quizFeedback(20);
  assert.equal(f.tone, "gentle");
  assert.match(f.title, /Better luck next time/);
  assert.doesNotMatch(f.title + f.body, /fail|stupid|bad|poor|worst/i);
});

test("improvement is named, and only when it is true", () => {
  assert.match(quizFeedback(60, { previousPercent: 40 }).body, /Up from 40% last time/);
  assert.doesNotMatch(quizFeedback(40, { previousPercent: 60 }).body, /Up from/);
  assert.match(quizFeedback(60, { previousPercent: 60 }).body, /Same as last time \(60%\)/);
  assert.doesNotMatch(quizFeedback(100, { previousPercent: 100 }).body, /Same as last time/);
  assert.doesNotMatch(quizFeedback(60).body, /last time/);
});

test("out-of-range scores are clamped and the same attempt always reads the same", () => {
  assert.equal(quizFeedback(250).title, "100%. Excellent!");
  assert.equal(quizFeedback(-5).tone, "gentle");
  assert.deepEqual(quizFeedback(55, { variant: 3 }), quizFeedback(55, { variant: 3 }));
});

test("streak reminder: at risk, broken, brand new, and already done today", () => {
  // atRisk means a streak exists and today is empty; the other cases are below.
  const base = { streakDays: 0, longestStreak: 0, activeToday: false, atRisk: false };
  assert.equal(streakNudge({ ...base, streakDays: 4, longestStreak: 4, activeToday: true }), null);

  const risk = streakNudge({ ...base, streakDays: 5, longestStreak: 5, atRisk: true });
  assert.match(risk!.title, /5-day streak is waiting/);

  const one = streakNudge({ ...base, streakDays: 1, longestStreak: 1, atRisk: true });
  assert.match(one!.title, /1-day streak/);

  const broken = streakNudge({ ...base, longestStreak: 9 });
  assert.match(broken!.body, /best run was 9 days/);

  assert.equal(streakNudge(base), null); // brand new users are not interrupted
});

test("reminder shows once a day and never to someone who muted it", () => {
  assert.equal(shouldShowNudge(null, "2026-12-14", false), true);
  assert.equal(shouldShowNudge("2026-12-13", "2026-12-14", false), true);
  assert.equal(shouldShowNudge("2026-12-14", "2026-12-14", false), false);
  assert.equal(shouldShowNudge(null, "2026-12-14", true), false);
});

test("local day and time-zone offset use the user's clock", () => {
  assert.equal(localDay(new Date(2026, 11, 4, 23, 59)), "2026-12-04");
  assert.equal(tzOffsetMinutes(new Date(2026, 11, 4)), -new Date(2026, 11, 4).getTimezoneOffset());
});
