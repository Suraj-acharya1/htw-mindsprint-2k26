# RAG: How an AI Answers From Your Documents: questions and answers

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Question: Why are documents split into chunks before indexing?
Answer: So searches can return small, focused pieces that fit the model’s context
Why: Smaller chunks let retrieval match a specific passage and keep the context sent to the model short and relevant.

## Question: What is an embedding?
Answer: A vector of numbers that captures the meaning of text
Why: An embedding is a list of numbers produced by a model so that texts with similar meaning have vectors that are close together.

## Question: What can BM25 keyword search find that dense (meaning-based) search may miss?
Answer: Exact terms such as names, codes and acronyms
Why: BM25 rewards exact term matches, which helps for rare words and identifiers. That is why hybrid search combines both.

## Question: What does Reciprocal Rank Fusion (RRF) do?
Answer: Merges several ranked lists into one using each item’s rank
Why: RRF adds up 1 / (k + rank) for each document across the lists, so items ranked highly by several searchers rise to the top.

## Question: A well-designed RAG system finds no source that supports the question. What should it do?
Answer: Say it cannot find the answer in its sources
Why: Refusing honestly is part of grounded generation. It prevents confident answers that no source supports.
