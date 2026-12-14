"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, BookOpen, GitBranch, Loader2, Menu, Moon, PanelLeftOpen, Sun } from "lucide-react";
import { EncouragementToast } from "@/components/EncouragementToast";
import { StreakStrip } from "@/components/StreakStrip";
import { localDay, shouldShowNudge, streakNudge, type Nudge } from "@/lib/encouragement";
import { EvalView } from "@/components/learn/EvalView";
import GitHubHub from "@/components/learn/hub/GitHubHub";
import { HowBuilt } from "@/components/learn/HowBuilt";
import { NodeInspector, type InspectorTab } from "@/components/learn/NodeInspector";
import { QuizView } from "@/components/learn/QuizView";
import { FlowMap } from "@/components/learn/FlowMap";
import { fetchLearnSummary, fetchLearnTopic, markLearnProgress } from "@/lib/api";
import type { LearnLevel, LearnSummary, LearnTopic, ThemeMode } from "@/types/rag";

type Page = "home" | "topic" | "quiz" | "eval" | "about" | "git";

// Per-browser convenience only (when the reminder last showed, and whether it was muted).
// Storage can be blocked, so every access is wrapped and the page works without it.
const NUDGE_DAY_KEY = "htw-nudge-day";
const NUDGE_MUTED_KEY = "htw-nudge-muted";
function readStore(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeStore(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* blocked storage: the reminder may show again, which is harmless */
  }
}

