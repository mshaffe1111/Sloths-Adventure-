"""9-3's ROOF OF LEAVES (ART-W6, 12-27; w9-3-paint.md, part 2), $0, nothing generated: the leaf of World 9's tree (wood.py leafy), laid many times.
   python3 roof.py <repo> <out>   -> roof-low.png, roof-bough.png (its underside, that follows on itself after 552 px; the second with the bough an insect holds), roof-mass.png (what is over it, 276 x 276), roof-side.png (its end at the left, 276 px that follow on; the right one is its mirror), roof.json
Three dots a px. Its underside, the rule's line, lies 130 px down in the first two; over it dark and calm, light only at the rim, for the embers and the insect's leaf are the brightest things here"""
import sys, os, json; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w9-pepper'))
from wood import *
W, U, HI = 552, 130, 172; DARK = (19, 32, 26)
def leaves():
    o = []
    for l, w, d in ((44, 9, .62), (38, 8, .50), (50, 10, .40), (34, 7.5, .80)): P = Pic(60, 34); leafy(P, 5, 17, l, w, 0, light=1.); a = np.asarray(P.small()).astype(np.float32); a[..., :3] = a[..., :3] * d * np.array((.86, .92, .74)); o.append(Image.fromarray(a.astype(np.uint8), 'RGBA'))
    return o
LV = leaves(); dim = lambda q, k, c: Image.merge('RGBA', [b.point(lambda v, m=m: int(v * k + m)) for b, m in zip(q.split()[:3], c)] + [q.split()[3]]); D = [dim(q, .30, (12, 20, 17)) for q in LV]; D2 = [dim(q, .16, (16, 27, 22)) for q in LV]
def put(C, im, x, y, k, turn, px=0, py=0):
    """its stalk at x, y (px); laid again a whole length on, at every side that follows on"""
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); ax, ay = 15 * k, 51 * k; n = im.rotate(-turn, Image.BICUBIC, expand=True); a = math.radians(turn); dx, dy = ax - im.width / 2, ay - im.height / 2; ox, oy = n.width / 2 + dx * math.cos(a) - dy * math.sin(a), n.height / 2 + dx * math.sin(a) + dy * math.cos(a)
    for sx in ((-px, 0, px) if px else (0,)):
        for sy in ((-py, 0, py) if py else (0,)):
            X, Y = round((x + sx) * K - ox), round((y + sy) * K - oy); a_, b_ = max(0, X), max(0, Y); c, d = min(C.width, X + n.width), min(C.height, Y + n.height)
            if c > a_ and d > b_: C.alpha_composite(n.crop((a_ - X, b_ - Y, c - X, d - Y)), (a_, b_))
def bough():
    P = Pic(W, 44); X, Y = P.x, P.y; t = 2 * math.pi * X / W; m = 22 + 2.2 * np.sin(2 * t) + 1.1 * np.sin(5 * t + 1); h = 8.6 + .9 * np.sin(3 * t + 2); u = (Y - m) / h; r = (70 + (len(BARK) / 2 - 140) * (1 - np.abs(2 * np.mod(X / W, 1) - 1))).astype(np.float32); g = cv2.remap(BARK, ((np.clip(u, -1, 1) * .5 + .5) * 158).astype(np.float32), r, cv2.INTER_LINEAR); d = (1 - np.abs(u)) * h; P.lay((20, 17, 16), np.clip(d * 3 + 5.2, 0, 1)); P.lay(np.clip(np.array((88, 73, 58.)) * (1.04 - .36 * u)[..., None] + g * .9, 0, 255), np.clip(d * 3 + .5, 0, 1)); return P.small()
def under(wood):
    r = np.random.default_rng(5 + wood); C = Image.new('RGBA', (W * K, HI * K)); a = np.zeros((HI * K, W * K, 4), np.uint8); a[..., :3] = DARK; a[: (U - 26) * K, :, 3] = 255; C = Image.fromarray(a, 'RGBA')
    for _ in range(150): y = r.uniform(-20, U - 40); put(C, (D if y > 34 else D2)[r.integers(0, 4)], r.uniform(0, W), y, r.uniform(.8, 1.35), r.uniform(30, 150), px=W)
    for up, step, tone, lo, hi in ((42, 9.2, 2, .85, 1.25), (24, 7.6, 1, .8, 1.2), (12 if wood else 15, 8.4, 0, .7, 1.05)):
        n = round(W / step); x = (np.arange(n) + r.uniform(-.4, .4, n)) * W / n; r.shuffle(x); [put(C, LV[tone if r.random() > .14 or tone else 3], q, U - 16 - up + r.uniform(-8, 8), r.uniform(lo, hi), r.uniform(38, 142), px=W) for q in x]
    if wood:
        C.alpha_composite(bough(), (0, (U - 6 - 22) * K))
        for x in np.arange(6, W, 27): put(C, LV[0], x + r.uniform(-8, 8), U - 25 + r.uniform(-4, 3), r.uniform(.45, .62), r.uniform(50, 130), px=W)
    else:
        for x in np.arange(4, W, 19): put(C, LV[3 if r.random() < .3 else 0], x + r.uniform(-7, 7), U - 19 + r.uniform(-7, 4), r.uniform(.6, .92), r.uniform(46, 134), px=W)
    f = np.asarray(C).copy(); f[..., 3] = (f[..., 3] * np.clip(np.arange(HI * K) / (62. * K), 0, 1)[:, None] ** 1.3).astype(np.uint8); return Image.fromarray(f, 'RGBA')   # (its top melts into the mass)
