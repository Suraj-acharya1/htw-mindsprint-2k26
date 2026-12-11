# AI Tools Map: What Exists and When to Use What: questions and answers

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Question: What does ‘open-weight’ mean for an AI model?
Answer: The trained parameters can be downloaded, but the training data and code may not be published
Why: Open weights means you can download the trained parameters. Licences still apply, and Llama’s licence, for example, is source-available rather than open source.

## Question: Which kind of tool lets you run a language model on your own laptop with no internet?
Answer: A local runner such as Ollama or LM Studio
Why: Local runners download a model and run it on your own hardware, so it works offline and your data stays on your machine.

## Question: In LLM API pricing, what is a token?
Answer: A small piece of text, used to count input and output
Why: Providers count tokens, which are pieces of words or characters, for the text you send and the text you get back, and charge accordingly.

## Question: What does QLoRA do?
Answer: Trains small adapter layers on a compressed (quantised) base model to save memory
Why: QLoRA keeps the base weights frozen in 4-bit form and trains small adapters, which makes fine-tuning possible on much smaller GPUs.

## Question: Which statement about choosing AI tools is most accurate?
Answer: The best tool depends on privacy needs, budget, quality and setup effort
Why: Each option trades off cost, quality, privacy and effort, so the right choice depends on your situation.

## Question: Where should an LLM API key be stored in a web app?
Answer: On the backend server, in an environment variable
Why: Anyone can read frontend code, so keys there can be stolen. Keep them on the server and call the provider from there.
