# read-only scratch: each rescue's "from here" spot (castBots stuck x; its y = the most frequent y of his frames within 3 px of that x since
# the rescue before), and whether each holder's candidate path passes it (60 px x, 40 px y); then how each bot leaves x 677 y 3655 on easy 6
import sys
from collections import Counter
S = sys.argv[1]
def P(w, t='frozen'): return [l.split() for l in open(f"{S}/tr/{w}-{t}.path")]
def resc(w): return [float(l.split(' at ')[1].split(' s')[0]) for l in open(f"{S}/tr/{w}-frozen.txt") if l.strip().startswith('rescue ')]
for w, xs, holders in [('middle-easy-6', [560, 580, 677, 306, 472], ['kid-easy-6', 'adult-easy-6']), ('middle-easy-11', [911, 279, 426], ['adult-easy-11', 'child-easy-11'])]:
    PM = P(w); T = resc(w); print(w, 'rescues at', T)
    for i, X in enumerate(xs):
        t1 = T[i]; t0 = T[i-1] if i else 0
        g = [p for p in PM if t0 < float(p[0]) <= t1 and abs(float(p[1]) - X) < 3]
        Y = Counter(round(float(p[2])) for p in g).most_common(1)[0][0]
        res = [f"{h} " + (lambda H: 't ' + H[0] if H else 'NEVER')(next((p for p in P(h) if abs(float(p[1]) - X) < 60 and abs(float(p[2]) - Y) < 40), None)) for h in holders]
        print(f"  rescue {i+1} from x {X} y {Y}: " + '; '.join(res))
W = {t: {l.split()[0]: l.split()[1:4] for l in open(f"{S}/tr/middle-easy-6-{t}.wood")} for t in ('base', 'frozen')}
for w, t in [('middle-easy-6', 'base'), ('middle-easy-6', 'frozen'), ('kid-easy-6', 'frozen'), ('adult-easy-6', 'frozen'), ('kid-easy-6', 'base')]:
    p = P(w, t); near = [q for q in p if abs(float(q[1]) - 677) < 60 and abs(float(q[2]) - 3655) < 40]
    i0 = p.index(near[0]); up = next((q for q in p[i0:] if float(q[2]) < 3600 and q[3] == '1'), None); j = p.index(up)
    to = next((q for q in reversed(p[i0:j]) if q[3] == '1' and abs(float(q[2]) - 3662) < 2), None)
    print(f"{w} {t}: near 677,3655 frames {len(near)} t {near[0][0]}-{near[-1][0]}; take-off {to[:3] if to else None} on {W[t].get(to[4]) if to else None}; first stood above {up[:3]} on {W[t].get(up[4])}")
