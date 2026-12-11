# Repo audit: agentic-rag-study-v3

## Honesty note
Read: file list (about 28,000 lines), `.env.example`, `.gitignore`, a secret scan, `main.py` routes, signup and login, `/upload`, `/chat`, the agent in `agent/graph.py`, retrieval filters in `ingestion/indexer.py`, JSON parsing in `agent/flashcards.py`, theme variables in `globals.css`, view switching in `page.tsx`, the function list in `lib/api.ts`. Not done: running the app or tests, and reading every line. Items marked likely are hypotheses to reproduce first.

## Already built (do not rebuild)
- Auth: JWT, bcrypt, signup, login, logout, email OTP reset, users mirrored to Qdrant
- Retrieval: Qdrant dense plus BM25 plus RRF, optional cross-encoder reranker, parent-child chunks
- Agent: contextualize, subject router, query decomposer, two-hop retrieval, reranker, CRAG grader, rewriter, grounded synthesizer, study modes (study, exam, eli5), strict grounding
- Streaming: `/chat` sends SSE events trace, token, citations, done, error
- Features: subjects, PDF viewer, flashcards, quiz, dashboard, saved citations, shares, BYOK, `FREE_DAILY_QUOTA` (default 20)
- UI: AgentPipelineGraph, KnowledgeGalaxy, OrbAssistant, light and dark variables with data-theme
- Retrieval is isolated by `user_id` and `subject` in the Qdrant payload

## Problems found
1. Flashcard and quiz glitches (likely): AI JSON is parsed once, and failure drops to a fallback. Fix with a shared helper: strip code fences, validate shape, re-ask up to 2 times, then the existing fallback.
2. Subject tag glitches (hypothesis): rename updates the database and the Qdrant payload in separate steps. Refetch subjects after every create, rename and delete, and add a test.
3. Hard-coded not-found text ("Not found in the uploaded PDFs"). Make it a parameter and keep the default.
4. Daily quota of 20 can lock out a jury. Give Learn its own higher limit and use a demo account.
5. Login errors reveal which emails are registered. Low priority.
6. The embedding model (default `BAAI/bge-m3`) must match between ingestion and answering.
7. Free-tier servers sleep. Wake the backend before every demo.

## Secrets
No real secrets were found in the zip. `.gitignore` excludes `.env`.
