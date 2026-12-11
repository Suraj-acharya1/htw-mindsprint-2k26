# AI Tools Map: What Exists and When to Use What: Hugging Face

Topic: AI Tools Map: What Exists and When to Use What. Step 3: Hugging Face (The hub for models, datasets and demos).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
Hugging Face is like GitHub and an app store for AI models, datasets and demos.

## Student explanation
The Hub hosts millions of models and datasets plus Spaces, which are small web apps you can run in the browser. The transformers library loads a model in a few lines of code.

## Engineer explanation
The Hub stores model repos in git with versioning and model cards. Libraries such as transformers, datasets, diffusers, PEFT, TRL and sentence-transformers standardise loading and training. Compute comes from Spaces, Inference Providers (routed API calls) and Inference Endpoints (dedicated deployments), each billed separately from the account plan.

## Key facts
- Role: Where the AI community shares and discovers models, datasets and demo apps.
- Why it was built: To make machine learning open and collaborative, like GitHub did for code.
- Where to use it: Finding models and datasets, hosting demos, learning, fine-tuning and sharing your own work.
- How to use it: Create an account, browse the Hub, read the model card and licence, then load the model with the transformers library or run it in a Space.
- Who can use it: Anyone, from students to companies.
- Free version: A free account lets you browse and download public models and datasets, host public repos and basic CPU Spaces, with a small monthly inference credit and a limited GPU quota.
- Paid version: PRO (about $9 a month at last check) raises quotas and credits. Dedicated or GPU compute is billed pay-as-you-go, separately from the plan.
- Why it is needed: It is the main place to get open models and tools you can reuse instead of building from scratch.
- When it is the better option: Use it as your model source and for demos. Use a hosted API instead if you don’t want to manage models yourself.

## Example code
```
from transformers import pipeline

classifier = pipeline('sentiment-analysis')
print(classifier('This project is great'))
```

## Free and paid tools
- Hugging Face Hub (free-tier): Models, datasets and Spaces in one place. Link: https://huggingface.co
- transformers (open-source): Library to load and run models. Link: https://huggingface.co/docs/transformers
- Spaces (free-tier): Host small ML web apps and demos. Link: https://huggingface.co/spaces
- Inference Providers (free-tier): Call many hosted models through one API. Link: https://huggingface.co/docs/inference-providers

## Learning resources
- Hugging Face Learn (course): Free courses on LLMs, NLP and agents. Link: https://huggingface.co/learn
- Hub documentation (docs): How repos, model cards and billing work. Link: https://huggingface.co/docs/hub
- Pricing (docs): Current plans and compute prices. Link: https://huggingface.co/pricing
