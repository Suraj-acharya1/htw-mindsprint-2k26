# AI Tools Map: What Exists and When to Use What: Open-Weight Models (Llama and more)

Topic: AI Tools Map: What Exists and When to Use What. Step 2: Open-Weight Models (Llama and more) (Models you can run and customise).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
Some companies share the finished ‘brain’ of an AI so anyone can download it and run it themselves.

## Student explanation
Open-weight models such as Meta’s Llama, Qwen, Gemma, Mistral and DeepSeek can be downloaded and run on your own computer or server, and many can be fine-tuned. Their licences differ, so read them.

## Engineer explanation
Open weights means the trained parameters are published, not necessarily the training data or code. Llama uses Meta’s Community License, which is source-available rather than open source: it has an acceptable use policy, attribution rules and a separate licence requirement for products with over 700 million monthly users. Other families use licences ranging from Apache 2.0 or MIT to custom terms.

## How it works, step by step
1. A lab trains a model and publishes its weights, the learned numbers, so anyone can download them.
2. You run the model yourself, on your own hardware or a rented GPU.
3. Licences differ. Some are open source, such as Apache 2.0 or MIT, and others, like Llama's, are custom community licences with conditions.
4. Smaller or quantised versions run on laptops, while larger ones need GPUs.

## Why it matters
Open weights give you control, privacy and no per-request fee, in return for managing the hardware yourself.

## Common mistakes
- Assuming open weights means open source. The licence decides what you may do.
- Downloading a model too large for your memory.
- Ignoring the licence before using a model in a product.

## Try it yourself
Look up the licences of two open models on their model pages and note one difference in what you are allowed to do.

## Key facts
- Role: Models you can run, inspect and customise yourself.
- Why it was built: To give developers control, privacy and lower cost than renting a hosted model for every request.
- Where to use it: Local apps, private data, offline use, research, fine-tuning for a domain, or hosted by an API provider.
- How to use it: Download from Hugging Face or the maker’s site, run with Ollama, LM Studio or llama.cpp, or call a hosted copy through an API provider.
- Who can use it: Anyone who accepts the licence. Large models need strong GPUs, while smaller ones run on laptops.
- Free version: Downloading is free. You pay for your own hardware or hosting.
- Paid version: Hosted copies from cloud and API providers are billed per use.
- Why it is needed: Needed when privacy, cost control, offline use or customisation matter.
- When it is the better option: Better for privacy and customisation. Hosted frontier models are usually easier and often stronger on hard tasks.
- Note on currency: The newest Llama generation I could confirm is Llama 4 (April 2025). Check llama.com for anything newer.

## Example code
```
# Download an open model from Hugging Face
from huggingface_hub import snapshot_download
snapshot_download('org-name/model-name')   # check the licence on the model card first
```

## Free and paid tools
- Llama (Meta) (open-weights): Widely used model family under the Llama Community License. Link: https://www.llama.com
- Qwen (open-weights): Open models from Alibaba on Hugging Face. Link: https://huggingface.co/Qwen
- Gemma (open-weights): Google’s smaller open models. Link: https://ai.google.dev/gemma
- Mistral (free-tier): European model maker with open and hosted models. Link: https://mistral.ai
- DeepSeek (open-weights): Open models published on Hugging Face. Link: https://huggingface.co/deepseek-ai

## Learning resources
- Llama FAQ and licence questions (docs): Meta’s answers on what the licence allows. Link: https://developer.meta.com/ai/faq/
- Open Source AI Definition (article): What ‘open source’ means for AI, and why open weights differ. Link: https://opensource.org/ai
