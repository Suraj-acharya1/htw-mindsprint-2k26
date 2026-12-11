# AI Tools Map: What Exists and When to Use What: Chat Assistants

Topic: AI Tools Map: What Exists and When to Use What. Step 1: Chat Assistants (Ask, write, analyse).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
A chat assistant is like a very well-read helper you talk to in plain language.

## Student explanation
You type a question, a large language model (LLM) writes a helpful reply one piece at a time, and the app adds extras such as file upload, web search and memory.

## Engineer explanation
An LLM is a transformer trained on large text collections and then tuned to follow instructions. The app wraps it with a system prompt, tool calling (search, code execution, file reading) and conversation history limited by the model’s context window.

## How it works, step by step
1. You type a prompt, and the assistant sends it with the conversation so far to a large language model (LLM).
2. The model predicts the answer one token at a time, which is why replies stream in.
3. A system prompt sets its behaviour, and tools such as search, code and file reading can be called when needed.
4. The model only remembers what fits in its context window.

## Why it matters
Chat assistants are the fastest way to explore, draft and debug, but they can be confidently wrong, so check important facts against real sources.

## Common mistakes
- Trusting numbers, quotes and links without checking them.
- Pasting private or secret data into a hosted assistant.
- Writing vague prompts. State your goal, the context and the format you want.

## Try it yourself
Ask the same question twice, once with and once without context about your level and goal, and compare the answers.

## Key facts
- Role: General-purpose helper for writing, learning, analysis and coding questions.
- Why it was built: To make language models usable by anyone through a simple chat box.
- Where to use it: Studying, drafting, research, brainstorming, cleaning up data, explaining code.
- How to use it: Sign in on the web or a phone app, write a clear prompt with context and the format you want, then check the answer against real sources.
- Who can use it: Anyone with an internet connection. Some products have age and region limits.
- Free version: Most have a free tier with daily limits and fewer model choices.
- Paid version: Paid plans raise limits and unlock stronger models and extra features.
- Why it is needed: Needed when you want fast help without building anything yourself.
- When it is the better option: Pick this for the easiest start. Don’t rely on it alone for facts, because chat models can be wrong.

## Example code
```
# Good prompts give role, context, task and format
prompt = 'You are a tutor. Explain DNS to a first-year student in 5 bullet points.'
```

## Free and paid tools
- ChatGPT (free-tier): OpenAI’s chat assistant. Link: https://chatgpt.com
- Claude (free-tier): Anthropic’s assistant, strong at writing and long documents. Link: https://claude.ai
- Gemini (free-tier): Google’s assistant, integrated with Google services. Link: https://gemini.google.com
- Perplexity (free-tier): Answer engine that shows web sources. Link: https://www.perplexity.ai
- Microsoft Copilot (free-tier): Assistant built into Microsoft products. Link: https://copilot.microsoft.com

## Learning resources
- Prompt engineering overview (docs): Practical guide to writing clear prompts. Link: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview
- Learn Prompting (course): Free course on prompting techniques. Link: https://learnprompting.org
