"""Turn content/learn_seed.json into the HTW source documents (Markdown).

All text comes from the seed file, which was written for this project.
Nothing here is copied from a website. Run:  python scripts/generate_docs.py
"""
import csv
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SEED = ROOT / 'content' / 'learn_seed.json'
OUT = ROOT / 'content' / 'sources'
MANIFEST = ROOT / 'content' / 'sources_manifest.csv'

FACT_LABELS = [
    ('role', 'Role'), ('why_built', 'Why it was built'), ('where_to_use', 'Where to use it'),
    ('how_to_use', 'How to use it'), ('who_can_use', 'Who can use it'),
    ('free_version', 'Free version'), ('paid_version', 'Paid version'),
    ('why_required', 'Why it is needed'), ('better_when', 'When it is the better option'),
    ('currency_note', 'Note on currency'),
]
NOTICE = ('> Written for the HTW project. Prices, free tiers and versions change, '
          'so confirm on the official page before relying on them.')


def slug(text):
    return re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')


def node_doc(topic, node):
    lines = [f"# {topic['title']}: {node['name']}", '',
             f"Topic: {topic['title']}. Step {node['position']}: {node['name']} ({node['role']}).", '', NOTICE, '',
             '## Simple explanation (ELI5)', node['eli5'], '',
             '## Student explanation', node['student'], '',
             '## Engineer explanation', node['engineer'], '']
    deep = node.get('deep')
    if deep:
        lines.append('## How it works, step by step')
        lines += [f'{i}. {s}' for i, s in enumerate(deep.get('how_it_works', []), start=1)]
        lines += ['', '## Why it matters', deep.get('why_it_matters', ''), '', '## Common mistakes']
        lines += [f'- {m}' for m in deep.get('common_mistakes', [])]
        lines += ['', '## Try it yourself', deep.get('try_it', ''), '']
    facts = node.get('facts')
    if facts:
        lines.append('## Key facts')
        for key, label in FACT_LABELS:
            if facts.get(key):
                lines.append(f'- {label}: {facts[key]}')
        lines.append('')
    if node.get('code'):
        lines += ['## Example code', '```', node['code'], '```', '']
    if node.get('tools'):
        lines.append('## Free and paid tools')
        for t in node['tools']:
            lines.append(f"- {t['n']} ({t['cost']}): {t['d']} Link: {t['u']}")
        lines.append('')
    if node.get('resources'):
        lines.append('## Learning resources')
        for r in node['resources']:
            lines.append(f"- {r['n']} ({r['type']}): {r['d']} Link: {r['u']}")
        lines.append('')
    return '\n'.join(lines)


def overview_doc(topic):
    lines = [f"# {topic['title']}: overview", '', NOTICE, '', topic['summary'], '', '## Parts of this topic']
    for n in topic['nodes']:
        lines.append(f"{n['position']}. {n['name']}: {n['role']}")
    lines.append('')
    if topic.get('decision_guide'):
        lines.append('## Which option is better? A decision guide')
        for g in topic['decision_guide']:
            lines.append(f"- Situation: {g['situation']}. Pick: {g['pick']}. Why: {g['why']}")
        lines.append('')
    return '\n'.join(lines)


def qa_doc(topic):
    lines = [f"# {topic['title']}: questions and answers", '', NOTICE, '']
    for q in topic.get('quiz', []):
        correct = q['options'][q['answer_index']]
        lines += [f"## Question: {q['prompt']}", f'Answer: {correct}', f"Why: {q['explanation']}", '']
    return '\n'.join(lines)


def main():
    seed = json.loads(SEED.read_text(encoding='utf-8'))
    count = 0
    rows = {}
    for topic in seed['topics']:
        d = OUT / topic['id']
        d.mkdir(parents=True, exist_ok=True)
        (d / '00-overview.md').write_text(overview_doc(topic), encoding='utf-8')
        (d / '99-questions-and-answers.md').write_text(qa_doc(topic), encoding='utf-8')
        count += 2
        for node in topic['nodes']:
            name = f"{node['position']:02d}-{slug(node['name'])}.md"
            (d / name).write_text(node_doc(topic, node), encoding='utf-8')
            count += 1
            for kind, items in (('tool', node.get('tools', [])), ('resource', node.get('resources', []))):
                for it in items:
                    key = it['u']
                    if key not in rows:
                        rows[key] = {'fetch': 'no', 'topic': topic['id'], 'node': node['id'],
                                     'kind': kind, 'name': it['n'], 'url': it['u'],
                                     'licence': 'unknown - check the site before reusing'}
    with MANIFEST.open('w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=['fetch', 'topic', 'node', 'kind', 'name', 'url', 'licence'])
        w.writeheader()
        w.writerows(rows.values())
    print(f'Wrote {count} documents to {OUT} and {len(rows)} source links to {MANIFEST}')


if __name__ == '__main__':
    main()
