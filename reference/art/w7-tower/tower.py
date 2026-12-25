"""7-8's TOWER ITSELF (ENG-W6LEAF, 12-24; after ART-W6's sculpt.py, sides.py and ways.py): python3 tower.py <out dir> [name ...]   -> <name>.png, two px a px of the game
Two sides at one glance: OUTSIDE the evening lies warm on it, INSIDE it is cold and dark, and lamps burn. $0: every stone is carved out of World 7's own wall paint.
`wall` the thick wall between them, 40 x 720, over and over, warm on its left and cold on its right; `side` the outer wall, 24 x 720; `post` 14 x 720, the slender pillar on the outer side;
`backA`, `backB` the wall behind the inside, 300 x 800, over and over by turns, A with a lamp's light on it; `ledgeW0..1`, `ledgeC0..1` floors, 320 x 24 (moss hangs lower), cut to any length: its two ends and what lies between;
`sill`, `lintel` where the thick wall stops at a window; `groundW`, `groundC` what it stands on, 320 x 340; `lamp` the bowl; `arch`, `leaf` the last door."""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); [sys.path.insert(0, os.path.join(HERE, q)) for q in ('../w7-hall', '../w7-paint')]
import friends as FR
from friends import *
from multiprocessing import Pool
import sides
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/tower'; K = 2
def stones(a):
    """one stone of a wall, carved by itself: (x, y, w, h, seed, how much light)"""
    x, y, w, h, seed, tone, warm, cut = a; r = np.random.default_rng(seed); o = Sheet(-8, -8, math.ceil(w) + 16, math.ceil(h) + 16, seed); c = min(8., w * .16); j = lambda q=1.8: r.uniform(-q, q); L, R, T, B = 1.1, w - 1.1, 1.1, h - 1.1
    p = f'M{L + c} {T + j(.8)} C{w * .3} {T + j()} {w * .7} {T + j()} {R - c} {T + j(.8)} C{R - 1} {T + .5} {R} {T + 2} {R + j(.7)} {T + c} C{R + j()} {h * .4} {R + j()} {h * .7} {R + j(.7)} {B - c} C{R} {B - 2} {R - 2} {B} {R - c} {B + j(.8)} C{w * .7} {B + j()} {w * .3} {B + j()} {L + c} {B + j(.8)} C{L + 1} {B} {L} {B - 2} {L + j(.7)} {B - c} C{L + j()} {h * .7} {L + j()} {h * .4} {L + j(.7)} {T + c} C{L} {T + 2} {L + 2} {T} {L + c} {T + j(.8)} Z'
    chips = [(r.choice((L, R)), r.uniform(8, h - 8), r.uniform(2.4, 5))] if r.random() < .3 else []; m = o.mask(p, .55, chips); cuts = []
    if cut and r.random() < cut:  # (every crack its own: from any side, its own turns, its own length; ART-W6: the same zigzag five times in one picture)
        side_ = r.integers(0, 4); x_, y_ = ((r.uniform(.2, .8) * w, -2), (r.uniform(.2, .8) * w, h + 2), (-2, r.uniform(.2, .8) * h), (w + 2, r.uniform(.2, .8) * h))[side_]; t_ = (math.pi / 2, -math.pi / 2, 0., math.pi)[side_] + r.uniform(-.5, .5); d_ = f'M{x_:.1f} {y_:.1f}'
        for _ in range(r.integers(2, 6)): t_ += r.uniform(-.95, .95); l_ = r.uniform(5, 14); x_ += math.cos(t_) * l_; y_ += math.sin(t_) * l_; d_ += f' L{x_:.1f} {y_:.1f}'
        cuts.append((o.groove(d_, r.uniform(1.2, 1.8), .5), 3.4))
    t = tone * r.uniform(.86, 1.1); base = np.array(((118, 112, 99), (112, 110, 104), (124, 114, 97))[r.integers(0, 3)]) * t
    carve(o, m, dome(o, m, 9, 12, 1.), tuple(base), seed, cuts=cuts, planes=.95, line=1.1, grain=1.35, edge=3.8, soft=1., **{**WARM, 'light': (-.6, -.62, .52)}); return x - 8, y - 8, o.rgb.astype(np.float32), o.a
