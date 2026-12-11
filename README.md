# HTW: You Know How Things Work (MindSprint 2K26)

Pick a topic (Frontend, RAG, AI Tools), tap any step on the animated map, read it at ELI5, Student or Engineer level, see free tools and resources, and ask a tutor that **answers only from cited sources**, shows its agent steps and retrieved chunks, and says "Not found in the HTW sources." when it cannot answer.

Built on **StudyRAG V3** (our earlier project, git tag `pre-hackathon-baseline`). See "How this was built" inside the app, or `htw-mindsprint-sprint-pack/htw/DISCLOSURE_TEMPLATE.md`.

## Architecture
```
Next.js --JWT--> FastAPI /learn/*  --> LangGraph agent (agent/graph.py) --> Qdrant (user_id = HTW system account, subject = topic)
                      |                      '--> LLM via llm_router (Groq, Gemini, Ollama, BYOK)
                      '--> SQLite/Postgres: htw_progress, htw_quiz_attempts (lessons live in content/learn_seed.json, loaded into memory)
```
Routes (login + rate limit): `GET /learn/topics`, `GET /learn/topics/{id}`, `POST /learn/progress`, `POST /learn/quiz/grade` (server-side, answers never sent early), `GET /learn/summary`, `POST /learn/ask` (SSE: trace, token, citations, done, error), `GET /learn/eval`, `GET /learn/lab/documents`, `POST /learn/lab/chunks`.

## Run it
1. **Backend** (Python 3.11): `cd backend`, `python -m venv .venv`, activate it, `pip install -r requirements.txt`, copy `.env.example` to `.env` and add a free `GROQ_API_KEY` or `GEMINI_API_KEY`, then `uvicorn app.main:app --reload --port 8000`.
2. **Frontend**: `cd frontend`, `npm install`, create `.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:8000`, `npm run dev`, open http://localhost:3000.
3. **Load the HTW library once** (backend running): 
   `HTW_API_URL=http://localhost:8000 HTW_SYSTEM_EMAIL=htw-system@example.com HTW_SYSTEM_PASSWORD='a long private password' python scripts/ingest_htw.py`
   (`pip install requests` if needed). Put the printed `user_id` in `backend/.env` as `HTW_SYSTEM_USER_ID` and restart the backend. Use the same `EMBEDDING_MODEL` for ingestion and answering.
4. Sign up as a normal learner in the app and open **Learn**.

## Tests and evidence
- Backend: `cd backend && pytest -q`
- Frontend helpers: `cd frontend && node --test src/lib/learnCache.test.ts`; `npm run lint`; `npm run build`
- Evaluation (needs a running backend with an LLM key): `HTW_EVAL_EMAIL=... HTW_EVAL_PASSWORD=... python scripts/run_eval.py` writes `content/eval/results.json`, shown on the app's Evaluation page.
- Offline fallback: `python scripts/build_cached_answers.py` (cached answers are lesson text, labelled "Cached", not live AI).

## Known limitations
Free-tier hosting sleeps (wake the backend before a demo); BYOK keys live in browser storage; no formal security audit; links, prices and free-tier limits change and must be re-checked; the chunk viewer's retrieval is a BM25 demo; the Dockerfile only copies `backend/`, so deploy with `content/` available (set `LEARN_SEED_PATH` and copy `content/` or build from the repo root).
