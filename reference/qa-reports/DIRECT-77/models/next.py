"""next.json: for every arrangement a room can still be done from, the next right push (shortest way): which stone, which way. For a stone that opens one eye after wrong tries. python3 next.py"""
import json
from collections import deque
from lev import LEVEL
out = {}
for r in LEVEL:
    q = r.solve(); g = max(y for y in {y for _, y in r.wall} if y <= 1 and sum((x, y) in r.wall for x in range(8)) >= 5); P = lambda k, x, y: f"{k}{x*80+40},{(y-1-g)*80}"
    dist = {a: 0 for a in q['E'] if r.won(a)}; back = {}; dq = deque(dist)
    for a, v in q['E'].items():
        for m, b in v: back.setdefault(b, []).append((a, m))
    best = {}
    while dq:
        b = dq.popleft()
        for a, m in back.get(b, ()):
            if a not in dist: dist[a] = dist[b] + 1; dq.append(a)
            if dist[a] == dist[b] + 1 and (a not in best or m[7] > best[a][7]): best[a] = m
    t = {' '.join(P(*s) for s in a): [P(*m[:3]), 'right' if m[3] > 0 else 'left', dist[a]] for a, m in best.items()}
    # hold it against the rule: following the table from every place gets home in just so many pushes
    for a in best:
        s = a; n = 0
        while not r.won(s) and n < 20: m = best[s]; s = [b for z, b in q['E'][s] if z == m][0]; n += 1
        assert r.won(s) and n == dist[a], (r.name, a)
    assert set(best) == {a for a in q['alive'] if not r.won(a)}, r.name
    out[r.name] = t; print(r.name, len(t), 'places, from the start:', t[' '.join(P(*s) for s in r.st)])
json.dump(out, open('../next.json', 'w'))
