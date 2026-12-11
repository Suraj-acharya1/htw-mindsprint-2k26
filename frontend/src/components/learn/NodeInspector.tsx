"use client";

import React, { useState } from "react";
import { CheckCircle2, ExternalLink } from "lucide-react";
import { ChunkViewer } from "@/components/learn/ChunkViewer";
import { TutorPanel } from "@/components/learn/TutorPanel";
import { safeHref } from "@/lib/safeUrl";
import type { LearnLevel, LearnLink, LearnNode, LearnTopic, ThemeMode } from "@/types/rag";

export type InspectorTab = "learn" | "ask" | "tools" | "resources" | "compare" | "lab";

const LEVELS: { id: LearnLevel; label: string; hint: string }[] = [
  { id: "eli5", label: "ELI5", hint: "Explain like I'm five" },
  { id: "student", label: "Student", hint: "Clear, with the right words" },
  { id: "engineer", label: "Engineer", hint: "Technical depth" },
];

const FACT_LABELS: [string, string][] = [
  ["role", "Role"],
  ["why_built", "Why it was built"],
  ["where_to_use", "Where to use it"],
  ["how_to_use", "How to use it"],
  ["who_can_use", "Who can use it"],
  ["free_version", "Free version"],
  ["paid_version", "Paid version"],
  ["why_required", "Why it is needed"],
  ["better_when", "When it is the better option"],
  ["currency_note", "Note on currency"],
];

const COST_LABEL: Record<string, string> = {
  free: "Free",
  "open-source": "Open source",
  "free-tier": "Free tier (limits change)",
  paid: "Paid",
};

