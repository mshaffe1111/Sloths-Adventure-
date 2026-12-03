# Every 3-1 seed whose NORMAL moves (moverdiff: NORMAL REROLLED / NORMAL RELAID), classed by the lead's two causes:
#  (i)   Normal's own lay ran rule 4d (probe4d: 'NORMAL LAY RUNS 4d', any attempt of Normal's search)
#  (ii') Normal's own lay never ran 4d: it moves only through the shared Easy gate (pipeline.ts ~5387 / :5293)
# python3 -I classnormal.py movers-diff.txt probe4d.txt
import re, sys
normal = {}
cur = None
for l in open(sys.argv[1]):
    h = re.match(r'(NORMAL REROLLED|NORMAL RELAID|EASY RESCUED|EASY NOW REFUSED|EASY RELAID): \d+', l)
    if h: cur = h[1]; continue
    m = re.match(r'\s+(\d+)', l)
    if m and cur and cur.startswith('NORMAL'): normal[int(m[1])] = cur
runs = {int(m[1]) for m in (re.match(r'seed (\d+).* NORMAL LAY RUNS 4d', l) for l in open(sys.argv[2])) if m}
i = sorted(s for s in normal if s in runs); ii = sorted(s for s in normal if s not in runs)
also = sorted(runs - set(normal))
print(f'Normal movers {len(normal)}: (i) Normal lay runs 4d {len(i)}; (ii\') Easy gate only {len(ii)}')
print('(i):', ' '.join(map(str, i)))
print("(ii'):", ' '.join(map(str, ii)))
print(f'Normal lay runs 4d but Normal does not move: {len(also)}:', ' '.join(map(str, also)))
