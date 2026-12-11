// Typed data for the Radial Git Hub. Converted from the prototype's GIT_COMMANDS.
// No HTML strings: terminal output is structured lines with a tone, and the "How to fix"
// text is structured parts (plain text or inline code). Lesson wording is kept as in the prototype.

export type Depth = "eli5" | "student" | "engineer";
export type Tone = "prompt" | "ok" | "info" | "warn" | "err" | "muted" | "plain";

export interface TermLine {
  text: string;
  tone: Tone;
}

export type RichPart = { t: string } | { code: string };

export interface HubAnim {
  type: "init" | "move" | "pull" | "branch" | "merge";
  startZone: number;
  endZone: number;
  /** pull only: the packet pauses here between start and end */
  midZone?: number;
  /** when Break It is on, the run stalls in this zone instead of travelling (git commit with nothing staged) */
  stallZone?: number;
}

export interface HubCommand {
  id: string;
  name: string;
  syntax: string;
  category: string;
  /** decorative dot colour only; never used for text */
  color: string;
  summary: string;
  whenWhy: Record<Depth, string>;
  requirements: string[];
  anim: HubAnim;
  ok: TermLine[];
  breakIt: { label: string; isWarn: boolean; output: TermLine[]; fix: RichPart[] };
}

export interface ZoneInfo {
  id: string;
  label: string;
  sub: string;
}

/** Zone order matters: anim zone numbers index into this array. */
export const GIT_ZONES: ZoneInfo[] = [
  { id: "working", label: "Working Dir", sub: "your files" },
  { id: "staging", label: "Staging Area", sub: "next commit" },
  { id: "local", label: "Local Repo", sub: "history" },
  { id: "remote", label: "GitHub", sub: "remote" },
];

export const DEPTHS: { id: Depth; label: string; hint: string }[] = [
  { id: "eli5", label: "ELI5", hint: "Explain like I am five" },
  { id: "student", label: "Student", hint: "Clear and practical" },
  { id: "engineer", label: "Engineer", hint: "Internals and detail" },
];

