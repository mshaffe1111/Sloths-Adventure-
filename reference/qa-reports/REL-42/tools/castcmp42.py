#!/usr/bin/env python3
# REL-42: an unchanged copy of REL-41/tools/castcmp41.py
"""REL-41: castBots rows, the candidate beside main, per tier and per seed: end (shrine / stranded / time), rescues, lives, time.
A row is WORSE on the candidate when main reached the shrine and it did not, or it has more rescues or lives. usage: castcmp41.py main.jsonl cand.jsonl"""
import json, sys, collections
def load(p): return {(r['bot'], r['setting'], r['seed']): r for r in (json.loads(l) for l in open(p) if l.strip())}
m, c = load(sys.argv[1]), load(sys.argv[2]); st = next(iter(c.values()))['stage']
tiers = sorted({k[:2] for k in c})
print(f"# castBots {st}: main (left) vs the candidate (right), per tier: runs | to the shrine | passed | out of time | stranded | rescues | lives | time median")
import statistics as S
worse = []
for t in tiers:
    def agg(d):
        rs = [r for k, r in d.items() if k[:2] == t]
        return (len(rs), sum(r.get('end') == 'shrine' for r in rs), sum(bool(r.get('pass')) for r in rs), sum(r.get('end') == 'time' for r in rs),
                sum(r.get('end') == 'stranded' for r in rs), sum(r.get('rescues', 0) for r in rs), sum(r.get('lives', 0) for r in rs),
                round(S.median([r.get('time', 0) for r in rs]), 1) if rs else '-')
    a, b = agg(m), agg(c)
    print(f"  {t[0]:6} {t[1]:6} " + " | ".join(f"{x} -> {y}" for x, y in zip(a, b)))
    for k in sorted(k for k in c if k[:2] == t):
        x, y = m.get(k), c[k]
        if not x: continue
        w = []
        if x.get('end') == 'shrine' and y.get('end') != 'shrine': w.append(f"end {x.get('end')} -> {y.get('end')} stuck {y.get('stuck')}")
        if y.get('rescues', 0) > x.get('rescues', 0): w.append(f"rescues {x.get('rescues')} -> {y.get('rescues')}")
        if y.get('lives', 0) > x.get('lives', 0): w.append(f"lives {x.get('lives')} -> {y.get('lives')} hitBy {y.get('hitBy')}")
        if w: worse.append((k, '; '.join(w)))
print(f"# seeds worse on the candidate than on main: {len(worse)} of {len(c)}")
for k, w in worse: print("  WORSE", k, w[:300])
outs = [(k, r) for k, r in c.items() if r.get('end') != 'shrine']
print(f"# candidate runs not at the shrine: {len(outs)}")
for k, r in sorted(outs): print(f"  {k} end {r.get('end')} (main: {m.get(k, {}).get('end')}, rescues {m.get(k, {}).get('rescues')}) time {r.get('time')} stuck {str(r.get('stuck'))[:200]}")
