"""7-9, HOLD HANDS as the hard hall (SCOUT-W7's idea, ruled by the lead; the search is DIRECT-54's, 12-23).
All four on a piece: it goes down a floor (and takes what it lands on along). Down there it stays only if there is a hand to hold beside it: a wall that
holds one out on that floor, or a piece that lies there already. No hand: it carries everybody back up and nothing has changed. Nothing ever goes up for good."""
from collections import deque
import random, sys, time
def down(cols, c, g, H, solid):
    L = list(cols[c]); i = L.index(g); j = i; want = g + 1
    while True:
        if want >= H or (c, want) in solid: return None
        L[j] = want
        if j + 1 < len(L) and L[j + 1] == want: j += 1; want += 1
        else: return cols[:c] + (tuple(L),) + cols[c + 1:], i, j
def held(cols, moved, n, hands):
    # every piece that moved needs a hand beside it: a wall's, or a neighbour's
    for c, f in moved:
        if c == 0 and ('L', f) in hands or c == n - 1 and ('R', f) in hands: continue
        if any(0 <= d < n and f in cols[d] for d in (c - 1, c + 1)): continue
        return False
    return True
def moves(st, H, solid, hands):
    cols, g, s = st; n = len(cols); out = []
    for d, c in ((-1, s - 1), (1, s)):
        if not 0 <= c < n: continue
        if g in cols[c] or (c, g) in solid: out.append((('walk', c), (cols, g, s + d)))
        if g in cols[c]:
            r = down(cols, c, g, H, solid)
            if r and held(r[0], [(c, f) for f in r[0][c][r[1]:r[2] + 1]], n, hands):
                for e in (c, c + 1): out.append((('down', c), (r[0], g + 1, e)))
            else: out.append((('back', c), st))
    return out
def study(s0, goal, H, solid, hands):
    W = {s0: 0}; pv = {}; R = {}; dq = deque([s0]); done = set()
    while dq:
        a = dq.popleft()
        if a in done: continue
        done.add(a)
        for m, b in moves(a, H, solid, hands):
            R.setdefault(b, set()).add(a); w = W[a] + (m[0] == 'down')
            if w < W.get(b, 1e9): W[b] = w; pv[b] = (a, m); (dq.append if m[0] == 'down' else dq.appendleft)(b)
    G = [x for x in W if goal(x)]
    if not G: return None
    ok = set(G); q = deque(G)
    while q:
        for p in R.get(q.popleft(), ()):
            if p not in ok: ok.add(p); q.append(p)
    e = min(G, key=lambda x: W[x]); path = []; seq = [e]
    while e != s0: e, m = pv[e]; path.append(m); seq.append(e)
    return dict(places=len(W), dead=len(W) - len(ok), rides=W[seq[0]], path=path[::-1], seq=seq[::-1])
def offers(s, H, solid, hands):
    vis = {s}; fr = [s]; o = {}
    while fr:
        x = fr.pop()
        for m, b in moves(x, H, solid, hands):
            if m[0] == 'walk':
                if b not in vis: vis.add(b); fr.append(b)
            else: o[(m[0], m[1], x[1])] = 1
    return o
def blind(s0, goal, H, solid, hands, N=200, cap=600):
    rng = random.Random(1); r = []
    for _ in range(N):
        s = s0; k = 0
        while not goal(s) and k < cap: m, s = rng.choice(moves(s, H, solid, hands) or [(('x', 0), s0)]); k += m[0] != 'walk'
        r.append(k)
    r.sort(); return r[N // 2], sum(x >= cap for x in r)
if __name__ == '__main__':
    rng = random.Random(int(sys.argv[1])); n = 3; H = int(sys.argv[2]); best = []; t = time.time(); tried = 0
    while time.time() - t < 95:
        cells = [(c, f) for c in range(n) for f in range(H)]; k = {q: rng.choice('PPGS' if q[1] < H - 1 else 'SGG') for q in cells}
        np = sum(v == 'P' for v in k.values())
        if not 4 <= np <= 6: continue
        cols = tuple(tuple(f for f in range(H) if k[(c, f)] == 'P') for c in range(n)); solid = frozenset(q for q in cells if k[q] == 'S')
        hands = frozenset(h for h in [(w, f) for w in 'LR' for f in range(1, H)] if rng.random() < .4)
        # every piece lies held from the start too
        s0 = (cols, 0, rng.randrange(n + 1)); ex = rng.randrange(n + 1); tried += 1; goal = lambda s: s[1] == H - 1 and s[2] == ex
        a = study(s0, goal, H, solid, hands)
        if not a or a['rides'] < 4 or a['dead']: continue
        o = [offers(q, H, solid, hands) for i, q in enumerate(a['seq'][:-1]) if i == 0 or a['path'][i - 1][0] != 'walk']; real = sum(len(x) > 1 for x in o); backs = sum(m[0] == 'back' for x in o for m in x)
        P = [m[1] for m in a['path'] if m[0] == 'down']; ch = sum(p != q for p, q in zip(P, P[1:]))
        best.append((real * 2 + ch + backs, real, backs, ch, a['rides'], np, cols, sorted(solid), sorted(hands), s0[2], ex, a['places'], ' '.join('ABC'[m[1]] if m[0] == 'down' else f'({"ABC"[m[1]].lower()})' for m in a['path'])))
    best.sort(key=lambda q: -q[0]); print(H, 'tried', tried, 'found', len(best)); [print(q) for q in best[:5]]
