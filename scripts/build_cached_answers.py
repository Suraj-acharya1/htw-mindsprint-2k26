"""Build the offline fallback for the demo questions (content/cached_answers.json).

These are NOT AI answers. Each entry is the lesson text already written in learn_seed.json
for the node that should answer the question, stored so the tutor panel can still show
something useful when the network or backend is down. The app labels it "Cached".

    python scripts/build_cached_answers.py      # also copies to frontend/public/htw-cached-answers.json
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent


def slug(text):
    return re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')


def build(seed, questions):
    nodes = {n['id']: (t['id'], n) for t in seed['topics'] for n in t['nodes']}
    entries = []
    for q in questions:
        if q['type'] != 'answerable':
            continue
        ids = q.get('expected_nodes') or [q['expected_node']]
        parts, sources = [], []
        for nid in ids:
            topic_id, node = nodes[nid]
            parts.append(f"**{node['name']}.** {node['student']}")
            sources.append({'node_id': nid, 'node_name': node['name'],
                            'file_name': f"{node['position']:02d}-{slug(node['name'])}.md"})
        entries.append({'id': q['id'], 'question': q['question'], 'topic_id': nodes[ids[0]][0],
                        'answer': '\n\n'.join(parts), 'sources': sources})
    return {
        'label': 'cached',
        'note': 'Pre-written from the HTW lesson text, not generated live. Used only when the tutor cannot be reached.',
        'entries': entries,
    }


def main():
    seed = json.loads((ROOT / 'content' / 'learn_seed.json').read_text(encoding='utf-8'))
    questions = json.loads((ROOT / 'content' / 'eval' / 'htw_questions.json').read_text(encoding='utf-8'))['questions']
    out = build(seed, questions)
    text = json.dumps(out, indent=2, ensure_ascii=False)
    (ROOT / 'content' / 'cached_answers.json').write_text(text, encoding='utf-8')
    public = ROOT / 'frontend' / 'public'
    if public.is_dir():
        (public / 'htw-cached-answers.json').write_text(text, encoding='utf-8')
    print(f"Wrote {len(out['entries'])} cached answers")


if __name__ == '__main__':
    main()
