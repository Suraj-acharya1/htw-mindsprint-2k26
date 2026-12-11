# Radial Hub: design spec (source of truth is htw/reference/git-radial-hub.html)

## Look and feel
A full-bleed spatial canvas: dot grid (24px), four soft blurred colour glows, floating glass panels, a glowing centre button that opens a ring of command bubbles, and a glass inspector drawer. Dark theme matches the prototype exactly. Light theme keeps the same layout, shapes and motion with a white, airy palette. Tokens are in `hub.css` and follow the app's existing `data-theme` switch.

## Layout
- **Floating header** (top 16px, left and right 16px, above everything): left glass pill with the gradient logo tile (orange, amber, rose), the title You Know How Things Work, and a pulsing badge Radial Git Hub. Right glass pill with a depth toggle (ELI5, Student, Engineer) and a Reset Hub button.
- **Main:** column on phones, row on large screens, top padding 80px.
- **Radial stage (left, flexible):** 340px square on phones, 460px from the sm breakpoint. Centre button 112px (phones) or 128px. Bubbles 76px (phones) or 88px. Ring radius 128px (below 640px wide) or 172px. Seven bubbles start at the top (-90 degrees) and are spaced evenly around 360 degrees. SVG lines connect the centre to each bubble (viewBox -230 -230 460 460). A pulsing ring and the hint label Click to explore commands show only while the ring is closed.
- **Inspector drawer (right):** glass, 24px radius, width 440px (lg) or 470px (xl), max height viewport minus 104px, scrolls inside. Empty state: icon, title Select a Git Command, one explanatory sentence. Content state: header (category badge, depth badge, command in monospace, one-line summary), then four sections in this order: When and Why, Requirements (checklist), Live 4-Zone Pipeline (Run button with cyan to green gradient, four zone cards, travelling packet, mini terminal), Break It Mode (rose-tinted box, switch, How to Fix tip revealed after a broken run).

## Motion (keep these values)
- Ring open: bubbles scale 0.35 to 1 and move out, transition 0.52s cubic-bezier(0.34, 1.48, 0.64, 1), stagger 35ms per bubble; lines draw with stroke-dashoffset 0.48s cubic-bezier(0.22, 1, 0.36, 1). Closing reverses with no stagger.
- Selected bubble: accent border and glow, others dimmed. Selected line: accent colour and width 2.4.
- Packet: zone centres at 12.5%, 37.5%, 62.5%, 87.5% of the strip; travel 0.65s cubic-bezier(0.34, 1.2, 0.64, 1).
- Run timing: start 60ms, hop 680ms, pull has a middle stop (220ms pause) then a second hop (680ms), merge 550ms, a failed single hop bounces back after 260ms. Error shake 0.38s.
- Reduced motion: no pulse, no shake, no packet travel; jump straight to the final state.

## Behaviour per command
init: Local Repo glows (ok, or warning if Break It). branch: Local Repo ok, or error with shake. merge: Local Repo active 550ms then ok or conflict. add (zone 0 to 1), commit (1 to 2), push (2 to 3): packet hops once, ok or error and bounce. Special case: commit with Break It stalls in Working Dir with the error state. pull: Remote to Local Repo to Working Dir; Break It ends in Working Dir with the error state.
Selecting a command, switching Break It, Reset Hub and unmounting must all cancel pending timers.

## Data (typed, no HTML strings)
```ts
type Depth = 'eli5' | 'student' | 'engineer';
type Tone = 'prompt' | 'ok' | 'info' | 'warn' | 'err' | 'muted' | 'plain';
interface TermLine { text: string; tone: Tone }
type RichPart = { t: string } | { code: string };
interface HubCommand {
  id: string; name: string; syntax: string; category: string; color: string; summary: string;
  whenWhy: Record<Depth, string>;
  requirements: string[];
  anim: { type: 'init' | 'move' | 'pull' | 'branch' | 'merge'; startZone: number; endZone: number; midZone?: number };
  ok: TermLine[];
  breakIt: { label: string; isWarn: boolean; output: TermLine[]; fix: RichPart[] };
}
```
Convert every GIT_COMMANDS entry from the prototype. Terminal lines map to the `--term-*` colours in `hub.css`. Never use dangerouslySetInnerHTML.

## Allowed improvements over the prototype
- Remove user-select none from the page. Text in the terminal and inputs must be selectable.
- Readable text: nothing under 12px for words a learner must read (the prototype uses 9 to 11px).
- Real buttons and ARIA: centre button aria-expanded and aria-controls; bubbles aria-pressed; depth toggle as a radio group; Break It as role switch with aria-checked; terminal aria-live polite; visible focus rings; Enter, Space and Escape (closes the ring).
- Requirement checkboxes start unchecked and stay under the learner's control (the prototype has them checked and meaningless). Keep the same look.
- Reduced motion (above) and AA contrast in both themes (use the `-text` tokens for text, the plain tokens for fills and glows).
- Tailwind CDN classes become normal Tailwind 4 classes. Non-standard classes in the prototype (such as h-5.5 and translate-x-4.5) must be verified or replaced with explicit values.

## Light theme rules
Same layout. Glass becomes white at 78 percent with a soft shadow. Dot grid is slate. Text uses the darker `-text` tokens (orange 700, cyan 700, emerald 700, rose 700, amber 700). Fills such as the Run button gradient use the fill tokens with `--on-fill` text. The terminal stays dark.

## Design language for the rest of the Learn module
After the Git hub works, reuse the same shell (floating header pill, dot grid, glass panels, inspector drawer, depth toggle, 4-zone pipeline with a configurable zones array) for other topics, for example Web Request: Browser, DNS, Server, Database.
