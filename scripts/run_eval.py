"""Measure the HTW tutor against content/eval/htw_questions.json using the REAL backend.

Per answerable question it records:
  - Hit@5 (agentic): is an expected node's document among the chunks the tutor cited?
  - Hit@5 (naive retrieval baseline): is it in the top 5 of a single /search-test call
    (retrieve once, no grading or rewriting). This is a retrieval-only baseline: no answer is generated.
  - grounded flag (the tutor's own citation check), time to first token, total time.
Per off-topic question it records whether the tutor refused ("Not found in the HTW sources.").

Usage (the backend must be running, the library ingested, HTW_SYSTEM_USER_ID set):
    export HTW_API_URL=http://localhost:8000
    export HTW_EVAL_EMAIL=demo@example.com        # any normal learner account
    export HTW_EVAL_PASSWORD='...'
    python scripts/run_eval.py [--limit N] [--out content/eval/results.json]

Only numbers produced by a real run are written. Questions that error are counted
as errors and left out of the rates, never silently scored.
"""
import json
import os
import pathlib
import re
import statistics
import sys
import time
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent
QUESTIONS = ROOT / 'content' / 'eval' / 'htw_questions.json'
SEED = ROOT / 'content' / 'learn_seed.json'
NOT_FOUND = 'Not found in the HTW sources.'
TIMEOUT = 180


def slug(text):
    return re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')


def node_files(seed):
    """node id -> source document name, same naming rule as scripts/generate_docs.py."""
    out = {}
    for topic in seed['topics']:
        for n in topic['nodes']:
            out[n['id']] = f"{n['position']:02d}-{slug(n['name'])}.md"
    return out


def expected_files(question, files):
    nodes = question.get('expected_nodes') or [question.get('expected_node')]
    return {files[n] for n in nodes if n in files}


def hit(expected, names):
    return bool(set(expected) & set(names))


def parse_sse(lines):
    """Yield (event, data) from an iterable of SSE text lines."""
    event, data = 'message', []
    for line in lines:
        if line == '':
            if data:
                yield event, json.loads('\n'.join(data))
            event, data = 'message', []
        elif line.startswith('event:'):
            event = line.split(':', 1)[1].strip()
        elif line.startswith('data:'):
            data.append(line.split(':', 1)[1].strip())
    if data:
        yield event, json.loads('\n'.join(data))


def rate(flags):
    return round(sum(flags) / len(flags), 3) if flags else None


def median(values):
    values = [v for v in values if v is not None]
    return round(statistics.median(values)) if values else None


def summarise(rows):
    """Aggregate per-question rows. Errored rows are counted but excluded from rates."""
    ok = [r for r in rows if not r.get('error')]
    ans = [r for r in ok if r['type'] == 'answerable']
    off = [r for r in ok if r['type'] == 'off_topic']
    return {
        'questions_total': len(rows),
        'errors': len(rows) - len(ok),
        'answerable_measured': len(ans),
        'off_topic_measured': len(off),
        'hit_at_5_agentic': rate([r['hit_agentic'] for r in ans]),
        'hit_at_5_naive_retrieval': rate([r['hit_naive'] for r in ans if r.get('hit_naive') is not None]),
        'groundedness_rate': rate([r['grounded'] for r in ans]),
        'refusal_accuracy_off_topic': rate([r['refused'] for r in off]),
        'false_refusal_rate_answerable': rate([r['refused'] for r in ans]),
        'median_first_token_ms': median([r.get('first_token_ms') for r in ok]),
        'median_total_ms': median([r.get('total_ms') for r in ok]),
    }


