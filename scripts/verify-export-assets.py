"""Check that every local asset referenced by the exported HTML actually exists in out/."""
import os
import re
import sys
from collections import defaultdict
from urllib.parse import unquote

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'out')

if not os.path.isdir(OUT):
    print('out/ missing')
    sys.exit(1)

html_files = []
for root, _dirs, files in os.walk(OUT):
    for f in files:
        if f.endswith('.html'):
            html_files.append(os.path.join(root, f))

PAT = re.compile(r'(?:src|href|srcset|content)="([^"]+)"')

missing = defaultdict(list)
checked = 0
skipped_ext = 0

for hf in html_files:
    text = open(hf, 'rb').read().decode('utf-8', 'replace')
    for raw in PAT.findall(text):
        if raw.startswith(('http://', 'https://', 'data:', '#', 'mailto:', 'tel:', 'javascript:')):
            continue
        # srcset holds comma separated candidates
        for cand in raw.split(','):
            cand = cand.strip().split(' ')[0]
            if not cand or cand.startswith(('http', 'data:', '#')):
                continue
            path = cand.split('#')[0].split('?')[0]
            if not path:
                continue
            if not path.startswith('/'):
                continue
            rel = unquote(path.lstrip('/'))
            if re.search(r'\.(html|xml|txt|ico)$', rel, re.I):
                continue
            if not re.search(r'\.[a-z0-9]{2,5}$', rel, re.I):
                skipped_ext += 1
                continue
            checked += 1
            target = os.path.join(OUT, rel.replace('/', os.sep))
            if not os.path.exists(target):
                missing[rel].append(os.path.relpath(hf, OUT))

print(f'html files scanned : {len(html_files)}')
print(f'asset refs checked : {checked}')
print(f'no-extension refs  : {skipped_ext} (skipped)')
print(f'MISSING            : {len(missing)}')
for rel, where in sorted(missing.items()):
    print(f'  MISSING {rel}   <- referenced by {where[:3]}')
sys.exit(1 if missing else 0)
