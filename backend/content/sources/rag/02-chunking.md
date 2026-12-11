# RAG: How an AI Answers From Your Documents: Chunking

Topic: RAG: How an AI Answers From Your Documents. Step 2: Chunking (Split Into Pieces).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
Big books are cut into small paragraphs, like index cards, so the right card can be found fast.

## Student explanation
Text is split into chunks of a few hundred tokens, with some overlap so an idea isn’t cut in half. Parent-child chunking searches small chunks for precision, then links each one to its larger parent for context.

## Engineer explanation
Chunk size trades precision for context: small chunks match queries sharply but lose surrounding meaning. Parent-child retrieval searches child chunks and returns the parent span to the LLM. Token-based sizing, for example with tiktoken, keeps chunks within model limits.

## How it works, step by step
1. Long documents are split into smaller pieces, so a search can return just the relevant part.
2. Chunks are cut at natural boundaries such as headings and paragraphs, and sized in tokens to fit the model.
3. A small overlap between neighbours stops a sentence from being cut in half.
4. Parent-child setups search small child chunks but give the model the larger parent for context.

## Why it matters
Chunk size is a trade-off: too small loses context, too large buries the answer and wastes the model's context window.

## Common mistakes
- Using one fixed size for every kind of document.
- Using no overlap, so an answer is split across two chunks.
- Splitting in the middle of a code block or table.

## Try it yourself
Chunk the same page at two different sizes, ask the same question, and compare which chunks come back.

## Example code
```
def chunk(tokens, size=400, overlap=60):
    step = size - overlap
    return [tokens[i:i + size] for i in range(0, len(tokens), step)]
```

## Free and paid tools
- tiktoken (open-source): Count and split text by tokens. Link: https://github.com/openai/tiktoken
- LangChain text splitters (open-source): Ready-made splitters for headings, sentences and tokens. Link: https://docs.langchain.com

## Learning resources
- Pinecone: Chunking Strategies (article): Plain-language comparison of chunking approaches. Link: https://www.pinecone.io/learn/chunking-strategies/
- LangChain Docs (docs): How text splitters work in practice. Link: https://docs.langchain.com
