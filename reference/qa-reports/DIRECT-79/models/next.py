"""next.json: for every place a hall of 7-9 can be in, the next right ride: which piece (column, floor), and down or up. python3 next.py"""
import json
from collections import deque
from both import moves
H = {
 '3': dict(H=3, cols=[[], [1]], solid=[[0, 0], [0, 1], [0, 2], [1, 2]], hd=[], start=(1, 0), out=(0, 0)),
 '6': dict(H=4, cols=[[0], [1], [0]], solid=[[1, 2], [1, 3], [0, 2]], hd=['R1', 'R2', 'R3'], start=(0, 0), out=(3, 3)),
 '7': dict(H=4, cols=[[1], [2], [1]], solid=[[0, 0], [1, 0], [0, 3], [1, 3], [2, 2]], hd=[], start=(1, 0), out=(0, 0)),
 '8': dict(H=4, cols=[[0, 2], [1, 3], [0, 2]], solid=[[1, 2]], hd=['L1', 'L2', 'L3', 'R1', 'R3'], start=(0, 3), out=(3, 3))}
out = {}
for n, h in H.items():
    sol = frozenset(map(tuple, h['solid'])); hd = frozenset((x[0], int(x[1:])) for x in h['hd']); s0 = (tuple(map(tuple, h['cols'])), *h['start']); goal = lambda s: (s[1], s[2]) == h['out']
    E = {}; q = deque([s0])
    while q:
        a = q.popleft()
        if a in E: continue
        E[a] = [] if goal(a) else [(m, b) for m, b in moves(a, h['H'], sol, hd) if m[0] != 'back']; q.extend(b for _, b in E[a])
    back = {}
    for a, v in E.items():
        for m, b in v: back.setdefault(b, []).append((a, m))
    dist = {a: 0 for a in E if goal(a)}; dq = deque(dist); best = {}
    while dq:      # rides cost one, walking nothing
        b = dq.popleft()
        for a, m in back.get(b, ()):
            w = dist[b] + (m[0] != 'walk')
            if w < dist.get(a, 99): dist[a] = w; best[a] = (m, b); (dq.append if m[0] != 'walk' else dq.appendleft)(a)
    t = {}
    for a in E:
        if goal(a): continue
        s = a
        while s in best and best[s][0][0] == 'walk': s = best[s][1]
        t[f"{'|'.join(','.join(map(str, c)) for c in a[0])} floor {a[1]} at {a[2]}"] = None if goal(s) else ['ABC'[best[s][0][1]], s[1], best[s][0][0], dist[a]]
    assert set(dist) == set(E), n
    out[n] = t; print('hall', n, len(t), 'places, from the start:', t[f"{'|'.join(','.join(map(str, c)) for c in s0[0])} floor {s0[1]} at {s0[2]}"])
json.dump(out, open('../next.json', 'w'))