def mass():
    r = np.random.default_rng(9); C = Image.new('RGBA', (276 * K, 276 * K), (*DARK, 255)); [put(C, D2[r.integers(0, 4)], r.uniform(0, 276), r.uniform(0, 276), r.uniform(.9, 1.5), r.uniform(20, 160), 276, 276) for _ in range(230)]; return C
def side():
    """its end: 40 px of it lie over the mass, the leaves of its rim stand 44 px out over the rule's line"""
    r = np.random.default_rng(12); C = Image.new('RGBA', (110 * K, 276 * K)); a = np.zeros((276 * K, 110 * K, 4), np.uint8); a[..., :3] = DARK; a[:, 62 * K:, 3] = 255; C = Image.fromarray(a, 'RGBA')
    for x, step, tone, k in ((74, 9, 2, 1.1), (62, 8.6, 1, 1.05), (52, 9.4, 0, .95)): n = round(276 / step); y = (np.arange(n) + r.uniform(-.4, .4, n)) * 276 / n; r.shuffle(y); [put(C, LV[tone], x + r.uniform(-6, 6), q, k * r.uniform(.8, 1.15), r.uniform(112, 196), 0, 276) for q in y]
    [put(C, D[r.integers(0, 4)], r.uniform(76, 112), r.uniform(0, 276), r.uniform(.8, 1.2), r.uniform(60, 170), 0, 276) for _ in range(46)]; f = np.asarray(C).copy(); f[..., 3] = (f[..., 3] * np.clip((108 * K - np.arange(110 * K)) / (14. * K), 0, 1)[None]).astype(np.uint8); return Image.fromarray(f, 'RGBA')
def corner():
    """where its end and its underside meet, round: the rule's corner lies at 62, 130"""
    r = np.random.default_rng(21); yy, xx = np.mgrid[0:HI * K, 0:216 * K] / K; cx, cy, R = 156., 34., 96.; a = np.zeros((HI * K, 216 * K, 4), np.uint8); a[..., :3] = DARK; q = np.where(xx > cx, yy < cy + R - 14, np.where(yy < cy, xx > cx - R + 8, np.hypot(xx - cx, yy - cy) < R - 8)); a[..., 3] = q * 255; C = Image.fromarray(a, 'RGBA')
    [put(C, D2[r.integers(0, 4)], cx - r.uniform(-60, 62), r.uniform(-10, cy + 62), r.uniform(.9, 1.4), r.uniform(20, 160)) for _ in range(70)]
    rag = lambda t: 7 * math.sin(t * 7 + 1) + 4.5 * math.sin(t * 13)   # (in and out: no ruler)
    for rr, tone, k in ((R - 30, 2, 1.12), (R - 17, 1, 1.05), (R - 7, 0, .92)):
        L = [(cx - rr, y, 180 - 14) for y in np.arange(-6, cy, 8.6)] if False else [(cx - rr, y, 166) for y in np.arange(-6, cy, 8.6)] + [(cx - (rr + rag(t)) * math.cos(t), cy + (rr + rag(t) * min(1, (1.57 - t) * 2)) * math.sin(t), 180 - math.degrees(t) * 1.02 - 8) for t in np.arange(.08, 1.57, 8.4 / rr)] + [(x, cy + rr, 90) for x in np.arange(cx + 4, 204, 8.6)]; r.shuffle(L); [put(C, LV[tone if r.random() > .14 or tone else 3], x + r.uniform(-5, 5), y + r.uniform(-5, 5), k * r.uniform(.82, 1.14), t + r.uniform(-32, 32)) for x, y, t in L]
    f = np.asarray(C).copy(); f[..., 3] = (f[..., 3] * np.clip((212 - xx) / 14, 0, 1) * np.clip((yy - 0) / 16, 0, 1)).astype(np.uint8); return Image.fromarray(f, 'RGBA')
