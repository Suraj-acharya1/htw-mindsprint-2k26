# UI, theme and screens

## Theme
The repo already has `[data-theme='dark']` and `[data-theme='light']` variables in `frontend/src/app/globals.css`, applied from preferences in `page.tsx`. Work to do: make sure a visible toggle exists, use only these variables in every new component (no hard-coded colours), keep every animation, honour `prefers-reduced-motion`, text at least 13px, and run a contrast check on both themes.

## Navigation
Dashboard, Learn, My Notes (the existing chat), Flashcards. Keep one clear path: Learn, pick a topic, explore, ask, quiz, dashboard.

## Learn screens
- **LearnHome:** topic cards with progress rings.
- **Topic page:** animated node map in the centre; inspector on the right with tabs Learn, Ask, Tools, Resources, Compare. On phones, stack the nodes vertically.
- **Level toggle** (ELI5, Student, Engineer) inside the inspector, with a visible label of the current level.
- **Tutor panel:** question box with mic, agent trace strip, retrieved chunks with scores, streaming answer, citations, a refusal state, and the voice controls.
- **Quiz:** hand-written questions, graded on the server.
- **AI Tools topic:** the decision guide as a short list of situations and picks.

## Login
A clean centred card, same logic as now (signup, login, OTP reset). Google or GitHub sign-in is a stretch item because the backend does not support it yet.

## Wow moments for the demo (in order)
1. Tap a node: the animation plays and the lesson changes level.
2. Ask a question: the agent trace lights up stage by stage.
3. Chunks appear with scores, and the answer cites them.
4. Ask something off-topic: an honest refusal.
5. Switch to the other theme: animations keep running.
6. Voice answer for 20 seconds.
7. Evaluation page with measured numbers.

## Accessibility
Nodes are real buttons, full keyboard support, captions for voice, visible focus, no information by colour alone.
