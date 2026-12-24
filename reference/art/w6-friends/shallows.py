"""6-2's shallows (ART-W6, 12-23): the warning (rings, the water standing up, its drops), the splash, the barnacles under a root he can reach. python3 shallows.py <out dir>
Names and sizes are RINGS_FRAMES' (ringsArt.ts) and V_FRAMES' (theVArt.ts) own. The warning keeps what makes it seen: a bright line between two dark ones, thicker toward us, on any water."""
from cows import *
DEEP, MID, HIGH, WHITE = (34, 44, 48), (128, 143, 146), (196, 209, 209), (250, 253, 251)
CATCH = (203, 215, 216)  # (the ring's own white, a fifth down: water that catches light, not the whitest thing there is; the lead, 12-23)
def ell(cx, cy, rx, ry, n=60, wob=0., r=None): return [[(cx + math.cos(t) * rx * (1 + (r.normal(0, wob) if r is not None else 0)), cy + math.sin(t) * ry * (1 + (r.normal(0, wob) if r is not None else 0))) for t in np.linspace(0, TAU, n, False)]]
def tear(o, x, y, k, lean=0.):
    """a drop, its point up"""
    p = [(math.sin(t) * 1.8 * k * abs(math.sin(t / 2)) ** 1.35, -math.cos(t) * 2.9 * k) for t in np.linspace(0, TAU, 40, False)]; c, s = math.cos(lean), math.sin(lean); m = o.mask([[(x + a * c - b * s, y + a * s + b * c) for a, b in p]])
    paint(o, cv2.dilate(m, np.ones((3, 3)), iterations=max(1, round(.8 * k / 1.2))), DEEP, .85); u = (o.gx - x) / (1.7 * k) + (o.gy - y) / (2.9 * k); o.over(lerp(np.array(WHITE, float), np.array((138, 158, 163.)), smooth(-.4, 1.1, u)[..., None]), m); paint(o, smooth(1.2, .5, np.hypot((o.gx - x + .55 * k), (o.gy - y - .5 * k)) / (.55 * k)), WHITE)
RING_W = (22, 44, 66, 88, 110, 130)
def stroke(o, P, w):
    """one stroke of a brush along the points P: thin, thick, thin, its thickest `w` px"""
    m = np.zeros((o.H, o.W), np.float32); P = np.array(P); n = len(P); t = np.linspace(0, 1, n); wd = w * np.clip(np.sin(np.pi * np.clip(t, .015, .985)), 0, 1) ** .55; c = np.zeros((o.H, o.W), np.uint8); q = np.round((P - (o.x, o.y)) * S * 16).astype(int)
    for i in range(n - 1): cv2.line(c, tuple(int(v) for v in q[i]), tuple(int(v) for v in q[i + 1]), 255, max(1, int(round(wd[i] * S))), cv2.LINE_AA, 4)
    return c / 255.
