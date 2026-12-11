#!/usr/bin/env python3
"""rows (REL-1211, from REL-1210's rows.py): read castBots --rows jsonl; per stage+bot+setting: runs, to the shrine, passes, rescues,
lives, hits, rows with dark.unlit non-empty. Exit 1 on any red:
  - every stage: a run not ending at the shrine, a life lost, a dark.unlit row;
  - a rescue, EXCEPT on 3-7 when every 'stuck' place of that row is the R2 miss (the lead's 1:40 PM ruling: castBots' route never holds
    a let-down root): x 9900-10450, the middle ledge's let-down root (roll 10024) or the Hall's end under R2 (10300-10400), as DIRECT-37's
    20 named R2 rescues (reference/qa-reports/DIRECT-37/logs/bots-final.jsonl);
  - 3-8: lives are printed by place (pit C's are to be named by the reader), still counted as a red only if not at the shrine.
usage: rows.py rows.jsonl"""
import json, sys
rows = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
R2 = lambda r: r.get('stuck') and all(9900 <= s['x'] <= 10450 for s in r['stuck'])
agg = {}; bad = []; named = []; lives = []
for r in rows:
    k = (r['stage'], r['bot'], r['setting'])
    a = agg.setdefault(k, dict(n=0, shrine=0, p=0, resc=0, r2=0, lives=0, hits=0, unlit=0))
    unlit = (r.get('dark') or {}).get('unlit') or []
    a['n'] += 1; a['shrine'] += r.get('end') == 'shrine'; a['p'] += bool(r.get('pass')); a['resc'] += r.get('rescues', 0)
    a['lives'] += r.get('lives', 0); a['hits'] += r.get('hits', 0); a['unlit'] += bool(unlit)
    why = []
    if r.get('end') != 'shrine': why.append('end ' + str(r.get('end')))
    if unlit: why.append('unlit ' + json.dumps(unlit))
    if r.get('lives', 0):
        lives.append((k, r['seed'], r.get('lives'), r.get('hitBy'), r.get('stuck')))
        if r['stage'] != '3-8': why.append(f"lives {r.get('lives')}")
    if r.get('rescues', 0):
        if r['stage'] == '3-7' and R2(r): a['r2'] += r['rescues']; named.append((k, r['seed'], r['rescues'], r['stuck']))
        else: why.append(f"rescues {r['rescues']} stuck {r.get('stuck')}")
    if why: bad.append((k, r['seed'], '; '.join(why)))
for k, a in sorted(agg.items()):
    print(f"{k[0]} {k[1]:6} {k[2]:6} runs {a['n']} shrine {a['shrine']} pass {a['p']} rescues {a['resc']} (R2 {a['r2']}) lives {a['lives']} hits {a['hits']} unlit-rows {a['unlit']}")
print(f"# rows {len(rows)}; R2-miss rescues (3-7, named) {len(named)}; lives rows {len(lives)}; RED rows {len(bad)}")
for n in named: print("  R2", n)
for l in lives: print("  LIVES", l)
for b in bad: print("  RED", b)
sys.exit(1 if bad else 0)