def clump(seed, w=150, h=164):
    """a bunch of leaves that stands out of the wall at its left end: round, its leaves out from its middle; its middle at 88, 82"""
    r = np.random.default_rng(seed); yy, xx = np.mgrid[0:h * K, 0:w * K] / K; cx, cy = 88, 82; a = np.zeros((h * K, w * K, 4), np.uint8); a[..., :3] = DARK; a[..., 3] = np.where(np.hypot((xx - cx - 12) / 46, (yy - cy) / 40) < 1, 255, 0); C = Image.fromarray(a, 'RGBA'); [put(C, D2[r.integers(0, 4)], cx + r.uniform(-14, 40), cy + r.uniform(-32, 32), r.uniform(.7, 1.), r.uniform(40, 150)) for _ in range(16)]
    for rr, n, tone, k in ((10, 9, 2, 1.1), (24, 15, 2, 1.05), (34, 17, 1, 1.), (43, 19, 0, .84)):
        L = np.linspace(84, 276, n) + r.uniform(-7, 7, n); r.shuffle(L); [put(C, LV[tone if r.random() > .16 or tone else 3], cx + (rr + r.uniform(-6, 6)) * 1.02 * math.cos(math.radians(t)) , cy + (rr + r.uniform(-6, 6)) * .82 * math.sin(math.radians(t)), k * r.uniform(.8, 1.12), t * .82 + 90 * .18 + r.uniform(-20, 20)) for t in L]
    yy, xx = np.mgrid[0:h * K, 0:w * K] / K; f = np.asarray(C).copy(); f[..., 3] = (f[..., 3] * np.clip((136 - xx) / 34, 0, 1)).astype(np.uint8); return Image.fromarray(f, 'RGBA')
def spray(seed, w=204, h=104):
    """a bough that looks out of the leaves to the left, thin at its end, with leaves of its own: out of the wall at 182, 52"""
    r = np.random.default_rng(seed); P = Pic(w, h); P.x = P.x - 14; q = smooth(np.array(((186, 54, 6.4), (140, 50 + r.uniform(-4, 4), 5.4), (96, 42, 4.), (54, 44 + r.uniform(-5, 5), 2.4), (30, 36, 1.4))), 160); f = smooth(np.array(((110, 45, 3.6), (84, 58, 2.6), (64, 74, 1.4))), 60); D = np.max(np.stack([b - np.hypot(P.x - x, P.y - y) for x, y, b in np.r_[q, f]]), 0); P.lay((20, 17, 16), np.clip(D * 3 + 5, 0, 1)); g = nd.gaussian_filter(D, 2.); g = np.gradient(g, axis=0); P.lay(np.array((104, 84, 64.)) * (1 + 1.6 * np.clip(g, -.2, .2))[..., None], np.clip(D * 3 + .5, 0, 1)); C = P.small().convert('RGBA')
    for (x, y, t) in [(32, 36, 176), (40, 38, 222), (44, 40, 142), (60, 43, 236), (62, 44, 116), (80, 42, 250), (66, 74, 128), (70, 70, 178), (78, 62, 84), (98, 44, 262), (104, 46, 100), (124, 47, 244), (128, 50, 92)]: put(C, LV[0 if r.random() > .3 else 3 if r.random() < .5 else 1], x + 14, y, r.uniform(.56, .86), t + r.uniform(-12, 12))
    return C
