"""7-7 "Heavy Sleeper": the push rooms as data, and a solver (SCOUT-W7, 12-23). Sums, not the game: what a push, a hop and a gap are was measured on the engine (push.mts).
  python3 rooms.py          every room: fewest rows, how many ways, the clock, how often it laughs
  python3 rooms.py plant    planted faults must go red
One column is 80 px, one step of height 80 (as big as the big stone). `h`: the ground, column by column. `L`: the little one, `S`: the other sleepers, (column). `go`: the column he must be rolled to.
A stone is one column wide, one step high. CATCH: shoved, it thinks a breath and rolls till something stops it, or till he stands in its way. Without: he leans, and a row is one push without letting go. It can't go up. Off an edge it falls, rolls one column on
if there is room (so that he can get behind it), and the row ends. In a hole one deep and one wide it lies flush: a floor, and nobody moves it again. It doesn't push another one. He pushes only from ground level with its foot, and catches only standing on ground level with it.
He gets everywhere (a vine or a stair on every ledge). `lift`: (column asked at, column that rises, steps): a face stone, HAVE: it answers a breath later, stays up 2 s and goes down again; who stands on it goes with it."""
import sys, random
from collections import deque
def tops(room, st):
    H = list(room['h'])
    for c, b, k in sorted(st, key=lambda s: s[1]): H[c] = b + 1
    return H
def reach(H, p): return set(range(len(H)))    # ONLY A STONE CAN BE IN A WRONG PLACE, NEVER HE: every ledge over two steps has a vine or a stair, so he gets everywhere
CATCH = True                            # a shove, and it rolls till a wall, another stone or HE stops it. False: he leans, and lets go where he likes
SPEED, RUN, BREATH, COL = 170, 285, 2.0, 80
def moves(room, st, p, late=0.0):
    H = tops(room, st); R = reach(H, p); out = []; n = len(H)
    for i, (c, b, k) in enumerate(st):
        if H[c] != b + 1: continue      # something lies on it
        for d in (-1, 1):
            f = c - d
            if not (0 <= f < n) or H[f] != b or f not in R: continue
            G = list(room['h'])
            for j, (cc, bb, kk) in enumerate(st):
                if j != i: G[cc] = max(G[cc], bb + 1)
            x = c; y = b; fell = False; s = 0; pp = f
            put = lambda x, y: tuple(sorted(st[:i] + ((x, y, k),) + st[i + 1:]))
            if CATCH:
                while 0 <= x + d < n and G[x + d] <= y:
                    x += d; s += 1; fell = fell or G[x] < y; y = G[x]
                    # he stands one column on, on the same level, and it stops at his feet. Is he there in time? A breath, and its roll, against his run and a hop
                    q = x + d
                    if 0 <= q < n and G[q] == y and q in R and abs(q - f) * COL / RUN + .5 + late <= BREATH + s * COL / SPEED: out.append((k, c, d, x, fell, put(x, y), q))
                if s: out.append((k + '.', c, d, x, fell, put(x, y), x - d))       # nobody caught it: it goes on to the end
            else:
                while 0 <= x + d < n and G[x + d] <= y:
                    x += d; nb = G[x]; pp = x - d; dr = nb < y
                    if dr and 0 <= x + d < n and G[x + d] <= nb: x += d; nb = G[x]
                    out.append((k, c, d, x, dr, put(x, nb), pp)); y = nb
                    if dr: break
        # the lift: the stone standing on the column that rises, brought up and pushed off it there, in one go
        for (ask, up, by) in room.get('lift', []):
            if c != up or ask not in R: continue
            for d in (-1, 1):
                f = c - d; G = list(room['h'])
                for j, (cc, bb, kk) in enumerate(st):
                    if j != i: G[cc] = max(G[cc], bb + 1)
                if 0 <= f < n and G[f] == b + by and f in R and 0 <= c + d < n and G[c + d] <= b + by:
                    x = c + d; t = tuple(sorted(st[:i] + ((x, G[x], k),) + st[i + 1:])); out.append((k + '^', c, d, x, G[x] < b + by, t, f))
    return out
