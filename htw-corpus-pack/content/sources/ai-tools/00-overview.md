# AI Tools Map: What Exists and When to Use What: overview

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

The main kinds of AI tools (assistants, open models like Llama, Hugging Face, local runners, APIs, coding assistants, frameworks, vector databases, fine-tuning and evaluation, media tools), with free and paid options, who can use them, and how to choose.

## Parts of this topic
1. Chat Assistants: Ask, write, analyse
2. Open-Weight Models (Llama and more): Models you can run and customise
3. Hugging Face: The hub for models, datasets and demos
4. Local Runners: Run models on your own computer
5. LLM APIs: Add AI to your own app
6. AI Coding Assistants: Write and fix code faster
7. Agent & RAG Frameworks: Building blocks for AI apps
8. Vector Databases: Search by meaning
9. Fine-Tuning & Evaluation: Adapt a model, then measure it
10. Image, Speech & Media Tools: Create and understand pictures and audio

## Which option is better? A decision guide
- Situation: Learning with no budget. Pick: Ollama or LM Studio with open models from Hugging Face, plus free API tiers (Gemini, Groq) for hosted calls. Why: No cost beyond your laptop. Free tiers have limits that change.
- Situation: Private or offline data. Pick: A local runner with an open-weight model. Why: Your data stays on your machine.
- Situation: Best quality with the least setup. Pick: A hosted chat assistant or a paid API. Why: No hardware to manage and usually the strongest models, but usage costs apply and data leaves your device.
- Situation: A hackathon demo that must not fail. Pick: A hosted API with a local fallback and cached answers for the demo questions. Why: Network problems and rate limits are the most common demo failures.
- Situation: Building a RAG app. Pick: An embedding model, a vector database (Qdrant or pgvector), LangGraph or LangChain, and RAGAS for evaluation. Why: Covers retrieval, agent logic and measurable quality.
- Situation: Adapting a model to your subject. Pick: Hugging Face PEFT and TRL (QLoRA) or Unsloth. Why: Training small adapters is far cheaper than full fine-tuning.
- Situation: Writing code faster. Pick: An AI coding assistant in your editor or terminal. Why: Saves time on boilerplate and debugging, but you must review and test every change.
- Situation: A company with compliance needs. Pick: Paid business plans or self-hosted open models, after checking data and licence terms. Why: Data handling and licence terms matter more than headline quality.
