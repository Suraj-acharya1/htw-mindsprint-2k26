# RAG: How an AI Answers From Your Documents: Ingest & Parse

Topic: RAG: How an AI Answers From Your Documents. Step 1: Ingest & Parse (Documents to Text).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
First the system reads your books and notes and turns them into plain text it can work with.

## Student explanation
Files such as PDFs, slides and Word documents are parsed into text. Page numbers and headings are kept so answers can cite exactly where they came from. Scanned pages need OCR to be read.

## Engineer explanation
Parsers like PyMuPDF extract text blocks with page and layout metadata, and scanned pages go through OCR. Keeping structure (headings, tables) and page offsets at this stage decides how good citations can be later.

## How it works, step by step
1. A parser reads each file type (PDF, Word, PowerPoint, text) and extracts its text.
2. It keeps structure such as headings, tables and page numbers, because citations later point back to them.
3. Scanned pages have no text layer, so OCR (optical character recognition) reads the image instead.
4. The cleaned text and its page offsets are stored, ready for chunking.

## Why it matters
Garbage in, garbage out: if the parser scrambles a table or drops page numbers, retrieval and citations suffer however good the model is.

## Common mistakes
- Ignoring scanned PDFs, which then produce empty text without any warning.
- Throwing away page numbers, so answers cannot cite where they came from.
- Extracting two-column pages in the wrong reading order.

## Try it yourself
Extract the text of a PDF that has a table and a scanned page. Check whether the table and the page numbers survived.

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
