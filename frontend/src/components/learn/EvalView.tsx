"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { fetchLearnEval } from "@/lib/api";
import type { LearnEvalResponse } from "@/types/rag";

const ROWS: [string, string, string][] = [
  ["hit_at_5_agentic", "Hit@5, agentic tutor", "Expected document is among the cited chunks"],
  ["hit_at_5_naive_retrieval", "Hit@5, naive retrieval baseline", "Expected document is in the top 5 of one plain search (no grading, no rewriting)"],
  ["groundedness_rate", "Grounded answers", "Answers that came with citations and were not refusals"],
  ["refusal_accuracy_off_topic", "Refusal accuracy (off-topic)", "Off-topic questions that the tutor declined"],
  ["false_refusal_rate_answerable", "False refusals (answerable)", "Answerable questions that the tutor declined (lower is better)"],
  ["median_first_token_ms", "Median time to first token (ms)", "Measured on this server"],
  ["median_total_ms", "Median time to full answer (ms)", "Measured on this server"],
];

function fmt(key: string, v: number | null | undefined): string {
  if (v === null || v === undefined) return "not measured";
  return key.endsWith("_ms") ? `${v} ms` : `${Math.round(v * 100)}%`;
}

export function EvalView() {
  const [data, setData] = useState<LearnEvalResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLearnEval().then(setData).catch((e) => setError(e instanceof Error ? e.message : "Could not load results."));
  }, []);

  if (error) return <p role="alert" className="text-sm text-[var(--badge-error-text)]">{error}</p>;
  if (!data) {
    return (
      <p role="status" className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading results…
      </p>
    );
  }
  if (!data.available || !data.summary) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-sm text-[var(--text-primary)] space-y-2">
        <h2 className="text-base font-semibold">No evaluation has been measured yet</h2>
        <p className="text-[var(--text-muted)]">
          We only show numbers from a real run. With the backend running and the library ingested, run <code>python scripts/run_eval.py</code> from the repository root. It writes <code>content/eval/results.json</code> and this page then shows it.
        </p>
      </div>
    );
  }
  const s = data.summary;
  return (
    <section className="space-y-3" aria-labelledby="eval-heading">
      <h2 id="eval-heading" className="text-base font-semibold text-[var(--text-primary)]">Measured evaluation</h2>
      <p className="text-sm text-[var(--text-muted)]">
        Measured {data.measured_at ? new Date(data.measured_at).toLocaleString() : "(date unknown)"} on {s.answerable_measured ?? 0} answerable and {s.off_topic_measured ?? 0} off-topic questions ({s.errors ?? 0} errored and are not counted).
        The naive baseline is retrieval only, so it has no answer-level metrics.
      </p>
      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)]">
        <table className="w-full text-left text-sm text-[var(--text-primary)]">
          <caption className="sr-only">Evaluation metrics</caption>
          <thead className="bg-[var(--bg-surface)] text-[var(--text-muted)]">
            <tr><th scope="col" className="px-3 py-2">Metric</th><th scope="col" className="px-3 py-2">Result</th><th scope="col" className="px-3 py-2">What it means</th></tr>
          </thead>
          <tbody>
            {ROWS.map(([key, label, desc]) => (
              <tr key={key} className="border-t border-[var(--border-subtle)]">
                <th scope="row" className="px-3 py-2 font-medium">{label}</th>
                <td className="px-3 py-2">{fmt(key, s[key])}</td>
                <td className="px-3 py-2 text-[var(--text-muted)]">{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
