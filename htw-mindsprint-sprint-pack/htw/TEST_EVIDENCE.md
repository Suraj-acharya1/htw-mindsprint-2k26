# Test evidence (real output, 2026-12-11)

## Backend: `cd backend && pytest -q`
57 passed, 1 warning in 57.56s

Covers (backend/tests/test_htw_learn.py): auth on every /learn route, topics and quiz answers hidden before grading, server-side grading and bad input, per-user progress, rate limit, daily tutor limit separate from chat quota, tutor streaming with citations from the system library only (a learner's private note with the same subject name is never retrieved), off-topic refusal "Not found in the HTW sources.", chunk viewer + allowlist (path traversal rejected), seed/eval/manifest integrity, eval-script metrics, cached answers.

## Frontend helpers: `node --test src/lib/learnCache.test.ts`
ℹ tests 5
ℹ pass 5
ℹ fail 0
Also: `npm run lint` (0 errors), `npx tsc --noEmit` (clean), `npm run build` (passes).

## Manual end-to-end run (local backend, real embedding model BAAI/bge-small-en-v1.5, no LLM key)
- `scripts/ingest_htw.py`: 28 ok, 0 failed.
- Retrieval check through `/search-test`, subject-filtered, top 5: expected document found for **28 of 28** answerable questions (22 starter + 6 multi-step). This is retrieval only (single plain search, no reranker, no answer generation).

## Not measured
Agentic answer metrics (cited Hit@5, groundedness, refusal accuracy, latency) need an LLM key: run `python scripts/run_eval.py`. No such numbers are claimed here.
