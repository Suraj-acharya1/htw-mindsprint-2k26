# Baseline (sprint S0) and where things live

## Test results at the start of this work
- Backend `pytest`: 51 passed, 1 failed (`test_ingest_multipage_pdf_and_search_exact_page_metadata`). The failure was already there before any Learn code: `/upload` parses with `fast_mode=True`, which skips OCR on multi-page PDFs, but the test expected OCR. Fixed by making that test force a full parse.
- Frontend `npm run lint`: 0 errors, 1 warning (custom font in `layout.tsx`). `npm run build` passes.

## Where to change things
- Learn routes: `backend/app/learn.py`, registered in `backend/app/main.py` (`register_learn_routes`).
- Learn view: `frontend/src/app/page.tsx` (`activeView === "learn"`), components in `frontend/src/components/LearnView.tsx` and `components/learn/`.
- API client: `frontend/src/lib/api.ts` (Learn functions at the bottom).
- Agent stream method: `AgenticRAGGraph.stream_chat` in `backend/app/agent/graph.py`. Not-found text: `NOT_FOUND_MESSAGE` (default unchanged) and the new `not_found_message` parameter.

## Risks noticed
- The upload route always uses fast PDF parsing, so scanned pages in multi-page PDFs are not OCR'd.
- Free-tier hosting sleeps; the daily free quota (20) can lock out a jury, so Learn has its own limit (`LEARN_DAILY_LIMIT`).
- The Dockerfile copies only `backend/`; `content/` must be available at deploy time.
- Sprint S1 glitches (flashcards/quiz JSON) were addressed in code with a shared re-ask helper, but the ten-run manual reproduction has not been done by a human.
