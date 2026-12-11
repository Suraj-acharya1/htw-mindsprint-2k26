# AI Tools Map: What Exists and When to Use What: AI Coding Assistants

Topic: AI Tools Map: What Exists and When to Use What. Step 6: AI Coding Assistants (Write and fix code faster).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
A coding assistant is a helper inside your editor that suggests, writes and fixes code.

## Student explanation
It reads your open files, suggests completions, answers questions about your code and, in agent mode, edits several files and runs commands. You review every change.

## Engineer explanation
Assistants build context from your repo (open files, search, embeddings, rules files such as AGENTS.md), send it to an LLM and apply the returned edits as diffs. Agent modes loop through plan, edit, run tests and read errors. Review diffs and keep secrets out of the context.

## How it works, step by step
1. The assistant gathers context from your project, such as open files, search results and rules files.
2. It sends that context and your request to an LLM.
3. The model returns code edits, which the tool shows as a diff for you to accept or reject.
4. Agent modes repeat a loop: plan, edit, run the tests, read the errors and fix.

## Why it matters
They speed up routine work and exploration, but you stay responsible for understanding, reviewing and testing every change.

## Common mistakes
- Accepting large diffs without reading them.
- Letting secrets or private code into the context.
- Skipping tests because the code looks right.

## Try it yourself
Ask an assistant to explain one function in your project, then ask it to add a test, and review the diff line by line.

## Key facts
- Role: A pair programmer built into your editor or terminal.
- Why it was built: To remove repetitive coding work and speed up debugging and learning.
- Where to use it: Everyday coding, tests, refactoring, explaining unfamiliar code, and building prototypes.
- How to use it: Install the extension, app or CLI, open your project, describe the task, then read the diff and run the tests before accepting.
- Who can use it: Anyone who codes. Beginners should still learn why the code works.
- Free version: Several tools offer free tiers with usage limits. These change often.
- Paid version: Paid plans give higher limits and access to stronger models.
- Why it is needed: Not strictly required, but it saves a lot of time on large projects and hackathons.
- When it is the better option: Pick by workflow: editor-integrated tools for everyday coding, agentic IDEs or terminal tools for multi-file tasks. Always review and test.

## Example code
```
# AGENTS.md (rules the assistant reads each session)
- Work one phase at a time and stop after each.
- Never read or print .env files.
```

## Free and paid tools
- GitHub Copilot (free-tier): Completions and chat inside VS Code and other editors. Link: https://github.com/features/copilot
- Cursor (free-tier): AI-first code editor. Link: https://www.cursor.com
- Claude Code (paid): Agentic coding in the terminal, desktop app and IDEs. Link: https://platform.claude.com/docs/en/home
- Google Antigravity (free-tier): Agent-first development environment from Google. Link: https://antigravity.google
- Continue (open-source): Open-source assistant for VS Code and JetBrains. Link: https://www.continue.dev

## Learning resources
- GitHub Copilot docs (docs): Setup and best practices. Link: https://docs.github.com/copilot
- Claude Code docs (docs): Install and workflows. Link: https://platform.claude.com/docs/en/home
