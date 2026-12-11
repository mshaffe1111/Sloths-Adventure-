#!/usr/bin/env python3
"""lockdiff: compare two lockall --out files (A = base, B = candidate). Prints builds, stages, and every moved stage with its builds and parts."""
import json, sys
a = json.load(open(sys.argv[1])); b = json.load(open(sys.argv[2]))
st = lambda d: {k.split(' ')[0] for k in d}
sa, sb = st(a), st(b)
print(f"builds: {len(a)} vs {len(b)}; stages {len(sa)} vs {len(sb)}; keys only in first: {len(set(a)-set(b))}, only in second: {len(set(b)-set(a))}")
moved = {}
for k in sorted(set(a) & set(b)):
    pa, pb = a[k], b[k]
    diff = sorted(p for p in set(pa) | set(pb) if pa.get(p) != pb.get(p))
    if diff:
        s, setting, _ = k.split(' ')
        m = moved.setdefault(s, {'normal': 0, 'easy': 0, 'parts': set()})
        m[setting] += 1; m['parts'].update(diff)
allst = sa | sb
print(f"stages unchanged: {len(allst) - len(moved)}/{len(allst)}")
for s in sorted(moved, key=lambda x: [int(p) if p.isdigit() else 0 for p in x.replace('-', ' ').split()]):
    m = moved[s]
    print(f"  {s}: {m['normal'] + m['easy']} builds moved (normal {m['normal']}, easy {m['easy']}); parts: {', '.join(sorted(m['parts']))}")
for k in sorted(set(a) - set(b)): print("  only in first:", k)
for k in sorted(set(b) - set(a)): print("  only in second:", k)
