#!/usr/bin/env python3
"""rows (REL-1211, from REL-1210's rows.py): read castBots --rows jsonl; per stage+bot+setting: runs, to the shrine, passes, rescues,
lives, hits, rows with dark.unlit non-empty. Exit 1 on any red:
  - every stage: a run not ending at the shrine, a life lost, a dark.unlit row;
  - a rescue, EXCEPT on 3-7 when every 'stuck' place of that row is the R2 miss (the lead's 1:40 PM ruling: castBots' route never holds
    a let-down root): x 9900-10450, the middle ledge's let-down root (roll 10024) or the Hall's end under R2 (10300-10400), as DIRECT-37's
    20 named R2 rescues (reference/qa-reports/DIRECT-37/logs/bots-final.jsonl);
  - 3-8: lives are printed by place (pit C's are to be named by the reader), still counted as a red only if not at the shrine.
  - KNOWN (the lead's ruling 3:2x PM 12-11): 3-7 kid Normal s35 ('set down here 3 times' x5122, rescues 1, end shrine): known ONLY
    if the row matches DIRECT-37's bots-final.jsonl row exactly (same seed, same stuck x's and words, same rescue count, end shrine); else
    a red. s36 (x6022 + x7476) was WITHDRAWN at 3:22 PM (x7476 the roof-ditch fall, fixed on 3-7's new head); s36 as x6022 alone (1 rescue,
    end shrine) is KNOWN again by the lead's ruling 7:13 PM (DIRECT-37's 6:02 PM final: "13 R2 + kid N s35 x5122 + s36 x6022").
usage: rows.py rows.jsonl"""
import json, sys
rows = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
CRAWL = {('3-7', 'kid', 'normal', 35): (1, [(5122, 'set down here 3 times')]),
         # (the lead's ruling 7:13 PM 12-11: on the new 3-7 head s36 is x6022 alone, the same crawl-root set-down as s35; DIRECT-37's 6:02 PM
         #  final named exactly these two: "15 rescues = 13 R2 + kid N s35 x5122 + s36 x6022")
         ('3-7', 'kid', 'normal', 36): (1, [(6022, 'set down here 3 times')]),
         # (the lead's ruling 8:31 PM 12-11: 3-8 child Normal s35's one rescue in the shaft = DIRECT-38's named one, its REPORT: "child Normal
         #  seed 35 at x 13329, in the shaft (the 3-82 toy's numbers), retraced: shrine 390.7 s"; the youngest tier's 117 px step, the lead's
         #  Next list)
         ('3-8', 'child', 'normal', 35): (1, [(6530, 'the puzzle "beads"'), (9021, 'the puzzle "beads", an open drop ahead, the way on is 117 px up'), (13359, 'the puzzle "beads", the way on is 117 px up')])}
def crawl(r):
    c = CRAWL.get((r['stage'], r['bot'], r['setting'], r['seed']))
    return bool(c) and r.get('end') == 'shrine' and r.get('rescues') == c[0] and [(s['x'], s['what']) for s in r.get('stuck') or []] == c[1]
R2 = lambda r: r.get('stuck') and all(9900 <= s['x'] <= 10450 for s in r['stuck'])
agg = {}; bad = []; named = []; known = []; lives = []
for r in rows:
    k = (r['stage'], r['bot'], r['setting'])
    a = agg.setdefault(k, dict(n=0, shrine=0, p=0, resc=0, r2=0, crawl=0, lives=0, hits=0, unlit=0))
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
        elif crawl(r): a['crawl'] += r['rescues']; known.append((k, r['seed'], r['rescues'], r['stuck']))
        else: why.append(f"rescues {r['rescues']} stuck {r.get('stuck')}")
    if why: bad.append((k, r['seed'], '; '.join(why)))
for k, a in sorted(agg.items()):
    print(f"{k[0]} {k[1]:6} {k[2]:6} runs {a['n']} shrine {a['shrine']} pass {a['p']} rescues {a['resc']} (R2 {a['r2']}, crawl-known {a['crawl']}) lives {a['lives']} hits {a['hits']} unlit-rows {a['unlit']}")
print(f"# rows {len(rows)}; R2-miss rescue rows (3-7, named) {len(named)}; known rows (3-7 kid N s35, s36; 3-8 child N s35) {len(known)}; lives rows {len(lives)}; RED rows {len(bad)}")
for n in named: print("  R2", n)
for n in known: print("  CRAWL-KNOWN", n)
for l in lives: print("  LIVES", l)
for b in bad: print("  RED", b)
sys.exit(1 if bad else 0)
