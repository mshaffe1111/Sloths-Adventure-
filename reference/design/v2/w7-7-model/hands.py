"""How many pushes are lost in 7-7's rooms (DIRECT-62, 12-23), by hands that can be named, on DIRECT-54's solver (models/edges.py, lev.py: put this file beside them).
 forgets   any push that can be made, each as likely
 remembers the same, but never again one that made it laugh in that arrangement
 impulse   remembers, and always goes for the little one first, the way that brings it nearer the hollow's column
All with the ruled hint: after `stir` lost pushes in one arrangement the right stone stirs, and the next push is the right one (Normal 2, Easy 1). A lost push is undone at once."""
import random, sys
from collections import deque
from lev import LEVEL
def run(r, q, best, how, stir, rnd):
    s = r.st; lost = pushes = 0; bad = {}; seen = {}
    while not r.won(s):
        E = q['E'][s]; b = bad.setdefault(s, set()); hint = stir and len(b) >= stir if how != 'forgets' else stir and seen.get(s, 0) >= stir
        if hint: m = best[s]
        else:
            opt = [m for m, _ in E if how == 'forgets' or m not in b]
            if how == 'impulse':
                L = [m for m in opt if m[0] == 'L' and abs(m[4] - r.go[0]) < abs(m[1] - r.go[0])] or [m for m in opt if m[0] == 'L' and m[6]] or [m for m in opt if m[0] != 'L' and m[6]]
                opt = L or opt
            m = rnd.choice(opt)
        t = [z for k, z in E if k == m][0]; pushes += 1
        if t in q['alive']: s = t
        else: lost += 1; b.add(m); seen[s] = seen.get(s, 0) + 1
        if pushes > 400: break
    return lost, pushes
def table(r, q):
    dist = {a: 0 for a in q['E'] if r.won(a)}; back = {}; dq = deque(dist); best = {}
    for a, v in q['E'].items():
        for m, b in v: back.setdefault(b, []).append((a, m))
    while dq:
        b = dq.popleft()
        for a, m in back.get(b, ()):
            if a not in dist: dist[a] = dist[b] + 1; dq.append(a); best[a] = m
    return best
N = 4000
for stir, name in ((2, 'Normal, stirs after 2'), (1, 'Easy, stirs after 1'), (0, 'no hint')):
    print(name); tot = {}
    for r in LEVEL:
        q = r.solve(); best = table(r, q); row = []
        for how in ('forgets', 'remembers', 'impulse'):
            rnd = random.Random(7); v = [run(r, q, best, how, stir, rnd) for _ in range(N)]; l = sum(x[0] for x in v) / N; tot[how] = tot.get(how, 0) + l
            row.append(f"{how} {l:.1f} (never {100 * sum(x[0] == 0 for x in v) / N:.0f}%)")
        print('  ', r.name.ljust(18), ' '.join(x.ljust(26) for x in row))
    print('   all six'.ljust(21), ' '.join(f"{k} {v:.1f}".ljust(26) for k, v in tot.items()))
