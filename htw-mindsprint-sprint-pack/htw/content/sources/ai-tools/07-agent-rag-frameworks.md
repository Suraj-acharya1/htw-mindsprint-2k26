# AI Tools Map: What Exists and When to Use What: Agent & RAG Frameworks

Topic: AI Tools Map: What Exists and When to Use What. Step 7: Agent & RAG Frameworks (Building blocks for AI apps).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
Frameworks are ready-made Lego sets for building AI apps so you don’t start from scratch.

## Student explanation
They provide building blocks such as document loaders, text splitters, retrievers, prompts and agent loops. LangGraph models an agent as a graph of steps, and LlamaIndex focuses on connecting your data to LLMs.

## Engineer explanation
LangGraph passes a typed state between nodes with conditional edges, which suits retry loops like corrective RAG. Frameworks add abstraction and some lock-in, so keep your retrieval and prompts testable and thin.

## Key facts
- Role: Libraries that connect models, data, tools and control flow.
- Why it was built: Because every AI app needed the same parts: loading data, retrieving, prompting and looping.
- Where to use it: RAG systems, agents with tools, multi-step workflows.
- How to use it: Install the Python package, define your steps as nodes or chains, and test each step on its own.
- Who can use it: Developers comfortable with Python or JavaScript.
- Free version: The core frameworks are open source.
- Paid version: Optional hosted extras, such as tracing and monitoring services, may be paid.
- Why it is needed: Saves time on loops, state and tool handling, but you can build small pipelines without one.
- When it is the better option: Use a framework for loops, tools and state. Use plain Python for a simple pipeline.

## Example code
```
from langgraph.graph import StateGraph, END

g = StateGraph(dict)
g.add_node('retrieve', retrieve)
g.add_node('generate', generate)
g.set_entry_point('retrieve')
g.add_edge('retrieve', 'generate')
g.add_edge('generate', END)
app = g.compile()
```

## Free and paid tools
- LangGraph (open-source): Graph-based agent workflows. Link: https://langchain-ai.github.io/langgraph/
- LangChain (open-source): Components for LLM apps and RAG. Link: https://docs.langchain.com
- LlamaIndex (open-source): Data framework for connecting documents to LLMs. Link: https://www.llamaindex.ai
- Haystack (open-source): Pipelines for search and RAG. Link: https://haystack.deepset.ai

## Learning resources
- LangGraph docs (docs): Concepts and tutorials. Link: https://langchain-ai.github.io/langgraph/
- LangChain docs (docs): Guides for building RAG apps. Link: https://docs.langchain.com
