# RAG: How an AI Answers From Your Documents: Grade & Self-Correct

Topic: RAG: How an AI Answers From Your Documents. Step 5: Grade & Self-Correct (Is This Good Enough?).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
Before answering, the system asks itself, ‘Did I find the right pages?’ If not, it tries a better search.

## Student explanation
A grader checks whether the retrieved chunks actually help answer the question. If they don’t, the agent rewrites the query and tries again, or says it can’t find an answer. This stops weak evidence from producing confident wrong answers.

## Engineer explanation
Corrective RAG adds a retrieval evaluator that routes between answering, rewriting and retrying, or falling back. In LangGraph this is a state graph: nodes such as retrieve, grade, rewrite and generate, joined by conditional edges based on the grader’s verdict and a retry budget.

## How it works, step by step
1. After retrieval, a grader checks whether the chunks really contain the evidence needed to answer.
2. If the evidence is good enough, the agent goes on to answer.
3. If it is weak, the agent rewrites the question, for example with different keywords, and retrieves again within a retry limit.
4. If the evidence is still weak, the system says it cannot answer instead of guessing.

## Why it matters
Self-correction turns a one-shot pipeline into an agent that notices its own weak evidence. It is the main defence against confident wrong answers.

## Common mistakes
- Not limiting retries, so a bad question loops for too long.
- A grader that is too lenient, so poor evidence still reaches the model.
- Hiding the retries from the user. Showing the trace builds trust.

## Try it yourself
Ask a question the library does not cover and watch the agent trace. It should retry within its limit and then refuse.

## Example code
```
def route(state):
    if state['relevant']:
        return 'generate'
    return 'rewrite' if state['retries'] < 1 else 'refuse'
```

## Free and paid tools
- LangGraph (open-source): Build agent workflows as graphs with conditional steps. Link: https://langchain-ai.github.io/langgraph/
- LiteLLM (open-source): One interface for many LLM providers. Link: https://docs.litellm.ai
- Ollama (open-source): Run open models locally for free. Link: https://ollama.com
- Groq API (free-tier): Hosted open models with a free tier. Link: https://console.groq.com
- Gemini API (free-tier): Google’s model API with a free tier. Link: https://ai.google.dev

## Learning resources
- LangGraph Documentation (docs): Concepts and tutorials for building agent graphs. Link: https://langchain-ai.github.io/langgraph/
- Corrective RAG paper (paper): The research behind grading retrieval and correcting it. Link: https://arxiv.org/abs/2401.15884
