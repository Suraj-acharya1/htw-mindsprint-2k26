# RAG: How an AI Answers From Your Documents: Grade & Self-Correct

Topic: RAG: How an AI Answers From Your Documents. Step 5: Grade & Self-Correct (Is This Good Enough?).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
Before answering, the system asks itself, ‘Did I find the right pages?’ If not, it tries a better search.

## Student explanation
A grader checks whether the retrieved chunks actually help answer the question. If they don’t, the agent rewrites the query and tries again, or says it can’t find an answer. This stops weak evidence from producing confident wrong answers.

## Engineer explanation
Corrective RAG adds a retrieval evaluator that routes between answering, rewriting and retrying, or falling back. In LangGraph this is a state graph: nodes such as retrieve, grade, rewrite and generate, joined by conditional edges based on the grader’s verdict and a retry budget.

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
