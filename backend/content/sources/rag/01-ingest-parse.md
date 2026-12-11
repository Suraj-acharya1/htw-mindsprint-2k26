# RAG: How an AI Answers From Your Documents: Ingest & Parse

Topic: RAG: How an AI Answers From Your Documents. Step 1: Ingest & Parse (Documents to Text).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
First the system reads your books and notes and turns them into plain text it can work with.

## Student explanation
Files such as PDFs, slides and Word documents are parsed into text. Page numbers and headings are kept so answers can cite exactly where they came from. Scanned pages need OCR to be read.

## Engineer explanation
Parsers like PyMuPDF extract text blocks with page and layout metadata, and scanned pages go through OCR. Keeping structure (headings, tables) and page offsets at this stage decides how good citations can be later.

## Example code
```
import pymupdf

doc = pymupdf.open('notes.pdf')
for i, page in enumerate(doc, 1):
    text = page.get_text()   # keep i as the page number
```

## Free and paid tools
- PyMuPDF (open-source): Fast PDF text and layout extraction in Python. Link: https://pymupdf.readthedocs.io
- python-docx (open-source): Read Word documents in Python. Link: https://python-docx.readthedocs.io
- python-pptx (open-source): Read PowerPoint files in Python. Link: https://python-pptx.readthedocs.io
- RapidOCR (open-source): Open-source OCR for scanned pages and images. Link: https://github.com/RapidAI/RapidOCR

## Learning resources
- PyMuPDF Documentation (docs): How to extract text, images and page metadata. Link: https://pymupdf.readthedocs.io
- LangChain Docs (docs): Overview of document loaders and RAG building blocks. Link: https://docs.langchain.com