def ring(o, i):
    """a ripple as a brush paints it: strokes that overlap round the ring, each swelling and running out; a dark one under each bright one"""
    rx = RING_W[i] / 2 - 3.6; ry = max(5, (rx + 3) * .27); cx, cy = o.w / 2, o.h / 2; r = np.random.default_rng(31 + i); n = (3, 4, 5, 6, 7, 8)[i]; at = np.sort((np.arange(n) + r.uniform(-.16, .16, n)) / n * TAU) + .5; A = []
    for k in range(n):
        a0 = at[k] - .16; a1 = (at[(k + 1) % n] - at[k]) % TAU + at[k] + .2; t = np.linspace(a0, a1, 40); near = .5 + .5 * math.sin((a0 + a1) / 2); e = r.uniform(-.7, .7) * min(1, i / 3); slide = np.linspace(-e, e, 40); A.append((a0, a1, near, [(cx + math.cos(q) * (rx + z), cy + math.sin(q) * (ry + z * .8)) for q, z in zip(t, slide)]))
    # the water inside it is pressed down: a little darker toward its near edge
    q = np.hypot((o.gx - cx) / rx, (o.gy - cy) / ry); paint(o, smooth(1., .86, q) * smooth(-.6, .9, (o.gy - cy) / ry), DEEP, .2)
    # (one whole dark line under all of it, so that it is seen on any water, wherever the strokes run thin)
    whole = [(cx + math.cos(t) * rx, cy + math.sin(t) * ry) for t in np.linspace(0, TAU, 160)]; c = np.zeros((o.H, o.W), np.uint8); cv2.polylines(c, [np.round((np.array(whole) - (o.x, o.y)) * S * 16).astype(np.int32)], True, 255, round(5.4 * S), cv2.LINE_AA, 4); paint(o, cv2.GaussianBlur(c / 255., (0, 0), .35 * S).astype(np.float32), DEEP, .86)
    for a0, a1, near, P in A: paint(o, cv2.GaussianBlur(stroke(o, P, lerp(7.2, 10.4, near)).astype(np.float32), (0, 0), .3 * S), DEEP, .92)
    c = np.zeros((o.H, o.W), np.uint8); cv2.polylines(c, [np.round((np.array(whole) - (o.x, o.y)) * S * 16).astype(np.int32)], True, 255, round(2. * S), cv2.LINE_AA, 4); paint(o, c / 255., (176, 190, 192))
    for a0, a1, near, P in A: w = lerp(3.7, 6.2, near); b = stroke(o, P, w); paint(o, b, (128, 147, 152)); up = [(x, y - w * .13) for x, y in P]; paint(o, stroke(o, up, w * .74), CATCH)
    # the light it throws inward on its near side, and what flies off it
    for z in ((.8, .52, 2.1), (1.62, .7, 1.6), (2.5, .55, 1.7)):
        if i > 1: t = np.linspace(z[0] - .3, z[0] + .3, 16); f = z[1] + .16; paint(o, stroke(o, [(cx + math.cos(u) * rx * f, cy + math.sin(u) * ry * f) for u in t], z[2]), (196, 208, 209), .8)
    for _ in range(2 + 2 * i):
        t = r.uniform(0, TAU); u = r.uniform(3.4, 5.6); k = r.uniform(.6, 1.1); x, y = cx + math.cos(t) * (rx + u), cy + math.sin(t) * (ry + u * .5)
        if abs(y - cy) < o.h / 2 - 1.6 and abs(x - cx) < o.w / 2 - 1.6: m = o.mask(ell(x, y, k * 1.5, k * .75, 16)); paint(o, cv2.dilate(m, np.ones((3, 3)), iterations=2), DEEP, .7); paint(o, m, CATCH)
def glass(o, m, H, seed, foam=.5):
    """standing water: its height lit from the upper left, long lights in it, bright along its upper edge"""
    h = cv2.GaussianBlur(H + o.noise(7, seed) * .5, (0, 0), .7 * S); nx, ny = -np.gradient(h, axis=1) * S, -np.gradient(h, axis=0) * S; d = (nx * -.5 + ny * -.62 + .6) / np.sqrt(nx * nx + ny * ny + 1); col = np.where(d[..., None] < .5, lerp(np.array((70, 86, 91.)), np.array(MID, float), smooth(.05, .5, d)[..., None]), lerp(np.array(MID, float), np.array((236, 243, 242.)), smooth(.5, .95, d)[..., None])); o.over(col, m)
def hump(o):
    d = 'M0 26 C20 26 25 4 48 4 C71 4 76 26 96 26 Z'; m = o.mask(d, .4); paint(o, cv2.dilate(m, np.ones((3, 3)), iterations=round(1.5 * S)) * smooth(0, 1.5, o.gy), DEEP, .9); glass(o, m, dome(o, m, 15, 20, 2.4), 5)
    for x, k, w in ((-17, .9, 2.4), (-8, .8, 1.7), (3, .9, 1.3), (12, .8, 1.)): paint(o, stroke(o, points(f'M{48 + x * .5} 7 C{48 + x * .9} 12 {48 + x * 1.5} 18 {48 + x * 2.3} 25', 20)[0], w) * m, CATCH if x < 5 else (92, 110, 116), k)
    paint(o, stroke(o, points('M3 25 C22 25 27 5.4 48 5.4 C69 5.4 74 25 93 25', 40)[0], 3.7), CATCH); paint(o, stroke(o, points('M50 5.6 C66 6 73 24 90 25', 30)[0], 1.3), (150, 168, 172), .7)
    for x, y, k in ((41, 2.6, 1.1), (52, 2.2, 1.4), (58, 4.4, .9), (34, 7, .8)): paint(o, o.mask(ell(x, y, k * 1.3, k * .8, 16)), CATCH)
