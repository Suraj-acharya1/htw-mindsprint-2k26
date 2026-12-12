"""Upload the HTW source documents to a StudyRAG backend as a system account.

Usage (from the pack folder):
    export HTW_API_URL=http://localhost:8000
    export HTW_SYSTEM_EMAIL=htw-system@example.com
    export HTW_SYSTEM_PASSWORD='a long private password'
    python scripts/ingest_htw.py            # upload everything not already there
    python scripts/ingest_htw.py --replace  # after editing the lessons: delete old copies, upload the new text
    python scripts/ingest_htw.py --force    # upload again even if the name exists (makes duplicates, avoid)

It prints the system user_id. Put that in the BACKEND env as HTW_SYSTEM_USER_ID.
Use the SAME embedding model as the backend that will answer questions.
"""
import json
import os
import pathlib
import sys
import time

import requests

API = os.environ.get('HTW_API_URL', 'http://localhost:8000').rstrip('/')
EMAIL = os.environ.get('HTW_SYSTEM_EMAIL', '')
PASSWORD = os.environ.get('HTW_SYSTEM_PASSWORD', '')
ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'content' / 'sources'
SUBJECT_NAMES = {'frontend': 'HTW Frontend', 'rag': 'HTW RAG', 'ai-tools': 'HTW AI Tools'}
TIMEOUT = 120
# Free-tier hosts embed slowly (CPU, cold model). Raise with HTW_JOB_TIMEOUT=1200 if needed.
JOB_TIMEOUT = int(os.environ.get('HTW_JOB_TIMEOUT', '900'))


def die(msg):
    print('ERROR:', msg)
    sys.exit(1)


def login():
    if not EMAIL or not PASSWORD:
        die('Set HTW_SYSTEM_EMAIL and HTW_SYSTEM_PASSWORD first.')
    body = {'email': EMAIL, 'password': PASSWORD, 'remember_me': True}
    r = requests.post(f'{API}/auth/login', json=body, timeout=TIMEOUT)
    if r.status_code != 200:
        print('Login failed, trying to create the system account...')
        r = requests.post(f'{API}/auth/signup', json=body, timeout=TIMEOUT)
    if r.status_code != 200:
        die(f'Could not log in or sign up ({r.status_code}): {r.text[:300]}')
    data = r.json()
    print('System user_id:', data['user']['user_id'])
    return {'Authorization': f"Bearer {data['access_token']}"}


def existing_docs(headers, subject):
    """Map file name -> list of doc_ids already on the server for this subject."""
    r = requests.get(f'{API}/documents', params={'subject': subject}, headers=headers, timeout=TIMEOUT)
    if r.status_code != 200:
        return {}
    docs = {}
    for d in r.json():
        n = d.get('file_name') or d.get('original_name') or d.get('name')
        if n and d.get('doc_id'):
            docs.setdefault(n, []).append(d['doc_id'])
    return docs


def delete_docs(headers, doc_ids, name):
    """Delete old copies so a re-upload replaces them instead of duplicating chunks."""
    for doc_id in doc_ids:
        r = requests.delete(f'{API}/documents/{doc_id}', headers=headers, timeout=TIMEOUT)
        print(f"  removed old copy of {name} ({r.status_code})")
        if r.status_code not in (200, 404):
            die(f'Could not delete the old copy of {name}: {r.text[:200]}')


def wait_for_job(headers, job_id, name):
    deadline = time.time() + JOB_TIMEOUT
    while time.time() < deadline:
        try:
            r = requests.get(f'{API}/upload/status/{job_id}', headers=headers, timeout=TIMEOUT)
        except requests.exceptions.RequestException as exc:
            # Free hosts drop connections while busy or restarting. Wait and keep polling.
            print(f'  (connection hiccup, retrying: {type(exc).__name__})')
            time.sleep(10)
            continue
        if r.status_code == 200:
            status = r.json().get('status')
            if status == 'completed':
                return True
            if status == 'failed':
                print(f'  FAILED: {name}')
                return False
        time.sleep(5)
    print(f'  Timed out waiting for {name} after {JOB_TIMEOUT}s (it may still finish on the server; re-run later, finished files are skipped)')
    return False


def main():
    force = '--force' in sys.argv      # upload again WITHOUT removing old copies (creates duplicates)
    replace = '--replace' in sys.argv  # delete the old copy, then upload: use after the content changes
    headers = login()
    report = []
    for topic_dir in sorted(p for p in SOURCES.iterdir() if p.is_dir()):
        subject = SUBJECT_NAMES.get(topic_dir.name, f'HTW {topic_dir.name}')
        requests.post(f'{API}/subjects', json={'name': subject, 'pinned': False}, headers=headers, timeout=TIMEOUT)
        have = existing_docs(headers, subject)
        for path in sorted(topic_dir.glob('*.md')):
            if path.name in have and replace:
                # Replace: remove the old copy first (the server does not de-duplicate by name).
                delete_docs(headers, have[path.name], path.name)
            elif path.name in have and not force:
                print(f'skip   {subject} / {path.name}')
                continue
            try:
                with path.open('rb') as fh:
                    r = requests.post(
                        f'{API}/upload',
                        headers=headers,
                        files={'file': (path.name, fh, 'text/markdown')},
                        data={'subject': subject, 'background': 'true'},
                        timeout=TIMEOUT,
                    )
            except requests.exceptions.RequestException as exc:
                print(f'FAIL   {subject} / {path.name}: {type(exc).__name__} (re-run with --replace to retry)')
                report.append({'file': path.name, 'subject': subject, 'ok': False})
                time.sleep(15)
                continue
            if r.status_code not in (200, 202):
                print(f'FAIL   {subject} / {path.name}: {r.status_code} {r.text[:200]}')
                report.append({'file': path.name, 'subject': subject, 'ok': False})
                continue
            ok = True
            if r.status_code == 202:
                ok = wait_for_job(headers, r.json()['job_id'], path.name)
            print(f"{'done  ' if ok else 'FAIL  '} {subject} / {path.name}")
            report.append({'file': path.name, 'subject': subject, 'ok': ok})
    (ROOT / 'content' / 'ingested.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    bad = [x for x in report if not x['ok']]
    print(f'Finished: {len(report) - len(bad)} ok, {len(bad)} failed. Next: test with /search-test.')


if __name__ == '__main__':
    main()
