# Start here: MindSprint sprint pack for Claude Code

Goal: add the HTW Learn module to your StudyRAG clone in about 24 hours, in a way that serves the MindSprint 2K26 scoring (working demo, honest limits, test evidence, clear disclosure).

## 1. Make the working folder (name it exactly this)
```
git clone https://github.com/Suraj-acharya1/agentic-rag-study-v3.git htw-mindsprint-2k26
cd htw-mindsprint-2k26
git tag pre-hackathon-baseline
git checkout -b mindsprint-htw
```
If you already cloned it under another name, copy it instead: `cp -r agentic-rag-study-v3 htw-mindsprint-2k26`, then `cd htw-mindsprint-2k26` and `git checkout -b mindsprint-htw`. Do NOT give Claude Code your original folder.

## 2. Copy this pack into that folder
Copy `CLAUDE.md`, the `.claude` folder and the `htw` folder into the root of `htw-mindsprint-2k26` (next to `backend` and `frontend`).

## 3. Keys
Use disposable free-tier keys made for this event, put them only in `backend/.env`, and rotate them after the event. The `.claude/settings.json` file asks Claude Code not to read `.env` files, but that rule only covers its built-in file tools, not shell commands like `cat`. So read every command it asks to run, and say no to anything that prints a key.

## 4. Run the app yourself (two terminals)
Backend: `cd backend`, create a virtual environment, `pip install -r requirements.txt`, `uvicorn app.main:app --reload --port 8000`.
Frontend: `cd frontend`, `npm install`, create `.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:8000`, `npm run dev`.

## 5. Start Claude Code in `htw-mindsprint-2k26` only
Open a terminal inside the folder and start Claude Code there. Decline any request to work outside it.

## 6. Sprints, one at a time
S0 baseline, S1 glitches (45 min cap), S2 Learn backend, S3 load the HTW library, S4 cited tutor, S5 Learn UI, S6 evaluation, S7 hardening and honesty, S8 voice (optional). Paste the prompt from `htw/sprint/Sx.md`, wait, test, commit, then the next. Feature freeze at about 11:30 PM; after that only fixes and rehearsal.

## 7. Always
Review every diff. You must be able to explain each part to the jury. Fill in `htw/DISCLOSURE_TEMPLATE.md` as you go. Never claim a result you did not measure.
