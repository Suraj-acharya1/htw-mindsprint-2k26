# HTW content (library, links, scripts)

Everything here is plain text written for this project. Nothing is copied from a website.

| Path | What it is |
|---|---|
| content/learn_seed.json | Lessons, tools, resources, decision guide and quizzes for 3 topics (22 nodes) |
| content/sources/<topic>/*.md | 28 documents for the tutor to search (one per node, an overview and a questions-and-answers file per topic) |
| content/sources_manifest.csv | 119 official links with a licence column to fill in |
| content/eval/htw_questions.json | 22 answerable and 3 off-topic test questions |
| scripts/generate_docs.py | Rebuilds the documents and the manifest after you edit the seed |
| scripts/ingest_htw.py | Uploads the documents to your backend as the system account |
| scripts/fetch_official_pages.py | Optional: downloads only pages you mark yes AND give a licence, obeying robots.txt |

Run these from the REPO ROOT (the folder that contains backend and frontend):

    pip install -r htw/scripts/requirements.txt
    export HTW_API_URL=http://localhost:8000
    export HTW_SYSTEM_EMAIL=htw-system@example.com
    export HTW_SYSTEM_PASSWORD='a long private password'
    python htw/scripts/ingest_htw.py

It prints the system user_id. Put it in the BACKEND env as HTW_SYSTEM_USER_ID and restart the backend. Use the same embedding model for ingestion and answering. Never commit real passwords.

Official documentation is copyrighted and licences differ. Do not bulk-copy it. Write your own summary and link to the original, or use a page only if its licence allows it.
