# RAG: How an AI Answers From Your Documents: Embeddings

Topic: RAG: How an AI Answers From Your Documents. Step 3: Embeddings (Meaning as Numbers).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
Every card gets a secret code of numbers, and cards with similar meaning get similar codes.

## Student explanation
An embedding model turns text into a vector, which is a list of numbers. Texts with similar meaning land close together, so a question can match relevant chunks even when the words are different.

## Engineer explanation
Bi-encoder models map text to fixed-size vectors, for example 768 dimensions for BGE-base. Similarity is usually cosine similarity or dot product on normalised vectors. Fine-tuning on query and passage pairs from your domain can improve Hit@k.

## How it works, step by step
1. An embedding model turns a piece of text into a list of numbers (a vector) that captures its meaning.
2. Texts with similar meaning get vectors that point in similar directions.
3. Every chunk is embedded once and stored. The question is embedded the same way at query time.
4. Closeness is measured with cosine similarity or the dot product.

## Why it matters
Embeddings let search match meaning, not just exact words, so a question about an app crashing can find a page about error handling.

## Common mistakes
- Changing the embedding model after indexing without re-indexing, which silently breaks search.
- Embedding questions and chunks with different models.
- Assuming bigger vectors are always better. Quality depends on the model and on your data.

## Try it yourself
Embed three short sentences with a small model, for example with FastEmbed, and print which pair is most similar.

## Example code
```
from fastembed import TextEmbedding

model = TextEmbedding('BAAI/bge-base-en-v1.5')
vec = list(model.embed(['What is a B-tree?']))[0]
```

## Free and paid tools
- FastEmbed (open-source): Lightweight local embeddings with no GPU needed. Link: https://qdrant.github.io/fastembed/
- sentence-transformers (open-source): Popular library for embedding and reranking models. Link: https://www.sbert.net
- Hugging Face (free-tier): Hub of open models and datasets. Link: https://huggingface.co
- BGE base model (open-source): The embedding model used in StudyRAG. Link: https://huggingface.co/BAAI/bge-base-en-v1.5

## Learning resources
- Hugging Face Learn (course): Free courses on language models and NLP. Link: https://huggingface.co/learn
- Sentence Transformers Docs (docs): Guides on embeddings, similarity and training. Link: https://www.sbert.net
- MTEB Leaderboard (tool): Compare embedding models on standard benchmarks. Link: https://huggingface.co/spaces/mteb/leaderboard