def start(room):
    h = room['h']; return tuple(sorted([(room['L'], h[room['L']], 'L')] + [(c, h[c], 'S') for c in room.get('S', [])]))
def won(room, st): return any(k == 'L' and c == room['go'] for c, b, k in st)
def key(room, st, p): return st, min(reach(tops(room, st), p))
def solve(room, limit=9):
    s0 = start(room); p0 = room.get('P', 0); k0 = key(room, s0, p0); dist = {k0: 0}; ways = {k0: 1}; par = {k0: None}; q = deque([(s0, p0)]); edges = {}; wins = []; rep = {k0: (s0, p0)}
    while q:
        st, p = q.popleft(); k = key(room, st, p)
        if won(room, st): wins.append(k); edges[k] = set(); continue
        edges[k] = set()
        for mv in moves(room, st, p):
            t, pp = mv[5], mv[6]; kk = key(room, t, pp); edges[k].add(kk)
            if kk not in dist: dist[kk] = dist[k] + 1; ways[kk] = ways[k]; par[kk] = (k, mv); rep[kk] = (t, pp); q.append((t, pp))
            elif dist[kk] == dist[k] + 1: ways[kk] += ways[k]
    if not wins: return None
    back = {}
    for a, bs in edges.items():
        for b in bs: back.setdefault(b, set()).add(a)
    alive = set(wins); q = list(wins)
    while q:
        for a in back.get(q.pop(), ()):
            if a not in alive: alive.add(a); q.append(a)
    best = min(dist[w] for w in wins); w = min((w for w in wins if dist[w] == best), key=str); path = []; n = w
    while par[n]: path.append(par[n][1]); n = par[n][0]
    return dict(rows=best, ways=sum(ways[w] for w in wins if dist[w] == best), path=path[::-1], states=len(dist), dead=len(dist) - len(alive), alive=alive, edges=edges, k0=k0, rep=rep)
def tries(room, r, n=4000, seed=1, care=0.0):      # a hand that tries things: how many laughs before it is home. care: how often it sees the laugh coming
    rng = random.Random(seed); tot = rows = 0
    for _ in range(n):
        k = r['k0']; laughs = 0; steps = 0
        while steps < 400:
            st, p = r['rep'][k]
            if won(room, st): break
            ms = moves(room, st, p); good = [m for m in ms if key(room, m[5], m[6]) in r['alive']]
            m = rng.choice(good) if good and rng.random() < care else rng.choice(ms); steps += 1; kk = key(room, m[5], m[6])
            if kk not in r['alive']: laughs += 1      # it laughs and is back where it lay: a row is lost, no more
            else: k = kk
        tot += laughs; rows += steps
    return tot / n, rows / n
def show(room, st=None):
    st = start(room) if st is None else st; H = room['h']; top = max(max(H) + 2, max(b for _, b, _ in st) + 2); lo = min(H) - 1; ups = {u for _, u, _ in room.get('lift', [])}; asks = {a for a, _, _ in room.get('lift', [])}; L = []
    for y in range(top, lo, -1):
        s = ''
        for c in range(len(H)):
            m = [k for cc, b, k in st if cc == c and b == y]; s += (m[0] if m else '.' if y >= H[c] else '^' if c in ups and y == H[c] - 1 else 'f' if c in asks and y == H[c] - 1 else '*' if c == room['go'] and y == H[c] - 1 else '#') + ' '
        L.append('   ' + s)
    return '\n'.join(L)
def tell(path): return ', '.join(f"{'the little one' if k[0] == 'L' else 'a sleeper'} {c}{'>' if d > 0 else '<'}{x}{' up on the lift' if '^' in k else ''}{' to the end' if '.' in k else ' caught' if CATCH else ''}{' (drops)' if f else ''}" for k, c, d, x, f, _, _ in path)

