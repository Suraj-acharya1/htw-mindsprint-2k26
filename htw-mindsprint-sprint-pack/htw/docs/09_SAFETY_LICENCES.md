# Safety, licences and hackathon rules

## Secrets
Never share or commit `.env`, API keys, JWT secrets, Supabase service keys or Qdrant keys. Share only `.env.example`. If a key leaks, rotate it. Never paste keys into an AI chat.

## Working safely with AI coding tools
Work only in the cloned folder on branch `htw-learn`. Commit after each working phase. Review every diff. Ask the tool to ask before installing packages, running migrations, deleting files or running long commands.

## Code safety for new features
Escape all user text. Do not use innerHTML with user content. Validate inputs and cap lengths. Rate-limit new routes. Never send quiz answers to the client before grading. Learn answers must only use the HTW system account's chunks.

## Content and licences
Official documentation is copyrighted and licences differ. Do not bulk-copy it. The pack's documents are written from the seed content. For official pages: write your own summary and link to the original, or use a page only if its licence clearly allows reuse (record the licence, then credit it on the credits page). Check every link and every price before the demo. Prices, free tiers and model names change.

## Voice
Original persona only. No imitation of a film character or actor, no voice cloning, no impersonation of real people. Tell users before the microphone starts, never store audio, and provide a text alternative.

## Hackathon rules
StudyRAG is earlier work. Check whether the hackathon allows pre-built code. If it requires starting from scratch, say openly that StudyRAG is your earlier project and show what is new in your git history from day one.

## Honesty
Do not call a keyword lookup AI. Do not claim measured results you did not measure. Label cached answers and example data.
