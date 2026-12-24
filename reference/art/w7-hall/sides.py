"""7-10's HALL HELD SIDEWAYS: the two great walls beside his room (ART-W6, 12-23; the measures: ../w7-hand/HALL-SIDES.md). python3 sides.py <out dir>   -> side-a.webp, side-b.webp
Each is the wall to the RIGHT of the room, 800 wide from the room's edge and 16 px into the room with the uneven ends of its stones (see-through between them), from 1040 over the hall's floor, for an upright phone, down to 370 under it; the left one is turned over, for the light comes out of the room between them.
Great old stones, each carved by itself, moss and roots in the joints; good to about 375, then it goes out into the dark. Nothing in it is a step, a sign, a door, a ring to knock on or a vine to climb."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w7-paint'))
from friends import *
from multiprocessing import Pool
W, H, TOP, K, IN = 800, 1410, -1040, 2, 16; DARK = np.array((23, 24, 30.), np.float32); OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/hall'
def rows(r):
    """the stones: courses of uneven height, no joint over a joint; the first of each stands at the room's edge, by turns long and short"""
    y = TOP - 30; out = []; k = 0
    while y < TOP + H + 20:
        h = r.uniform(96, 142); x = r.uniform(-17, -5); n = 0
        while x < W + 20:
            w = ((205, 128)[k % 2] if not n else r.uniform(130, 250)) + r.uniform(-14, 14); lean = r.uniform(-7, 7); out.append((x, y + (0 if not n else lean), w, h - (0 if not n else lean), n == 0)); x += w; n += 1
        y += h; k += 1
    return out
def stone(a):
    x, y, w, h, first, seed = a; r = np.random.default_rng(seed); o = Sheet(-10, -10, w + 20, h + 20, seed); c = 13 if not first else 9; j = lambda q=5: r.uniform(-q, q); L, R, T, B = 2.5, w - 2.5, 2.5, h - 2.5
    p = f'M{L + c} {T + j(2)} C{w * .3} {T + j(4)} {w * .7} {T + j(4)} {R - c} {T + j(2)} C{R - 3} {T + 2} {R} {T + 5} {R + j(2)} {T + c} C{R + j(4)} {h * .4} {R + j(4)} {h * .7} {R + j(2)} {B - c} C{R - 1} {B - 4} {R - 5} {B} {R - c} {B + j(2)} C{w * .7} {B + j(4)} {w * .3} {B + j(4)} {L + c} {B + j(2)} C{L + 4} {B - 1} {L} {B - 5} {L + j(2)} {B - c} C{L + j(4)} {h * .7} {L + j(4)} {h * .4} {L + j(2)} {T + c} C{L} {T + 5} {L + 4} {T} {L + c} {T} Z'
    chips = [(r.choice((L, R)), r.uniform(20, h - 20), r.uniform(5, 11)) for _ in range(r.integers(0, 3))]; m = o.mask(p, 1.3, chips); cuts = []
    if r.random() < .45: q = [r.uniform(.2, .8) * w, T - 4]; d = f'M{q[0]:.1f} {q[1]:.1f}'; s = r.choice((-1, 1)); n = r.integers(3, 6); d += ''.join(f' L{q[0] + s * (i * 7 + r.uniform(-7, 7)):.1f} {q[1] + (i + 1) * h * r.uniform(.12, .17):.1f}' for i in range(n)); cuts.append((o.groove(d, 2.2, .9), 5.))
    if r.random() < .3: yy = r.uniform(.3, .7) * h; cuts.append((o.groove(f'M-8 {yy:.1f} C{w * .3} {yy + j(8):.1f} {w * .6} {yy + j(8):.1f} {w + 8} {yy + j(10):.1f}', 2., .7, False), 3.6))
    t = r.uniform(.86, 1.1); tone = np.array(((116, 112, 102), (108, 108, 106), (120, 112, 98))[r.integers(0, 3)]) * t
    carve(o, m, dome(o, m, 16, 26, 1.1), tuple(tone), seed, cuts=cuts, planes=1.25, line=1.2, grain=1.5, edge=6., soft=1.5, light=(-.74, -.5, .5), dark=(40, 38, 42), lit=(1.36, 1.3, 1.16))
    return x, y, o.rgb.astype(np.float32), o.a
