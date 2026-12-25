"""8-5's leaf roof, ferns, and the hunters' net with its bow (ART-W6, 12-25), $0, painted here.   python3 nightwood.py <repo> <out>     3 dots a px (the roof's: 2.5)"""
import sys, math, os, json; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w9-pepper'))
from wood import *
INK5 = np.array((9, 17, 36.)); done = {}
def blade(P, x, y, l, w, turn, lit=1., tone=(46, 100, 108), hi=(104, 164, 154), ink=1.1, wrap=0, vein=True, bend=.2):
    """a leaf from its stalk at x, y"""
    t = np.linspace(0, 1, 18); h = w * np.sin(math.pi * t ** .8) ** .85; b_ = bend * l * t ** 2; c, s = math.cos(turn), math.sin(turn)
    for dx in ((-wrap, 0, wrap) if wrap else (0,)):
        if x + dx < -l - 4 or x + dx > P.w + l + 4: continue
        f = lambda a, b: (x + dx + a * c - b * s, y + a * s + b * c); up = [f(l * q, b - k) for q, k, b in zip(t, h, b_)]; dn = [f(l * q, b + k) for q, k, b in zip(t, h, b_)]; mid = [f(l * q, b) for q, b in zip(t, b_)]; R = up + dn[::-1]
        xs, ys = [q[0] for q in R], [q[1] for q in R]; Z = P.Z; x0, x1, y0, y1 = max(0, int((min(xs) - 2) * Z)), min(P.x.shape[1], int((max(xs) + 2) * Z)), max(0, int((min(ys) - 2) * Z)), min(P.x.shape[0], int((max(ys) + 2) * Z))
        if x1 <= x0 or y1 <= y0: continue
        q = Sub(P, x0, y0, x1, y1); q.lay(np.array(tone) * lit, q.poly(R)); light = up if s * math.copysign(1, c) <= .2 else dn; q.on(np.array(hi) * lit, q.poly(light + mid[::-1]) * .62); q.lay(INK5, q.line(R + R[:1], ink)); q.on(INK5, q.line(mid[1:-2], ink * .55) * .55) if vein else None
class Sub(Pic):
    """a window of a picture, so that a small leaf costs a small leaf"""
    def __init__(s, P, x0, y0, x1, y1): s.Z = P.Z; s.o = P.o[y0:y1, x0:x1]; s.ox, s.oy = x0 / P.Z, y0 / P.Z; s.x, s.y = P.x[y0:y1, x0:x1], P.y[y0:y1, x0:x1]
    def poly(s, p, soft=.8): m = np.zeros(s.x.shape, np.uint8); cv2.fillPoly(m, [np.int32((np.array(p, float) - (s.ox, s.oy)) * s.Z * 16)], 255, cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., soft)
    def line(s, p, wide, soft=.6): m = np.zeros(s.x.shape, np.uint8); cv2.polylines(m, [np.int32((np.array(p, float) - (s.ox, s.oy)) * s.Z * 16)], False, 255, max(1, round(wide * s.Z)), cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., soft)
    def lay(s, c, k): k = np.clip(k, 0, 1)[..., None]; A = s.o[..., 3:] * (1 - k) + k; s.o[..., :3] = np.where(A > 1e-4, (s.o[..., :3] * s.o[..., 3:] * (1 - k) + np.asarray(c, float) * k) / np.maximum(A, 1e-4), 0); s.o[..., 3:] = A
def roof(name, H, low, n, seed):
    """240 px that repeat: the roof's line at y 22 (he walks on it, and under it it hangs down `low` px): dark leaves behind, light ones before, the topmost caught by the stars"""
    P = Pic(240, H); rng = np.random.default_rng(seed); body = [(x, 22 + low * (.62 + .12 * math.sin(x * math.pi * 2 * 3 / 240) + .07 * math.sin(x * math.pi * 2 * 7 / 240 + 1))) for x in np.arange(0, 243, 3)]; P.lay((13, 27, 54), P.poly([(-3, 20)] + [(243, 20)] + body[::-1]))
    rows = [(k, rng.uniform(0, 240)) for k in range(n)]; rows.sort(key=lambda q: q[0])
    for k, x in rows:
        f = k / n; deep = rng.uniform(0, 1); y = 20 + deep * low * .72; out_ = math.pi * (.5 + rng.uniform(-.46, .46)); l = rng.uniform(17, 27) * (.8 + .3 * f); lit = (.40 + .52 * f) * (1.04 - .42 * deep); blade(P, x, y, l, l * .23, out_, lit, wrap=240, vein=f > .5, ink=1.)
    for i in range(30):   # (along the top: they lie this way and that, bright from above)
        x = i * 8 + rng.uniform(-3, 3); a = rng.choice([-1, 1]) * rng.uniform(.12, .75); t = (0 if a > 0 else math.pi) + (a if a > 0 else a); l = rng.uniform(16, 24); blade(P, x, 20 + rng.uniform(-1, 5), l, l * .24, -abs(a) * .5 if i % 2 else math.pi + abs(a) * .5, rng.uniform(.92, 1.16), tone=(58, 116, 120), hi=(142, 196, 178), wrap=240, ink=1.05)
    done[name] = P
