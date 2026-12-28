"""9-1's TREES, new crowns (ART-W6, 12-28), $0: the wood is wood.py's; the crown was one slab with arcs on it, a green brick. Now it is clumps over clumps, dark ones behind, light ones before, each with a leafy edge of its own, in the
greens of the backdrop's painted trees. Level on top as before (y 12 over the middle 184: he stands there), its ends round and thin.
   python3 trees.py <repo> <out>   -> puts 'tree' and 'tree-b' into their places in src/assets/w9/w9-pepper.webp; tree.png, tree-b.png, _trees.png"""
import re
from wood import *
DARK, MID, LIGHT, RIM, EDGE = (np.array(c, float) for c in ((58, 84, 52), (96, 124, 62), (136, 158, 80), (178, 188, 108), (32, 46, 32)))
G_ = FAR[470:640, 60:330]; GR = G_ - nd.gaussian_filter(G_, (14, 14, 0)); GR = np.concatenate([GR, GR[:, ::-1]], 1); GR = np.clip(np.concatenate([GR, GR[::-1]], 0), -16, 16)   # (the painting's own brush, in its crown)
def clump(P, x, y, rx, ry, tone, seed, back=False):
    """a round of leaves about x, y: its edge in small lobes, lit from the upper left; `tone` 0 in the shade, 1 in the light"""
    r = np.random.default_rng(seed); n = int(r.integers(8, 11)); a = np.linspace(0, 2 * math.pi, 220); p0 = r.uniform(0, 6); jit = np.interp(a, np.linspace(0, 2 * math.pi, n + 1), np.r_[(j := r.uniform(.94, 1.05, n)), j[0]]); rr = jit * (.90 + .14 * np.abs(np.sin(n * a / 2 + p0)) ** .62)
    pts = np.c_[x + rx * rr * np.cos(a), y + ry * rr * np.sin(a)]; m = P.poly(pts); Z = P.Z; bx0, by0 = np.maximum(0, ((pts.min(0) - 3) * Z)).astype(int); bx1, by1 = ((pts.max(0) + 3) * Z).astype(int); sl = (slice(by0, by1), slice(bx0, bx1)); X, Y = P.x[sl], P.y[sl]; mm = m[sl]
    # (what is behind it lies in its shade)
    sh = np.zeros(P.x.shape); sh[sl] = nd.gaussian_filter(mm, 2.2 * Z); P.on(EDGE, nd.shift(sh, (3.5 * Z, 0), order=0) * .42 * (P.o[..., 3] > .5))
    an = np.arctan2((Y - y) / ry, (X - x) / rx); rad = np.hypot((X - x) / rx, (Y - y) / ry); wob = .07 * np.sin(5 * an + p0) + .05 * np.sin(9 * an + 2 * p0); v = (Y - y) / ry * .92 + (X - x) / rx * .38 + wob   # (-1 its light side, 1 its dark one)
    step = lambda e: 1 / (1 + np.exp((v - e) * 13)); base = DARK + (MID - DARK) * (.25 + .75 * tone); c = base * (1 - .22 * np.clip(v, 0, 1))[..., None]; hi = MID + (LIGHT - MID) * tone; c = c + (hi - c) * (step(.02) * .85)[..., None]; c = c + ((RIM if tone > .6 else LIGHT) - c) * (step(-.52) * (.62 * tone + .08))[..., None]
    g = cv2.remap(GR.astype(np.float32), np.mod(X * 1.7 + seed * 31, GR.shape[1] - 1).astype(np.float32), np.mod(Y * 1.7 + seed * 17, GR.shape[0] - 1).astype(np.float32), cv2.INTER_LINEAR); q = np.zeros(P.x.shape + (3,)); q[sl] = np.clip(c + g * .8, 0, 255); P.lay(q, m)
    P.MK = np.maximum(getattr(P, 'MK', 0), m); P.lay(EDGE, P.line(np.r_[pts, pts[:2]], .8 if back else .95) * (.55 if back else .72))
    # (small tufts inside it: a lit arc and its shade)
    for i in range(int(5 + 3 * tone)):
        t, d = r.uniform(0, 2 * math.pi), r.uniform(.15, .66); cx, cy, w = x + rx * d * math.cos(t), y + ry * d * math.sin(t), r.uniform(2.6, 4.6); arc = [(cx + w * math.cos(b), cy + w * .66 * math.sin(b) - .5 * abs(math.sin(2 * b))) for b in np.linspace(math.pi * 1.04, math.pi * 1.9, 12)]; P.on(DARK * .74, P.line(arc, .85) * .62); P.on(RIM if tone > .45 else MID * 1.12, P.line([(u + .3, z + 1.1) for u, z in arc], .8) * (.30 + .30 * tone))