def main():
    import requests

    api = os.environ.get('HTW_API_URL', 'http://localhost:8000').rstrip('/')
    email, password = os.environ.get('HTW_EVAL_EMAIL', ''), os.environ.get('HTW_EVAL_PASSWORD', '')
    if not email or not password:
        sys.exit('Set HTW_EVAL_EMAIL and HTW_EVAL_PASSWORD first (a normal learner account).')
    args = sys.argv[1:]
    limit = int(args[args.index('--limit') + 1]) if '--limit' in args else None
    out = pathlib.Path(args[args.index('--out') + 1]) if '--out' in args else ROOT / 'content' / 'eval' / 'results.json'

    r = requests.post(f'{api}/auth/login', json={'email': email, 'password': password, 'remember_me': False}, timeout=TIMEOUT)
    if r.status_code != 200:
        sys.exit(f'Login failed ({r.status_code}). Create the account in the app first.')
    headers = {'Authorization': f"Bearer {r.json()['access_token']}"}

    seed = json.loads(SEED.read_text(encoding='utf-8'))
    files = node_files(seed)
    subjects = {'frontend': 'HTW Frontend', 'rag': 'HTW RAG', 'ai-tools': 'HTW AI Tools'}
    questions = json.loads(QUESTIONS.read_text(encoding='utf-8'))['questions']
    if limit:
        questions = questions[:limit]

    rows = []
    for q in questions:
        row = {'id': q['id'], 'type': q['type'], 'question': q['question']}
        topic = q.get('topic') or 'rag'
        try:
            exp = expected_files(q, files) if q['type'] == 'answerable' else set()
            if q['type'] == 'answerable':
                s = requests.post(f'{api}/search-test', headers=headers, timeout=TIMEOUT,
                                  json={'query': q['question'], 'subject': subjects[topic], 'top_k': 5})
                row['hit_naive'] = hit(exp, [x['file_name'] for x in s.json().get('results', [])]) if s.status_code == 200 else None
            t0 = time.monotonic()
            first = None
            cited, done = [], {}
            with requests.post(f'{api}/learn/ask', headers=headers, timeout=TIMEOUT, stream=True,
                               json={'question': q['question'], 'topic_id': topic, 'level': 'student'}) as resp:
                if resp.status_code != 200:
                    raise RuntimeError(f'HTTP {resp.status_code}: {resp.text[:120]}')
                lines = (ln for ln in resp.iter_lines(decode_unicode=True))
                for ev, data in parse_sse(ln or '' for ln in lines):
                    if ev == 'token' and first is None:
                        first = int((time.monotonic() - t0) * 1000)
                    elif ev == 'citations':
                        cited = [c.get('file_name') for c in data.get('citations', [])]
                    elif ev == 'done':
                        done = data
                    elif ev == 'error':
                        raise RuntimeError(data.get('detail', 'stream error'))
            answer = (done.get('answer') or '').strip()
            row.update({
                'cited_files': cited,
                'expected_files': sorted(exp),
                'hit_agentic': hit(exp, cited),
                'refused': answer == NOT_FOUND or bool(done.get('refused')),
                'grounded': bool(done.get('grounded')),
                'first_token_ms': first,
                'total_ms': int((time.monotonic() - t0) * 1000),
            })
        except Exception as exc:  # recorded, not scored
            row['error'] = str(exc)[:200]
        rows.append(row)
        print(q['id'], 'ERROR ' + row['error'] if row.get('error') else
              f"hit={row.get('hit_agentic')} refused={row['refused']} first_token={row['first_token_ms']}ms")
        time.sleep(1)  # stay under the per-minute rate limit

    result = {
        'measured_at': datetime.now(timezone.utc).isoformat(),
        'settings': {'api_url': api, 'level': 'student', 'top_k': 5, 'question_file': QUESTIONS.name,
                     'naive_baseline': 'single /search-test retrieval, no grading or rewriting, no answer generated'},
        'summary': summarise(rows),
        'questions': rows,
    }
    out.write_text(json.dumps(result, indent=2), encoding='utf-8')
    print(json.dumps(result['summary'], indent=2))
    print('Saved', out)


if __name__ == '__main__':
    main()
