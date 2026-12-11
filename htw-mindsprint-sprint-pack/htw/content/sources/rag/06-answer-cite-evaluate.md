# RAG: How an AI Answers From Your Documents: Answer, Cite & Evaluate

Topic: RAG: How an AI Answers From Your Documents. Step 6: Answer, Cite & Evaluate (Grounded Output).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
The system writes the answer using only what it found and points to the page, so you can check it yourself.

## Student explanation
The model is told to answer only from the numbered sources and to cite them. Evaluation tools then score faithfulness (is the answer supported by the sources?) and Hit@k (was the right chunk retrieved?).

## Engineer explanation
Grounded prompts include numbered passages and require inline citations, and a verification pass can check that each claim is supported by the cited text. RAGAS-style metrics such as faithfulness and context precision and recall, plus Hit@k on a labelled question set, quantify quality.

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
