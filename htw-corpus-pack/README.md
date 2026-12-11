# HTW Corpus Pack

The documents, links and scripts that fill the HTW tutor's library for StudyRAG V3.

## How the tutor uses this
Learners never upload anything. You load this library ONCE, through a system account. When a learner taps a node (for example Chunking) and asks a question, the tutor searches this library and answers with citations. Learners' own notes stay private in My Notes.

## What is inside
| Path | What it is |
|---|---|
| `content/learn_seed.json` | Lessons, tools, resources, decision guide and quizzes for 3 topics (22 nodes) |
| `content/sources/<topic>/*.md` | 28 documents for the tutor to search: one per node, an overview per topic, and a questions-and-answers file per topic. Written from the seed, not copied from any website |
| `content/sources_manifest.csv` | 119 official links (tools and resources) with a licence column |
| `content/eval/htw_questions.json` | 22 answerable and 3 off-topic test questions for your evaluation phase |
| `scripts/generate_docs.py` | Rebuilds the documents and manifest after you edit the seed |
| `scripts/ingest_htw.py` | Uploads the documents to your backend as the system account |
| `scripts/fetch_official_pages.py` | Optional: downloads pages you are allowed to reuse, for you to review |

## Use it (in your cloned folder, with your local backend running)
1. Copy `content/` and `scripts/` into the root of your cloned repo.
2. `pip install -r scripts/requirements.txt`
3. Set the three values from `.env.example` in your terminal (never commit them).
4. Run `python scripts/ingest_htw.py`. It creates the subjects HTW Frontend, HTW RAG and HTW AI Tools and uploads each file. Re-running skips files that already exist; add `--force` to upload again.
5. Copy the printed user_id into the BACKEND env as `HTW_SYSTEM_USER_ID` and restart the backend.
6. Test: log in as the system account in the app, open each HTW subject, and ask a few questions from `htw_questions.json`.

Use the SAME embedding model on the backend that ingests and the backend that answers. If you change it later, re-ingest everything.

## Demo account
Make a normal second account in the app (for example a demo email) for judges. Keep its password out of git. Check the daily free limit before the demo (`FREE_DAILY_QUOTA`), because 20 requests can run out quickly.

## About official pages (important)
Official documentation is copyrighted and licences differ. Do not bulk-copy it into your library. Choose one of these for each page:
- Write your own short summary and link to the original (safest, and what this pack does).
- Use it only if its licence clearly allows reuse. Put the licence name in the manifest, set `fetch` to `yes`, run `fetch_official_pages.py`, read the result, then credit the source on your credits page.
- Skip it.

Credit every source and licence on a credits page in the app.

## Before you rely on this
- Every lesson, price and free-tier statement is a starting point. Open each link and check it.
- The Llama note says the newest generation I could confirm was Llama 4 (April 2025). Check for newer releases.
- Read each lesson once so you can defend it to the jury.
