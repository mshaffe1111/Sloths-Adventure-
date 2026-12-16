#!/usr/bin/env python3
# REL-42: an unchanged copy of REL-41/tools/rows41.py
"""REL-41 (from REL-1213's rows39.py): read castBots --rows jsonl. Per stage+bot+setting: runs, shrine, pass, rescues, lives, hits, runs
under the floor, min/median time. RED (exit 1): a run not at the shrine (a strand), a rescue, a run under the floor, a dark.unlit row, and
with --median-min M any tier whose median time is under M s (the lead's 4-1 ruling: quick median >= 110 s; read on EVERY tier, so the
quickest tier's median is the binding one). Lives are named (seed, hitBy). usage: rows41.py rows.jsonl [floor] [--median-min M]"""
import json, sys, statistics
a_ = sys.argv[1:]; mm = None
if '--median-min' in a_: i = a_.index('--median-min'); mm = float(a_[i + 1]); del a_[i:i + 2]
rows = [json.loads(l) for l in open(a_[0]) if l.strip()]
floor = float(a_[1]) if len(a_) > 1 else 120.0
agg = {}; bad = []; lives = []
for r in rows:
    k = (r['stage'], r['bot'], r['setting'])
    a = agg.setdefault(k, dict(n=0, shrine=0, p=0, resc=0, lives=0, hits=0, under=0, t=[], unlit=0))
    unlit = (r.get('dark') or {}).get('unlit') or []
    a['n'] += 1; a['shrine'] += r.get('end') == 'shrine'; a['p'] += bool(r.get('pass')); a['resc'] += r.get('rescues', 0)
    a['lives'] += r.get('lives', 0); a['hits'] += r.get('hits', 0); a['t'].append(r.get('time', 0)); a['unlit'] += bool(unlit)
    why = []
    if r.get('end') != 'shrine': why.append(f"end {r.get('end')} stuck {r.get('stuck')}")
    if r.get('rescues', 0): why.append(f"rescues {r['rescues']} stuck {r.get('stuck')}")
    if r.get('end') == 'shrine' and r.get('time', 0) < floor: a['under'] += 1; why.append(f"time {r.get('time')} < {floor}")
    if unlit: why.append(f"unlit {unlit}")
    if r.get('lives', 0): lives.append((k, r['seed'], r['lives'], r.get('hitBy'), r.get('stuck')))
    if why: bad.append((k, r['seed'], '; '.join(why)))
meds = {}
for k, a in sorted(agg.items()):
    m = statistics.median(a['t']); meds[k] = m
    print(f"{k[0]} {k[1]:6} {k[2]:6} runs {a['n']} shrine {a['shrine']} pass {a['p']} rescues {a['resc']} lives {a['lives']} hits {a['hits']} under-{floor:.0f}s {a['under']} time min {min(a['t']):.1f} median {m:.1f} unlit-rows {a['unlit']}")
if mm is not None:
    q = min(meds, key=meds.get); print(f"# quickest tier's median: {q[1]} {q[2]} {meds[q]:.1f} s (needs >= {mm:.0f})")
    for k, m in meds.items():
        if m < mm: bad.append((k, '-', f"median {m:.1f} < {mm}"))
print(f"# rows {len(rows)}; lives rows {len(lives)}; RED rows {len(bad)}")
for l in lives: print("  LIVES", l)
for b in bad: print("  RED", b)
sys.exit(1 if bad else 0)
