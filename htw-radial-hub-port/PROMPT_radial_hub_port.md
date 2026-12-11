# Prompt for Claude Code: port the Radial Git Hub with dark and light themes

Paste everything inside the code block into Claude Code, started in your working folder (htw-mindsprint-2k26). It assumes CLAUDE.md is already in the repo root.

```
Task: Port the Radial Git Command Hub prototype into this Next.js app. Match the prototype's design, layout and animations exactly, and make it work in both dark and light themes using the app's existing data-theme switch. Do not touch the backend.

READ FIRST
1. htw/reference/git-radial-hub.html: the prototype. It is the source of truth for layout, copy, command data and behaviour.
2. htw/radial-hub/DESIGN_SPEC.md: tokens, motion values, behaviour per command, data types, allowed improvements.
3. htw/radial-hub/hub.css: starter theme file with dark and light tokens, glass panels, bubbles, zones, keyframes.
4. frontend/src/app/globals.css (existing [data-theme] variables), frontend/src/app/page.tsx (how activeView and the theme work), frontend/src/components/AgentPipelineGraph.tsx (style reference).
Then explain your plan in 10 lines and wait for my OK before writing code.

BUILD (frontend only, no new npm packages)
1. Copy hub.css to frontend/src/components/learn/hub/hub.css and import it from the hub component.
2. frontend/src/components/learn/hub/git-commands.ts: typed data converted from GIT_COMMANDS using the types in DESIGN_SPEC.md. Terminal output is structured lines with a tone, and the How to Fix text is structured parts. No HTML strings and no dangerouslySetInnerHTML anywhere.
3. Components in frontend/src/components/learn/hub/: RadialHub (ring, SVG lines, bubbles, centre button, hint, pulse), InspectorDrawer (empty state and content), HubHeader (brand pill, DepthToggle, Reset Hub), ZonePipeline (generic: takes a zones array, a packet and states), Terminal, BreakItSwitch, RequirementsChecklist, and GitHub hub view GitHubHub.tsx that composes them (default export).
4. Behaviour: preserve everything in the prototype (see DESIGN_SPEC.md). Use useReducer or useState plus a ref for timers. Cancel all timers when a command is selected, when Break It changes, on Reset Hub, on a new Run, and on unmount. Ring radius is 128px below 640px wide and 172px above, recalculated on resize with a ResizeObserver or matchMedia hook.
5. Themes: use only the CSS variables in hub.css (no hard-coded colours in components). Text colours use the -text tokens. The terminal stays dark in both themes.
6. Accessibility and the allowed improvements listed in DESIGN_SPEC.md: real buttons with ARIA, keyboard support including Escape, visible focus, no text under 12px, text selectable, prefers-reduced-motion respected, AA contrast in both themes.
7. Integration: if activeView already has a learn view, add a Git hub entry that opens GitHubHub. If it does not exist yet, add a temporary activeView value git-hub with a navigation entry labelled Git Hub, and tell me where the Learn view should link to it later. Do not change any other view.
8. Content: keep the prototype's lesson text. If you find a technically inaccurate statement in the command data, list it for me instead of silently changing it.

CHECKS
- Run: cd frontend && npm run lint && npm run build. Fix errors you introduced.
- Tell me exactly what to click to verify: open the ring, select each of the 7 commands, run each normally and with Break It, switch ELI5, Student and Engineer, press Reset Hub, toggle the theme, resize to phone width, and tab through with the keyboard.
- Show a short diff summary, then STOP. Do not commit; I will commit after I test.

RULES
Never read or print .env files. Ask before installing anything. Keep diffs small and readable, because I must be able to explain every part. Do not claim a result you did not check.
```

## Before you paste
1. Save your prototype HTML file as `htw/reference/git-radial-hub.html` in the working folder.
2. Copy `htw/radial-hub/` from this pack into the same place in the working folder.
3. Start Claude Code inside the working folder only.

## Where it fits in your sprint
After S4 (cited tutor) works, as part of S5 (Learn UI). It is presentation polish: judges score the working tutor, the evidence and the honesty first, so finish those before spending time here.