interface LearnViewProps {
  sidebarCollapsed: boolean;
  onExpandSidebar: () => void;
  onOpenMobileDrawer: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

function ProgressRing({ done, total }: { done: number; total: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const pct = total ? done / total : 0;
  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 48 48"
      role="img"
      aria-label={`${done} of ${total} steps completed`}
    >
      <circle cx="24" cy="24" r={r} fill="none" stroke="var(--border-subtle)" strokeWidth="4" />
      <circle
        cx="24"
        cy="24"
        r={r}
        fill="none"
        stroke="var(--accent-blue)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={`${c * pct} ${c}`}
        transform="rotate(-90 24 24)"
      />
      <text x="24" y="28" textAnchor="middle" fontSize="13" fill="var(--text-primary)">
        {done}/{total}
      </text>
    </svg>
  );
}

export function LearnView({
  sidebarCollapsed,
  onExpandSidebar,
  onOpenMobileDrawer,
  theme,
  onToggleTheme,
}: LearnViewProps) {
  const [page, setPage] = useState<Page>("home");
  const [summary, setSummary] = useState<LearnSummary | null>(null);
  const [topic, setTopic] = useState<LearnTopic | null>(null);
  const [nodeId, setNodeId] = useState<string | null>(null);
  const [level, setLevel] = useState<LearnLevel>("student");
  const [tab, setTab] = useState<InspectorTab>("learn");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshSummary = useCallback(async () => {
    try {
      setSummary(await fetchLearnSummary());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load Learn.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSummary();
  }, [refreshSummary]);

  // Gentle streak reminder: once per local day, only when the user opens the app, and mutable.
  const [nudge, setNudge] = useState<Nudge | null>(null);
  const nudgeChecked = useRef(false);
  useEffect(() => {
    if (!summary || nudgeChecked.current) return;
    nudgeChecked.current = true;
    const today = localDay();
    if (!shouldShowNudge(readStore(NUDGE_DAY_KEY), today, readStore(NUDGE_MUTED_KEY) === "1")) return;
    const n = streakNudge({
      streakDays: summary.streak_days,
      longestStreak: summary.longest_streak,
      activeToday: summary.active_today,
      atRisk: summary.streak_at_risk,
    });
    if (n) {
      writeStore(NUDGE_DAY_KEY, today);
      setNudge(n);
    }
  }, [summary]);

  async function openTopic(id: string, target: "topic" | "quiz" = "topic") {
    setLoading(true);
    setError(null);
    try {
      const t = await fetchLearnTopic(id);
      setTopic(t);
      setNodeId(t.nodes[0]?.id ?? null);
      setTab("learn");
      setPage(target === "quiz" && t.quiz.length > 0 ? "quiz" : "topic");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open the topic.");
    } finally {
      setLoading(false);
    }
  }

  async function complete(id: string) {
    try {
      await markLearnProgress(id);
      setTopic((t) => {
        if (!t) return t;
        const nodes = t.nodes.map((n) => (n.id === id ? { ...n, completed: true } : n));
        return { ...t, nodes, completed_nodes: nodes.filter((n) => n.completed).length };
      });
      void refreshSummary();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save progress.");
    }
  }

  const node = topic?.nodes.find((n) => n.id === nodeId) ?? null;
  const isActive = (p: Page) =>
    page === p || (p === "home" && (page === "topic" || page === "quiz" || page === "git"));
  const navBtn = (p: Page, label: string) => (
    <button
      key={p}
      type="button"
      aria-current={isActive(p) ? "page" : undefined}
      onClick={() => setPage(p)}
      className={`rounded-full px-3 py-1.5 text-sm cursor-pointer ${
        isActive(p)
          ? "bg-[var(--badge-info-bg)] font-medium text-[var(--text-primary)]"
          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
      }`}
    >
      {label}
    </button>
  );

  return (
    <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--bg-canvas)]">
      <header className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3 py-1.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenMobileDrawer}
            aria-label="Open menu"
            className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-surface)] md:hidden cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>
          {sidebarCollapsed && (
            <button
              type="button"
              onClick={onExpandSidebar}
              title="Expand sidebar"
              className="hidden rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface)] md:inline-flex cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}
          <nav aria-label="Learn sections" className="flex flex-wrap items-center gap-1">
            {navBtn("home", "Learn")}
            {navBtn("eval", "Evaluation")}
            {navBtn("about", "How this was built")}
          </nav>
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
        >
          {theme === "dark" ? (
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {theme === "dark" ? "Light" : "Dark"}
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-3.5 py-5 sm:px-6 sm:py-7">
        <div className="mx-auto max-w-5xl space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[var(--badge-error-border)] bg-[var(--badge-error-bg)] px-3 py-2 text-sm text-[var(--badge-error-text)]"
            >
              {error}{" "}
              <button type="button" className="underline cursor-pointer" onClick={() => void refreshSummary()}>
                Retry
              </button>
            </div>
          )}
          {loading && (
            <p role="status" className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading…
            </p>
          )}

          {page === "home" && summary && (
            <>
              <section
                aria-labelledby="learn-title"
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
              >
                <h1 id="learn-title" className="text-lg font-semibold text-[var(--text-primary)]">
                  You know how things work
                </h1>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Pick a topic, tap any step to learn it at your level, then ask a tutor that answers only from
                  cited sources.
                </p>
                <div className="mt-3">
                  <StreakStrip
                    streakDays={summary.streak_days}
                    longestStreak={summary.longest_streak}
                    activeToday={summary.active_today}
                    atRisk={summary.streak_at_risk}
                    days={summary.last_7_days}
                  />
                </div>
                <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-[var(--text-primary)]">
                  <div>
                    <dt className="sr-only">Progress</dt>
                    <dd>
                      {summary.completed_nodes} of {summary.total_nodes} steps completed
                    </dd>
                  </div>
                  <div>
                    <dt className="sr-only">Tutor questions today</dt>
                    <dd>
                      {summary.ask_today} of {summary.ask_limit} tutor questions used today
                    </dd>
                  </div>
                </dl>
              </section>

              {summary.topics.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">
                  No topics are loaded on this server. Check that content/learn_seed.json exists.
                </p>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {summary.topics.map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => void openTopic(t.id)}
                        className="htw-glass-node flex h-full w-full flex-col gap-2 rounded-3xl border border-[var(--border-subtle)] p-4 text-left hover:border-[var(--border-pill-hover)] cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)]"
                      >
                        <span className="flex items-start justify-between gap-3">
                          <span>
                            <span className="block text-[13px] text-[var(--text-muted)]">{t.category}</span>
                            <span className="block text-base font-semibold text-[var(--text-primary)]">
                              {t.title}
                            </span>
                          </span>
                          <ProgressRing done={t.completed_nodes} total={t.node_count} />
                        </span>
                        <span className="text-sm text-[var(--text-muted)]">{t.summary}</span>
                        <span className="mt-auto text-[13px] text-[var(--text-primary)]">
                          {t.best_quiz
                            ? `Best quiz: ${t.best_quiz.score}/${t.best_quiz.total}`
                            : `Quiz: ${t.quiz_count} questions, not taken yet`}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <section aria-label="Interactive Git and GitHub hub">
                <button
                  type="button"
                  onClick={() => setPage("git")}
                  className="htw-glass-node flex w-full items-center gap-4 rounded-3xl border border-[var(--border-subtle)] p-4 text-left hover:border-[var(--border-pill-hover)] cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--badge-info-bg)] text-[var(--accent-blue)]">
                    <GitBranch className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] text-[var(--text-muted)]">Interactive hub</span>
                    <span className="block text-base font-semibold text-[var(--text-primary)]">
                      Git &amp; GitHub: interactive radial hub
                    </span>
                    <span className="block text-sm text-[var(--text-muted)]">
                      Open the ring of 7 commands, run each one, then break it on purpose to see how to fix it.
                    </span>
                  </span>
                </button>
              </section>

              <section aria-label="Your activity" className="grid gap-3 md:grid-cols-2">
                <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">Recent tutor questions</h2>
                  {summary.recent_questions.length === 0 ? (
                    <p className="mt-1 text-sm text-[var(--text-muted)]">None yet. Open a topic and use the Ask tab.</p>
                  ) : (
                    <ul className="mt-1 space-y-1 text-sm text-[var(--text-primary)]">
                      {summary.recent_questions.map((q, i) => (
                        <li key={i}>
                          {q.question}{" "}
                          <span className="text-[13px] text-[var(--text-muted)]">
                            ({q.grounded ? "answered with sources" : "not found in sources"})
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">Recent quiz scores</h2>
                  {summary.quiz_attempts.length === 0 ? (
                    <p className="mt-1 text-sm text-[var(--text-muted)]">No quiz taken yet.</p>
                  ) : (
                    <ul className="mt-1 space-y-1 text-sm text-[var(--text-primary)]">
                      {summary.quiz_attempts.slice(0, 5).map((a) => (
                        <li key={a.attempt_id}>
                          {a.topic_id}: {a.score}/{a.total}{" "}
                          <span className="text-[13px] text-[var(--text-muted)]">
                            {new Date(a.created_at).toLocaleDateString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            </>
          )}

          {page === "topic" && topic && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPage("home");
                    void refreshSummary();
                  }}
                  className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All topics
                </button>
                <button
                  type="button"
                  onClick={() => setPage("quiz")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-blue)] px-3 py-2 text-sm font-medium text-white cursor-pointer"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" /> Take the quiz ({topic.quiz.length})
                </button>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-[var(--text-primary)]">{topic.title}</h1>
                <p className="text-sm text-[var(--text-muted)]">
                  {topic.summary} {topic.completed_nodes}/{topic.nodes.length} steps completed.
                </p>
                {topic.links_checked && (
                  <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                    Official links last opened and checked on {topic.links_checked}. Prices, versions and free tiers
                    change, so confirm on the official page. This library is small and updated by hand.
                  </p>
                )}
              </div>
              <FlowMap
                key={topic.id}
                topic={topic}
                selectedId={nodeId}
                onSelect={(id) => {
                  setNodeId(id);
                  setTab((t) => (t === "lab" || t === "compare" ? t : "learn"));
                }}
              />
              {node && (
                <NodeInspector
                  key={node.id}
                  topic={topic}
                  node={node}
                  level={level}
                  onLevelChange={setLevel}
                  theme={theme}
                  tab={tab}
                  onTabChange={setTab}
                  onComplete={(id) => void complete(id)}
                  onAsked={() => void refreshSummary()}
                />
              )}
            </>
          )}

          {page === "quiz" && topic && (
            <QuizView
              topic={topic}
              onGraded={() => void refreshSummary()}
              onClose={() => setPage("topic")}
            />
          )}
          {page === "git" && (
            <>
              <button
                type="button"
                onClick={() => setPage("home")}
                className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Learn
              </button>
              <GitHubHub />
            </>
          )}
          {page === "eval" && <EvalView />}
          {page === "about" && <HowBuilt />}
        </div>
      </div>
      {nudge && (
        <EncouragementToast
          kind="streak"
          title={nudge.title}
          body={nudge.body}
          onDismiss={() => setNudge(null)}
          onMute={() => {
            writeStore(NUDGE_MUTED_KEY, "1");
            setNudge(null);
          }}
          action={{
            label: nudge.cta,
            onClick: () => {
              setNudge(null);
              const target = summary?.topics.find((t) => t.quiz_count > 0) ?? summary?.topics[0];
              if (target) void openTopic(target.id, "quiz");
            },
          }}
        />
      )}
    </main>
  );
}