def crown(o):
    """a ring of water thrown up: one torn sheet, its points drawn out thin and breaking into drops"""
    r = np.random.default_rng(12); tips = [(3, 24), (17, 15), (30, 3.5), (45, 13), (59, 6), (73, 2.5), (86, 16), (94, 26)]; foot = [(14 + 68 * k / 7) for k in range(8)]
    def sheet(T, low, seed, k):
        d = f'M{foot[0] - 5} 46 '; prev = (foot[0] - 5, 46)
        for j, (x, y) in enumerate(T):
            b = foot[j]; nx = foot[j + 1] if j < 7 else b + 7; v = (b + nx) / 2 + (((x + (T[j + 1][0] if j < 7 else x)) / 2) - 48) * .16; vy = low + r.uniform(-3, 3) if j < 7 else 46; d += f'C{(prev[0] + b) / 2 - 1} {lerp(prev[1], y, .5)} {x - (x - 48) * .12 - 1.6} {y + 9} {x - .55} {y} L{x + .55} {y + .2} C{x - (x - 48) * .1 + 1.9} {y + 10} {(v + b) / 2 + 2} {lerp(vy, y, .4)} {v} {vy} '; prev = (v, vy)
        m = o.mask(d + 'L82 46 Z', .35); paint(o, cv2.dilate(m, np.ones((3, 3)), iterations=round(1.1 * S)), DEEP, .85); glass(o, m, dome(o, m, 8, 7, 1.) * k, seed); return m
    back = sheet([(x * .8 + 9.6 + 3, y * .62 + 17) for x, y in tips], 38, 23, .7); o.rgb = o.rgb * .86; m = sheet(tips, 33, 29, 1.)
    for j, (x, y) in enumerate(tips): b = foot[j]; paint(o, stroke(o, [(lerp(b, x - (x - 48) * .1, t) - .6, lerp(45, y + 2, t ** .8)) for t in np.linspace(0, 1, 20)], 2.5) * m, WHITE); paint(o, stroke(o, [(lerp(b + 3.4, x - (x - 48) * .08 + 1, t), lerp(45, y + 9, t ** .8)) for t in np.linspace(0, 1, 20)], 1.3) * m, (98, 118, 124), .75)
    for x, y, k, l in ((8, 15, .8, -.5), (23, 6, .75, -.3), (37, 5, .6, -.1), (52, 4, .7, .1), (66, 9, .6, .1), (82, 6, .8, .3), (90, 13, .65, .5)): tear(o, x, y, k, l)
    for _ in range(30): x = r.uniform(12, 84); y = 44 - r.uniform(0, 3.4) * (1 - abs(x - 48) / 46); k = r.uniform(.8, 2.); q = o.mask(ell(x, y, k * 1.5, k * .7, 18)); paint(o, q, WHITE if r.random() < .7 else (188, 203, 205), .95)