def down(rgb, a): q = cv2.resize(np.dstack([rgb * a[..., None], a]), (rgb.shape[1] * K // S, rgb.shape[0] * K // S), interpolation=cv2.INTER_AREA); return q[..., :3], q[..., 3]
def lay(C, x, y, pre, a, A=None):
    X, Y = round((x + IN) * K), round((y - TOP) * K); h, w = a.shape; x0, y0, x1, y1 = max(0, X), max(0, Y), min(C.shape[1], X + w), min(C.shape[0], Y + h)
    if x1 <= x0 or y1 <= y0: return
    s = np.s_[y0 - Y:y1 - Y, x0 - X:x1 - X]; C[y0:y1, x0:x1] = C[y0:y1, x0:x1] * (1 - a[s][..., None]) + pre[s]
    if A is not None: A[y0:y1, x0:x1] = np.maximum(A[y0:y1, x0:x1], a[s])
def side(name, seed):
    r = np.random.default_rng(seed); C = np.ones((H * K, (W + IN) * K, 3), np.float32) * np.array((17, 16, 18.), np.float32); A = np.zeros(C.shape[:2], np.float32); R = [(*q, seed * 100 + i) for i, q in enumerate(rows(r))]
    with Pool(4) as p: stones = p.map(stone, R)
    for x, y, rgb, a in stones: lay(C, x - 10, y - 10, *down(rgb, a), A)
    # moss: in the joints under some stones, thick at the top of the hall, less further down; roots that came through the wall, lying on it, each its own way
    for i, (x, y, w, h, first, _) in enumerate(R):
        if x > 430 or y < TOP - 5: continue
        if r.random() < (.62 if y < -250 else .34 if y < 60 else .16):
            a = r.uniform(.05, .45) * w; b = min(w - 8, a + r.uniform(50, 130)); o = Sheet(0, -24, w, 120, seed + i); hang(o, [(a + (b - a) * u, r.uniform(-2, 4)) for u in np.linspace(0, 1, 5)], seed * 7 + i, r.uniform(.8, 1.25), r.uniform(.8, 1.7), 5.); lay(C, x, y - 24, *down(o.rgb, o.a))
    for k, (x, y, n, w) in enumerate(((236, TOP - 10, 9, 12.), (90, -800, 8, 10.), (236, -540, 9, 12.), (330, -330, 7, 8.), (120, 150, 6, 9.), (420, -60, 6, 8.))):
        o = Sheet(0, 0, 330, 420, seed + 50 + k); pts = [(150, 0)]; a = math.pi / 2 + r.uniform(-.3, .3)
        for _ in range(n): a = np.clip(a + r.uniform(-.75, .75), .35, 2.8); q = r.uniform(30, 48); pts.append((pts[-1][0] + math.cos(a) * q, pts[-1][1] + math.sin(a) * q))
        def root(pts, w0): d = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}' + ''.join(f' Q{p[0]:.1f} {p[1]:.1f} {(p[0] + q[0]) / 2:.1f} {(p[1] + q[1]) / 2:.1f}' for p, q in zip(pts[1:-1], pts[2:])); m = np.zeros_like(o.a); [np.maximum(m, o.groove(d, w0 * f, 0, False) * (o.gy < np.quantile([p[1] for p in pts], u) + 4), out=m) for f, u in ((1., .35), (.8, .6), (.58, .82), (.36, 1.))]; shadow(o, m, 3, 4, 3, .6); carve(o, np.clip(cv2.GaussianBlur(m, (0, 0), 1. * S) * 2 - .5, 0, 1), dome(o, m, w0 * .6, w0 * .5, 1.), (98, 82, 66), seed + 60 + k, planes=0, line=1.1, grain=1.6, edge=2.4, soft=.8, light=(-.74, -.5, .5), dark=(38, 32, 32), lit=(1.36, 1.28, 1.12))
        root(pts, w)
        for i in range(2, len(pts) - 1, 2): s = r.choice((-1, 1)); b = [pts[i]]; [b.append((b[-1][0] + s * r.uniform(12, 24), b[-1][1] + r.uniform(8, 26))) for _ in range(4)]; root(b, w * .5)
        lay(C, x - 150, y, *down(o.rgb, o.a))
    # the light: out of the room, warm and low; cold and thin from a crack high up; then the dark
    gy, gx = np.mgrid[0:H * K, 0:(W + IN) * K].astype(np.float32); gx = gx / K - IN; gy = gy / K + TOP
    near = np.exp(-(np.maximum(0, gx) / 235) ** 1.15); up = np.exp(-((gy + 170) / np.where(gy < -170, 640, 330)) ** 2); L = .1 + .62 * near * (.45 + .55 * up) + .12 * np.exp(-((gx - 330) / 210) ** 2 - ((gy + 330) / 210) ** 2)
    rim = np.exp(-(np.maximum(0, gx) / 26) ** 2) * (.35 + .65 * up); C = C * L[..., None] * (np.array((1.04, 1., .95)) * near[..., None] + np.array((.82, .93, 1.1)) * (1 - near[..., None])); C += C * rim[..., None] * np.array((.62, .5, .3))
    s = (gx - 560 + (gy - TOP) * .62); ray = np.exp(-(s / 62) ** 2) * .5 + np.exp(-((s + 120) / 30) ** 2) * .34; ray *= smooth(TOP - 40, TOP + 150, gy) * smooth(40, -330, gy) * smooth(40, 200, gx); C += ray[..., None] * np.array((66, 84, 92.)) * .55
    haze = smooth(150, 640, gx); C = C * (1 - .55 * haze[..., None]) + DARK * .55 * haze[..., None]
    out = np.maximum.reduce([smooth(560, 790, gx), smooth(TOP + 95, TOP + 4, gy), smooth(TOP + H - 130, TOP + H - 4, gy)]); C = C * (1 - out[..., None]) + DARK * out[..., None]
    A = np.maximum(A, smooth(1, 5, gx)); sh = np.clip(cv2.GaussianBlur(A, (0, 0), 4 * K) * 1.1, 0, 1) * smooth(-IN, -IN + 5, gx) * .55 * (1 - A); al = A + sh; C = (C * A[..., None] + np.array((12, 12, 14.)) * sh[..., None]) / np.maximum(al, 1e-3)[..., None]  # (between their ends the room, in their shade)
    im = Image.fromarray(np.clip(np.dstack([C, al * 255]), 0, 255).astype(np.uint8)); im = im.resize(((W + IN) * 5 // 4, H * 5 // 4), Image.LANCZOS); im.save(f'{OUT}/{name}.webp', quality=80, method=6); print(name, im.size, os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB', flush=True)
if __name__ == '__main__': os.makedirs(OUT, exist_ok=True); side('side-a', 11); side('side-b', 23)
