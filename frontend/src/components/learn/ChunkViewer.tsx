"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { fetchLearnLabChunks, fetchLearnLabDocuments } from "@/lib/api";
import type { LearnLabResponse } from "@/types/rag";

type Mode = "raw" | "chunks" | "retrieved";

/**
 * Chunk viewer: one library document shown three ways (raw text, chunk boundaries, retrieved chunks).
 * Retrieval here is a BM25 teaching demo on this single document; the tutor itself uses hybrid search.
 */
export function ChunkViewer({ topicId }: { topicId: string }) {
  const [docs, setDocs] = useState<{ id: string; name: string }[]>([]);
  const [docId, setDocId] = useState("");
  const [question, setQuestion] = useState("");
  const [data, setData] = useState<LearnLabResponse | null>(null);
  const [mode, setMode] = useState<Mode>("chunks");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (id: string, q?: string) => {
    setBusy(true);
    setError(null);
    try {
      setData(await fetchLearnLabChunks(id, q));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the document.");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    fetchLearnLabDocuments()
      .then((all) => {
        if (!alive) return;
        const mine = all.filter((d) => d.topic_id === topicId && !d.name.startsWith("99-"));
        setDocs(mine);
        const first = mine.find((d) => d.name.includes("chunking")) ?? mine[0];
        if (first) {
          setDocId(first.id);
          void load(first.id);
        }
      })
      .catch((err) => alive && setError(err instanceof Error ? err.message : "Could not load documents."));
    return () => {
      alive = false;
    };
  }, [topicId, load]);

  const retrievedRank = new Map(data?.retrieved.map((r, i) => [r.index, { rank: i + 1, score: r.score }]) ?? []);

  return (
    <section aria-label="Chunk viewer" className="space-y-3">
      <p className="text-sm text-[var(--text-muted)]">
        See how a library document is split into chunks (about 600 to 900 characters, 120 overlap, heading path kept) and which chunks a question would pull back.
      </p>
      <div className="flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="lab-doc">Document</label>
        <select
          id="lab-doc"
          value={docId}
          onChange={(e) => {
            setDocId(e.target.value);
            void load(e.target.value, question);
          }}
          className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-sm text-[var(--text-primary)]"
        >
          {docs.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <form
          className="flex min-w-[220px] flex-1 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (docId) {
              void load(docId, question.trim());
              setMode("retrieved");
            }
          }}
        >
          <label className="sr-only" htmlFor="lab-q">Question for retrieval</label>
          <input
            id="lab-q"
            value={question}
            maxLength={300}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask something this document answers"
            className="min-h-[40px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
          />
          <button type="submit" disabled={busy || !question.trim()} className="rounded-xl bg-[var(--accent-blue)] px-3 text-sm font-medium text-white disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed">
            Retrieve
          </button>
        </form>
      </div>

      <div role="tablist" aria-label="Chunk view" className="flex gap-1.5">
        {([
          ["raw", "Raw text"],
          ["chunks", "Chunk boundaries"],
          ["retrieved", "Retrieved chunks"],
        ] as [Mode, string][]).map(([m, label]) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-full border px-3 py-1.5 text-sm cursor-pointer ${
              mode === m
                ? "border-[var(--accent-blue)] bg-[var(--badge-info-bg)] text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {busy && (
        <p className="flex items-center gap-2 text-sm text-[var(--text-muted)]" role="status">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading…
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-xl border border-[var(--badge-error-border)] bg-[var(--badge-error-bg)] px-3 py-2 text-sm text-[var(--badge-error-text)]">{error}</p>
      )}

      {data && mode === "raw" && (
        <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-[13px] text-[var(--text-primary)]">{data.text}</pre>
      )}

      {data && mode !== "raw" && (
        <>
          {mode === "retrieved" && data.retrieved.length === 0 && (
            <p className="text-sm text-[var(--text-muted)]">
              Ask a question and press Retrieve. If nothing matches, no chunk is returned, just like the tutor refusing.
            </p>
          )}
          <ol className="max-h-[480px] space-y-2 overflow-auto">
            {data.chunks.map((c, i) => {
              const hit = retrievedRank.get(c.index);
              const prev = data.chunks[i - 1];
              const overlap = prev ? Math.max(0, prev.end - c.start) : 0;
              const dim = mode === "retrieved" && data.retrieved.length > 0 && !hit;
              return (
                <li
                  key={c.index}
                  className={`rounded-2xl border p-3 ${
                    hit && mode === "retrieved"
                      ? "border-[var(--badge-success-border)] bg-[var(--badge-success-bg)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                  } ${dim ? "opacity-60" : ""}`}
                >
                  <p className="flex flex-wrap items-center gap-x-3 text-[13px] text-[var(--text-muted)]">
                    <span className="font-medium text-[var(--text-primary)]">Chunk {c.index + 1}</span>
                    <span>characters {c.start}–{c.end}</span>
                    {c.heading && <span>under “{c.heading}”</span>}
                    {hit && (
                      <span className="rounded-full bg-[var(--accent-blue)] px-2 py-0.5 font-medium text-white">
                        Retrieved #{hit.rank} · score {hit.score}
                      </span>
                    )}
                  </p>
                  <p className="mt-1.5 whitespace-pre-wrap text-[13px] text-[var(--text-primary)]">
                    {overlap > 0 && (
                      <>
                        <span className="underline decoration-dotted" title="Overlap with the previous chunk">{c.text.slice(0, overlap)}</span>
                        {c.text.slice(overlap)}
                      </>
                    )}
                    {overlap === 0 && c.text}
                  </p>
                </li>
              );
            })}
          </ol>
          <p className="text-[13px] text-[var(--text-muted)]">
            Dotted underline = text repeated from the previous chunk (overlap). Retrieval: {data.retriever}. Embeddings are not drawn here: the tutor turns every chunk into a vector with the embedding model set on the server.
          </p>
        </>
      )}
    </section>
  );
}