def sprig(P, x, y, turn, l=9):
    for d, k in ((-.55, .8), (.5, .8), (0, 1.)): leafy(P, x, y, l * k, 2.5 * k, turn + d, light=.82, vein=False)
CR = {'a': (((56, 57, 26, 13), (102, 62, 25, 13), (152, 60, 28, 14), (198, 56, 25, 13)), ((27, 42, 18, 14), (66, 46, 25, 16), (116, 49, 31, 17), (172, 47, 29, 17), (227, 40, 19, 14)), ((35, 28, 19, 13.5), (214, 28, 24, 15.5), (104, 26, 24, 14), (180, 27, 22, 14.5), (68, 30, 28, 18), (143, 31, 33, 20))),
      'b': (((44, 59, 24, 14), (90, 58, 25, 12), (138, 59, 25, 13), (192, 65, 29, 15), (222, 55, 17, 13)), ((27, 43, 18, 16), (64, 46, 28, 17), (114, 45, 26, 14), (162, 48, 29, 17), (212, 46, 27, 18)), ((229, 30, 17, 14), (86, 26, 24, 14.5), (160, 27, 25, 15), (46, 30, 28, 18), (120, 30, 27, 18), (196, 31, 33, 20)))}
def crowned(var):
    P = tree(var, crown=False); wood_ = P.o.copy(); B_ = var == 'b'
    # (under the crown the wood lies in its shade)
    P.on((40, 26, 34), np.clip((86 - P.y) / 20, 0, 1) * .5 * (P.o[..., 3] > .5))
    for x, y, t in (((14, 34, 3.6), (243, 38, -.5), (33, 61, 2.5)) if not B_ else ((244, 34, -.3), (11, 52, 2.9), (210, 77, .9))): sprig(P, x, y, t)
    for row, (tone, back) in enumerate(((.0, True), (.36, True), (.95, False))):
        for i, (x, y, rx, ry) in enumerate(CR[var][row]):
            dy = 12.6 - (y - ry) if row == 2 else 0   # (the front ones end on one line above)
            clump(P, x, y + dy, rx, ry, tone - (.12 if i % 2 else 0) * (row > 0), 100 * B_ + 10 * row + i, back)
    # (one firm line round the whole crown; between the clumps it is softer)
    cr = nd.binary_fill_holes(P.MK > .5); e = nd.distance_transform_edt(cr) / P.Z; P.on(EDGE, np.clip(1.7 - e, 0, 1) * cr * .95)
    return P
if __name__ == '__main__':
    p = repo + '/src/assets/w9/w9-pepper.webp'; S_ = Image.open(p).convert('RGBA'); D = open(repo + '/src/game/w9PaintData.ts').read(); look = Image.new('RGB', (1580, 1200), (244, 184, 180))
    for k, (n, v) in enumerate((('tree', 'a'), ('tree-b', 'b'))):
        x, y, w, h = map(int, re.search(rf"'{n}': \['pepper', (\d+), (\d+), (\d+), (\d+)\]", D).groups()); i = crowned(v).small(); assert i.size == (w, h), (i.size, w, h); i.save(f'{out}/{n}.png'); S_.paste(i, (x, y)); look.paste(i, (10 + k * 780, 5), i); s_ = i.resize((w // 3, h // 3), Image.LANCZOS); look.paste(s_, (60 + k * 780, 700), s_)
    look.save(out + '/_trees.png')
    if '--look' not in sys.argv: S_.save(p, quality=90, method=6); print(S_.size)