# ---- the level: from left to right, and down. Every room fits an upright phone: 8 columns, 560 px
LEVEL = [
 ('1 HE ROLLS',        dict(h=[2,2,2,1,1,1,1,2], L=1, go=6), 'one shove, and he goes by himself, down a step, up against a wall'),
 ('2 BE THERE',        dict(h=[1,1,1,1,1,1,0,1], L=1, go=4), 'a hollow, and an open hole behind it'),
 ('3 DOWN THE STEPS',  dict(h=[3,3,2,2,1,1,1,0], L=1, go=5), 'he falls down two steps, and somebody has to be down there first'),
 ('4 A FLOOR',         dict(h=[1,1,1,0,1,1,1,0], L=1, S=[5], go=5), 'a big one, shoved back into the gap, is a floor for him'),
 ('5 ON HIS BACK',     dict(h=[2,2,2,2,1,1,1,1], L=1, S=[6], go=3), 'the hollow is on the brink: nowhere to stand, but on the back of a big one'),
 ('6 A STAIR OF THEM', dict(h=[2,2,2,2,2,2,1,0], L=1, S=[3,5], go=5), 'each one he catches is where he stands to catch the next'),
]
def race(run=8, big=6, hole=7, react=.2, easy=False, sp=0):   # room 7 (on moss: 110, Easy 90), two at once: the little one is on his way to an open hole; the big one, asleep before it, must be in it first; then he is caught
    br = 2.5 if easy else 2.0; sp = sp or (90 if easy else 110); there = br + (hole - 1) * COL / sp
    t = react + ((big - 1) * COL - 60) / RUN + .25; full = t + br + (hole - big) * COL / sp
    front = br + run * COL / sp - (full + react + ((run + 1) - (big - 1)) * COL / RUN)
    return there - full, front, br + run * COL / sp
def clock(room, r, hand, easy=False):            # seconds for the best way, and the least a catch leaves to spare
    think, react, sp, br = {'quick': (.6, .2, 170, 2.0), 'child': (3.0, .5, 170, 2.0)}[hand]
    if easy: sp, br = 140, 2.5
    t = 0; spare = []; at = room.get('P', 0); need = []
    for k, c, d, x, fell, _, pp in r['path']:
        t += think + abs((c - d) - at) * COL / RUN + .25; roll = br + abs(x - c) * COL / sp + (.35 if fell else 0)
        if '.' not in k: go = react + (abs(x - c) * COL + 110) / RUN; spare.append(roll - go)
        t += roll; at = pp
    return t, spare
if __name__ == '__main__':
    tot = {'quick': 0, 'child': 0}; rows = 0
    if sys.argv[1:] == ['plant']:
        bad = [('no floor: the big one is gone', dict(LEVEL[3][1], S=[])), ('no back to stand on', dict(LEVEL[4][1], S=[])), ('one sleeper too few in 6', dict(LEVEL[5][1], S=[5])), ('nobody ever catches (6)', LEVEL[5][1])]
        for i, (n, q) in enumerate(bad):
            if i == 3: RUN = 1e-6
            print(n, '->', 'STUCK, red as it should be' if not solve(q) else 'FOUND A WAY: the check is blind')
        sys.exit()
    for n, q, w in LEVEL:
        r = solve(q); a = clock(q, r, 'quick'); b = clock(q, r, 'child'); e = clock(q, r, 'child', True); tot['quick'] += a[0]; tot['child'] += b[0]; rows += r['rows']
        print(f"{n}: {w}\n{show(q)}\n   {tell(r['path'])}\n   rows {r['rows']}, ways {r['ways']}, places {r['states']}, no way on from {r['dead']}; quick {a[0]:.0f} s, child {b[0]:.0f} s; a child's catch has {', '.join(f'{v:.1f}' for v in b[1]) or 'none'} s to spare (Easy {', '.join(f'{v:.1f}' for v in e[1]) or '-'}); laughs: trying anything {tries(q, r, 3000)[0]:.1f}, a child {tries(q, r, 3000, care=.6)[0]:.1f}, a grown-up {tries(q, r, 3000, care=.85)[0]:.1f}")
    for h, q in (('quick', .2), ('child', .5)):
        for e in (False, True): a = race(react=q, easy=e); print(f"7 TWO AT ONCE, {h}{' Easy' if e else ''}: the hole is filled {a[0]:.1f} s before he gets there, then {a[1]:.1f} s to spare for the catch; the whole run {a[2]:.0f} s")
    print('rows', rows, 'rooms alone: quick', round(tot['quick']), 's, child', round(tot['child']), 's')
