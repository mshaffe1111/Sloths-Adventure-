"""7-9: THE HANDS AND THE PUSH in one rule (DIRECT-54, 12-23). All four on a piece:
 air under it -> down a floor, with what it lands on; it stays if every piece that moved has a hand to hold beside it (a wall's, or a piece's that lies there), else it carries everybody back up.
 plain floor under it (or under what it would land on) -> it pushes itself up a floor, with what lies over it, if there is room."""
from hands import down, held, blind as _b
import hands, random, sys, time
from collections import deque
def moves(st, H, solid, hd):
    cols, g, s = st; n = len(cols); out = []
    for d, c in ((-1, s - 1), (1, s)):
        if not 0 <= c < n: continue
        if g in cols[c] or (c, g) in solid: out.append((('walk', c), (cols, g, s + d)))
        if g not in cols[c]: continue
        r = down(cols, c, g, H, solid)
        if r:
            ok = held(r[0], [(c, f) for f in r[0][c][r[1]:r[2] + 1]], n, hd)
            if ok: out += [(('down', c), (r[0], g + 1, e)) for e in (c, c + 1)]
            else: out.append((('back', c), st))
        else:
            L = list(cols[c]); j = i = L.index(g); w = g - 1; ok = True
            while True:
                if w < 0 or (c, w) in solid: ok = False; break
                L[j] = w
                if j > 0 and L[j - 1] == w: j -= 1; w -= 1
                else: break
            if ok: nc = cols[:c] + (tuple(L),) + cols[c + 1:]; out += [(('up', c), (nc, g - 1, e)) for e in (c, c + 1)]
            else: out.append((('back', c), st))
    return out
def study(s0, goal, H, solid, hd):
    W = {s0: 0}; pv = {}; R = {}; dq = deque([s0]); done = set()
    while dq:
        a = dq.popleft()
        if a in done: continue
        done.add(a)
        for m, b in moves(a, H, solid, hd):
            R.setdefault(b, set()).add(a); r = m[0] in ('down', 'up'); w = W[a] + r
            if w < W.get(b, 1e9): W[b] = w; pv[b] = (a, m); (dq.append if r else dq.appendleft)(b)
    G = [x for x in W if goal(x)]
    if not G: return None
    D = {g: 0 for g in G}; q = deque(G)
    ok = set(G)
    while q:
        for p in R.get(q.popleft(), ()):
            if p not in ok: ok.add(p); q.append(p)
    e = min(G, key=lambda x: W[x]); path = []; seq = [e]
    while e != s0: e, m = pv[e]; path.append(m); seq.append(e)
    return dict(places=len(W), dead=len(W) - len(ok), rides=W[seq[0]], path=path[::-1], seq=seq[::-1])
def blind(s0, goal, H, solid, hd, N=60, cap=400):
    rng = random.Random(1); r = []
    for _ in range(N):
        s = s0; k = 0
        while not goal(s) and k < cap: m, s = rng.choice(moves(s, H, solid, hd) or [(('x', 0), s0)]); k += m[0] != 'walk'
        r.append(k)
    r.sort(); return r[N // 2], sum(x >= cap for x in r)
if __name__ == '__main__':
    rng = random.Random(int(sys.argv[1])); n = 3; H = int(sys.argv[2]); lo, hi = int(sys.argv[3]), int(sys.argv[4]); best = []; t = time.time(); tried = 0
    while time.time() - t < 105:
        k = {(c, f): rng.choice('PPGS' if f < H - 1 else 'SGGP') for c in range(n) for f in range(H)}; cols = tuple(tuple(f for f in range(H) if k[(c, f)] == 'P') for c in range(n)); np = sum(map(len, cols))
        if not lo <= np <= hi: continue
        solid = frozenset(q for q in k if k[q] == 'S'); hd = frozenset(h for h in [(w, f) for w in 'LR' for f in range(1, H)] if rng.random() < .5); s0 = (cols, 0, rng.randrange(n + 1)); ex = rng.randrange(n + 1); tried += 1
        goal = lambda s: s[1] == H - 1 and s[2] == ex
        a = study(s0, goal, H, solid, hd)
        if not a or a['rides'] < 4 or a['dead']: continue
        b, st = blind(s0, goal, H, solid, hd)
        if st or b < 30: continue
        P = [m for m in a['path'] if m[0] != 'walk']; best.append((b, a['rides'], sum(m[0] == 'up' for m in P), np, cols, sorted(solid), sorted(hd), s0[2], ex, a['places'], ' '.join('ABC'[m[1]] + ('^' if m[0] == 'up' else '') for m in P)))
    best.sort(key=lambda q: -q[0]); print(H, 'tried', tried, 'found', len(best)); [print(q) for q in best[:7]]
