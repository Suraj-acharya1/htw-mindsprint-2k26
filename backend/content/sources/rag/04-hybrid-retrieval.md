# RAG: How an AI Answers From Your Documents: Hybrid Retrieval

Topic: RAG: How an AI Answers From Your Documents. Step 4: Hybrid Retrieval (Find the Best Chunks).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
Two searchers look for the answer, one by meaning and one by exact words, and then they combine their best picks.

## Student explanation
Dense search finds chunks with similar meaning. BM25 keyword search finds exact terms such as names and acronyms. Reciprocal Rank Fusion merges the two ranked lists into one.

## Engineer explanation
RRF scores each document as the sum of 1 / (k + rank) across rankers, where k is commonly 60, so it needs no score calibration between dense and lexical retrievers. A cross-encoder reranker can then rescore the top candidates together with the query.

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