def barnacle(o, x, y, r, seed, lean=0.):
    """mouth down: a cone of five or six plates grown together, ribbed; the slit in its dark mouth; (x, y) the middle of its foot on the root"""
    q = np.random.default_rng(seed); c, s = math.cos(lean), math.sin(lean); T = lambda p: [(x + a * c - b * s, y + a * s + b * c) for a, b in p]; h = r * q.uniform(1.28, 1.5); mw = r * .5
    p = T(points(f'M{-r} 0 C{-r * .98} {h * .35} {-r * .74} {h * .78} {-mw} {h * .98} L{mw} {h} C{r * .72} {h * .8} {r * .98} {h * .4} {r} 0 C{r * .6} {-r * .26} {-r * .6} {-r * .26} {-r} 0 Z')[0]); m = o.mask([p], .35); shadow(o, m, 1.2, 2.2, 1.6, .55)
    a = ((o.gx - x) * c + (o.gy - y) * s); b = -(o.gx - x) * s + (o.gy - y) * c; v = np.clip(b / h, 0, 1.1); f = a / (r * lerp(1., .5, v)); n = 5; H = dome(o, m, r * .8, r * .85, .8) + .55 * np.abs(np.sin(f * n * 1.25 + q.uniform(0, 3))) * smooth(1.05, .8, np.abs(f)) * (r / 9) + np.sin(v * 13 + o.noise(6, seed)) * .22
    seams = [(o.groove('M' + ' L'.join(f'{px:.2f} {py:.2f}' for px, py in T([(r * z, -r * .05), (r * z * .86, h * .5), (mw * z * .95, h * .95)])), max(.5, .75 * r / 9), .2), 1.1) for z in (-.62, -.18, .3, .74)]
    carve(o, m, H, (186, 183, 164), 40 + seed, cuts=seams, planes=.2, line=1., grain=.5, dark=(92, 92, 84), light=(-.5, -.3, .8), edge=2.2, soft=.6)
    paint(o, m * smooth(.1, -.05, v + o.noise(5, seed + 1) * .08), (70, 82, 66), .6); paint(o, m * smooth(.15, .9, f) * smooth(.2, .9, v), (70, 84, 84), .3)
    t = o.mask([T([(math.cos(u) * mw * 1.04, h * .97 + math.sin(u) * r * .26) for u in np.linspace(0, TAU, 30, False)])]); paint(o, t, (206, 202, 180)); t = o.mask([T([(math.cos(u) * mw * .78, h * .97 + math.sin(u) * r * .17) for u in np.linspace(0, TAU, 30, False)])]); paint(o, t, (30, 40, 44)); paint(o, o.groove('M' + ' L'.join(f'{px:.2f} {py:.2f}' for px, py in T([(-mw * .5, h * .96), (mw * .5, h * .98)])), .9 * r / 9, .1), (150, 160, 150), .9)
CLUMPS = ((((34, 2, 11), (47, 2, 7.5), (22, 2, 5.6), (58, 1, 6.2), (41, 1, 4.2)), ((36, 21, 1.45), (73, 8, 1.1))), (((70, 2, 7), (83, 1, 5.4), (61, 1, 4)), ((24, 8, 1.1), (71, 14, 1.2))), (((64, 2, 12), (51, 2, 7), (78, 2, 8.4), (40, 1, 5), (88, 1, 5.6), (71, 1, 4.4)), ((65, 23, 1.45), (30, 8, 1.1))))
def wet(o, i):
    L, D = CLUMPS[i]; r = np.random.default_rng(60 + i); q = np.hypot((o.gx - 52) / 51, (o.gy - 2) / 9.5); paint(o, smooth(1., .35, q + o.noise(9, i) * .12), (16, 26, 30), .72); paint(o, o.groove('M30 2.2 Q50 5.4 70 2.4', 1.9, .4), (188, 208, 210), .5); paint(o, o.groove('M74 2 Q82 3.4 90 1.8', 1.3, .3), (188, 208, 210), .45)
    for j, (x, y, k) in enumerate(sorted(L, key=lambda t: t[2])): barnacle(o, x, y, k, 7 * i + j, r.normal(0, .1) - (x - np.mean([t[0] for t in L])) * .012)
    for _ in range(3): x = r.choice([t[0] for t in L]) + r.uniform(-9, 9); hang(o, [(x - 5, 1), (x + 5, 1)], int(r.integers(99)), .22, 1., 1)
    for x, y, k in D: tear(o, x, y + 3 * k, 1.75 * k)
FN = {**{f'warnRing{i}': ((0, 0, 136, 46), lambda o, i=i: ring(o, i)) for i in range(6)}, 'hump0': ((0, 0, 96, 26), hump), 'crown0': ((0, 0, 96, 44), crown), 'hop0': ((0, 0, 9, 13), lambda o: tear(o, 4.5, 7.2, 1.9)), **{f'wetUnder{i}': ((0, 0, 104, 46), lambda o, i=i: wet(o, i)) for i in range(3)}}
if __name__ == '__main__':
    D = sys.argv[1]; only = sys.argv[2:]
    for n, (b, f) in FN.items():
        if not only or any(n.startswith(k) for k in only): o = Sheet(*b, 7); f(o); o.save(f'{D}/{n}.png')
