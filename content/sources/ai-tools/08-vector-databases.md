# AI Tools Map: What Exists and When to Use What: Vector Databases

Topic: AI Tools Map: What Exists and When to Use What. Step 8: Vector Databases (Search by meaning).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
A vector database is a library that shelves information by meaning, so similar things sit next to each other.

## Student explanation
It stores embeddings and quickly finds the closest ones to a question’s embedding. Many also support filters (by user or subject) and keyword search.

## Engineer explanation
Approximate nearest-neighbour indexes such as HNSW trade a little accuracy for speed. Production setups add payload filters, hybrid dense plus sparse search and per-tenant isolation.

## How it works, step by step
1. Chunks are stored as vectors together with a payload of metadata such as file, page and owner.
2. At query time, the question's vector is compared with the stored vectors to find the nearest ones.
3. An index such as HNSW makes this approximate nearest-neighbour search fast on large collections.
4. Payload filters restrict the results, for example to one user or one subject.

## Why it matters
A vector database makes meaning search fast, and its filters are how you keep each user's data separate.

## Common mistakes
- Forgetting filters, so one user can retrieve another user's data.
- Changing the embedding model without rebuilding the index.
- Storing vectors without the metadata that citations need.

## Try it yourself
Insert a handful of short texts into a local Qdrant or Chroma collection and run a nearest-neighbour query.

## Key facts
- Role: Storage and fast similarity search for embeddings.
- Why it was built: Normal databases match exact values, but RAG needs ‘closest in meaning’.
- Where to use it: RAG, semantic search, recommendations and duplicate detection.
- How to use it: Embed your chunks, store the vectors with metadata, then embed each question and query for the nearest vectors.
- Who can use it: Developers building search or RAG features.
- Free version: Chroma, FAISS and pgvector are open source, and Qdrant and several managed services offer free cloud tiers.
- Paid version: Managed services charge for storage, scale and uptime.
- Why it is needed: Needed once your document set is too big to scan every time.
- When it is the better option: Chroma or FAISS for quick prototypes, pgvector if you already use PostgreSQL, Qdrant for filtered hybrid search, and a managed service if you don’t want to run infrastructure.

## Example code
```
-- pgvector: the 6 chunks closest to a query embedding
select id, content
from chunks
order by embedding <=> '[0.1, 0.2, 0.3]'
limit 6;
```

## Free and paid tools
- Qdrant (free-tier): Vector database with a free cloud tier and local mode. Link: https://qdrant.tech
- Chroma (open-source): Simple local vector store for prototypes. Link: https://www.trychroma.com
- pgvector (open-source): Vector search inside PostgreSQL. Link: https://github.com/pgvector/pgvector
- FAISS (open-source): Fast similarity search library from Meta. Link: https://github.com/facebookresearch/faiss
- Pinecone (free-tier): Managed vector database. Link: https://www.pinecone.io

## Learning resources
- Qdrant documentation (docs): Hybrid search, filtering and indexing. Link: https://qdrant.tech/documentation/
- pgvector README (docs): Install and query vectors in PostgreSQL. Link: https://github.com/pgvector/pgvector