def down(rgb, a): q = cv2.resize(np.dstack([rgb * a[..., None], a]), (rgb.shape[1] * K // S, rgb.shape[0] * K // S), interpolation=cv2.INTER_AREA); return q[..., :3], q[..., 3]
def lay(C, x, y, pre, a, wrap=True):
    """onto a sheet that goes on over and over from top to bottom"""
    H = C.shape[0]; X, Y = round(x * K), round(y * K); h, w = a.shape; x0, x1 = max(0, X), min(C.shape[1], X + w)
    if x1 <= x0: return
    for i in range(h):
        t = Y + i
        if not wrap and not 0 <= t < H: continue
        t %= H; k = a[i, x0 - X:x1 - X, None]; C[t, x0:x1] = C[t, x0:x1] * (1 - k) + pre[i, x0 - X:x1 - X]
def courses(W, H, seed, tall, split, tone=1., warm=0, cut=.2, ground=(24, 21, 21)):
    """a wall W x H of stones, carved four at a time, its last course ending where the first begins"""
    r = np.random.default_rng(seed); ys = [0.]
    while H - ys[-1] > tall[1] * 1.5: ys.append(ys[-1] + r.uniform(*tall))
    ys.append(float(H)); todo = []
    for i, (a, b) in enumerate(zip(ys, ys[1:])):
        xs = split(i, r)
        for k, (p, q) in enumerate(zip(xs, xs[1:])): todo.append((p, a, q - p, b - a, seed * 100 + i * 9 + k, tone, warm, cut))
    with Pool(4) as pool: L = pool.map(stones, todo)
    C = np.ones((H * K, W * K, 3), np.float32) * np.array(ground, np.float32)
    for x, y, rgb, a in L: lay(C, x, y, *down(rgb, a))
    return C, ys, todo
def grid(C): gy, gx = np.mgrid[0:C.shape[0], 0:C.shape[1]].astype(np.float32); return gx / K, gy / K
def moss(C, x0, x1, y, seed, size=.6, drop=1.): w = x1 - x0; o = Sheet(0, -20, math.ceil(w) + 8, 90, seed); hang(o, [(4 + w * u, np.random.default_rng(seed + i).uniform(-1, 2)) for i, u in enumerate(np.linspace(0, 1, 5))], seed, size, drop, 3.); lay(C, x0 - 4, y - 20, *down(o.rgb, o.a))
def save(name, C, a=None):
    q = np.clip(C, 0, 255); q = np.dstack([q, np.clip(a, 0, 1) * 255]) if a is not None else q; im = Image.fromarray(q.astype(np.uint8)); im.save(f'{OUT}/{name}.png'); print(name, im.size, flush=True)
def hexes(*c): return np.array([[int(q[i:i + 2], 16) for i in (1, 3, 5)] for q in c], np.float32)
# (SCOUT-W6's sunset for 7-8, w7sunset: stone in shadow is plum, never gray; a lit edge #f0a070; the rooms inside #1a0f26 to #2a1a38)
SUN = (np.array((0, .16, .36, .58, .8, 1.), np.float32), hexes('#1c0c20', '#33182e', '#6a3444', '#b36250', '#f0a070', '#ffd6a4')); ROOM = (np.array((0, .16, .36, .58, .8, 1.), np.float32), hexes('#120a1c', '#1f1430', '#3a2c54', '#685a8c', '#a396c4', '#d9d0ee'))
def tone(C, ramp, keep=.3, gain=1.):
    """its light laid out in the hour's own colours; a little of its own colour stays, and moss stays moss"""
    lum = np.clip((C @ np.array((.3, .59, .11), np.float32)) / 255 * gain, 0, 1); G = np.dstack([np.interp(lum, ramp[0], ramp[1][:, i]) for i in range(3)]).astype(np.float32)
    own = C / np.maximum(lum[..., None] * 255, 8) * (G @ np.array((.3, .59, .11), np.float32))[..., None]; g = C[..., 1] - (C[..., 0] * .55 + C[..., 2] * .45); green = smooth(7, 20, cv2.GaussianBlur(g, (0, 0), .8))[..., None]
    return lerp(lerp(G, own, keep), own * (np.array((1.06, 1.0, .8), np.float32) if ramp is SUN else np.array((.9, 1., 1.02), np.float32)), green * .72)
def grade(C, warm, gain=1.5):
    """the evening on it (1) or the cold inside (0), and what lies between"""
    if np.ndim(warm): warm = np.asarray(warm, np.float32)[..., None]; return tone(C, ROOM, gain=gain) * (1 - warm) + tone(C, SUN, gain=gain) * warm
    return tone(C, SUN if warm > .5 else ROOM, gain=gain)
FN = {}
def part(f): FN[f.__name__] = f; return f
@part
def wall():
    C, ys, _ = courses(40, 720, 61, (44, 66), lambda i, r: [0, 40] if i % 3 != 1 else [0, r.uniform(15, 25), 40], cut=.24); [moss(C, a, b, ys[i], 610 + i, .5, .8) for i, a, b in ((2, 0, 17), (6, 0, 22), (9, 2, 15))]
    gx, gy = grid(C); w = smooth(30, 10, gx); C = grade(C, w); C *= (1 + .16 * smooth(5, 0, gx) - .22 * smooth(17, 25, gx) * smooth(40, 26, gx))[..., None]; save('wall', C)
@part
def side():
    C, ys, _ = courses(24, 720, 67, (40, 62), lambda i, r: [0, 24]); gx, gy = grid(C); C = grade(C, smooth(10, 19, gx) * .8) * (1 - .2 * smooth(8, 0, gx))[..., None]; save('side', C)
@part
def post():
    # (drums of a slender pillar, round: light on its left, a dark right)
    C, ys, _ = courses(14, 720, 71, (30, 44), lambda i, r: [0, 14], cut=0); gx, gy = grid(C); C = grade(C, 1.) * (1.12 - .62 * smooth(4, 14, gx))[..., None]; save('post', C); C = lerp(C, np.array((58, 26, 50.), np.float32), .62); save('postFar', C[:400])
def back(name, seed, lamp):
    W, H = 300, 800
    def split(i, r):
        q = [-r.uniform(20, 90)]
        while q[-1] < W: q.append(q[-1] + r.uniform(88, 150))
        return q
    C, ys, todo = courses(W, H, seed, (62, 92), split, .92); r = np.random.default_rng(seed)
    for i, (x, y, w, h, *_) in enumerate(todo):
        if r.random() < .26: a = max(4, x + r.uniform(.05, .4) * w); b = min(W - 4, a + r.uniform(34, 80)); b - a > 20 and moss(C, a, b, y, seed + i, r.uniform(.6, .9), r.uniform(.8, 1.4))
    gx, gy = grid(C); warm = tone(C, SUN, .4, 1.45); C = grade(C, 0., 1.); L = .5 + .05 * np.sin(gy / H * TAU + seed) + .2 * np.exp(-(gx / 46) ** 2)
    C = lerp(np.array((24, 15, 36.), np.float32), C, L[..., None])
    if lamp:
        # (a lamp's light on the stones round it: warm, soon out)
        d = np.hypot(gx - lamp[0], (gy - lamp[1]) * .92); q = np.exp(-(d / 70) ** 1.45); C = lerp(C, warm * .9 + np.array((26, 12, 2.), np.float32), (q * .74)[..., None])
    save(name, C)
part(lambda: None); FN.pop('<lambda>'); FN['backA'] = lambda: back('backA', 83, (214, 236)); FN['backB'] = lambda: back('backB', 89, None)
def ledge(name, W, seed, warm, old=False):
    """a floor of flags, W long and 24 thick: its top flat, worn and lit from end to end, its front in the shade; every length a stone of its own"""
    H = 24; r = np.random.default_rng(seed); o = Sheet(-6, -6, W + 12, 48, seed); chips = [(r.uniform(12, W - 12), H, r.uniform(2.6, 4.4)) for _ in range(1 + W // 120)] + [(-.6 if r.random() < .5 else W + .6, r.uniform(15, 21), 3)]
    m = o.mask(f'M1.4 0 L{W - 1.4} 0 C{W + .6} 1 {W + .4} {H - 2} {W - 1.6} {H - .4} L1.6 {H - .4} C-.4 {H - 2} -.6 1 1.4 0 Z', .3, chips); cuts = []; n = max(1, round(W / 78)); xs = [W * (k + r.uniform(-.14, .14)) / n for k in range(1, n)]
    for x in xs: cuts.append((o.groove(f'M{x:.1f} -1 L{x + r.uniform(-1.5, 1.5):.1f} 12 L{x + r.uniform(-1.5, 1.5):.1f} 25', 1.9, .25, False), 3.6))
    for a, b in zip([0, *xs], [*xs, W]):
        if r.random() < .5: x = r.uniform(a + (b - a) * .25, b - (b - a) * .25); q = r.choice((-1, 1)); cuts.append((o.groove(f'M{x:.1f} 7 L{x + 2 * q:.1f} 11 L{x + r.uniform(4, 8) * q:.1f} 13.5 L{x + r.uniform(6, 13) * q:.1f} {r.uniform(17, 25):.1f}', 1.1, .5), 2.6))  # (never bent back on itself: that is an arrow)
    carve(o, m, dome(o, m, 6, 8, .8), (128, 121, 106), seed, cuts=cuts, planes=.5, line=1.3, grain=1.2, edge=2.6, soft=.7, **WARM)
    y = 4.9 + o.noise(11, seed + 3) * .6; t = m * smooth(y + .6, y - .4, o.gy); o.over(np.array((216, 208, 188.), np.float32) * (.7 + .3 * skin(o, seed + 1)), t * .97); paint(o, smooth(y + 2.8, y + .8, o.gy) * smooth(y - .2, y + .6, o.gy) * m, (30, 25, 24), .55); paint(o, smooth(12, 24, o.gy) * m, (24, 20, 22), .4)
    for x in xs: paint(o, o.groove(f'M{x:.1f} -1 L{x:.1f} 5.6', 1.1, .1, False) * m, (52, 44, 40), .8)
    for k in range(max(1, W // 70) if warm else (r.random() < .5) + W // 200):
        a = r.uniform(3, max(4, W - 34)); w = min(W - 3 - a, r.uniform(18, 40)); hang(o, [(a, 21.8), (a + w * .5, 22.6), (a + w, 22)], seed + 20 + k, r.uniform(.38, .54), r.uniform(.55, .95), 1.)
    if warm and r.random() < .75: a = r.uniform(3, max(4, W - 30)); hang(o, [(a, 1.8), (a + 9, 1.3), (a + min(W - 3 - a, 20), 1.8)], seed + 40, .3, .45, 1.4)
    C, a = down(o.rgb, o.a); C = grade(C / np.maximum(a, .004)[..., None], 1. if warm else 0., 1.18 if warm else 1.)
    if old: gx, gy = grid(C); C = C * (.74 - .1 * smooth(4, 20, gy - 6))[..., None]  # (steps nobody needs: as dark as the wall behind, no light edge that calls him)
    elif not warm: gx, gy = grid(C); C = lerp(C, hexes('#e4e2f0')[0] * (.86 + .14 * np.clip(C.mean(-1, keepdims=True) / 190, 0, 1.1)), (smooth(4.5, 3.4, gy - 6) * .92)[..., None])  # (cool white-gray along its top: away from his own light it was lost in the wall, ART-W6)
    save(name, C, a)
LONG_W = (60, 70, 80, 82, 85, 88, 90, 95, 98, 100, 115, 150, 210, 225, 300); LONG_C = (50, 55, 60, 65, 70, 75, 80, 85, 88, 90, 120, 135, 150, 165, 170, 300); TWICE = {70, 80, 150, 225, 120, 300}
for side_, L_ in (('W', LONG_W), ('C', LONG_C)):
    for w_ in L_:
        for v_ in range(2 if w_ in TWICE else 1): FN[f'{side_}{w_}{"ab"[v_]}'] = lambda n=f'{side_}{w_}{"ab"[v_]}', w=w_, q=1000 * (side_ == 'C') + w_ * 2 + v_, s=side_: ledge(n, w, q, s == 'W')
for v_ in 'ab': FN['C52' + v_] = lambda n='C52' + v_, q=3100 + ord(v_): ledge(n, 52, q, False, True)  # (the old steps in the last shaft: nobody needs them, plain and forgotten; DIRECT-56)
def one(n): FN[n]()
def flat(name, W, H, seed, mix, top=4.6, hangs=0):
    """a broad stone: where the thick wall stops (its sill, its lintel)"""
    o = Sheet(-6, -6, W + 12, H + 26, seed); m = o.mask(f'M2 0 L{W - 2} 0 C{W + .4} 1 {W + .4} {H - 2} {W - 2} {H - .4} L2 {H - .4} C-.4 {H - 2} -.4 1 2 0 Z', .35, [(W, H * .7, 2.6)]); carve(o, m, dome(o, m, 5, 6, .8), (128, 121, 106), seed, planes=.5, line=1.35, grain=1.2, edge=2.6, soft=.7, **WARM)
    y = top + o.noise(9, seed + 3) * .5; t = m * smooth(y + .6, y - .4, o.gy); top and o.over(np.array((216, 208, 188.), np.float32) * (.7 + .3 * skin(o, seed + 1)), t * .97); paint(o, smooth(H * .5, H, o.gy) * m, (24, 20, 22), .4)
    for k in range(hangs): a = 2 + k * W * .5; hang(o, [(a, H - 1.6), (a + 8, H - .8), (a + W * .36, H - 1.4)], seed + 9 + k, .42, .8, 1.)
    C, a = down(o.rgb, o.a); C = C / np.maximum(a, .004)[..., None]; gx, _ = grid(C); C = grade(C, smooth(W * .72 + 6, W * .3 + 6, gx) if mix is None else mix, 1.12); save(name, C, a)
FN['sill'] = lambda: flat('sill', 46, 13, 201, None); FN['cap'] = lambda: flat('cap', 30, 13, 207, 0.); FN['lintel'] = lambda: flat('lintel', 46, 15, 203, None, 0, 2)
def ground(name, seed, warm):
    """what the tower stands on, over and over sideways: flags on top, great stones under them, soon out in the dark"""
    W, H = 320, 340; r = np.random.default_rng(seed); ys = [0, 30, 92, 160, 236, 340]; todo = []
    for i, (a, b) in enumerate(zip(ys, ys[1:])):
        n = (4, 3, 2, 3, 2)[i]; off = r.uniform(0, W / n); xs = [off + W * k / n + r.uniform(-12, 12) for k in range(n)]
        for k, p in enumerate(xs): q = xs[(k + 1) % n] + (W if k == n - 1 else 0); todo.append((p, a, q - p, b - a, seed * 100 + i * 9 + k, 1.05 if not i else .92, 0, .22 if i > 1 else 0))
    with Pool(4) as pool: L = pool.map(stones, todo)
    C = np.ones((H * K, W * K, 3), np.float32) * np.array((24, 21, 21), np.float32)
    for x, y, rgb, a in L:
        for d in (-W, 0, W): lay(C, x + d, y, *down(rgb, a), wrap=False)
    gx, gy = grid(C); e = 5 + np.interp(gx[0], np.linspace(0, W, 41), np.r_[(z := np.random.default_rng(5).normal(0, .5, 40)), z[0]])[None, :]; lit = smooth(e + .5, e - .5, gy)[..., None]
    def light(warm):
        Q = grade(C, 1. if warm else 0., 1.2); Q = lerp(Q, (hexes('#f7c79a')[0] if warm else hexes('#b4a8d2')[0]) * (.8 + .25 * (C.mean(-1, keepdims=True) / 255)), lit * .9); Q = lerp(Q, Q * .45, (smooth(e, e + .6, gy) * smooth(e + 3., e + 1, gy))[..., None])
        return lerp(Q, hexes('#1a0d1e')[0] if warm else hexes('#120b1c')[0], (smooth(20, 270, gy) * .93)[..., None])
    A, B = light(True), light(False); save('groundW', A); save('groundC', B); u = np.arange(120 * K) / K
    for name, at, one, two in (('groundJ', 0, A, B), ('groundK', 364, B, A)): x = ((u + at - 60) % W * K).astype(int); t = smooth(12, 108, u)[None, :, None]; save(name, one[:, x] * (1 - t) + two[:, x] * t)
FN['ground'] = lambda: ground('ground', 211, True)
def crown():
    """where the inside stops, up at the top: broken stones, and the sky over them; 300 long, 80 high, (0, 0) its left end at the wall's top"""
    o = Sheet(0, -70, 300, 90, 291); r = np.random.default_rng(291); x = -14; k = 0
    while x < 300:
        w = r.uniform(44, 84); h = (18, 44, 26, 58, 12, 34, 22, 50)[k % 8]; y = 0
        while y > -h: b = min(h + y, r.uniform(22, 32)); m = o.mask(f'M{x + 3} {y - b + 1.4} L{x + w - 3} {y - b + 1.4 + r.uniform(-2, 2)} C{x + w - .6} {y - b + 2} {x + w - .8} {y - 2} {x + w - 2} {y} L{x + 2} {y} C{x + .4} {y - 3} {x + .6} {y - b + 3} {x + 3} {y - b + 1.4} Z', .7); carve(o, m, dome(o, m, 8, 11, 1.), (112, 108, 100), 293 + k * 7 + int(-y), planes=.95, line=1.1, grain=1.35, edge=3.6, soft=1., **WARM); y -= b
        r.random() < .6 and hang(o, [(max(1, x + 4), -h + 2), (x + w * .5, -h + 1), (min(298, x + w - 5), -h + 2)], 295 + k, .5, .8, 2.); x += w; k += 1
    C, a = down(o.rgb, o.a); gx, gy = grid(C); C = grade(C / np.maximum(a, .004)[..., None], 0., 1.); L = (.56 + .2 * np.exp(-(gx / 46) ** 2))[..., None]; C = lerp(np.array((24, 15, 36.), np.float32), C, L); rim = np.clip(a - nd.shift(a, (3, 2), order=1), 0, 1)[..., None]; C = lerp(C, hexes('#e08a68')[0], rim * .75); save('crown', C, a)
FN['crown'] = crown
@part
def jamb():
    # (the inside wall's own end, seen through a window and over the top: its stones' ends, in the evening's last light)
    C, ys, _ = courses(12, 720, 73, (62, 92), lambda i, r: [0, 12], cut=0); gx, gy = grid(C); C = grade(C, smooth(11, 4, gx)) * (1.02 - .45 * smooth(3, 12, gx))[..., None]; save('jamb', C)
def lamp():
    """an old bowl of stone on a bracket, oil in it; (0, 0) where its flame stands"""
    o = Sheet(-20, -8, 40, 44, 231); b = o.mask('M-4 14 L4 14 L3 30 L-3 30 Z', .2); carve(o, b, dome(o, b, 4, 4, .7), (120, 112, 98), 233, planes=.3, line=1.2, edge=1.8, soft=.6, **WARM)
    m = o.mask('M-14 2 L14 2 C14 11 8 17 0 17 C-8 17 -14 11 -14 2 Z', .3); shadow(o, m, 0, 2, 1.5, .5); carve(o, m, dome(o, m, 7, 8, .9), (132, 122, 104), 235, planes=.3, line=1.3, edge=2., soft=.7, cuts=[(o.groove('M-12 7 Q0 12 12 7', 1.3, .1), 2.4)], **WARM); q = o.mask(ov(0, 2, 13.4, 3)); paint(o, q, (44, 28, 22)); paint(o, o.mask(ov(0, 2.4, 9.5, 1.8)), (255, 196, 96), .9)
    paint(o, smooth(12, 0, o.gy) * smooth(15, 6, np.abs(o.gx)) * (o.a > .5), (255, 176, 84), .4); C, a = down(o.rgb, o.a); C = tone(C / np.maximum(a, .004)[..., None], SUN, .6, 1.3); save('lamp', C, a)
FN['lamp'] = lamp
def flame():
    o = Sheet(-10, -24, 20, 28, 237); m = o.mask('M0 -22 C2 -15 7 -11 7 -4 C7 1 3.6 3 0 3 C-3.6 3 -7 1 -7 -4 C-7 -9 -2 -13 0 -22 Z', .3); q = o.mask('M.4 -13 C1.6 -9 4 -6 4 -3 C4 .6 2 2 0 2 C-2 2 -4 .6 -4 -3 C-4 -6 -1 -9 .4 -13 Z', .2); s = lambda z, b: cv2.GaussianBlur(z, (0, 0), b * S)
    paint(o, np.clip(s(m, 2.) * 1.2, 0, 1), (238, 96, 40), .55); paint(o, s(m, .5), (250, 142, 52)); paint(o, s(q, .7), (255, 226, 138)); C, a = down(o.rgb, o.a); save('flame', C / np.maximum(a, .004)[..., None], a)
FN['flame'] = flame
def arch():
    """the last door's arch, (0, 0) the middle of its foot: a deep dark in it"""
    o = Sheet(-62, -166, 124, 172, 241); paint(o, o.mask('M-38 0 L-38 -92 C-38 -118 -20 -130 0 -130 C20 -130 38 -118 38 -92 L38 0 Z'), (16, 13, 18))
    for sd in (-1, 1):
        for k, (a, b) in enumerate(((-34, 0), (-64, -34), (-92, -64))):
            x = sd * 47; m = o.mask(f'M{x - 11} {a + 1} L{x + 11} {a + 1} L{x + 11} {b - .6} L{x - 11} {b - .6} Z', .7); carve(o, m, dome(o, m, 6, 7, .9), (126 - 6 * k, 120 - 6 * k, 106 - 5 * k), 243 + k * 3 + sd, planes=.6, line=1.2, grain=1.2, edge=3., soft=.8, **WARM)
    for k in range(7):
        a0, a1 = math.pi + math.pi * k / 7 + .018, math.pi + math.pi * (k + 1) / 7 - .018; P = [(36.5 * math.cos(t), -92 + 37.5 * math.sin(t)) for t in np.linspace(a0, a1, 7)] + [((60 if k == 3 else 57.5) * math.cos(t), -92 + (64 if k == 3 else 58) * math.sin(t)) for t in np.linspace(a1, a0, 7)]
        m = o.mask('M' + ' L'.join(f'{x:.2f} {y:.2f}' for x, y in P) + ' Z', .5); carve(o, m, dome(o, m, 6, 7, .9), (138, 131, 114) if k == 3 else (124, 117, 103), 257 + k, planes=.5, line=1.2, grain=1.2, edge=3., soft=.8, **WARM)
    hang(o, [(-54, -118), (-44, -126), (-30, -141)], 271, .5, .9, 2.); hang(o, [(26, -144), (40, -131), (52, -121)], 273, .5, 1.1, 2.); C, a = down(o.rgb, o.a); save('arch', grade(C / np.maximum(a, .004)[..., None], 0., 1.35), a)
FN['arch'] = arch
def leaf():
    """its slab, (0, 0) the middle of its foot: his friend's flower worn into it, and a round to push at"""
    o = Sheet(-42, -136, 84, 142, 281); m = o.mask('M-35 0 L-35 -92 C-35 -115 -18 -127 0 -127 C18 -127 35 -115 35 -92 L35 0 Z', .3); rim = [(o.groove('M-26 -9 L-26 -90 C-26 -107 -13 -117 0 -117 C13 -117 26 -107 26 -90 L26 -9 Z', 1.6, .2, False), 3.), (o.groove(ov(0, -66, 15, 15), 1.8, .1, False), 3.2), (o.groove('M-22 -30 L22 -30', 1.4, .2), 2.4)]
    carve(o, m, dome(o, m, 6, 9, 1.), (140, 133, 117), 283, cuts=rim, planes=.7, line=1.3, grain=1.25, edge=3., soft=.8, **WARM)
    for k in range(5): t = -math.pi / 2 + k * TAU / 5; q = o.mask(ov(math.cos(t) * 6.4, -66 + math.sin(t) * 6.4, 5.4, 4.2, t), .1); shadow(o, q, .4, .8, .6, .5); paint(o, q, (226, 220, 206), .92)
    paint(o, o.mask(ov(0, -66, 2.8, 2.8)), (222, 168, 66)); C, a = down(o.rgb, o.a); save('leaf', grade(C / np.maximum(a, .004)[..., None], 0., 1.5), a)
FN['leaf'] = leaf
ASSETS = os.path.join(HERE, '../../../src/assets/')
def bring(o, im, x, y, w, seed=0, k=1.):
    """a cut-out of ours laid on a sheet, w px wide, its left top at (x, y)"""
    a = np.asarray(im.convert('RGBA')).astype(np.float32); h = w * a.shape[0] / a.shape[1]; q = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]); q = cv2.resize(q, (round(w * S), round(h * S)), interpolation=cv2.INTER_AREA if a.shape[1] > w * S else cv2.INTER_CUBIC)
    X, Y = round((x - o.x) * S), round((y - o.y) * S); F_ = np.zeros((o.H, o.W, 4), np.float32); y0, x0 = max(0, Y), max(0, X); y1, x1 = min(o.H, Y + q.shape[0]), min(o.W, X + q.shape[1]); F_[y0:y1, x0:x1] = q[y0 - Y:y1 - Y, x0 - X:x1 - X]; al = np.clip(F_[..., 3] / 255, 0, 1); o.over(F_[..., :3] / np.maximum(al, .004)[..., None], al * k); return al
def nest():
    """STOREY 4: a niche in the inside's wall, a nest in it, an owl asleep in the nest: (0, 0) the middle of the niche's foot, 76 wide, 70 high"""
    o = Sheet(-50, -86, 100, 100, 301); hole = o.mask('M-33 0 L-33 -38 C-33 -58 -18 -70 0 -70 C18 -70 33 -58 33 -38 L33 0 Z', .5); ring = o.mask('M-43 0 L-43 -40 C-43 -66 -22 -80 0 -80 C22 -80 43 -66 43 -40 L43 0 Z', .7) * (1 - hole)
    rays = [(o.groove(d, 1.5, .3, False), 3.) for d in ('M-44 -22 L-32 -22', 'M-43 -46 L-32 -42', 'M-30 -69 L-22 -58', 'M-10 -80 L-7 -69', 'M12 -80 L8 -69', 'M31 -68 L23 -58', 'M43 -44 L32 -41', 'M44 -20 L32 -20')]; carve(o, ring, dome(o, ring, 5, 6, .9), (122, 116, 104), 303, cuts=rays, planes=.6, line=1.2, grain=1.2, edge=3., soft=.8, **WARM)
    paint(o, hole, (30, 26, 30)); paint(o, smooth(-10, -70, o.gy) * hole, (14, 11, 18), .75); C0, a0 = o.rgb.copy(), o.a.copy(); o.rgb = tone(C0, ROOM, .3, 1.02)
    n = Image.open(ASSETS + 'story/plates/nest-night.webp').convert('RGBA'); n = n.crop((250, 1990, 1150, 2550)); w, h = n.size; from PIL import ImageDraw
    k = Image.new('L', n.size, 0); d = ImageDraw.Draw(k); d.polygon([((px * 1.741 - 250), (py * 1.741 + 1850 - 1990)) for px, py in ((158, 178), (182, 142), (230, 122), (310, 110), (430, 106), (560, 122), (625, 150), (643, 190), (636, 250), (612, 310), (575, 350), (500, 378), (400, 386), (300, 372), (225, 330), (182, 262))], fill=255); k = k.filter(__import__('PIL.ImageFilter', fromlist=['x']).GaussianBlur(5)); n.putalpha(k)
    q = np.asarray(n).astype(np.float32); q[..., :3] = np.clip(q[..., :3] * np.array((1.9, 1.5, 1.05)) + 8, 0, 255); n = Image.fromarray(q.astype(np.uint8)); bring(o, n, -33, -33, 66)
    owl = Image.open(ASSETS + 'w6to10/creatures/owl-anim.webp').convert('RGBA'); F_ = json.load(open(HERE + '/owl-asleep.json')); owl = owl.crop(F_); al = bring(o, owl, -24, -41, 48)
    # (the nest's near rim over it)
    front = np.asarray(n).astype(np.float32); front[..., 3] *= smooth(.34, .46, (np.arange(h) / h).astype(np.float32))[:, None]; bring(o, Image.fromarray(front.astype(np.uint8)), -33, -33, 66)
    sh = o.mask('M-33 0 L-33 -38 C-33 -58 -18 -70 0 -70 C18 -70 33 -58 33 -38 L33 0 Z', .5); o.a = np.maximum(o.a * np.maximum(sh, 0), a0); paint(o, smooth(-34, -72, o.gy) * hole, (22, 14, 32), .5); C, a = down(o.rgb, o.a); save('nest', C / np.maximum(a, .004)[..., None], a)
FN['nest'] = nest
def crack():
    """STOREY 5: a gap broken through the inside's wall, a finger wide, the evening seen through it, and one soft ray that falls from it on to the wall: (0, 0) its middle, 74 high (thin and branching, it read as lightning; ART-W6)"""
    o = Sheet(-76, -52, 104, 150, 311); r = np.random.default_rng(317)
    ys = np.array((-37, -30, -24, -17, -9, -2, 6, 13, 21, 29, 36.)); mid = np.array((3.6, 3., 1.2, 1.8, -.2, .6, -.8, -.2, -2., -1.6, -3.)); half = np.array((.5, 2.6, 3.1, 4.8, 5.2, 6., 5.3, 5.6, 3.7, 2.6, .5))
    L = [(m - h + r.uniform(-.7, .7), y + r.uniform(-1.6, 1.6)) for m, h, y in zip(mid, half, ys)]; R = [(m + h + r.uniform(-.7, .7), y + r.uniform(-1.6, 1.6)) for m, h, y in zip(mid, half, ys)]
    path = lambda q: 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in q) + ' Z'; gap = o.mask(path(L + R[::-1]), .25); inner = o.mask(path([(x + 2.6 + .8 * (k % 2), y + .8) for k, (x, y) in enumerate(L)] + R[::-1]), .25) * gap
    # (the ray: down to the left, wider and fainter as it goes)
    u = (o.gy + 8) / 92; c = -2 - 52 * u; w = 7 + 11 * np.clip(u, 0, 1.2); ray = np.clip(1.25 - np.abs(o.gx - c) / w, 0, 1) * smooth(0, .12, u) * smooth(1., .3, u); ray = cv2.GaussianBlur(ray.astype(np.float32), (0, 0), 1.6 * S); paint(o, ray, (246, 160, 92), .3)
    # (round it the stone is broken: dark, with a warm rim where the light comes past)
    wide = np.clip(cv2.GaussianBlur(gap, (0, 0), 1.5 * S) * 2.6, 0, 1); paint(o, np.clip(cv2.GaussianBlur(gap, (0, 0), 6 * S) * 1.6, 0, 1), (190, 92, 66), .3); paint(o, wide, (20, 11, 28), .96)
    for d, q in (('M3.6 -37 L6 -44 L5 -49', 1.7), ('M-3 36 L-6 42 L-4 47', 1.7)): paint(o, o.groove(d, q, .5), (20, 11, 28), .9)  # (cracks that go on in the stone, dark: no light in them)
    paint(o, gap, (124, 58, 60)); paint(o, gap * smooth(-34, 30, o.gy), (92, 40, 54), .5)  # (the thickness of the wall, on the left, in the light)
    sky = np.array((255, 196, 118.), np.float32) * (1 - smooth(-30, 34, o.gy))[..., None] + np.array((240, 128, 74.), np.float32) * smooth(-30, 34, o.gy)[..., None]; o.over(sky, inner)
    paint(o, o.mask('M-4 -6 C0 -9 5 -10 12 -8 L12 -4 C6 -6 1 -4 -4 -2 Z', .4) * inner, (255, 224, 158), .8); paint(o, np.clip(cv2.GaussianBlur(inner, (0, 0), .5 * S) * 1.3, 0, 1) * (1 - inner) * gap, (246, 170, 104), .6)
    for _ in range(9): v = r.uniform(.1, .7); x, y, q = -2 - 52 * v + r.uniform(-6, 6), 92 * v - 8, r.uniform(.45, .85); paint(o, np.clip(1.5 - np.hypot(o.gx - x, o.gy - y) / q, 0, 1), (255, 220, 160), r.uniform(.25, .55))
    C, a = down(o.rgb, o.a); save('crack', C / np.maximum(a, .004)[..., None], a)
FN['crack'] = crack
def marks():
    """STOREY 7: where ten who came before scratched the wall as they went up, each as high as it could reach, and the last place empty: (0, 0) the first one's foot, 200 long, rising 150"""
    o = Sheet(-14, -176, 222, 196, 321); r = np.random.default_rng(321); G = np.zeros_like(o.a)
    def paw(x, y, k, toes, claws, turn):
        q = lambda px, py: (x + (px * math.cos(turn) - py * math.sin(turn)) * k, y + (px * math.sin(turn) + py * math.cos(turn)) * k); z = np.zeros_like(o.a)
        if claws:
            for t in range(claws): a, b = q(-5 + 10 * t / (claws - 1), -8), q(-6.4 + 10 * t / (claws - 1), 8 - abs(t - (claws - 1) / 2) * 1.2); z = np.maximum(z, o.groove(f'M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f}', 2.1 * k ** .5, .5))
        else:
            z = np.maximum(z, o.mask(ov(*q(0, 3), 5.2 * k, 4.2 * k, turn), .2))
            for t in range(toes): a = -math.pi / 2 + (t - (toes - 1) / 2) * .62; c = q(math.cos(a) * 8.2, 2 + math.sin(a) * 8.2); z = np.maximum(z, o.mask(ov(*c, 2.2 * k, 2.5 * k, turn), .1))
        return z
    for i, (toes, claws, k) in enumerate(((4, 0, .8), (0, 3, .8), (3, 0, .95), (0, 4, .95), (4, 0, 1.15), (0, 2, .9), (5, 0, .9), (0, 3, 1.1), (4, 0, 1.))): u = i / 9; G = np.maximum(G, paw(4 + 190 * u, -8 - 138 * u + r.uniform(-5, 5), k, toes, claws, r.uniform(-.25, .35)))
    s = cv2.GaussianBlur(G, (0, 0), .35 * S); lip = np.clip(nd.shift(s, (1. * S, .7 * S), order=1) - s, 0, 1); paint(o, np.clip(s * 1.15, 0, 1), (16, 9, 24), .95); o.over(np.zeros_like(o.rgb) + np.array((150, 136, 178.)), lip * .8)
    # (the tenth: only a small round rubbed smooth, where nobody has scratched)
    e = np.hypot((o.gx - 196) / 9, (o.gy + 149) / 8); paint(o, smooth(1.05, .7, e), (104, 90, 132), .5); C, a = down(o.rgb, o.a); save('marks', C / np.maximum(a, .004)[..., None], a)
FN['marks'] = marks
def flag():
    """STOREY 3: an old flag, torn by the wind, (0, 0) where it is tied, streaming to the right, 84 long and 44 high"""
    o = Sheet(-4, -6, 96, 58, 331); m = o.mask('M0 0 C20 2 50 -1 82 3 L74 8 L86 13 L70 18 L79 24 L66 27 L80 34 L62 37 L70 43 C46 40 22 45 0 42 Z', .9, [(40, 41, 3), (22, 43, 2.4)]); hole = o.mask(ov(54, 30, 3.4, 2.4, .3), .6); m = m * (1 - hole); fold = .5 + .5 * np.sin(o.gx * .19 + o.noise(20, 333) * .8 + o.gy * .03); weave = 1 + .05 * np.sin(o.gx * 7) * np.sin(o.gy * 7) + o.noise(3, 335) * .03 + o.noise(16, 337) * .05
    red, gold = np.array((168, 52, 52.)), np.array((226, 158, 78.)); band = smooth(1.2, .4, np.abs(o.gy - 7.5) - 2.) + smooth(1.2, .4, np.abs(o.gy - 35.5) - 2.); sun = smooth(1., .3, np.abs(np.hypot(o.gx - 27, o.gy - 21.5) - 8) - 1.4); sun = np.maximum(sun, smooth(1., .2, np.hypot(o.gx - 27, o.gy - 21.5) - 3.2))
    for k in range(8): t = k * TAU / 8; sun = np.maximum(sun, o.mask(f'M{27 + 10.4 * math.cos(t - .2):.1f} {21.5 + 10.4 * math.sin(t - .2):.1f} L{27 + 14.6 * math.cos(t):.1f} {21.5 + 14.6 * math.sin(t):.1f} L{27 + 10.4 * math.cos(t + .2):.1f} {21.5 + 10.4 * math.sin(t + .2):.1f} Z'))
    c = red + (gold - red) * np.clip(band + sun, 0, 1)[..., None] * (.86 + .14 * o.noise(5, 339))[..., None].clip(.6, 1); c = c * (.8 + .28 * fold)[..., None] * weave[..., None] + np.array((40, 14, 0)) * (smooth(.7, 1, fold) * .5)[..., None]; o.over(np.clip(c, 0, 255).astype(np.float32), m)
    e = np.clip(cv2.GaussianBlur(m, (0, 0), 1. * S) * 2.2, 0, 1); z = Sheet(-4, -6, 96, 58); paint(z, e, (44, 14, 26), .95); z.over(o.rgb, o.a); C, a = down(z.rgb, z.a); save('flag', C / np.maximum(a, .004)[..., None], a)
FN['flag'] = flag
def leaves():
    """three dry leaves for the wind, out of World 3's own leaf bed, each 18 px long, (0, 0) its middle"""
    im_ = Image.open(ASSETS + 'w3-35/leaf-strip.webp').convert('RGBA')
    two = np.concatenate([np.asarray(im_), np.asarray(im_)], 1)  # (the bed goes on over and over: the great leaf lies over its end)
    for n, box in (('leaf1', (416, 14, 502, 62)), ('leaf2', (486, 12, 616, 84)), ('leaf3', (178, 26, 296, 82))):
        q = two[box[1]:box[3], box[0]:box[2]].astype(np.float32); c = q[..., :3]; hot = c[..., 0] - c[..., 2]; al_ = q[..., 3] > 140; g = (hot > 78) & (c[..., 0] > 128) & al_; g = nd.binary_dilation(g, iterations=3) & al_ & ((c.max(-1) < 60) | g); lab, k = nd.label(nd.binary_closing(g, iterations=2)); big = 1 + np.argmax([(lab == i + 1).sum() for i in range(k)]); a = nd.binary_fill_holes(lab == big); a = cv2.GaussianBlur(a.astype(np.float32), (0, 0), .7); ys, xs = np.where(a > .4); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        c = np.clip(c * np.array((1.12, .95, .8)) + np.array((14, 0, 0)), 0, 255)[y0:y1, x0:x1]; a = a[y0:y1, x0:x1]; o = Sheet(-13, -10, 26, 20); w = 20; bring(o, Image.fromarray(np.dstack([c, a * 255]).astype(np.uint8)), -10, -10 * (y1 - y0) / (x1 - x0), w); C, a = down(o.rgb, o.a); save(n, C / np.maximum(a, .004)[..., None], a)
FN['leaves'] = leaves
def gust():
    """one stroke of the wind, going right: long and thin, and at both ends into nothing; 110 long"""
    o = Sheet(-4, -8, 118, 20, 341); y = 2.4 * np.sin((o.gx + 6) / 116 * 3.6) + 1.2 * np.sin(o.gx * .07); w = 1.5 * np.clip(np.sin(np.clip(o.gx / 110, 0, 1) * math.pi), 0, 1) ** .8 + .02; a = np.clip(1.4 - np.abs(o.gy - y) / np.maximum(w, .05), 0, 1) * np.clip(np.sin(np.clip(o.gx / 110, 0, 1) * math.pi) * 1.5, 0, 1); paint(o, a, (255, 240, 214), .9); C, a = down(o.rgb, o.a); save('gust', C / np.maximum(a, .004)[..., None], a)
FN['gust'] = gust
def hole():
    """where his friend's stone rests: a worn hole in the wall's edge, 10 deep and 30 high, the stone's end set back in it, in the shade. (0, 0): the hole's upper corner on the wall's line; W and C its two lights, r and l the way it goes in"""
    q = 8; x, y = np.meshgrid((np.arange(14 * q) + .5) / q - 2, (np.arange(40 * q) + .5) / q - 5); n = lambda k, a: a * (np.sin(y * .41 + k) * .6 + np.sin(y * .23 + 2.1 * k) * .4); nx = lambda k, a: a * (np.sin(x * .8 + k) * .6 + np.sin(x * 1.9 + k * 1.7) * .4)
    d = np.minimum(np.minimum(y - nx(1, .5) + .3, 30.3 + nx(4, .6) - y), 9.6 + n(2, .7) - x - 1.6 * np.clip(np.abs(y - 15) - 11.5, 0, 9) ** 1.1 * .45)  # (how deep inside the hole's rim)
    end = np.minimum(np.minimum(y - 4.6 - nx(2, .4), 26.6 + nx(3, .4) - y), np.minimum(x - 2.4 - n(5, .35), 12. - x)); blur = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s * q)
    for nm, rim, dark, stone, lip in (('W', '#2a1224', '#170a16', '#6f3f40', '#dc9468'), ('C', '#140c20', '#0c0714', '#413660', '#8f83b4')):
        rim, dark, stone, lip = hexes(rim, dark, stone, lip); a = smooth(-.9, -.3, d); C = np.zeros((*x.shape, 3), np.float32) + rim; C = lerp(C, dark, smooth(.2, 1.4, d)[..., None])
        shade = np.clip(.35 + .5 * smooth(5, 22, y) - .25 * smooth(20, 27, y), 0, 1) * smooth(11, 3, x); C = lerp(C, stone, (smooth(0, .7, end) * smooth(.4, 1.6, d) * shade)[..., None]); C = lerp(C, dark, (smooth(.9, .2, np.abs(x - 6.2 - n(7, .5))) * smooth(9, 14, y) * smooth(26, 22, y) * .5)[..., None])
        low = smooth(1.0, .35, np.abs(y - 31.1 - nx(4, .6))) * smooth(8.5, 6, x) * smooth(.6, 1.6, x); C = lerp(C, lip, (low * .55)[..., None]); a = np.maximum(a, low * .55); a = a * smooth(-.4, .1, x); a = blur(a, .12)
        h, w = x.shape; sm = cv2.resize(np.dstack([C * a[..., None], a]).astype(np.float32), (w * 2 // q, h * 2 // q), interpolation=cv2.INTER_AREA); al_ = sm[..., 3]; c = sm[..., :3] / np.maximum(al_, .004)[..., None]
        save(f'hole{nm}r', c, al_); save(f'hole{nm}l', c[:, ::-1], al_[:, ::-1])
FN['hole'] = hole
def greatface():
    """the last face in the floor: 120 wide, (0, 0) the middle of its brow; a face of its own, broad and heavy, never ART-W6's drawn out. Its eyes, lids, mouth and beard are his (ways.webp), laid on at 27 to each side"""
    STEP, F1, F2 = (160, 153, 136), (140, 134, 119), (150, 144, 128)
    o = Sheet(-72, -12, 144, 84, 951); m = o.mask('M-60.6 -1 L60.6 -1 C62.4 9 62 20 59.6 28 C55 45 36 57 14 60.4 C5 61.6 -5 61.6 -14 60.4 C-36 57 -55 45 -59.6 28 C-62 20 -62.4 9 -60.6 -1 Z', .4, [(-61, 19, 4), (50, 45, 3)])
    carve(o, m, dome(o, m, 14, 22, 1.2), F1, 951, planes=.7, line=1.5, grain=1.2, edge=3.2, soft=.9, cuts=[(o.groove('M57 30 L46 33 L43 42 L36 45', 1.4, .5), 3.2), (o.groove('M-46 47 L-41 41 L-43 36', 1.2, .4), 2.6)], **WARM)
    for d in (-1, 1): bit(o, f'M{44 * d} 30 C{52 * d} 30 {53 * d} 40 {46 * d} 43 C{39 * d} 44 {35 * d} 40 {37 * d} 35 C{38 * d} 31.6 {41 * d} 30 {44 * d} 30 Z', (156, 128, 108), 6, 6, t=1.02); paint(o, o.groove(f'M{17 * d} 40 C{23 * d} 42 {27 * d} 46 {27 * d} 51', 1.7, .2) * m, LINE, .55)  # (its cheeks; the folds from its nose to its mouth)
    bit(o, 'M-4.4 13 C-2 11 2 11 4.4 13 C5.4 22 6.8 27 11.6 32 C15 36.6 10.4 40.6 6.4 39 C3.4 41.4 -3.4 41.4 -6.4 39 C-10.4 40.6 -15 36.6 -11.6 32 C-6.8 27 -5.4 22 -4.4 13 Z', F2, 8, 8, t=1.07)
    for d in (-1, 1): paint(o, o.mask(ov(6.2 * d, 37.6, 2.1, 1.2)), LINE, .7)
    b = o.mask('M-64 -4 L64 -4 C66 -2 65.6 4 63.6 7.4 C50 11.6 30 12.4 12 8 C6 6.6 -6 6.6 -12 8 C-30 12.4 -50 11.6 -63.6 7.4 C-65.6 4 -66 -2 -64 -4 Z', .3, [(64.6, 6, 2.6)]); shadow(o, b, 0, 3.4, 2.2, .62); carve(o, b, dome(o, b, 5, 7, .8), STEP, 953, planes=.25, line=1.4, grain=.95, edge=2.2, soft=.65, cuts=[(o.groove('M-31 9 L-28 3 L-32 -3', 1.2, .4), 2.6)], **WARM); t = b * smooth(2., .6, o.gy + o.noise(9, 955) * .6); o.over(np.array((232, 224, 200.)) * (.76 + .24 * skin(o, 957)), t)
    hang(o, [(-60, 8), (-52, 10), (-44, 11)], 959, .4, .7, 1.); hang(o, [(48, 11), (56, 9.6), (61, 8)], 961, .42, .8, 1.)
    C, a = down(o.rgb, o.a); C = C / np.maximum(a, .004)[..., None]
    for n, w in (('W', 1.), ('C', 0.)): save('gface' + n, grade(C, w, 1.24), a)
FN['greatface'] = greatface
def corbel():
    """what carries a small ledge inside: a stone let into the wall under it, 26 wide and 24 deep, (0, 0) the middle of its top; darker than the ledge, so nobody takes it for a step"""
    for v_, seed, half in (('a', 971, 13), ('b', 977, 11)):
        o = Sheet(-20, -4, 40, 36, seed); m = o.mask(f'M{-half} -2 L{half} -2 L{half - .6} 4 C{half - 3} 7 {half - 3.4} 9 {half - 4} 12 C{half - 5} 18 5 21 2.6 24 L-2.6 24 C-5 21 {5 - half} 18 {4 - half} 12 C{3.4 - half} 9 {3 - half} 7 {.6 - half} 4 Z', .35, [(half, 3, 2.2)])
        carve(o, m, dome(o, m, 6, 7, .9), (128, 121, 106), seed, planes=.5, line=1.5, grain=1.1, edge=2.6, soft=.7, cuts=[(o.groove(f'M{1 - half} 6.4 L{half - 1} 6.4', 1.2, .3), 2.8)], **WARM); paint(o, smooth(7, 0, o.gy) * m, (20, 14, 26), .55)  # (in the ledge's shade)
        if v_ == 'a': hang(o, [(-6, 20), (0, 23), (5, 20)], seed + 3, .36, .7, 1.)
        C, a = down(o.rgb, o.a); save('corbel' + v_, grade(C / np.maximum(a, .004)[..., None], 0., .92), a)
FN['corbel'] = corbel
def beam():
    """what his lift hangs on: an old beam let into the wall, 116 long and 13 high, two iron rings under it for the cords, 80 apart. (0, 0): on the wall where the lift's left edge would be, at the cords' upper end"""
    o = Sheet(-16, -26, 132, 40, 983)
    for x in (10, 90): paint(o, np.clip(2.1 - np.abs(np.hypot(o.gx - x, o.gy + 1.4) - 5) * 1.3, 0, 1), (22, 18, 26)); paint(o, np.clip(1.1 - np.abs(np.hypot(o.gx - x, o.gy + 1.4) - 5) * 1.5, 0, 1) * smooth(3, -5, o.gy), (150, 142, 152), .8)  # (the rings)
    m = o.mask('M-7.4 -18 L107 -18.6 C108.8 -15 108.6 -9 107.4 -5.4 L-7 -5 C-8.6 -9 -8.8 -14 -7.4 -18 Z', .4, [(107, -8, 2.2)]); carve(o, m, dome(o, m, 5, 6, .9), (118, 92, 68), 983, planes=.3, line=1.5, grain=1.5, edge=2.4, soft=.7, cuts=[(o.groove('M-4 -13.4 Q40 -11.6 72 -13 L104 -12.4', 1., .3), 1.8), (o.groove('M8 -8.6 Q50 -10 96 -8.4', .9, .3), 1.6)], **WARM); paint(o, smooth(-12, -5, o.gy) * m, (18, 13, 22), .4)
    for x in (10, 90): paint(o, o.mask(f'M{x - 3.4} -19.4 L{x + 3.4} -19.4 L{x + 3.4} -4.4 L{x - 3.4} -4.4 Z', .15), (30, 26, 34)); paint(o, o.mask(f'M{x - 2.2} -18.4 L{x + 1.2} -18.4 L{x + 1.2} -5.6 L{x - 2.2} -5.6 Z', .1), (104, 98, 112), .8)  # (the straps they hang from)
    C, a = down(o.rgb, o.a); save('beam', grade(C / np.maximum(a, .004)[..., None], 0., 1.3), a)
FN['beam'] = beam
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); todo = sys.argv[2:] or list(FN); L = [n for n in todo if (n[0] in 'WC' and n[1].isdigit()) or n in ('sill', 'cap', 'lintel', 'lamp', 'flame', 'arch', 'leaf', 'crown')]; [FN[n]() for n in todo if n not in L]
    if L:
        with Pool(4) as p: p.map(one, L)
