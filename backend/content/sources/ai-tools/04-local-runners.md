# AI Tools Map: What Exists and When to Use What: Local Runners

Topic: AI Tools Map: What Exists and When to Use What. Step 4: Local Runners (Run models on your own computer).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
A local runner lets your own computer run an AI model, like installing a game instead of streaming it.

## Student explanation
Tools such as Ollama and LM Studio download a model, load it into memory and give you a chat window or a local API. Smaller or compressed (quantised) models fit on ordinary laptops.

## Engineer explanation
Quantisation stores weights in fewer bits, such as 4-bit, to cut memory use. Runners built on llama.cpp load GGUF files on CPU or GPU and expose an OpenAI-compatible HTTP endpoint on localhost, so an app can switch between local and hosted models by changing a base URL.

## How it works, step by step
1. A runner such as Ollama or LM Studio downloads a model file and runs it on your CPU or GPU.
2. Quantisation stores the weights in fewer bits, for example 4-bit, so the model fits in less memory.
3. The runner offers a local HTTP endpoint, often compatible with the OpenAI API format.
4. Your app can switch between a local and a hosted model by changing a base URL.

## Why it matters
Local models keep data on your machine, work offline and cost nothing per request, though they are usually slower and weaker than the largest hosted models.

## Common mistakes
- Choosing a model larger than your RAM or VRAM.
- Expecting hosted-model quality from a small local model.
- Exposing the local port to the network without protection.

## Try it yourself
Install a runner, pull a small model and ask it a question with your internet turned off.

## Key facts
- Role: Software that downloads and runs language models locally.
- Why it was built: So people can use AI privately, offline and without per-request fees.
- Where to use it: Private notes, offline demos, prototypes, experiments and teaching.
- How to use it: Install the app, pull a model that fits your RAM or GPU, chat in the app or call the local API from your code.
- Who can use it: Anyone with a reasonably modern computer. More memory means bigger models.
- Free version: These tools are free to download and use. Your costs are hardware and electricity.
- Paid version: None needed for local use. Stronger hardware is the real upgrade cost.
- Why it is needed: Needed when you want privacy, offline use or zero API bills.
- When it is the better option: Choose it for privacy and a backup demo. Expect slower and weaker answers than large hosted models on modest hardware.

## Example code
```
ollama pull llama3.2
ollama run llama3.2   # model names change, check the Ollama library
```

## Free and paid tools
- Ollama (open-source): Simple command-line and API runner for open models. Link: https://ollama.com
- LM Studio (free): Desktop app with a chat UI and model browser. Link: https://lmstudio.ai
- llama.cpp (open-source): The efficient C++ engine many runners are built on. Link: https://github.com/ggml-org/llama.cpp
- vLLM (open-source): High-throughput server for serving models on GPUs. Link: https://github.com/vllm-project/vllm

## Learning resources
- Ollama model library (tool): Browse models you can run locally. Link: https://ollama.com/library
- Ollama on GitHub (docs): Docs and API reference. Link: https://github.com/ollama/ollama
