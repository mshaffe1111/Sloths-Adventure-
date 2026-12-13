# usage: python3 bigPlaces.py <cmp file> <out jsonl> <trace files...>  the PLACE lines of runs whose lives moved by 2+ or hits by 3+
import json, re, sys
cmpf, outf, traces = sys.argv[1], sys.argv[2], sys.argv[3:]
big = {}; cur = None
for l in open(cmpf):
    m = re.match(r'^(\S+) (\w+) (\w+): ', l)
    if m: cur = m.groups(); continue
    m = re.match(r'^\s+seed (\d+): (\w+) pass (\w+) ([\d.]+) s lives (\d+) hits (\d+) rescues (\d+) -> (\w+) pass (\w+) ([\d.]+) s lives (\d+) hits (\d+) rescues (\d+)', l)
    if m and cur:
        g = m.groups()
        if abs(int(g[10]) - int(g[4])) >= 2 or abs(int(g[11]) - int(g[5])) >= 3 or g[2] != g[8] or g[6] != g[12]:
            big[f"cast:{cur[1]}:{cur[2]}:{cur[0]}:{g[0]}"] = 3 * abs(int(g[10]) - int(g[4])) + abs(int(g[11]) - int(g[5])) + (20 if g[2] != g[8] else 0) + (10 if g[6] != g[12] else 0)
# (the largest swings first, at most 2 places a stage: the lead's rule 9:56 PM)
cands = []
for f in traces:
    for l in open(f):
        if not l.startswith('PLACE '): continue
        q = json.loads(l[6:])
        if q['case'] in big: cands.append((-big[q['case']], q))
cands.sort(key=lambda c: c[0])
seen = set(); per = {}; out = []
for _, q in cands:
    k = (q['stage'], q['variant'], q['setting'], q['block'], round(q['rows'][-1]['x']))
    if k in seen or per.get(q['stage'], 0) >= 2: continue
    seen.add(k); per[q['stage']] = per.get(q['stage'], 0) + 1; out.append(json.dumps(q))
open(outf, 'w').write('\n'.join(out) + '\n')
print(len(big), 'runs,', len(out), 'places')
