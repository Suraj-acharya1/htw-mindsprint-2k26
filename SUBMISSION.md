# HTW (You Know How Things Work): MindSprint 2K26, Agentic AI

## 1. Problem
Beginners who want to learn how modern technology works (frontend, RAG, AI tools) face four problems:
- **Scattered content:** docs, blogs and videos have no clear order or connections.
- **Wrong level:** official docs assume prior knowledge, while tutorials oversimplify.
- **Untrustworthy AI tutors:** general chatbots can invent facts and sources, and learners can't check them.
- **No visible progress:** nothing links what was learned to a quiz or a record of progress.

## 2. Existing solution and what we add
**Existing (built before the event, git tag `pre-hackathon-baseline`):** StudyRAG V3, where users upload PDFs and chat with them. It has a LangGraph corrective-RAG agent (subject router, query decomposer, hybrid retrieval, reranker, relevance grader, query rewriter, grounded synthesizer), flashcards, quizzes, login and a dashboard.

**New during the event (planned sprint scope, `mindsprint-htw` branch):** a **Learn module**. The existing chat becomes "My Notes".

## 3. Features, examples and technology
| Feature | Example | Technology |
|---|---|---|
| Animated node map per topic (Frontend, RAG, AI Tools) | Frontend map: HTML/CSS → JavaScript → React → Build tools. Tap a node to open its lesson. | React components and CSS animation; nodes are real buttons; honours `prefers-reduced-motion` |
| Deep-dive lesson per node | The React node explains, step by step, how a re-render updates the DOM, then lists common mistakes and a try-it task. | `deep` objects in `learn_seed.json`, shown in the node inspector |
| Git & GitHub radial hub | Tap the hub, pick `git push`, run it, then switch on Break It to see a rejected push and its fix. | React components with dark and light themes |
| Three explanation levels | "What is RAG?" ELI5: a student who looks things up in a book before answering. Engineer: retrieval, reranking, grounded generation. | Lesson content in `learn_seed.json`, served by `GET /learn/topics/{id}` |
| Free tools and resources per node | The React node lists free tools to start with. | Same seed file |
| Cited tutor | "What is RRF?" returns an answer with `[1]` source citations. An out-of-scope question returns "Not found in the HTW sources." | `POST /learn/ask` (SSE), LangGraph agent, Qdrant hybrid search, re-ranking, `strict_grounding` |
| Hand-written quiz, graded on the server | 5 questions give a score such as 4/5. Correct answers are never sent to the browser before grading. | `POST /learn/quiz/grade` |
| Progress tracking | "6 of 9 nodes done" plus quiz history | Tables `htw_progress` and `htw_quiz_attempts`; `GET /learn/summary` |
| Evaluation | Measured retrieval and grounding results, reported honestly | RAGAS script in `ml_finetuning/` |
| Voice tutor (optional stretch) | Reads the cited answer aloud; text mode always available | Browser SpeechSynthesis and SpeechRecognition |

## 4. Stack
- **Frontend:** Next.js 15, React 19, Tailwind 4, TypeScript.
- **Backend:** FastAPI (Python 3.11), LangGraph, SlowAPI rate limiting, JWT with bcrypt.
- **Databases:** Qdrant (vectors), SQLite locally or Supabase Postgres in production, Supabase Storage (PDFs).

## 5. Deployment
Frontend on **Vercel** and backend on **Render**. CORS is set through `ALLOWED_ORIGINS`. Free-tier servers sleep, so the backend is woken before the demo. *(To confirm: the current Dockerfile listens on port 7860, the Hugging Face Spaces default, and needs adjusting for Render.)*

## 6. AI used
- **Agentic RAG:** a corrective RAG (CRAG) pipeline with hybrid dense + BM25 search, RRF fusion, a re-ranking step and a grader that rewrites the query and retries. On the free deployed server the heavy cross-encoder (`BAAI/bge-reranker-v2-m3`) is switched off to fit memory, and a Groq LLM re-orders the top results instead. The cross-encoder is available where there is more memory.
- **LLMs:** Groq, Gemini and local Ollama through an LLM router with automatic fallback and bring-your-own-key.
- **Embeddings:** `BAAI/bge-small-en-v1.5` on the deployed server (set by `EMBEDDING_MODEL`, never changed after indexing).
- **Safeguards:** answers use only retrieved sources, with citations, and the tutor says when it cannot find an answer.

## 7. Honest status and limitations
- **Built and verified:** the Learn module (topics, node map, three explanation levels, deep-dive lessons, tools and resources, server-graded quiz, progress), the Git and GitHub radial hub, and the left-panel workspace. 75 backend tests pass. The frontend lints and builds. A scripted browser run (Edge) passed 86 checks across Learn, the Git hub, every left-panel item, light and dark themes and a phone-width layout.
- **Content:** 22 nodes in 3 topics. The deep-dive text was written with AI assistance and must be reviewed by the team. 119 tool and resource links were checked: 114 open, 5 block automated checks, none broken.
- **Scope and currency:** the library is small (3 topics, 22 nodes) and updated by hand. Nothing refreshes itself and the tutor does not search the live web. Web development is covered only through the Frontend topic (nothing on backend, databases or APIs). The tutor is locked to the indexed library, so no wording in a question can make it answer from outside it.
- **Evaluation:** no retrieval or tutor results are claimed. They will be reported only after a real run on the labelled question set.
- **Not tested:** the cited tutor with a live LLM key and the indexed HTW library, and real password-reset emails. Free-tier servers may sleep, and API quotas are limited.
- **Third-party:** open-source libraries and models (FastAPI, LangGraph, Qdrant, Next.js, FastEmbed models). See `htw/DISCLOSURE_TEMPLATE.md` for the full new / AI-assisted / third-party list.