def fern(P, x, y, l, turn, bend, lit):
    """a frond: a rib, and pinnae that grow short to its tip"""
    t = np.linspace(0, 1, 40); a = turn + bend * t ** 1.4; px = x + np.r_[0, np.cumsum(np.cos(a[1:]))] * l / 39; py = y + np.r_[0, np.cumsum(np.sin(a[1:]))] * l / 39
    for i in range(3, 39, 3):
        q = i / 39; m = l * .30 * math.sin(math.pi * min(1, .16 + q * .84)) ** .8 * (1 - .35 * q) + 2.2
        for s in (-1, 1): blade(P, px[i], py[i], m, 3.3 - 1.5 * q, a[i] + s * (1.12 - .35 * q), lit * (1.08 if s * math.copysign(1, math.cos(turn)) < 0 else .86), tone=(74, 124, 92), hi=(136, 186, 124), ink=.5, vein=False, bend=-s * .12)
    P.lay(INK5, P.line(np.c_[px, py], 2.4)); P.lay(np.array((128, 156, 104)) * lit, P.line(np.c_[px, py], 1.2))
if __name__ == '__main__':
    roof('roof', 124, 88, 230, 3); roof('roof-thin', 60, 26, 90, 5)
    # what lies under it, seen from the side: leaf under leaf, 240 x 240, repeats both ways, dark
    P = Pic(240, 240); P.lay((11, 23, 48), np.ones(P.x.shape)); rng = np.random.default_rng(8)
    for k in range(170):
        x, y, l, a = rng.uniform(0, 240), rng.uniform(0, 240), rng.uniform(26, 42), rng.uniform(0, 6.28); lit = .30 + .34 * k / 170
        for dy in (-240, 0, 240):
            if -46 < y + dy < 286: blade(P, x, y + dy, l, l * .24, a, lit, wrap=240, vein=k > 90, ink=.9)
    done['deep'] = P
    # a bunch that hangs, 84 x 124, for where the roof grows thin: its line at y 22 too
    P = Pic(84, 124); rng = np.random.default_rng(21)
    for k in range(64): f = k / 64; deep = rng.uniform(0, 1); blade(P, 42 + rng.normal(0, 13) * (1 - .5 * deep), 20 + deep * 66, rng.uniform(18, 27), 5.6, math.pi / 2 + rng.uniform(-.95, .95), (.42 + .5 * f) * (1.05 - .4 * deep), vein=f > .4, ink=1.)
    done['bunch'] = P
    # a fern, 130 x 96, its foot at 65, 94
    P = Pic(130, 96)
    for l, a, b, lit in ((58, -2.55, -.85, .78), (58, -.62, .85, .74), (72, -2.10, -.75, .92), (72, -1.05, .75, .88), (80, -1.72, -.42, 1.04), (76, -1.36, .5, 1.08), (40, -2.75, -.5, 1.0), (40, -.40, .5, .96)): fern(P, 65, 93, l, a, b, lit)
    done['fern'] = P
    # the net, 96 x 104, its string from 48, 0: a bag of knotted cord with nothing in it; and the bow that ties it, by itself (84 x 56, its knot at 42, 24)
    P = Pic(96, 104); X, Y = P.x - 48, P.y; prof = lambda k: 37 * np.clip(np.sin(np.clip((k - 12) / 90, 0, 1) ** .72 * math.pi), 0, 1) ** .8; r = prof(Y); inside = np.clip((r - np.abs(X)) * 2, 0, 1) * (Y > 14) * (Y < 101); P.lay((30, 44, 78), inside * .34)
    cord = lambda p, w=2., c=(196, 178, 140): (P.lay((44, 34, 38), P.line(p, w + 1.5)), P.lay(np.array(c) * 1., P.line(p, w)), P.on((238, 224, 190), P.line([(a - .35, b - .35) for a, b in p], w * .34) * .8))
    ks = np.linspace(14, 100, 50); n = 5
    for back in (True, False):
        for s in (-1, 1):
            for j in range(-n, n + 1):   # (cords that run slantwise round it: a mesh of diamonds; the ones behind darker)
                ph = j / n * math.pi; p = []
                for k in ks: a = ph + s * (k - 14) / 86 * 2.2; z = math.cos(a); p.append((48 + float(prof(k)) * math.sin(a), k, z))
                seg = []
                for q in p + [(0, 0, None)]:
                    if q[2] is not None and (q[2] < 0) == back: seg.append(q[:2])
                    else:
                        if len(seg) > 2: cord(seg, 1.5 if back else 1.9, (104, 100, 102) if back else (190, 170, 130))
                        seg = []
    cord([(48, 0), (48.4, 8), (48, 17)], 2.6); P.lay((44, 34, 38), P.poly([(42, 98), (54, 98), (52, 103.4), (44, 103.4)])); P.lay((190, 170, 130), P.poly([(43.4, 98.6), (52.6, 98.6), (51, 102.4), (45, 102.4)])); done['net'] = P
    P = Pic(92, 62); RED, LI, DK = np.array((206, 74, 78.)), np.array((246, 138, 126.)), np.array((132, 38, 54.)); Pk = (46, 24); dark = np.array((48, 16, 32.))
    for s in (-1, 1):   # (its two ends, with a swallow's tail; then the loops, each a ribbon seen from inside and outside)
        q = [(46 + s * 2, 26), (46 + s * 12, 38), (46 + s * 15, 56), (46 + s * 21, 51), (46 + s * 28, 54), (46 + s * 21, 36), (46 + s * 6, 23)]; P.lay(RED * .88, P.poly(q)); P.on(LI, P.poly([(46 + s * 4, 25), (46 + s * 16, 37), (46 + s * 21, 50), (46 + s * 24, 51), (46 + s * 18, 35)]) * .4); P.lay(dark, P.line(q + q[:1], 1.5))
    for s in (-1, 1):
        t = np.linspace(0, 1, 30); outer = [(46 + s * (2 + 42 * math.sin(math.pi * u) ** .8 * (1 if u < .5 else 1)), 24 - 21 * math.sin(math.pi * min(1, u * 1.15)) * (1 - u) * 1.55 + 13 * math.sin(math.pi * u) * u) for u in t]; P.lay(RED, P.poly(outer)); inner = [(46 + s * (13 + (abs(a - 46) - 2) * .60), 21.5 + (b - 21.5) * .52) for a, b in outer]; P.lay(DK, P.poly(inner)); P.on(LI, P.line([(46 + s * (6 + 32 * u), 17 - 11 * math.sin(math.pi * u * .8)) for u in np.linspace(.1, .85, 14)], 2.4, 2.) * .75); P.lay(dark, P.line(outer + outer[:1], 1.6)); P.lay(dark, P.line(inner + inner[:1], 1.1)); P.on(dark, P.line([(46 + s * 7, 23), (46 + s * 15, 19)], 1.) * .8); P.on(dark, P.line([(46 + s * 7, 26), (46 + s * 14, 28)], 1.) * .8)
    h = np.hypot((P.x - 46) / 6.6, (P.y - 24) / 7.4); P.lay(dark, np.clip((1.18 - h) * 8, 0, 1)); P.lay(RED * 1.06, np.clip((1 - h) * 8, 0, 1)); P.on(LI, np.exp(-(((P.x - 44) / 2.4) ** 2 + ((P.y - 21) / 2.6) ** 2)) * .9); done['bow'] = P
    ims = {}
    for n_, P in done.items():
        i = P.small(); i = i.resize((P.w * 2, P.h * 2), Image.LANCZOS) if n_ == 'deep' else i; ims[n_] = i; i.save(f'{out}/{n_}.png')
    W = 1100; x = y = row = 0; o = Image.new('RGBA', (W, 2400)); box = {}
    for n_, i in sorted(ims.items(), key=lambda q: -q[1].height):
        if x + i.width > W: x, y, row = 0, y + row + 4, 0
        o.paste(i, (x, y)); box[n_] = [x, y, i.width, i.height]; x += i.width + 4; row = max(row, i.height)
    o = o.crop((0, 0, W, y + row)); o.save(out + '/nightwood.webp', quality=88, method=6); print(o.size, os.path.getsize(out + '/nightwood.webp')); print(json.dumps(box)); b = Image.new('RGB', o.size, (22, 44, 92)); b.paste(o, (0, 0), o); b.save(out + '/_look.png')