function LinkCards({ items, kind }: { items: LearnLink[]; kind: "tool" | "resource" }) {
  if (items.length === 0) {
    return <p className="text-sm text-[var(--text-muted)]">Nothing listed for this step yet.</p>;
  }
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {items.map((it) => {
        const href = safeHref(it.u);
        const tag = kind === "tool" ? (COST_LABEL[it.cost ?? ""] ?? it.cost) : it.type;
        return (
          <li
            key={it.u + it.n}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
          >
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              {it.n}
              {tag && (
                <span className="rounded-full border border-[var(--border-pill)] px-2 py-0.5 text-[13px] font-normal text-[var(--text-muted)]">
                  {tag}
                </span>
              )}
            </p>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">{it.d}</p>
            {href && (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 text-[13px] text-[var(--accent-blue)] underline"
              >
                Open official page <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}

interface NodeInspectorProps {
  topic: LearnTopic;
  node: LearnNode;
  level: LearnLevel;
  onLevelChange: (l: LearnLevel) => void;
  theme: ThemeMode;
  tab: InspectorTab;
  onTabChange: (t: InspectorTab) => void;
  onComplete: (nodeId: string) => void;
  onAsked: () => void;
}

export function NodeInspector({
  topic,
  node,
  level,
  onLevelChange,
  theme,
  tab,
  onTabChange,
  onComplete,
  onAsked,
}: NodeInspectorProps) {
  const [completing, setCompleting] = useState(false);
  const tabs: [InspectorTab, string][] = [
    ["learn", "Learn"],
    ["ask", "Ask"],
    ["tools", "Free tools"],
    ["resources", "Resources"],
  ];
  if (topic.decision_guide) tabs.push(["compare", "Compare"]);
  if (topic.id === "rag") tabs.push(["lab", "Chunk viewer"]);
  const current = LEVELS.find((l) => l.id === level) ?? LEVELS[1];

  return (
    <section
      aria-label={`Inspector: ${node.name}`}
      className="htw-glass rounded-3xl p-3 sm:p-4"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">{node.name}</h2>
          <p className="text-[13px] text-[var(--text-muted)]">{node.role}</p>
        </div>
        <div>
          <div
            role="group"
            aria-label="Explanation level"
            className="inline-flex rounded-full border border-[var(--border-subtle)] p-0.5"
          >
            {LEVELS.map((l) => (
              <button
                key={l.id}
                type="button"
                aria-pressed={level === l.id}
                title={l.hint}
                onClick={() => onLevelChange(l.id)}
                className={`rounded-full px-3 py-1.5 text-sm cursor-pointer ${
                  level === l.id
                    ? "bg-[var(--accent-blue)] font-medium text-white"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <p className="mt-1 text-right text-[13px] text-[var(--text-muted)]">Level: {current.label}</p>
        </div>
      </header>

      <div role="tablist" aria-label="Inspector sections" className="mt-3 flex flex-wrap gap-1.5">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => onTabChange(id)}
            className={`rounded-full border px-3 py-1.5 text-sm cursor-pointer ${
              tab === id
                ? "border-[var(--accent-blue)] bg-[var(--badge-info-bg)] font-medium text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="mt-3">
        {tab === "learn" && (
          <div className="space-y-3">
            {/* React escapes this text; nothing here is ever rendered as HTML. */}
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-primary)]">
              {node[level]}
            </p>
            {node.code && (
              <pre className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-[13px] text-[var(--text-primary)]">
                <code>{node.code}</code>
              </pre>
            )}
            {node.deep && (
              <div className="space-y-3" aria-label={`Deep dive: ${node.name}`}>
                <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">How it works, step by step</h3>
                  <ol className="mt-2 space-y-2">
                    {node.deep.how_it_works.map((step, i) => (
                      <li key={i} className="flex gap-2.5 text-sm text-[var(--text-primary)]">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--badge-info-bg)] text-[13px] font-semibold text-[var(--badge-info-text)]"
                        >
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </section>
                <section className="rounded-2xl border border-[var(--badge-info-border)] bg-[var(--badge-info-bg)] p-3 text-sm text-[var(--text-primary)]">
                  <h3 className="font-semibold">Why it matters</h3>
                  <p className="mt-1">{node.deep.why_it_matters}</p>
                </section>
                <section className="rounded-2xl border border-[var(--badge-warn-border)] bg-[var(--badge-warn-bg)] p-3 text-sm text-[var(--text-primary)]">
                  <h3 className="font-semibold">Common mistakes</h3>
                  <ul className="mt-1 list-disc space-y-1 pl-5">
                    {node.deep.common_mistakes.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </section>
                <section className="rounded-2xl border border-[var(--badge-success-border)] bg-[var(--badge-success-bg)] p-3 text-sm text-[var(--text-primary)]">
                  <h3 className="font-semibold">Try it yourself</h3>
                  <p className="mt-1">{node.deep.try_it}</p>
                </section>
              </div>
            )}
            {node.facts && (
              <dl className="grid gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-sm sm:grid-cols-2">
                {FACT_LABELS.filter(([k]) => node.facts?.[k]).map(([k, label]) => (
                  <div key={k}>
                    <dt className="text-[13px] font-semibold text-[var(--text-muted)]">{label}</dt>
                    <dd className="text-[var(--text-primary)]">{node.facts?.[k]}</dd>
                  </div>
                ))}
              </dl>
            )}
            <button
              type="button"
              disabled={node.completed || completing}
              onClick={() => {
                setCompleting(true);
                onComplete(node.id);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] disabled:opacity-70 cursor-pointer disabled:cursor-default"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {node.completed ? "Marked as understood" : "Mark as understood"}
            </button>
          </div>
        )}
        {tab === "ask" && (
          <TutorPanel
            topicId={topic.id}
            nodeId={node.id}
            nodeName={node.name}
            level={level}
            theme={theme}
            onAsked={onAsked}
          />
        )}
        {tab === "tools" && <LinkCards items={node.tools} kind="tool" />}
        {tab === "resources" && <LinkCards items={node.resources} kind="resource" />}
        {tab === "compare" && topic.decision_guide && (
          <div className="space-y-2">
            {topic.pricing_note && (
              <p className="rounded-xl border border-[var(--badge-warn-border)] bg-[var(--badge-warn-bg)] px-3 py-2 text-sm text-[var(--text-primary)]">
                {topic.pricing_note}
                {topic.last_checked && ` Content last checked ${topic.last_checked}.`}
              </p>
            )}
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Which one should I pick?</h3>
            <ul className="space-y-2">
              {topic.decision_guide.map((g) => (
                <li
                  key={g.situation}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-sm text-[var(--text-primary)]"
                >
                  <p className="font-semibold">{g.situation}</p>
                  <p>Pick: {g.pick}</p>
                  <p className="text-[13px] text-[var(--text-muted)]">Why: {g.why}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
        {tab === "lab" && <ChunkViewer topicId={topic.id} />}
      </div>
    </section>
  );
}
