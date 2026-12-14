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
    { item: "Deep-dive lessons for all 22 nodes (how it works, why it matters, common mistakes, try it)", where: "content/learn_seed.json (deep objects), scripts/generate_docs.py, Deep dive section in learn/NodeInspector.tsx" },
    { item: "Interactive Git & GitHub radial hub (7 commands, run, Break It, dark and light)", where: "frontend/src/components/learn/hub/, design pack in htw-radial-hub-port/" },
    { item: "Glass panel, dot-grid and node styling for the Learn screens", where: "frontend/src/app/globals.css (htw-* classes)" },
    { item: "HTW landing view and branding (Learn is the first screen)", where: "frontend/src/app/page.tsx, layout.tsx, Sidebar.tsx, manifest.json" },
    { item: "Daily streaks in the user's own time zone, 7-day strip, quiz encouragement pop-ups and a once-a-day streak reminder", where: "backend/app/streaks.py, frontend/src/lib/encouragement.ts, StreakStrip.tsx, EncouragementToast.tsx" },
    { item: "Tests for all of the above", where: "backend/tests/test_htw_learn.py, backend/tests/test_sidebar_features.py, frontend/src/lib/learnCache.test.ts" },
  ],
  aiAssisted:
    "Claude Code (Anthropic) helped write and debug the code listed above, working from the project blueprint, including the deep-dive lesson text and the port of the Git hub. The Git hub's visual design started as a prototype generated with Google Gemini, which we ported to React with our theme variables. Every change is in git history and should be reviewed by the team before the demo.",
  thirdParty: [
    "LLM providers Groq, Gemini and Ollama (through LiteLLM)",
    "Google Gemini, used to produce the Git hub UI design prototype (design reference only; its code was rewritten, not shipped)",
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
    "The library is small (3 topics, 22 nodes) and updated by hand. Nothing refreshes itself and the tutor does not search the live web.",
    "Web development is covered only through the Frontend topic. There is nothing on backend, databases or APIs.",
    "The tutor answers only from the indexed HTW library and is locked so that no wording in a question can make it answer from outside it.",
    "The chunk viewer's retrieval is a BM25 teaching demo on one document; the tutor itself uses hybrid dense + BM25 search.",
    "Cached answers are lesson text, matched by word overlap. They are not live AI answers.",
  ],
} as const;
