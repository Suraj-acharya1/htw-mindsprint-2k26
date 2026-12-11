# Ideation Round pitch (1:30 to 3:30 PM, 20 marks)

Fill in the [brackets]. Say only what is true. Do not quote a statistic you have not verified.

## Slides (five at most)
1. Title, team, domain, one line
2. Problem and who is affected
3. Solution and the agent workflow (draw the flow below)
4. Plan, tools and data, next 24 hours
5. Risks, fallbacks, expected outcome

## Spoken script (about 4 minutes)

**1. Introduction (20 s)**
Good afternoon. We are [team name], [names], from [college]. Our domain is Agentic AI. Our project is HTW, You Know How Things Work: it teaches how software systems work, using an agentic RAG tutor that cites its sources and refuses when it cannot answer.

**2. Problem (40 s)**
Students who learn how a frontend, an API, a database or a RAG pipeline works can read about it, but they cannot see it working. When they ask an AI, they usually get a confident answer with no source, and no way to tell when it is wrong. This affects beginners, self-taught developers and college students who have no mentor. It matters because learning wrong or unverified explanations costs time and builds bad habits.

**3. Solution (50 s)**
HTW shows each system as an animated map. A learner taps any step, for example Chunking in RAG, and gets an explanation at their level: like I am five, as a student, or as an engineer. They then ask a tutor. The tutor answers only from a curated library, shows the exact text it retrieved, cites it, and says so plainly when the sources do not cover the question. The same engine also lets students study their own notes.

**4. The agent workflow (60 s)**
The tutor is an agent, not a single prompt. It reads the question with the conversation context and chooses the right subject. If the question has several parts, it splits them. It retrieves from the library using both meaning search and keyword search, in up to two hops, then reranks the results. A grader checks whether the evidence is good enough. If not, the agent rewrites the query and tries again once. Only then does it write the answer, strictly from the sources, with citations. If the sources do not support an answer, it refuses.
Data and context: a curated HTW library we wrote for this project, plus the learner's own notes in a separate private space.
Tools: vector and keyword search, a reranker, and a router that can switch between several language models.
Fallbacks: query rewriting, an honest refusal, switching model provider, cached answers for the demo, and a text mode if voice fails.

**5. Technology and plan (40 s)**
Frontend in Next.js and React, backend in FastAPI, a LangGraph agent, Qdrant for search, a database for users and progress, deployed on Vercel and Render. The retrieval engine comes from our earlier project, StudyRAG. During this hackathon we are building the Learn module, the tutor endpoint, the content library, the evaluation and the interface on top of it, and our git history shows exactly what is new. Tonight: Learn backend and library, then the tutor and interface, then testing and evaluation. Tomorrow morning: rehearsal and fixes only.

**6. Risks and expected outcome (30 s)**
Risks: free-tier servers can be slow on the first request, model providers can fail, and the library is small. Our fallbacks are cached answers, provider switching and a local run. We will measure retrieval hit rate on a 25-question test set, refusal on off-topic questions, and response time, and report only what we actually measure. Thank you. We are happy to take questions.

## Agent workflow (draw this)
Question -> understand with chat context -> pick subject -> split multi-part questions -> retrieve (meaning + keyword, two hops) -> rerank -> grade evidence -> if weak: rewrite query and retry once -> answer only from sources with citations -> refuse if unsupported

## Likely questions (short answers, adjust to the truth)
- Exact problem and who is affected? Learners cannot see how systems work, and AI answers lack sources. Beginners and self-taught developers.
- Why is this agentic and not a chatbot? It plans, decomposes, retrieves, grades its own evidence, retries, and refuses. The trace is visible.
- What is already built and what will you build today? The engine existed. The Learn module, library, tutor endpoint, evaluation and interface are new today.
- What if the network or a model fails? Cached answers, model switching, local run.
- How will you measure success? Hit rate, refusal accuracy and response time on our own test set. We will report only measured numbers.
