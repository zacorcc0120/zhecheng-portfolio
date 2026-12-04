"""Fetch the live HTML from each entry and confirm every referenced asset loads there.

Two things bite here and are handled explicitly:

- curl treats [ and ] as glob characters, so the /work/[slug]/ chunk path makes
  it fail with an empty status. --globoff turns that off.
- The links are cross-border, so a request can fail outright. Every request is
  retried a few times before it is called a miss.
"""
import re
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import unquote

TMP = r'C:\Users\ZACORCC\AppData\Local\Temp\_ref.html'
PAT = re.compile(r'(?:src|href|srcset|content)="([^"]+)"')

ENTRIES = {
    'Pages': 'https://zhecheng-portfolio.site',
    'CloudBase': 'https://daytrace-beta-d0gx89gble84d12ee-1487850854.tcloudbaseapp.com',
}

PAGES = ['/', '/work/', '/work/vernacular-ai/', '/work/drum-tower/',
         '/work/jiko/', '/work/lattice-system/', '/work/recoveryx/',
         '/about/', '/lab/', '/orbit-preview/index.html']


def code(url, attempts=3):
    last = '000'
    for _ in range(attempts):
        r = subprocess.run(
            ['curl.exe', '--noproxy', '*', '--globoff', '-s', '-L', '-o', 'NUL',
             '-w', '%{http_code}', url],
            stdout=subprocess.PIPE, stderr=subprocess.PIPE,
        )
        last = r.stdout.decode().strip()
        if last == '200':
            return last
        time.sleep(1.2)
    return last


def body(url, dest, attempts=3):
    for _ in range(attempts):
        subprocess.run(
            ['curl.exe', '--noproxy', '*', '--globoff', '-s', '-L', '-o', dest, url],
            stdout=subprocess.PIPE, stderr=subprocess.PIPE,
        )
        try:
            data = open(dest, 'rb').read()
        except OSError:
            data = b''
        if data:
            return data.decode('utf-8', 'replace')
        time.sleep(1.2)
    return ''


bad = []
for name, base in ENTRIES.items():
    print(f'=== {name} ===', flush=True)
    with ThreadPoolExecutor(max_workers=10) as ex:
        htmls = list(ex.map(lambda p: body(base + p, TMP), PAGES))

    for page, html in zip(PAGES, htmls):
        if not html:
            bad.append((name, page, 'page fetch failed'))
            print(f'  {page} -> FETCH FAILED', flush=True)
            continue
        refs = set()
        for raw in PAT.findall(html):
            if raw.startswith(('http', 'data:', '#', 'mailto:', 'tel:')):
                continue
            for cand in raw.split(','):
                cand = cand.strip().split(' ')[0]
                if not cand or cand.startswith(('http', 'data:', '#')):
                    continue
                p = cand.split('#')[0].split('?')[0]
                if p.startswith('/'):
                    refs.add(unquote(p))
        assets = sorted(r for r in refs if re.search(r'\.[a-z0-9]{2,5}$', r, re.I))
        with ThreadPoolExecutor(max_workers=16) as ex:
            codes = list(ex.map(lambda a: code(base + a), assets))
        missing = [(a, c) for a, c in zip(assets, codes) if c != '200']
        for a, c in missing:
            bad.append((name, a, f'HTTP {c}'))
        print(f'  {page:<30} assets {len(assets):>3} checked, missing {len(missing)}', flush=True)
        for a, c in missing:
            print(f'      MISSING {a} -> HTTP {c}', flush=True)
    print(flush=True)

print('PROBLEMS:', len(bad))
for b in bad:
    print('  ', b)
sys.exit(1 if bad else 0)
