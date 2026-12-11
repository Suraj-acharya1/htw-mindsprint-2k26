// Offline fallback for the Learn tutor. The cached answers are the lesson text written in
// learn_seed.json (built by scripts/build_cached_answers.py), NOT live AI output. The UI labels
// them "Cached". Matching is a plain word-overlap lookup, and the UI says so.

export interface CachedEntry {
  id: string;
  question: string;
  topic_id: string;
  answer: string;
  sources: { node_id: string; node_name: string; file_name: string }[];
}

export interface CachedAnswers {
  label: string;
  note: string;
  entries: CachedEntry[];
}

const STOP = new Set(
  "a an and are as at be by do does for from how i in is it of on or the to what when why with my me should".split(" ")
);

export function words(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => !STOP.has(w));
}

export function similarity(a: string, b: string): number {
  const x = new Set(words(a));
  const y = new Set(words(b));
  if (x.size === 0 || y.size === 0) return 0;
  let shared = 0;
  x.forEach((w) => {
    if (y.has(w)) shared += 1;
  });
  return shared / (x.size + y.size - shared);
}

/** Best cached entry for a question, or null if nothing is close enough (never guesses). */
export function findCachedAnswer(
  question: string,
  cache: CachedAnswers | null,
  topicId?: string,
  threshold = 0.6
): CachedEntry | null {
  if (!cache) return null;
  let best: CachedEntry | null = null;
  let bestScore = 0;
  for (const entry of cache.entries) {
    if (topicId && entry.topic_id !== topicId) continue;
    const score = similarity(question, entry.question);
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return best && bestScore >= threshold ? best : null;
}

let memo: Promise<CachedAnswers | null> | null = null;

export function loadCachedAnswers(): Promise<CachedAnswers | null> {
  if (!memo) {
    memo = fetch("/htw-cached-answers.json")
      .then((r) => (r.ok ? (r.json() as Promise<CachedAnswers>) : null))
      .catch(() => null);
  }
  return memo;
}
