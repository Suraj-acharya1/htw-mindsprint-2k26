# RAG: How an AI Answers From Your Documents: Answer, Cite & Evaluate

Topic: RAG: How an AI Answers From Your Documents. Step 6: Answer, Cite & Evaluate (Grounded Output).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
The system writes the answer using only what it found and points to the page, so you can check it yourself.

## Student explanation
The model is told to answer only from the numbered sources and to cite them. Evaluation tools then score faithfulness (is the answer supported by the sources?) and Hit@k (was the right chunk retrieved?).

## Engineer explanation
Grounded prompts include numbered passages and require inline citations, and a verification pass can check that each claim is supported by the cited text. RAGAS-style metrics such as faithfulness and context precision and recall, plus Hit@k on a labelled question set, quantify quality.

## How it works, step by step
1. The prompt gives the model numbered source passages and tells it to answer only from them.
2. The answer must cite the numbers of the passages it used.
3. Each citation links back to a file and page, so you can check it yourself.
4. Evaluation then measures quality, for example faithfulness (is the answer supported by the sources?) and Hit@k (was the right chunk retrieved?).

## Why it matters
Citations make answers checkable, and refusing when sources are missing is what separates a trustworthy tutor from a chatbot that makes things up.

## Common mistakes
- Letting the model add facts that are not in the sources.
- Citations that point to the wrong page.
- Reporting accuracy without a labelled test set.

## Try it yourself
Ask the tutor one question the library covers and one it does not, and compare how each is cited or refused.

## Example code
```
prompt = ('Answer ONLY from the numbered sources and cite them as [n]. '
          'If they do not support an answer, say you cannot find it.\n' + sources + '\nQ: ' + question)
```

## Free and paid tools
- RAGAS (open-source): Open-source metrics for evaluating RAG pipelines. Link: https://docs.ragas.io
- Ollama (open-source): Run a local model as a judge or generator. Link: https://ollama.com
- Hugging Face Datasets (free-tier): Find and share evaluation datasets. Link: https://huggingface.co/datasets
- pytest (open-source): Automate your evaluation and regression tests. Link: https://docs.pytest.org

## Learning resources
- RAGAS Documentation (docs): Metrics like faithfulness and context precision, explained. Link: https://docs.ragas.io
- RAG paper (Lewis et al., 2020) (paper): Where grounded generation started. Link: https://arxiv.org/abs/2005.11401
