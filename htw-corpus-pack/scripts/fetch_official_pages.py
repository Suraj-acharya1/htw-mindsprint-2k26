"""Optionally download official pages YOU are allowed to reuse, for your own review.

How it works
1. Open content/sources_manifest.csv.
2. Change fetch to yes ONLY for pages whose licence lets you copy and reuse them,
   and write the licence name in the licence column (for example CC BY 4.0).
3. Run:  python scripts/fetch_official_pages.py
4. Read every saved file in content/downloads/ before you move it into content/sources/.

It obeys robots.txt, waits between requests, and refuses pages with an unknown licence.
Many sites forbid copying. When unsure, write your own summary instead.
Needs:  pip install requests beautifulsoup4
"""
import csv
import datetime
import pathlib
import re
import time
import urllib.parse
import urllib.robotparser

import requests
from bs4 import BeautifulSoup

ROOT = pathlib.Path(__file__).resolve().parent.parent
MANIFEST = ROOT / 'content' / 'sources_manifest.csv'
OUT = ROOT / 'content' / 'downloads'
AGENT = 'HTW-student-project (personal learning use)'
DELAY_SECONDS = 3
MAX_CHARS = 60000


def allowed(url):
    parts = urllib.parse.urlparse(url)
    rp = urllib.robotparser.RobotFileParser()
    rp.set_url(f'{parts.scheme}://{parts.netloc}/robots.txt')
    try:
        rp.read()
    except Exception:
        return False
    return rp.can_fetch(AGENT, url)


def to_text(html):
    soup = BeautifulSoup(html, 'html.parser')
    for tag in soup(['script', 'style', 'nav', 'footer', 'header', 'aside', 'form']):
        tag.decompose()
    root = soup.find('main') or soup.find('article') or soup.body or soup
    text = root.get_text('\n')
    return re.sub(r'\n{3,}', '\n\n', text).strip()[:MAX_CHARS]


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with MANIFEST.open(newline='', encoding='utf-8') as f:
        rows = [r for r in csv.DictReader(f) if r['fetch'].strip().lower() == 'yes']
    if not rows:
        print('Nothing to fetch. Set fetch to yes for pages you are allowed to reuse.')
        return
    for r in rows:
        url, licence = r['url'], r['licence'].strip()
        if not licence or licence.lower().startswith('unknown'):
            print(f'SKIP  {url}: fill in the licence column first')
            continue
        if not allowed(url):
            print(f'SKIP  {url}: robots.txt does not allow it')
            continue
        try:
            resp = requests.get(url, headers={'User-Agent': AGENT}, timeout=30)
            resp.raise_for_status()
        except Exception as exc:
            print(f'FAIL  {url}: {exc}')
            continue
        name = re.sub(r'[^a-z0-9]+', '-', (r['name'] or 'page').lower()).strip('-')
        folder = OUT / r['topic']
        folder.mkdir(parents=True, exist_ok=True)
        header = (f"# {r['name']}\n\nSource: {url}\nLicence: {licence}\n"
                  f"Retrieved: {datetime.date.today().isoformat()}\n\n")
        (folder / f'{name}.md').write_text(header + to_text(resp.text), encoding='utf-8')
        print(f'saved {folder.name}/{name}.md')
        time.sleep(DELAY_SECONDS)


if __name__ == '__main__':
    main()