export const GIT_COMMANDS: HubCommand[] = [
  {
    id: "init",
    name: "git init",
    syntax: "git init",
    category: "Setup",
    color: "#38bdf8",
    summary: "Creates a new local Git repo.",
    whenWhy: {
      eli5: "Starts a new photo album for your code.",
      student: "Creates the hidden .git/ folder to track history.",
      engineer: "Initializes .git/objects and HEAD ref.",
    },
    requirements: ["Git installed", "Inside project folder"],
    anim: { type: "init", startZone: 2, endZone: 2 },
    ok: [
      { text: "$ git init", tone: "prompt" },
      { text: "Initialized empty Git repository", tone: "ok" },
    ],
    breakIt: {
      label: "Already a Git repo",
      isWarn: true,
      output: [
        { text: "$ git init", tone: "prompt" },
        { text: "Reinitialized existing Git repository", tone: "warn" },
      ],
      fix: [{ t: "Check " }, { code: "git status" }, { t: " first." }],
    },
  },
  {
    id: "add",
    name: "git add",
    syntax: "git add app.js",
    category: "Stage",
    color: "#22d3ee",
    summary: "Moves edits to Staging Area.",
    whenWhy: {
      eli5: "Packs edited files into a box before saving.",
      student: "Stages specific changes for the next commit.",
      engineer: "Hashes blobs into .git/objects and updates index.",
    },
    requirements: ["Repo initialized", "Files modified"],
    anim: { type: "move", startZone: 0, endZone: 1 },
    ok: [
      { text: "$ git add app.js", tone: "prompt" },
      { text: "✓ Staged app.js", tone: "ok" },
    ],
    breakIt: {
      label: "File in .gitignore",
      isWarn: false,
      output: [
        { text: "$ git add app.js", tone: "prompt" },
        { text: "Error: .env is ignored by .gitignore", tone: "err" },
      ],
      fix: [{ t: "Keep secrets ignored or edit " }, { code: ".gitignore" }, { t: "." }],
    },
  },
  {
    id: "commit",
    name: "git commit",
    syntax: 'git commit -m "feat"',
    category: "Save",
    color: "#34d399",
    summary: "Saves snapshot to Local Repo.",
    whenWhy: {
      eli5: "Presses Save Game with a label.",
      student: "Records a permanent local checkpoint.",
      engineer: "Writes immutable commit object advancing HEAD.",
    },
    requirements: ["Files staged", "Commit message set"],
    // Break It: nothing was staged, so the packet never leaves the Working Dir.
    anim: { type: "move", startZone: 1, endZone: 2, stallZone: 0 },
    ok: [
      { text: '$ git commit -m "feat"', tone: "prompt" },
      { text: "[main 8f3a1c2] feat", tone: "ok" },
    ],
    breakIt: {
      label: "Forgot git add",
      isWarn: false,
      output: [
        { text: '$ git commit -m "feat"', tone: "prompt" },
        { text: "nothing added to commit", tone: "err" },
      ],
      fix: [{ t: "Run " }, { code: "git add ." }, { t: " first." }],
    },
  },
  {
    id: "push",
    name: "git push",
    syntax: "git push origin main",
    category: "Sync",
    color: "#f97316",
    summary: "Uploads commits to GitHub.",
    whenWhy: {
      eli5: "Uploads your laptop saves to GitHub cloud.",
      student: "Shares local commits with teammates on GitHub.",
      engineer: "Transfers packfile and fast-forwards origin/main.",
    },
    requirements: ["1+ local commit", "Remote origin set"],
    anim: { type: "move", startZone: 2, endZone: 3 },
    ok: [
      { text: "$ git push origin main", tone: "prompt" },
      { text: "To github.com:user/app.git -> main", tone: "info" },
    ],
    breakIt: {
      label: "Teammate pushed first",
      isWarn: false,
      output: [
        { text: "$ git push origin main", tone: "prompt" },
        { text: "! [rejected] non-fast-forward", tone: "err" },
      ],
      fix: [{ t: "Run " }, { code: "git pull --rebase origin main" }, { t: " first." }],
    },
  },
  {
    id: "pull",
    name: "git pull",
    syntax: "git pull origin main",
    category: "Sync",
    color: "#a855f7",
    summary: "Downloads & merges from GitHub.",
    whenWhy: {
      eli5: "Downloads teammates' latest work.",
      student: "Runs git fetch + git merge into your files.",
      engineer: "Fetches remote-tracking refs and integrates.",
    },
    requirements: ["Remote connected", "Clean working dir"],
    // Remote -> Local Repo (pause) -> Working Dir. Break It ends in the Working Dir.
    anim: { type: "pull", startZone: 3, midZone: 2, endZone: 0 },
    ok: [
      { text: "$ git pull origin main", tone: "prompt" },
      { text: "Fast-forward: 2 files updated", tone: "ok" },
    ],
    breakIt: {
      label: "Local edits clash",
      isWarn: false,
      output: [
        { text: "$ git pull origin main", tone: "prompt" },
        { text: "error: local changes would be overwritten", tone: "err" },
      ],
      fix: [
        { t: "Run " },
        { code: "git stash" },
        { t: ", pull, then " },
        { code: "git stash pop" },
        { t: "." },
      ],
    },
  },
  {
    id: "branch",
    name: "git branch",
    syntax: "git branch feat-ui",
    category: "Branch",
    color: "#eab308",
    summary: "Creates a parallel timeline.",
    whenWhy: {
      eli5: "Makes a safe photocopy to test new ideas.",
      student: "Keeps main stable while building features.",
      engineer: "Creates 41-byte ref pointer at current HEAD.",
    },
    requirements: ["1+ commit exists", "Unique branch name"],
    anim: { type: "branch", startZone: 2, endZone: 2 },
    ok: [
      { text: "$ git branch feat-ui", tone: "prompt" },
      { text: "✓ Created branch feat-ui", tone: "ok" },
    ],
    breakIt: {
      label: "Branch already exists",
      isWarn: false,
      output: [
        { text: "$ git branch feat-ui", tone: "prompt" },
        { text: "fatal: branch feat-ui already exists", tone: "err" },
      ],
      fix: [{ t: "Use " }, { code: "git switch feat-ui" }, { t: " or rename." }],
    },
  },
  {
    id: "merge",
    name: "git merge",
    syntax: "git merge feat-ui",
    category: "Branch",
    color: "#ec4899",
    summary: "Combines branch back to main.",
    whenWhy: {
      eli5: "Glues your finished photocopy back onto main.",
      student: "Integrates feature commits into current branch.",
      engineer: "3-way merge using common merge-base ancestor.",
    },
    requirements: ["On target branch", "Clean working tree"],
    anim: { type: "merge", startZone: 2, endZone: 2 },
    ok: [
      { text: "$ git merge feat-ui", tone: "prompt" },
      { text: "Merge made by ort strategy.", tone: "ok" },
    ],
    breakIt: {
      label: "Same line edited twice",
      isWarn: false,
      output: [
        { text: "$ git merge feat-ui", tone: "prompt" },
        { text: "CONFLICT: Merge conflict in app.js", tone: "err" },
      ],
      fix: [
        { t: "Resolve " },
        { code: "<<<<<<<" },
        { t: " markers, then " },
        { code: "git add" },
        { t: " & commit." },
      ],
    },
  },
];
