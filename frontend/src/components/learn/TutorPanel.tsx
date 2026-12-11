"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Archive, Loader2, SearchX, Send, ShieldCheck } from "lucide-react";
import { AgentPipelineGraph } from "@/components/AgentPipelineGraph";
import { MarkdownMessage } from "@/components/MarkdownMessage";
import { streamLearnAsk } from "@/lib/api";
import {
  findCachedAnswer,
  loadCachedAnswers,
  type CachedAnswers,
  type CachedEntry,
} from "@/lib/learnCache";
import type {
  CitationItem,
  LearnDonePayload,
  LearnLevel,
  ThemeMode,
  TraceStep,
} from "@/types/rag";

const MAX_LEN = 500;
const REFUSAL = "Not found in the HTW sources.";
const LEVEL_NAME: Record<LearnLevel, string> = { eli5: "ELI5", student: "Student", engineer: "Engineer" };

interface TutorPanelProps {
  topicId: string;
  nodeId: string | null;
  nodeName: string | null;
  level: LearnLevel;
  theme: ThemeMode;
  onAsked: () => void;
}

export function TutorPanel({ topicId, nodeId, nodeName, level, theme, onAsked }: TutorPanelProps) {
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const [traces, setTraces] = useState<TraceStep[]>([]);
  const [answer, setAnswer] = useState("");
  const [citations, setCitations] = useState<CitationItem[]>([]);
  const [done, setDone] = useState<LearnDonePayload | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cached, setCached] = useState<CachedEntry | null>(null);
  const [cache, setCache] = useState<CachedAnswers | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let alive = true;
    void loadCachedAnswers().then((c) => {
      if (alive) setCache(c);
    });
    return () => {
      alive = false;
      abortRef.current?.abort();
    };
  }, []);

  const demoQuestions = useMemo(
    () => (cache?.entries ?? []).filter((e) => e.topic_id === topicId).slice(0, 4),
    [cache, topicId]
  );

  async function ask(text: string) {
    const q = text.trim();
    if (!q || streaming) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setAsked(q);
    setTraces([]);
    setAnswer("");
    setCitations([]);
    setDone(null);
    setError(null);
    setCached(null);
    setStreaming(true);
    let streamError: string | null = null;
    try {
      await streamLearnAsk(
        { question: q, topic_id: topicId, node_id: nodeId, level },
        {
          onTrace: (t) => setTraces((prev) => [...prev, t]),
          onToken: (t) => setAnswer((a) => a + t),
          onCitations: setCitations,
          onDone: (p) => {
            setDone(p);
            if (p.answer) setAnswer(p.answer);
          },
          onError: (d) => {
            streamError = d;
          },
        },
        controller.signal
      );
      if (streamError) throw new Error(streamError);
      onAsked();
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : "The tutor could not be reached.");
      // Offline fallback: only a near-identical demo question gets a cached answer.
      const hit = findCachedAnswer(q, await loadCachedAnswers(), topicId);
      if (hit) {
        setCached(hit);
        setAnswer("");
      }
    } finally {
      if (abortRef.current === controller) setStreaming(false);
    }
  }

  const refused = !!done && (done.refused || answer.trim() === REFUSAL);

  return (
    <section aria-label="Ask the tutor" className="space-y-3">
      <p className="text-sm text-[var(--text-muted)]">
        The tutor answers <strong>only</strong> from the HTW library, cites every source, and says so when it
        cannot find an answer.
        {nodeName ? ` You are on “${nodeName}”.` : ""} Level: <strong>{LEVEL_NAME[level]}</strong>.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(question);
        }}
        className="space-y-1.5"
      >
        <label htmlFor="tutor-q" className="text-sm font-medium text-[var(--text-primary)]">
          Your question
        </label>
        <div className="flex gap-2">
          <input
            id="tutor-q"
            value={question}
            maxLength={MAX_LEN}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. Why does overlap help when chunking?"
            className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
          />
          <button
            type="submit"
            disabled={streaming || !question.trim()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent-blue)] px-4 text-sm font-medium text-white disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          >
            {streaming ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            Ask
          </button>
        </div>
        <p className="text-[13px] text-[var(--text-muted)]">
          {question.length}/{MAX_LEN} characters
        </p>
      </form>

      {demoQuestions.length > 0 && (
        <div>
          <p className="text-[13px] text-[var(--text-muted)]">Try a demo question:</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {demoQuestions.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setQuestion(d.question);
                  void ask(d.question);
                }}
                className="rounded-full border border-[var(--border-pill)] bg-[var(--bg-pill)] px-3 py-1.5 text-left text-[13px] text-[var(--text-pill)] hover:border-[var(--border-pill-hover)] cursor-pointer"
              >
                {d.question}
              </button>
            ))}
          </div>
        </div>
      )}

      {asked && (
        <div className="space-y-3" aria-live="polite">
          <p className="text-sm text-[var(--text-muted)]">
            You asked: <span className="text-[var(--text-primary)]">{asked}</span>
          </p>

          {(traces.length > 0 || streaming) && (
            <AgentPipelineGraph traces={traces} isStreaming={streaming} />
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[var(--badge-error-border)] bg-[var(--badge-error-bg)] px-3 py-2 text-sm text-[var(--badge-error-text)]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {error}
                {!cached &&
                  " No cached answer exists for this question. Try one of the demo questions above, or ask again in a moment."}
              </span>
            </div>
          )}

          {cached && (
            <div className="space-y-2 rounded-2xl border border-[var(--badge-warn-border)] bg-[var(--badge-warn-bg)] p-3">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--badge-warn-text)]">
                <Archive className="h-4 w-4" aria-hidden="true" /> Cached answer (not generated live)
              </p>
              <p className="text-[13px] text-[var(--text-primary)]">
                The tutor is unreachable, so this is the lesson text for the closest demo question: “
                {cached.question}”.
              </p>
              <MarkdownMessage content={cached.answer} theme={theme} />
              <p className="text-[13px] text-[var(--text-muted)]">
                Sources: {cached.sources.map((s) => s.file_name).join(", ")}
              </p>
            </div>
          )}

          {!cached && refused && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-2xl border border-[var(--badge-warn-border)] bg-[var(--badge-warn-bg)] p-3 text-sm text-[var(--text-primary)]"
            >
              <SearchX className="mt-0.5 h-4 w-4 shrink-0 text-[var(--badge-warn-text)]" aria-hidden="true" />
              <span>
                <strong>{REFUSAL}</strong> The tutor searched the library and found no evidence for this, so it
                will not guess. Try rewording, or ask about one of this topic&apos;s steps.
              </span>
            </div>
          )}

          {!cached && answer && !refused && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <MarkdownMessage content={answer} citations={citations} theme={theme} />
              {done?.grounded && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-[var(--badge-success-text)]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Grounded: {citations.length} cited source{citations.length === 1 ? "" : "s"}
                  {done.first_token_ms != null && ` · first word after ${done.first_token_ms} ms`}
                </p>
              )}
            </div>
          )}

          {!cached && citations.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Retrieved chunks</h3>
              <ol className="mt-1.5 space-y-2">
                {citations.map((c) => (
                  <li
                    key={`${c.child_id}-${c.source_id}`}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-[13px]"
                  >
                    <p className="flex flex-wrap gap-x-3 text-[var(--text-muted)]">
                      <span className="font-medium text-[var(--text-primary)]">
                        [{c.source_id}] {c.file_name}
                      </span>
                      {c.section_heading && <span>{c.section_heading}</span>}
                      <span title="Cross-encoder relevance score">
                        score {Number(c.rerank_score).toFixed(2)}
                      </span>
                    </p>
                    <p className="mt-1 text-[var(--text-primary)]">{c.snippet}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
