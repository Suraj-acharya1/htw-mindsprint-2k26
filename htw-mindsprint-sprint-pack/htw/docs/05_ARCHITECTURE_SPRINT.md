# Architecture for the sprint (replaces the earlier schema idea)

## Flow
Learner taps a node and asks a question. The browser calls POST /learn/ask with the login token. The backend runs the existing agent against the HTW library (the system account's subjects), streams events (trace, token, citations, done, error), and the browser shows the trace, chunks, answer and citations.

```
Next.js (Vercel) --JWT--> FastAPI (Render) /learn/*  --> agent (agent/graph.py) --> Qdrant (user_id = HTW system, subject = topic)
                                |                              |--> LLM via llm_router (Groq, Gemini, Ollama, BYOK)
                                +--> SQLite or Postgres: learn progress, quiz attempts (small tables)
```

## Simplification for 24 hours
- Lesson content is NOT stored in new tables. Load htw/content/learn_seed.json into memory at startup and serve it.
- Only two small tables: htw_progress(user_id, node_id, completed_at) and htw_quiz_attempts(id, user_id, topic_id, score, total, created_at). Follow the conventions in supabase_schema.sql and db/sqlite_store.py (Postgres and SQLite).
- Never send answer_index or explanation to the client before grading.

## Routes (login required, rate limited)
GET /learn/topics, GET /learn/topics/{id}, POST /learn/progress, POST /learn/quiz/grade, GET /learn/summary, POST /learn/ask (SSE).

## /learn/ask
Call the agent's stream method with user_id = HTW_SYSTEM_USER_ID, the topic's subject name, strict_grounding = True, study_mode eli5 for the ELI5 level. Same events as /chat. Not-found message becomes a parameter (default unchanged): Not found in the HTW sources. Separate limit LEARN_DAILY_LIMIT. Optional spoken flag only if the voice stretch is built.

## New backend environment variables
HTW_SYSTEM_USER_ID, LEARN_DAILY_LIMIT (suggest 60).
