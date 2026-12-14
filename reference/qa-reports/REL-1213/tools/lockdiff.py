#!/usr/bin/env python3
"""Compare two lockall.ts --out files: per stage, which builds moved and which parts. Usage: lockdiff.py A.json B.json [labelA labelB]"""
import json, sys, gzip
from collections import defaultdict

def load(p):
    op = gzip.open if p.endswith('.gz') else open
    with op(p, 'rt') as f:
        return json.load(f)

a, b = load(sys.argv[1]), load(sys.argv[2])
la = sys.argv[3] if len(sys.argv) > 3 else sys.argv[1]
lb = sys.argv[4] if len(sys.argv) > 4 else sys.argv[2]

def builds(d):
    # tolerate {key: {part: hash}} or {"builds": {...}}
    if isinstance(d, dict) and 'builds' in d and isinstance(d['builds'], dict):
        return d['builds']
    return d

A, B = builds(a), builds(b)
print(f"lockdiff {la} vs {lb}")
ka, kb = set(A), set(B)
def stage_of(k):
    return k.split('|')[0] if '|' in k else k.split(' ')[0].split(':')[0]
sa = {stage_of(k) for k in ka}; sb = {stage_of(k) for k in kb}
print(f"builds: {len(ka)} vs {len(kb)}; stages {len(sa)} vs {len(sb)}; keys only in first: {len(ka-kb)}, only in second: {len(kb-ka)}")
for k in sorted(ka - kb)[:20]: print('  only first:', k)
for k in sorted(kb - ka)[:20]: print('  only second:', k)
moved = defaultdict(lambda: {'n': 0, 'parts': set(), 'keys': []})
for k in sorted(ka & kb):
    x, y = A[k], B[k]
    if x == y: continue
    m = moved[stage_of(k)]
    m['n'] += 1; m['keys'].append(k)
    if isinstance(x, dict) and isinstance(y, dict):
        for p in set(x) | set(y):
            if x.get(p) != y.get(p): m['parts'].add(p)
    else:
        m['parts'].add('(whole)')
allst = sa | sb
print(f"stages unchanged: {len(allst) - len(moved)}/{len(allst)}")
for s in sorted(moved):
    m = moved[s]
    print(f"  {s}: {m['n']} builds moved; parts: {', '.join(sorted(m['parts']))}")
    print(f"    e.g. {m['keys'][0]}")
print("EXIT 0")
