#!/usr/bin/env python3
"""locate: each +/- name of a namediff, found in a test file a merged branch changed (added names on the new tree, removed on the old).
Searches progressively shorter literal chunks of the name (template-built names are matched by their fixed words). usage:
locate.py <namediff.txt> <changed-tests.txt> <new ref> <old ref>"""
import re, subprocess, sys
diff, lst, new, old = sys.argv[1:5]
files = [l.strip() for l in open(lst) if l.strip()]
def text(ref, f):
    r = subprocess.run(['git', 'show', f'{ref}:{f}'], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ''
cache = {}
def find(ref, name):
    chunks = [c.strip() for c in re.split(r'\$\{[^}]*\}|\d+|[,:;()"\'`]', name) if len(c.strip()) >= 12]
    chunks.sort(key=len, reverse=True)
    for c in chunks[:4]:
        hits = [f for f in files if c in cache.setdefault((ref, f), text(ref, f))]
        if hits: return hits, c
    return [], None
ok = bad = 0
for l in open(diff):
    m = re.match(r'^  ([+-]) (\d+)x (.*)$', l.rstrip('\n'))
    if not m: continue
    sign, n, name = m.groups()
    hits, c = find(new if sign == '+' else old, name)
    if hits: ok += 1; print(f"{sign} {name[:90]} -> {', '.join(hits)}")
    else: bad += 1; print(f"{sign} {name[:90]} -> NOT LOCATED")
print(f"# located {ok}, not located {bad}")
