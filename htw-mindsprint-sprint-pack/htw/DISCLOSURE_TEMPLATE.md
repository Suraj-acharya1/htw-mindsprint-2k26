# Disclosure table (fill in honestly; show it to the jury)

Hackathon rule: explain what you developed during the event, which parts were AI-assisted or third-party, and disclose models, APIs, datasets, libraries and services.

## Built BEFORE the event (our earlier project, StudyRAG V3)
Auth, upload and parsing, hybrid retrieval, the self-correcting agent, flashcards, quiz, dashboard, and the first light and dark theme. Git tag: pre-hackathon-baseline.

## Built DURING the event (fill in with real commits)
| Item | Who | Evidence (commit or file) |
|---|---|---|
| Learn routes (topics, quiz grading, progress) | Team + Claude Code | backend/app/learn.py, backend/tests/test_htw_learn.py |
| /learn/ask tutor endpoint | Team + Claude Code | backend/app/learn.py, not_found_message in agent/graph.py |
| HTW library and ingestion script | Team (content), Claude Code (checked script vs routes) | content/, scripts/ingest_htw.py |
| Learn UI (topic map, inspector, tutor panel, quiz, chunk viewer) | Team + Claude Code | frontend/src/components/learn/, LearnView.tsx |
| Evaluation script and results | Team + Claude Code | scripts/run_eval.py (results.json only from a real run) |
| Shared LLM JSON helper for flashcards and quiz | Team + Claude Code | backend/app/agent/json_helper.py, tests/test_json_helper.py |
| (add rows) | | |

## AI-assisted
Claude Code helped write and debug parts of the code listed above. We reviewed every change and can explain it. Fill in which files or functions.

## Third-party models, APIs, libraries and services
LLM providers (Groq, Gemini, Ollama through LiteLLM); embedding model BAAI/bge-small-en-v1.5 by default (FastEmbed, EMBEDDING_MODEL); Qdrant; SQLite or Supabase Postgres; FastAPI; LangGraph; PyMuPDF; rank-bm25; Next.js; React; Tailwind; react-markdown; lucide-react.

## Content
HTW lesson text and library documents were written for this project. Official pages are linked, not copied. Licences are in htw/content/sources_manifest.csv.
