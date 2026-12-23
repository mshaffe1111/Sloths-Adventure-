"""7-7 with EDGES (DIRECT-54, 12-23): rooms as pictures, and a solver. He LEANS: the stone rolls while he pushes and stops where he lets go. Sums, not the game.
One cell is 80 x 80 px. '#' stone floor or wall, '.' air, 'L' the little one, 'S' a big one, '*' the hollow (the cell the little one must lie in). Outside the picture: walls.
 - he pushes from the cell behind a stone, if he can stand there (floor or a stone under it, head room over it). He can't pull.
 - over an edge it falls, rolls one cell on if there is room, and that row ends. It never comes up again.
 - a stone in a hole its own size lies flush and is a floor. A stone with one on its back can't be pushed. Stones don't push each other.
 - the hollow holds the little one. Pokey himself gets everywhere (a vine on every ledge): only a stone can be in a wrong place."""
from collections import deque
BREATH, AGAIN, ROLL, RUN, FALL = 2.0, 1.2, 175, 285, .35
class Room:
    def __init__(s, name, pic, say=''):
        s.name, s.say = name, say; s.rows = [r for r in pic.split('\n') if r.strip()]; s.h, s.w = len(s.rows), len(s.rows[0].strip())
        s.rows = [r.strip() for r in s.rows]; assert all(len(r) == s.w for r in s.rows), name
        s.wall = set(); st = []; s.go = None
        for i, r in enumerate(s.rows):
            y = s.h - 1 - i
            for x, k in enumerate(r):
                if k == '#': s.wall.add((x, y))
                elif k in 'LS': st.append((k, x, y))
                elif k == '*': s.go = (x, y)
        s.st = tuple(sorted(st))
    def solid(s, x, y): return x < 0 or x >= s.w or y < 0 or (x, y) in s.wall
    def moves(s, st):
        occ = {(x, y) for _, x, y in st}; full = lambda x, y: s.solid(x, y) or (x, y) in occ; out = []
        for i, (k, x, y) in enumerate(st):
            if (x, y + 1) in occ: continue
            for d in (1, -1):
                b = x - d
                if full(b, y) or s.solid(b, y + 1) or not full(b, y - 1): continue
                o = occ - {(x, y)}; F = lambda a, c: s.solid(a, c) or (a, c) in o; cx, cy, n = x, y, 0
                while not F(cx + d, cy):
                    cx += d; n += 1; fell = 0
                    while not F(cx, cy - 1): cy -= 1; fell += 1
                    if fell and not (k == 'L' and (cx, cy) == s.go) and not F(cx + d, cy):
                        cx += d; n += 1
                        while not F(cx, cy - 1): cy -= 1; fell += 1
                    t = tuple(sorted(st[:i] + ((k, cx, cy),) + st[i + 1:])); home = k == 'L' and (cx, cy) == s.go
                    out.append(((k, x, y, d, cx, cy, fell, n), t))
                    if fell or home: break
        return out
    def won(s, st): return any(k == 'L' and (x, y) == s.go for k, x, y in st)
    def solve(s, cap=60000):
        dist, ways, par, q, E, wins = {s.st: 0}, {s.st: 1}, {}, deque([s.st]), {}, []
        while q:
            a = q.popleft(); E[a] = []
            if s.won(a): wins.append(a); continue
            if len(dist) > cap: return None
            for m, b in s.moves(a):
                E[a].append((m, b))
                if b not in dist: dist[b] = dist[a] + 1; ways[b] = ways[a]; par[b] = (a, m); q.append(b)
                elif dist[b] == dist[a] + 1: ways[b] += ways[a]
        if not wins: return None
        back = {}
        for a, v in E.items():
            for _, b in v: back.setdefault(b, []).append(a)
        alive, q = set(wins), list(wins)
        while q:
            for a in back.get(q.pop(), ()):
                if a not in alive: alive.add(a); q.append(a)
        best = min(dist[w] for w in wins); w = min((w for w in wins if dist[w] == best)); path = []; n = w
        while n in par: path.append(par[n][1]); n = par[n][0]
        first = s.moves(s.st)
        return dict(rows=best, ways=sum(ways[w] for w in wins if dist[w] == best), path=path[::-1], places=len(dist), dead=len(dist) - len(alive), alive=alive, E=E,
                    good=[m for m, b in first if b in alive], bad=[m for m, b in first if b not in alive])
def clock(r, think):
    """seconds for the shortest way: a look, the run to the stone, its breath (2.0 the first time, 1.2 after), the row"""
    t, met, at = 0, {}, None
    for k, x, y, d, cx, cy, fell, n in r['path']:
        b = (x - d) * 80; t += think + (abs(b - at) / RUN + .5 if at is not None else .5); key = (k, x, y); t += AGAIN if met.pop(key, 0) else BREATH; met[(k, cx, cy)] = 1
        t += n * 80 / ROLL + (.35 if fell else 0); at = (x if fell else cx - d) * 80
    return t
def tell(m): k, x, y, d, cx, cy, fell, n = m; return f"{'little' if k == 'L' else 'big'} ({x},{y}) {'right' if d > 0 else 'left'} {n}{', off the edge' if fell else ''}"
