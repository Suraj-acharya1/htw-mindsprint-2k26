# AI Tools Map: What Exists and When to Use What: Fine-Tuning & Evaluation

Topic: AI Tools Map: What Exists and When to Use What. Step 9: Fine-Tuning & Evaluation (Adapt a model, then measure it).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
Fine-tuning is extra tutoring for a model on your subject, and evaluation is the exam that shows whether it worked.

## Student explanation
Fine-tuning updates a model on your own examples so it fits your domain. QLoRA does this cheaply by training small add-on layers on a compressed model. Evaluation measures answer quality and retrieval accuracy using test questions.

## Engineer explanation
LoRA trains low-rank adapter matrices while the base weights stay frozen, and QLoRA does it on a 4-bit quantised base. For RAG, fine-tuning the embedding model on query and passage pairs can raise Hit@k. Compare before and after on a held-out set with metrics such as faithfulness, context precision and Hit@k, and trace live calls with an observability tool.

## How it works, step by step
1. Fine-tuning continues training a model on your own examples, so it adapts to your task or style.
2. LoRA trains small adapter matrices while the base weights stay frozen. QLoRA does this on a 4-bit base to save memory.
3. For RAG you can fine-tune the embedding model on pairs of questions and passages.
4. Evaluation compares before and after on a held-out set, using metrics such as faithfulness and Hit@k.

## Why it matters
Without a test set you cannot tell whether a change helped. Evaluation turns it feels better into evidence.

## Common mistakes
- Fine-tuning before trying better prompts or better retrieval.
- Testing on the same data you trained on.
- Reporting a score without saying how it was measured.

## Try it yourself
Write 10 questions with known answers for your own project and count how many your system gets right before and after one change.

## Key facts
- Role: Tools to specialise a model and prove that it improved.
- Why it was built: General models don’t know your domain, and ‘it seems better’ is not evidence.
- Where to use it: Domain assistants, better retrieval, and any project where you must show measured results.
- How to use it: Build a dataset from real questions, train adapters with PEFT, TRL or Unsloth, then score the base and tuned models on the same test set.
- Who can use it: Developers with a GPU or a free notebook GPU. Free notebook limits change.
- Free version: The main libraries are open source, and some notebook services offer limited free GPU time.
- Paid version: Longer training and bigger models need paid GPU time. Hosted tracing and monitoring tools often have paid plans.
- Why it is needed: Needed when general models are not accurate enough, and for honest numbers in a demo.
- When it is the better option: Try better prompts and retrieval first, since they are cheaper. Fine-tune when you have enough good examples and a clear metric.

## Example code
```
from peft import LoraConfig

config = LoraConfig(r=16, lora_alpha=32, target_modules=['q_proj', 'v_proj'])
```

## Free and paid tools
- PEFT (open-source): LoRA and other parameter-efficient methods. Link: https://github.com/huggingface/peft
- TRL (open-source): Training library for supervised fine-tuning and preference tuning. Link: https://github.com/huggingface/trl
- Unsloth (open-source): Faster, lower-memory fine-tuning. Link: https://github.com/unslothai/unsloth
- RAGAS (open-source): Metrics for evaluating RAG pipelines. Link: https://docs.ragas.io
- Langfuse (free-tier): Tracing and evaluation for LLM apps, self-hostable. Link: https://langfuse.com

## Learning resources
- PEFT documentation (docs): Guides for LoRA and QLoRA. Link: https://huggingface.co/docs/peft
- RAGAS documentation (docs): Faithfulness, context precision and recall explained. Link: https://docs.ragas.io
