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
| Three explanation levels | "What is RAG?" ELI5: a student who looks things up in a book before answering. Engineer: retrieval, reranking, grounded generation. | Lesson content in `learn_seed.json`, served by `GET /learn/topics/{id}` |
| Free tools and resources per node | The React node lists free tools to start with. | Same seed file |
| Cited tutor | "What is RRF?" returns an answer with `[1]` source citations. An out-of-scope question returns "Not found in the HTW sources." | `POST /learn/ask` (SSE), LangGraph agent, Qdrant hybrid search, reranker, `strict_grounding` |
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
- **Agentic RAG:** a corrective RAG (CRAG) pipeline with hybrid dense + BM25 search, RRF fusion, a cross-encoder reranker (`BAAI/bge-reranker-v2-m3`) and a grader that rewrites the query and retries.
- **LLMs:** Groq, Gemini and local Ollama through an LLM router with automatic fallback and bring-your-own-key.
- **Embeddings:** `BAAI/bge-m3` (never changed after indexing).
- **Safeguards:** answers use only retrieved sources, with citations, and the tutor says when it cannot find an answer.

## 7. Honest status and limitations
- **Verified:** the StudyRAG baseline runs. The 57 backend tests pass, and the frontend lints and builds.
- **Not yet built:** the Learn module (`/learn/*`, node map, quiz, progress), the HTW content library and the evaluation results. Nothing is claimed about their performance until measured.
- **Not tested:** live chat with an LLM key. Free-tier servers may sleep, and API quotas are limited.
- **Third-party:** open-source libraries and models (FastAPI, LangGraph, Qdrant, Next.js, FastEmbed models). See `htw/DISCLOSURE_TEMPLATE.md` for the full new / AI-assisted / third-party list.
