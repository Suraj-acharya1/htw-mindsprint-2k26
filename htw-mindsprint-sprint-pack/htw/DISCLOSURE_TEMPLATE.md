# Disclosure table (fill in honestly; show it to the jury)

Hackathon rule: explain what you developed during the event, which parts were AI-assisted or third-party, and disclose models, APIs, datasets, libraries and services.

## Built BEFORE the event (our earlier project, StudyRAG V3)
Auth, upload and parsing, hybrid retrieval, the self-correcting agent, flashcards, quiz, dashboard, and the first light and dark theme. Git tag: pre-hackathon-baseline.

## Built DURING the event (see git history)
| Item | Who | Evidence (commit or file) |
|---|---|---|
| Learn routes (topics, quiz grading, progress) | Team + Claude Code | backend/app/learn.py, backend/tests/test_htw_learn.py |
| /learn/ask tutor endpoint | Team + Claude Code | backend/app/learn.py, not_found_message in agent/graph.py |
| HTW library and ingestion script | Team (content), Claude Code (scripts) | content/, scripts/ingest_htw.py |
| Learn UI (topic map, inspector, tutor panel, quiz, chunk viewer) | Team + Claude Code | frontend/src/components/learn/, LearnView.tsx |
| Deep-dive lessons for all 22 nodes | Claude Code (text), team to review | content/learn_seed.json (deep objects), scripts/generate_docs.py, learn/NodeInspector.tsx |
| Interactive Git and GitHub radial hub | Team (design pack) + Claude Code | frontend/src/components/learn/hub/, htw-radial-hub-port/ |
| Glass, dot-grid and node styling for Learn | Claude Code | frontend/src/app/globals.css (htw-* classes) |
| HTW landing view and branding | Claude Code | page.tsx, layout.tsx, Sidebar.tsx, manifest.json |
| Left-panel endpoint tests (saved citations, decks, jobs, pages) | Claude Code | backend/tests/test_sidebar_features.py |
| Daily streaks in the user's own time zone, 7-day strip, quiz encouragement pop-ups, once-a-day streak reminder | Claude Code | backend/app/streaks.py, frontend/src/lib/encouragement.ts, StreakStrip.tsx, EncouragementToast.tsx |
| PostgreSQL connection pool (re-uses connections instead of opening one per query) | Claude Code | backend/app/db/pg_pool.py, backend/tests/test_pg_pool.py |
| Tutor uses the tapped node when a question is vague | Claude Code | backend/app/learn.py (question_with_node_context), backend/tests/test_learn_node_context.py |
| Evaluation results | only from a real run | scripts/run_eval.py, content/eval/ (no results file is claimed until a run is done) |

## AI-assisted
Claude Code (Anthropic) helped write and debug the code and the deep-dive lesson text listed above. The Git hub visual design started as a prototype generated with Google Gemini and was rewritten in React with the app's theme variables. We review every change and must be able to explain it.

## Third-party models, APIs, libraries and services
LLM providers (Groq, Gemini, Ollama through LiteLLM); Google Gemini (Git hub design prototype only); embedding model (see EMBEDDING_MODEL, via FastEmbed); Qdrant; Supabase; Brevo or Resend for password-reset email; FastAPI; LangGraph; PyMuPDF; rank-bm25; Next.js; React; Tailwind; react-markdown; lucide-react. Hosting: Render (backend) and Vercel (frontend).

## Content
HTW lesson text and library documents were written for this project. Official pages are linked, not copied. Licences are in content/sources_manifest.csv (currently all "unknown - check the site before reusing").
