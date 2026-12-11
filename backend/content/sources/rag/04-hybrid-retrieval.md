# RAG: How an AI Answers From Your Documents: Hybrid Retrieval

Topic: RAG: How an AI Answers From Your Documents. Step 4: Hybrid Retrieval (Find the Best Chunks).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
Two searchers look for the answer, one by meaning and one by exact words, and then they combine their best picks.

## Student explanation
Dense search finds chunks with similar meaning. BM25 keyword search finds exact terms such as names and acronyms. Reciprocal Rank Fusion merges the two ranked lists into one.

## Engineer explanation
RRF scores each document as the sum of 1 / (k + rank) across rankers, where k is commonly 60, so it needs no score calibration between dense and lexical retrievers. A cross-encoder reranker can then rescore the top candidates together with the query.

## How it works, step by step
1. Dense search finds chunks whose meaning is close to the question's embedding.
2. Keyword search (BM25) finds chunks that share exact words, names and codes.
3. Reciprocal Rank Fusion merges the two ranked lists into one, rewarding chunks that rank well in both.
4. A cross-encoder reranker then reads the question together with each top candidate and orders them more precisely.

## Why it matters
Meaning search can miss exact identifiers, and keyword search can miss paraphrases. Combining them is more reliable than either alone.

## Common mistakes
- Using only dense search and missing acronyms and error codes.
- Skipping reranking and passing noisy chunks to the model.
- Retrieving too many chunks, which fills the context with irrelevant text.

## Try it yourself
Search for an exact error code and for a vague description of the same problem, once with each method, and compare the results.

## Example code
```
def rrf(rankings, k=60):
    score = {}
    for ranking in rankings:
        for rank, doc_id in enumerate(ranking, 1):
            score[doc_id] = score.get(doc_id, 0) + 1 / (k + rank)
    return sorted(score, key=score.get, reverse=True)
```

## Free and paid tools
- Qdrant (free-tier): Vector database with a free cloud tier and local mode. Link: https://qdrant.tech
- rank-bm25 (open-source): Simple BM25 keyword search in Python. Link: https://github.com/dorianbrown/rank_bm25
- Chroma (open-source): Easy local vector store for prototypes. Link: https://www.trychroma.com
- pgvector (open-source): Vector search inside PostgreSQL. Link: https://github.com/pgvector/pgvector

## Learning resources
- Qdrant Documentation (docs): Concepts, hybrid search and filtering. Link: https://qdrant.tech/documentation/
- RAG paper (Lewis et al., 2020) (paper): The original paper that introduced retrieval-augmented generation. Link: https://arxiv.org/abs/2005.11401
- Okapi BM25 (article): Background on the BM25 ranking function. Link: https://en.wikipedia.org/wiki/Okapi_BM25