def deep():
    """what lies under the bright edge of the fire: its layers go on down, each darker, in the way of the ones above; slabs of crust with a glowing rim swim in it. 552 x 340, it follows on itself sideways; the second only the light that moves over it. One dot a px"""
    r = np.random.default_rng(31); h = 340; y = np.arange(h)[:, None] / h; x = np.arange(W)[None] / W * 2 * math.pi
    def field(sx, sy, seed): n = nd.gaussian_filter(np.random.default_rng(seed).normal(0, 1, (h * 2, W * 2)), (sy * 2, sx * 2), mode=('nearest', 'wrap')); return cv2.resize((n / n.std()).astype(np.float32), (W, h), interpolation=cv2.INTER_AREA)
    f = field(26, 4.6, 1) + .55 * field(12, 2.6, 2); f /= f.std(); lay = lambda a, b, t: np.array(a, float) * (1 - t) + np.array(b, float) * t; st = lambda v, s=.09: np.clip(v / s + .5, 0, 1)[..., None]; t = np.clip(y * 1.12, 0, 1)[..., None]; o = lay((122, 22, 26), (66, 11, 20), np.clip(t ** .8, 0, 1)) * np.ones((h, W, 1)); fade = np.clip(np.arange(h) / 16, 0, 1)[:, None, None]
    for lim, a, b in ((.30, (150, 32, 24), (84, 14, 22)), (.86, (184, 48, 24), (104, 18, 24)), (1.42, (222, 78, 30), (132, 26, 26))): m = st(f - lim - .5 * y) * fade; o = o * (1 - m) + lay(a, b, t) * m
    g = field(30, 7.5, 5); m = st(g - 1.05); rim = st(.16 - np.abs(g - 1.05), .12) * fade; o = o * (1 - m * fade) + lay((74, 14, 20), (40, 8, 16), t) * m * fade; o = o * (1 - rim * .85) + lay((236, 96, 36), (120, 24, 26), t ** .7) * rim * .85; low = st(g - 1.5) * fade; o = o * (1 - low) + lay((92, 20, 24), (52, 10, 18), t) * low
    a = np.dstack([o, np.full((h, W), 255.)]); k = field(34, 3.2, 8); l = np.clip((k - 1.25) / .5, 0, 1) * np.clip(np.arange(h) / 30, 0, 1)[:, None] * (1 - np.clip(y * 1.05, 0, 1)) ** 1.1; b = np.dstack([np.full((h, W), 255.), np.full((h, W), 132.), np.full((h, W), 52.), l * 150]); return [Image.fromarray(np.clip(q, 0, 255).astype(np.uint8), 'RGBA') for q in (a, b)]
def stick():
    """the bough's own end, that looks out of the roof's round end: broken off, 190 px; from 52 on it lies as the bough does at the start of its length"""
    b = np.asarray(bough()).astype(np.float32); q = np.concatenate([b[:, -52 * K:], b[:, :138 * K]], 1).copy(); y, x = np.mgrid[0:q.shape[0], 0:q.shape[1]] / K; e = x - 9 - 4.4 * np.sin(y * .52 + 2) - 1.9 * np.sin(y * 1.05 + 1); a = q[..., 3] / 255; q[..., :3] = np.where((e < 7)[..., None], np.array((176, 146, 108)) * (1.1 - .012 * (y[..., None] - 12)), q[..., :3]); ink = np.clip(2.2 - np.abs(e), 0, 1); q[..., :3] = q[..., :3] * (1 - ink[..., None]) + np.array((20, 17, 16)) * ink[..., None]; q[..., 3] = a * np.clip(e * 3 + 1.5, 0, 1) * np.clip((190 - x) / 10, 0, 1) * 255; return Image.fromarray(np.clip(q, 0, 255).astype(np.uint8), 'RGBA')
if __name__ == '__main__':
    ims = {'roof-low': under(0), 'roof-bough': under(1), 'roof-mass': mass(), 'roof-side': side(), 'roof-corner': corner(), 'roof-wood': stick(), 'roof-stick': bough(), 'roof-clump-0': clump(3), 'roof-clump-1': clump(8), 'roof-spray-0': spray(4), 'roof-spray-1': spray(9), **dict(zip(('deep-0', 'deep-1'), deep()))}; [i.save(f'{out}/{n}.png') for n, i in ims.items()]; json.dump({'roof-low': (0, U), 'roof-bough': (0, U), 'roof-mass': (0, 0), 'roof-side': (62, 0), 'roof-corner': (62, U), 'roof-wood': (52, 28), 'roof-stick': (0, 22), 'roof-clump-0': (88, 82), 'roof-clump-1': (88, 82), 'roof-spray-0': (182, 52), 'roof-spray-1': (182, 52), 'deep-0': (0, 0), 'deep-1': (0, 0)}, open(out + '/roof.json', 'w'))
    V = Image.new('RGBA', (900 * K, 400 * K), (190, 200, 130, 255)); M = Image.new('RGBA', (820 * K, (276 - 26) * K)); [M.paste(ims['roof-mass'], (276 * K * i, 0)) for i in range(3)]; V.alpha_composite(M, (80 * K, 0))
    for i, n in enumerate(('roof-low', 'roof-bough')): q = ims[n].crop((0, 0, min(552, 820 - 552 * i) * K, HI * K)); V.alpha_composite(q, ((80 + 552 * i) * K, 146 * K))
    V.alpha_composite(ims['roof-side'].crop((0, 0, 110 * K, 190 * K)), (18 * K, 0)); V.alpha_composite(ims['roof-corner'], (18 * K, 146 * K)); V.convert('RGB').resize((1800, 800), Image.LANCZOS).save(out + '/_roof.png')
