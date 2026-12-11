# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

HTW (MindSprint 2K26 hackathon, Agentic AI) built on top of **StudyRAG V3**, a RAG study assistant that existed before the event (git tag `pre-hackathon-baseline`). Only work done during the event counts as new, so keep commits small and update `htw-mindsprint-sprint-pack/htw/DISCLOSURE_TEMPLATE.md` (new / AI-assisted / third-party).

`htw-mindsprint-sprint-pack/` holds the hackathon brief: its own `CLAUDE.md` (working rules and cut list), `htw/sprint/S0–S8.md` (sprint tasks, given one at a time), and `htw/docs/05_ARCHITECTURE_SPRINT.md`. Read its `CLAUDE.md` before doing sprint work. Key rules from it: do not read or print `.env` files or keys; ask before installing packages, deleting files or running migrations; never claim unmeasured results; add pytest tests for every new endpoint; never send quiz answers to the client before grading; rate-limit and length-cap new routes; no `dangerouslySetInnerHTML` with user content; the tutor must say it cannot find an answer when sources do not support it.

## Commands

Backend (run from `backend/`; Python version in `.python-version`):
- Install: `pip install -r requirements.txt`
- Dev server: `uvicorn app.main:app --reload` (the Dockerfile serves on port 7860)
- All tests: `pytest` (`pytest.ini` sets `pythonpath = .`, `testpaths = tests`)
- Single test: `pytest tests/test_agent_chat.py::test_name -k keyword`

Frontend (run from `frontend/`; Next.js 15, React 19, Tailwind 4):
- `npm run dev` (turbopack), `npm run build`, `npm run lint`. There is no frontend test runner.

Config: copy `.env.example` to `.env`. Without `DATABASE_URL`/Supabase vars the backend falls back to local SQLite and local Qdrant under `DATA_DIR`.

## Architecture

**Backend (`backend/app`)** is a FastAPI app. `main.py` is a single large file: `create_app()` (line ~437) builds the app and registers all routes, and `app = create_app()` sits at the bottom. It wires together the settings, SQLite/Postgres store, embedder, indexer, reranker, LLM router and agent graph.

- `agent/graph.py` — LangGraph corrective-RAG agent (`AgenticRAGGraph`), state in `AgentState`. Flow: `contextualize_query` → `subject_router` → one of `full_doc_loader` / `two_hop_retriever` (both go straight to the synthesizer) or `query_decomposer` → `hybrid_retriever` → `reranker` → `crag_grader` → (retry via `query_rewriter` back to `hybrid_retriever`, or) `grounded_synthesizer`. Routing is partly regex-driven (`_OVERVIEW_QUERY_RE`, `_TWO_HOP_QUERY_RE`, etc.). Its stream method yields SSE events `trace`, `token`, `citations`, `done`, `error`, which the frontend pipeline graph renders. Out-of-scope answers use `NOT_FOUND_MESSAGE`.
- `agent/llm_router.py` — picks among Groq, Gemini and Ollama, with fallback on errors and per-request BYOK keys (request-scoped via set/reset helpers). Always pass errors through `sanitize_error_message`.
- `agent/flashcards.py` — flashcards, quiz generation and grading.
- `ingestion/` (parser → `PagePinnedChunker` → `HybridIndexer`) builds parent/child chunks pinned to pages and indexes dense + sparse vectors into Qdrant. `retrieval/reranker.py` is the cross-encoder reranker.
- `db/sqlite_store.py` — metadata store that supports both Postgres and SQLite; `db/supabase_storage.py` stores PDFs. Schema for Supabase is in `supabase_schema.sql`.
- `auth.py` — JWT (cookie `SESSION_COOKIE_NAME`), bcrypt, password-reset OTP via Resend/Brevo (logs OTP to console if unset).

Invariants: retrieval is isolated per user via Qdrant payload filters `user_id` and `subject`. `EMBEDDING_MODEL` must never change after documents are indexed. `main.py` contains a Python 3.9.0 Pydantic Literal patch; leave it alone.

**Frontend (`frontend/src`)** is a single-page app: `app/page.tsx` switches `activeView` (dashboard | chat | flashcards). Components are in `components/`, the API client in `lib/api.ts`, shared types in `types/rag.ts`. Theming uses CSS variables in `app/globals.css` toggled via `data-theme`; use only existing variables and honour `prefers-reduced-motion`.

**HTW Learn content** lives in `content/` (seed `learn_seed.json`, library docs in `content/sources/`, eval set). `backend/content/` is a **manual mirror** that Render and Docker use, because only `backend/` is deployed. Change both. The node library documents are generated from the seed (`scripts/generate_docs.py`); regenerate only the node docs, because the script also rewrites the licence manifest. The Learn UI is in `frontend/src/components/learn/`, and the Git hub is in `learn/hub/` (themed by `hub.css`, reached from the Learn home card).

**Tests** in `backend/tests` are named by sprint/feature (`test_upgrade_sprint1–3`, `test_production_fixes`, etc.).

**`ml_finetuning/`** is a separate offline pipeline (dataset build, embedding/QLoRA fine-tuning, RAGAS eval) with its own `requirements.txt` and README.
