# AI Tools Map: What Exists and When to Use What: LLM APIs

Topic: AI Tools Map: What Exists and When to Use What. Step 5: LLM APIs (Add AI to your own app).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
An API lets your own app borrow a powerful AI over the internet and pay only for what it uses.

## Student explanation
You send text to a provider’s server with an API key and get a reply back. Pricing is usually per token (a few characters of text), and many providers offer a limited free tier.

## Engineer explanation
Requests carry a model name, messages, parameters and optional tools, and responses can stream tokens. Cost scales with input plus output tokens, and rate limits apply per key. A router such as LiteLLM or OpenRouter gives one interface across providers. Keys must stay on the server.

## How it works, step by step
1. You send a request with a model name, messages and parameters to the provider's HTTPS endpoint, with your API key.
2. The answer comes back whole or as a stream of tokens.
3. You are billed by input and output tokens, and each key has rate limits.
4. A router such as LiteLLM or OpenRouter gives one interface across several providers.

## Why it matters
APIs let your own app use powerful models without running them, but cost, limits and privacy depend on the provider.

## Common mistakes
- Putting the API key in frontend code, where anyone can read it.
- Not handling rate-limit and timeout errors.
- Sending sensitive data without checking the provider's data policy.

## Try it yourself
Make one API call from a script with the key in an environment variable, and print the token usage from the response.

## Key facts
- Role: The way developers put language models inside their own products.
- Why it was built: So apps can use strong models without hosting them.
- Where to use it: Chatbots, RAG tutors, summarisers, classifiers, agents and back-end automation.
- How to use it: Create an account, generate an API key, keep it in a server-side environment variable, and call the provider’s SDK or a router.
- Who can use it: Developers with an account and, for most providers, a billing method after the free tier.
- Free version: Several providers offer free tiers with rate limits, such as Gemini and Groq. Limits change.
- Paid version: Pay-as-you-go per token, with higher limits and stronger models.
- Why it is needed: Needed when your app needs top-quality models without running GPUs.
- When it is the better option: Better than local models for quality and speed of setup. Worse for privacy, offline use and cost at very high volume.

## Example code
```
from litellm import completion

r = completion(model='<provider>/<model-name>',
               messages=[{'role': 'user', 'content': 'Explain DNS in one line'}])
print(r.choices[0].message.content)
```

## Free and paid tools
- OpenAI API (paid): GPT models, embeddings and more. Link: https://platform.openai.com
- Claude API (paid): Anthropic’s models through the Claude Platform. Link: https://platform.claude.com/docs/en/home
- Gemini API (free-tier): Google’s models with a free tier in AI Studio. Link: https://ai.google.dev
- Groq (free-tier): Fast hosted open models with a free tier. Link: https://console.groq.com
- OpenRouter (free-tier): One API for many models from many providers. Link: https://openrouter.ai
- LiteLLM (open-source): Open-source router with one interface for many providers. Link: https://docs.litellm.ai

## Learning resources
- Claude API docs (docs): Quickstart, tool use and streaming. Link: https://platform.claude.com/docs/en/home
- Gemini API docs (docs): Quickstart and model list. Link: https://ai.google.dev/gemini-api/docs
