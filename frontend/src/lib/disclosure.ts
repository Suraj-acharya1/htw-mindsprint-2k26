// Mirrors htw-mindsprint-sprint-pack/htw/DISCLOSURE_TEMPLATE.md. Keep the two in sync.
// Statements here describe the repository; do not add claims that are not in git history.

export const DISCLOSURE = {
  before: {
    title: "Built before the event (our earlier project, StudyRAG V3)",
    body: "Login and accounts, document upload and parsing, hybrid retrieval (Qdrant dense + BM25), the self-correcting LangGraph agent, flashcards, quiz, the dashboard and the first light and dark theme. Git tag: pre-hackathon-baseline.",
  },
  during: [
    { item: "Learn backend: topics, progress, server-graded quizzes", where: "backend/app/learn.py, htw_progress and htw_quiz_attempts tables" },
    { item: "Cited tutor: POST /learn/ask (strict grounding, HTW library only)", where: "backend/app/learn.py, not_found_message parameter in agent/graph.py" },
    { item: "HTW library, source documents and ingestion script", where: "content/, scripts/ingest_htw.py" },
    { item: "Learn UI: topic map, node inspector, tutor panel, quiz, chunk viewer", where: "frontend/src/components/learn/" },
    { item: "Evaluation script and result file (only real runs)", where: "scripts/run_eval.py, content/eval/" },
    { item: "Cached demo answers (labelled, not AI)", where: "scripts/build_cached_answers.py" },
    { item: "Tests for all of the above", where: "backend/tests/test_htw_learn.py, frontend/src/lib/learnCache.test.ts" },
  ],
  aiAssisted:
    "Claude Code (Anthropic) helped write and debug the code listed above, working from the project blueprint. Every change is in git history and should be reviewed by the team before the demo.",
  thirdParty: [
    "LLM providers Groq, Gemini and Ollama (through LiteLLM)",
    "Embedding model set by EMBEDDING_MODEL (FastEmbed)",
    "Qdrant, SQLite or Supabase Postgres",
    "FastAPI, LangGraph, PyMuPDF, rank-bm25",
    "Next.js, React, Tailwind, react-markdown, lucide-react",
  ],
  content:
    "Lesson text and library documents were written for this project from learn_seed.json. Official pages are linked, not copied. Every link's licence status is in content/sources_manifest.csv (all currently 'unknown - check the site before reusing').",
  limits: [
    "Free-tier hosting sleeps: wake the backend before a demo.",
    "BYOK keys are kept in the browser's local storage.",
    "No formal security audit has been done.",
    "Links, prices and free-tier limits change: re-check them before presenting.",
    "The chunk viewer's retrieval is a BM25 teaching demo on one document; the tutor itself uses hybrid dense + BM25 search.",
    "Cached answers are lesson text, matched by word overlap. They are not live AI answers.",
  ],
} as const;
