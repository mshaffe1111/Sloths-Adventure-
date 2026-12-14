#!/usr/bin/env python3
"""REL-1213: read castBots --rows jsonl. Per stage+bot+setting: runs, shrine, pass, rescues, lives, hits, under the floor (time < floor),
min/median time. RED (exit 1): a run not at the shrine, a rescue, a run under the floor (default 120 s), a dark.unlit row. Lives are named
(seed, hitBy) and counted, a red only if --lives-red. usage: rows39.py rows.jsonl [floor] [--lives-red]"""
import json, sys, statistics
rows = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
floor = float(sys.argv[2]) if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else 120.0
livesRed = '--lives-red' in sys.argv
agg = {}; bad = []; lives = []
for r in rows:
    k = (r['stage'], r['bot'], r['setting'])
    a = agg.setdefault(k, dict(n=0, shrine=0, p=0, resc=0, lives=0, hits=0, under=0, t=[], unlit=0))
    unlit = (r.get('dark') or {}).get('unlit') or []
    a['n'] += 1; a['shrine'] += r.get('end') == 'shrine'; a['p'] += bool(r.get('pass')); a['resc'] += r.get('rescues', 0)
    a['lives'] += r.get('lives', 0); a['hits'] += r.get('hits', 0); a['t'].append(r.get('time', 0)); a['unlit'] += bool(unlit)
    why = []
    if r.get('end') != 'shrine': why.append(f"end {r.get('end')}")
    if r.get('rescues', 0): why.append(f"rescues {r['rescues']} stuck {r.get('stuck')}")
    if r.get('end') == 'shrine' and r.get('time', 0) < floor: a['under'] += 1; why.append(f"time {r.get('time')} < {floor}")
    if unlit: why.append(f"unlit {unlit}")
    if r.get('lives', 0):
        lives.append((k, r['seed'], r['lives'], r.get('hitBy'), r.get('stuck')))
        if livesRed: why.append(f"lives {r['lives']} hitBy {r.get('hitBy')}")
    if why: bad.append((k, r['seed'], '; '.join(why)))
for k, a in sorted(agg.items()):
    print(f"{k[0]} {k[1]:6} {k[2]:6} runs {a['n']} shrine {a['shrine']} pass {a['p']} rescues {a['resc']} lives {a['lives']} hits {a['hits']} under-{floor:.0f}s {a['under']} time min {min(a['t']):.1f} median {statistics.median(a['t']):.1f} unlit-rows {a['unlit']}")
print(f"# rows {len(rows)}; lives rows {len(lives)}; RED rows {len(bad)}")
for l in lives: print("  LIVES", l)
for b in bad: print("  RED", b)
sys.exit(1 if bad else 0)
