"""World 6, sculpted (ART-W6, 12-23): 6-3's arch root, 6-1's cross-eyed fish, 6-2's jackfruit and its stalk. python3 roots.py <out dir> [names]
Names and sizes: neighboursAtlasData.ts `arch`, ringsArt.ts `fish`, theVArt.ts `fruit`, `stalk`."""
from shallows import *
def limb(o, P, w, base, seed, strands=3, twist=.02, claws=(), line=.85, dark=(64, 54, 43), light=(-.42, -.72, .55)):
    """a root: along the points P, `w(t)` px thick (t 0..1), its strands and its bark running along it. Returns its mask"""
    P = np.array(P, np.float32); seg = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; L = seg[-1]; n = 180; q = np.linspace(0, L, n); C = np.c_[np.interp(q, seg, P[:, 0]), np.interp(q, seg, P[:, 1])].astype(np.float32); T = np.gradient(C, axis=0); T /= np.hypot(*T.T)[:, None]; W = np.array([w(t) for t in np.linspace(0, 1, n)], np.float32)
    k = 4; gx, gy = o.gx[::k, ::k], o.gy[::k, ::k]; best = np.full(gx.shape, 1e9, np.float32); idx = np.zeros(gx.shape, np.int32)
    for i in range(n): d = (gx - C[i, 0]) ** 2 + (gy - C[i, 1]) ** 2; m = d < best; best[m] = d[m]; idx[m] = i
    s = np.empty(gx.shape, np.float32); v = np.empty_like(s); dx, dy = gx - C[idx, 0], gy - C[idx, 1]; s = q[idx] + dx * T[idx, 0] + dy * T[idx, 1]; v = -dx * T[idx, 1] + dy * T[idx, 0]; ww = np.interp(np.clip(s, 0, L), q, W).astype(np.float32); out = (s < -.6) | (s > L + .6); up = lambda a: cv2.resize(a.astype(np.float32), (o.W, o.H), interpolation=cv2.INTER_LINEAR); s, v, ww, out = up(s), up(v), up(ww), up(out)
    r = np.random.default_rng(seed); G = cv2.resize(r.standard_normal((40, 30)).astype(np.float32), (600, 900), interpolation=cv2.INTER_CUBIC); G2 = cv2.resize(r.standard_normal((130, 60)).astype(np.float32), (600, 1560), interpolation=cv2.INTER_CUBIC)
    at = lambda M, a, b: cv2.remap(M, ((a * .9) % (M.shape[1] - 2)).astype(np.float32), ((b) % (M.shape[0] - 2)).astype(np.float32), cv2.INTER_LINEAR)
    edge = at(G, s * 6, v * 0 + 40 * np.sign(v) + 100) * .028; u = v / (ww / 2) * (1 + edge); m = smooth(1.03, .97, np.abs(u)) * (1 - np.clip(out, 0, 1)); a = np.arcsin(np.clip(u, -1, 1)); st = a * strands + s * twist + at(G, s * 1.6, a * 60 + 300) * .5
    H = ww / 2 * np.sqrt(np.clip(1 - u * u, 0, 1)) + np.abs(np.sin(st)) ** .7 * ww * .085 + at(G2, s * 1.1, a * 190 + 500) * .22; crease = smooth(.16, .02, np.abs(np.sin(st))) * smooth(-.8, .5, at(G, s * 2.2, a * 30 + 700)) * m; hair = smooth(1.25, 1.9, at(G2, s * .8, a * 260 + 900)) * m
    shadow(o, m, 1.5, 3, 2.6, .45); carve(o, m, cv2.GaussianBlur(H.astype(np.float32), (0, 0), .5 * S), base, seed, cuts=[(crease, 1.3), (hair * .5, .7)] + list(claws), planes=0, line=line, grain=.6, dark=dark, light=light, edge=1.5, soft=.8, bands=.4); return m
def curve(d, n=30): return points(d, n)[0]
PALE_ROOT, ROOT, BACK = (182, 163, 126), (142, 123, 94), (98, 86, 70)
def arch(o):
    taper = lambda a, b, c=None: (lambda t: lerp(a, b, t) + (1.6 * math.sin(t * 9 + a)))
    # behind: two stilts to a side, dark, their feet in the water
    for d, w, sd in (('M84 40 C24 50 8 120 9 252', 15, 3), ('M104 34 C100 110 112 170 102 252', 12.5, 5), ('M334 40 C396 52 412 130 410 252', 14, 7), ('M316 34 C322 110 310 176 324 252', 12.5, 9)): limb(o, curve(d), taper(w * .95, w), BACK, sd, 2)
    for d, w, sd in (('M78 42 C74 110 82 170 74 252', 12, 11), ('M340 42 C348 116 336 180 340 252', 12, 13)): limb(o, curve(d), taper(w, w * 1.05), ROOT, sd, 2)
    # the root itself, all one: up out of the water, over, and down again; thick and pale, worn by claws where hands go
    y = lambda x: 27 + 10 * ((x - 210) / 150) ** 2 * (1 if abs(x - 210) > 60 else .6) + 4 * math.exp(-((x - 210) / 40) ** 2); r = np.random.default_rng(8); marks = []
    for c in (110, 152, 196, 243, 290):
        for j in range(3): x = c + j * 6.4 + r.uniform(-1, 1); marks.append((o.groove(f'M{x + 3} {y(x) + 0} Q{x + 1.5} {y(x) + 5} {x - 1.5} {y(x) + 11}', 1.8, .3), 2.))
    way = curve('M38 254 C32 150 38 74 74 46 C82 40 90 37 98 35') + [(x, y(x)) for x in range(106, 316, 6)] + curve('M320 34 C334 37 342 42 350 50 C384 84 386 160 376 254'); way = [way[0]] + [p for a, p in zip(way, way[1:]) if math.hypot(p[0] - a[0], p[1] - a[1]) > .4]
    m = limb(o, way, lambda t: 17.5 + 9.5 * math.sin(math.pi * t) ** 2 + 1.6 * math.sin(t * 31) - 1. * math.sin(t * 57), PALE_ROOT, 23, 3, .010, claws=marks)
    o.rgb = lerp(o.rgb, o.rgb * np.array((.76, .74, .72)), (m * smooth(46, 120, o.gy))[..., None]); [paint(o, nd.shift(g, (.4 * S, 1.2 * S), order=1) * (1 - g) * m, (236, 218, 178), .7) for g, _ in marks]
    # a knot, two small shoots broken off, moss on its back and at its shoulders
    for x, dx in ((128, -7), (276, 9)): limb(o, [(x, y(x) - 8), (x + dx, y(x) - 17)], lambda t: 7 - 2.4 * t, ROOT, int(x), 1); e = o.mask(ell(x + dx * 1.02, y(x) - 17.4, 2.7, 1.9)); paint(o, e, (214, 192, 148)); paint(o, o.mask(ell(x + dx * 1.02, y(x) - 17.4, 1.2, .8)), (140, 116, 84))
    top = lambda a, b, n=7: [(x, y(x) + (max(0, abs(x - 210) - 100) / 10) ** 2 * .75 - 12.5) for x in np.linspace(a, b, n)]
    hang(o, top(66, 118), 31, .95, 1.); hang(o, top(172, 214), 33, .6, .7); hang(o, top(300, 352), 35, .8, 1.); hang(o, [(27, 96), (34, 74), (45, 57)], 37, .6, 1.); hang(o, [(372, 66), (384, 88), (390, 104)], 39, .55, 1.)
def fin(o, d, base, seed, rays, wet=.8):
    m = o.mask(d, .5); shadow(o, m, 1, 2.4, 1.8, .4); flesh(o, m, dome(o, m, 4, 7, 1), base, seed, [(o.groove(q, 1., .2), 1.6) for q in rays], line=2.4, wet=wet)
def goggle(o, x, y, R, look, seed):
    m = o.mask(ell(x, y, R + 1.9, R + 1.9)); shadow(o, m, .8, 2.4, 1.6, .5); flesh(o, m, dome(o, m, 6, 6, .8), (92, 130, 120), seed, line=2., wet=.6); q = np.hypot(o.gx - x, o.gy - y) / R; c = lerp(np.array((255, 253, 240.)), np.array((186, 190, 176.)), smooth(-.2, 1.2, ((o.gx - x) * .5 + (o.gy - y) * .85) / R)[..., None]); o.over(c, smooth(1.02, .96, q)); paint(o, smooth(1.08, 1., q) * smooth(.9, .98, q), INK, .8)
    px, py = x + look[0], y + look[1]; p = np.hypot(o.gx - px, o.gy - py); paint(o, smooth(5.5, 4.9, p) * smooth(1., .94, q), (196, 150, 52)); paint(o, smooth(4.1, 3.5, p) * smooth(1., .94, q), (18, 16, 18)); paint(o, smooth(1.9, 1.2, np.hypot(o.gx - px + 1.5, o.gy - py + 1.6)), (255, 255, 252))
def fish(o, i):
    if i == 2: t = Sheet(0, 0, 104, 112, 7); fish(t, 0); o.rgb, o.a = t.rgb[::-1, ::-1].copy(), t.a[::-1, ::-1].copy(); return
    m0 = 52; T = (84, 130, 122); D = (62, 100, 96); up = -13 if i == 1 else 8
    fin(o, f'M45 84 Q40 97 25 108 Q36 107 44 103 Q50 101 52 98 Q54 101 60 103 Q68 107 79 108 Q64 97 59 84 Z', D, 3, [f'M{52 + z * .3} 88 Q{52 + z * .55} 98 {52 + z} {105 - abs(z) * .02}' for z in (-19, -11, -4, 4, 11, 19)])
    for d in (-1, 1): X = lambda v: m0 + d * v; fin(o, f'M{X(25)} 45 Q{X(41)} {42 + up * .8} {X(49)} {53 + up} Q{X(47)} {61 + up * .9} {X(42)} {63 + up * .7} Q{X(36)} 67 {X(25)} 63 Z', D, 5 + d, [f'M{X(28)} {50 + z * 2.4} Q{X(37)} {48 + z * 3.4 + up * .5} {X(46 - abs(z - 1.5))} {50 + z * 4.4 + up * .9}' for z in range(4)])
    m = o.mask('M37 8 C11 23 13 67 45 91 L59 91 C91 67 93 23 67 8 C58 4 46 4 37 8 Z', .5); r = np.random.default_rng(5); g = []
    # (scales down both flanks, row on row; none on the belly)
    for row in range(9):
        for c in range(-4, 5): x = m0 + (c + (row % 2) * .5) * 8.4; yy = 38 + row * 6; abs(x - m0) > 17 - max(0, row - 4) * 2.4 and g.append((o.groove(f'M{x - 4} {yy - 2} Q{x} {yy + 4.4} {x + 4} {yy - 2}', 1.15, .15), 1.7))
    shadow(o, m, 0, 2, 2.4, .5); flesh(o, m, dome(o, m, 26, 30, 3), T, 9, g, line=2.5, wet=1.); b = cv2.GaussianBlur(o.mask(ell(52, 55, 16.5, 27)), (0, 0), 1.2 * S) * m; lum = np.clip(o.rgb.mean(2, keepdims=True) / 112, .55, 1.3); o.rgb = lerp(o.rgb, np.array((226, 212, 172.)) * lum, (b * .92)[..., None])
    for y in (52, 60, 68, 75): paint(o, o.groove(f'M{39 + (y - 54) * .22} {y - 3} Q52 {y + 3.4} {65 - (y - 54) * .22} {y - 3}', 1.4, .25), (132, 112, 84), .75)
    for _ in range(13): d = r.choice((-1, 1)); x, y, k = m0 + d * r.uniform(20, 32), r.uniform(20, 62), r.uniform(1, 2.6); paint(o, cv2.GaussianBlur(o.mask(ell(x, y, k * 1.2, k)), (0, 0), .4 * S) * m, (46, 80, 78), .6)
    if i == 0:  # (up he comes, mouth first: wide open, fat lips)
        l = o.mask(ell(52, 12, 19, 10.4), .4); shadow(o, l, 0, 2.5, 1.6, .5); flesh(o, l, dome(o, l, 7, 6, .9), (178, 132, 112), 15, line=2.6, wet=1.); e = o.mask(ell(52, 11.4, 13.4, 6)); o.over(lerp(np.array((112, 40, 46.)), np.array((38, 14, 20.)), smooth(15, 7, o.gy)[..., None]), e); paint(o, e * o.mask(ell(52, 16.4, 8.6, 4)), (190, 96, 96)); ys, R, L = 29, 9.4, (5.2, -3.2)
    else: ys, R, L = 27, 11.4, (5.4, 2.6)
    for d in (-1, 1): goggle(o, m0 + d * 13, ys, R, (-d * L[0], L[1]), 19 + d)
    if i == 1:  # (hanging there he sees him: a small round mouth, his brows up)
        l = o.mask(ell(52, 46, 9.2, 9.6), .3); shadow(o, l, 0, 2, 1.4, .5); flesh(o, l, dome(o, l, 5, 5, .8), (178, 132, 112), 17, line=2.3, wet=1.); paint(o, o.mask(ell(52, 46.4, 4.7, 5.4)), (40, 15, 20)); [paint(o, stroke(o, curve(f'M{m0 + d * 5} 10.5 Q{m0 + d * 15} 7 {m0 + d * 25} 14'), 3), (40, 62, 60)) for d in (-1, 1)]
def leafy(o, x, y, a, l, w, seed):
    c, s = math.cos(a), math.sin(a); T = lambda d: [[(x + p * c - q * s, y + p * s + q * c) for p, q in e] for e in points(d)]; m = o.mask(T(f'M0 0 C{l * .25} {-w} {l * .7} {-w * .9} {l} {-w * .1} C{l * .72} {w * .8} {l * .3} {w * .9} 0 0 Z')); shadow(o, m, .8, 1.8, 1.2, .5); G = lambda d, k: o.groove(' '.join('M' + ' L'.join(f'{p:.2f} {q:.2f}' for p, q in e) for e in T(d)), k, .1)
    carve(o, m, dome(o, m, 4, 5, .8), (92, 128, 66), seed, cuts=[(G(f'M0 0 Q{l * .5} {-w * .12} {l * .95} {-w * .08}', 1.2), 1.7)] + [(G(f'M{l * z} 0 L{l * (z + .16)} {d * w * .55}', .7), 1.) for z in (.22, .42, .62) for d in (-1, 1)], planes=.2, line=1., grain=.4, dark=(34, 46, 26), edge=1.2, soft=.6)
def stalk(o): limb(o, curve('M20 -4 L20 27 Q25 58 20 92'), lambda t: 5.6 + .8 * math.sin(t * 11), (112, 124, 74), 3, 2); leafy(o, 21, 76, .3, 19, 7.6, 5); leafy(o, 19, 80, math.pi - .36, 18, 7.2, 7); leafy(o, 21, 48, -.35, 13, 5.4, 9)
def jack(o):
    limb(o, [(23, -2), (23, 14)], lambda t: 6.4 + 3 * t, (112, 124, 74), 3, 1); m = o.mask('M23 9 C34 7 44 19 44 33 C44 48 34 56.4 23 56.4 C12 56.4 2 47 2 32 C2 18 12 8 23 9 Z', .7); H = dome(o, m, 16, 20, 1.6); D = np.full((o.H, o.W), 1e9, np.float32); D2 = D.copy(); jit = np.random.default_rng(6)
    # (its knobs: a net of blunt points over a round thing, closer together toward its edge)
    for row in range(-7, 8):
        b = row * .2
        for c in range(-9, 10):
            a = (c + (row % 2) * .5 + jit.normal(0, .09)) * .25 / max(.35, math.cos(b)); bb = b + jit.normal(0, .02)
            if abs(a) < 1.3 and abs(b) < 1.4: d = np.hypot((o.gx - 23 - 22 * math.sin(a) * math.cos(b)) / max(.3, math.cos(a)), (o.gy - 32.6 - 24.8 * math.sin(bb)) / max(.35, math.cos(b))); D2 = np.where(d < D, D, np.minimum(D2, d)); D = np.minimum(D, d)
    knob = smooth(3.1, .2, D); carve(o, m, H + knob * 1.25, (196, 160, 66), 5, cuts=[(smooth(.75, .1, D2 - D) * m * .4 * (.6 + .4 * o.noise(8, 4)), .8)], planes=0, line=.8, grain=.6, dark=(112, 92, 40), light=(-.5, -.62, .6), edge=2, soft=.5); g = smooth(-.2, 1.1, (o.gx - 23) / 21 * .8 + (o.gy - 32) / 24 * .35 + o.noise(9, 3) * .16); o.rgb = lerp(o.rgb, o.rgb * np.array((.66, .92, .72)), (g * m * 1.)[..., None]); paint(o, smooth(2.2, 3.4, nd.distance_transform_edt(m > .5) / S) * smooth(1., .2, D), (252, 232, 150), .5)
def big(o):
    """the whole fruit he rides after: 6-2's, half as big again"""
    t = Sheet(0, 0, 46, 58, 7); jack(t); k = np.dstack([t.rgb * t.a[..., None], t.a]); q = cv2.resize(k, (o.W, o.H), interpolation=cv2.INTER_CUBIC); o.a = np.clip(q[..., 3], 0, 1); o.rgb = np.clip(q[..., :3] / np.maximum(o.a, 1e-3)[..., None], 0, 255)
def spring(o):
    for d, w in (('M14 26 Q5 32 3 41', 6), ('M16 28 Q24 34 25 41', 6)): limb(o, curve(d), lambda t, w=w: w * (1 - .35 * t), BACK, w, 1)
    m = limb(o, curve('M7 42 C15 5 57 5 84 21') + curve('M85 21.6 C99 30.5 115 31 125 13'), lambda t: 14.5 - 3.6 * t + .7 * math.sin(t * 21), ROOT, 41, 2, .02); e = o.mask(ell(125.3, 12.6, 4.4, 3)); carve(o, e, dome(o, e, 3, 4, .6), (198, 172, 128), 5, planes=0, line=.8, grain=.4, edge=1); hang(o, [(26, 9), (40, 5.5), (54, 6)], 45, .45, .8)
def nose(o):
    d = 'M1 19.4 C11 18 12 3.4 23 3.4 C34 3.4 35 18 45 19.4 Z'; m = o.mask(d, .3); paint(o, cv2.dilate(m, np.ones((3, 3)), iterations=round(1.2 * S)) * smooth(0, 1, o.gy), DEEP, .9); glass(o, m, dome(o, m, 8, 9, 1.4), 5); paint(o, stroke(o, points('M2 18.8 C11 17.6 12.6 4.6 23 4.6 C33.4 4.6 35 17.6 44 18.8', 40)[0], 2.9), WHITE); paint(o, stroke(o, points('M19 7 Q14 12 12 18', 14)[0], 1.5) * m, WHITE)
def wake(o):
    x0, far, m = 112 - 9, 112 - 14, 18; r = np.random.default_rng(3)
    for s, wide in ((-1, 13), (1, 27)):
        P = [(x0 - far * u, m + s * wide * u ** .62) for u in np.linspace(0, 1, 60)]; fade = smooth(4, 70, o.gx)
        t = np.zeros_like(o.a); [np.maximum(t, stroke(o, P[a:b], w), out=t) for a, b, w in ((0, 30, 5.2), (16, 46, 4.2), (34, 60, 2.8))]; paint(o, cv2.GaussianBlur(cv2.dilate(t.astype(np.float32), np.ones((3, 3)), iterations=round(1. * S)), (0, 0), .5 * S), DEEP, .7); 
        t = np.zeros_like(o.a); [np.maximum(t, stroke(o, [(x, y + z) for x, y in P[a:b]], w), out=t) for a, b, w, z in ((0, 30, 3.5, 0), (16, 46, 2.8, s * .7), (34, 60, 1.7, s * 1.2))]; paint(o, t, WHITE)
        for u in (.18, .4, .6): k = r.uniform(.5, .9); paint(o, o.mask(ell(x0 - far * u + r.uniform(-3, 3), m + s * (wide * u ** .62 + 3.4), k * 1.6, k * .8, 16)), WHITE)
    o.a = o.a * smooth(2, 92, o.gx)
def bubble(o, R=5.2):
    x, y = o.w / 2, o.h / 2; q = np.hypot(o.gx - x, o.gy - y) / R; paint(o, smooth(1.06 + 1.5 / R, 1.02 + .8 / R, q), DEEP, .85); u = ((o.gx - x) * .5 + (o.gy - y) * .85) / R; o.over(lerp(np.array((238, 246, 245.)), np.array((150, 172, 176.)), smooth(-.7, .7, u)[..., None]), smooth(1.03, .97, q)); clear = smooth(.86, .3, q); o.a = o.a * (1 - .45 * clear); paint(o, smooth(1., .9, q) * smooth(.72, .86, q) * smooth(-.1, -.7, u), WHITE); paint(o, smooth(1.1, .7, np.hypot((o.gx - x + R * .4) / (R * .24), (o.gy - y + R * .42) / (R * .17))), WHITE); paint(o, smooth(1.2, .5, np.hypot(o.gx - x - R * .45, o.gy - y - R * .45) / (R * .14)), WHITE, .8)
def bones(o):
    m = 13; C = (226, 218, 196); K = dict(planes=0, line=1., grain=.35, dark=(120, 108, 88), edge=1., soft=.4)
    for x, l in ((18, 7.2), (22.6, 8.4), (27.2, 7.2), (31.4, 5.2)):
        for d in (-1, 1): e = stroke(o, points(f'M{x - .6} {m} Q{x + 3.4} {m + d * l * .5} {x} {m + d * l}', 14)[0], 2.6); carve(o, e, dome(o, e, 1.5, 1.4, .3), C, int(x), **K)
    e = o.mask(f'M10 {m - 1.5} L36 {m - 1.1} L36 {m + 1.1} L10 {m + 1.5} Z'); carve(o, e, dome(o, e, 1.6, 1.5, .3), C, 3, **K); e = o.mask(f'M34 {m} L42.6 {m - 7.6} Q40 {m} 42.6 {m + 7.6} Z', .2); carve(o, e, dome(o, e, 2, 2.4, .4), C, 5, **K); e = o.mask(f'M1.6 {m + 1.4} C2.4 {m - 6.4} 13 {m - 7.6} 16.6 {m} C13.6 {m + 7} 6 {m + 6.4} 1.6 {m + 1.4} Z', .2); shadow(o, e, .6, 1.2, .8, .4); carve(o, e, dome(o, e, 4, 5, .7), C, 7, **K)
    paint(o, o.groove(f'M2.4 {m + 1.8} Q6 {m + 3.6} 9 {m + 2.6}', 1.1, .1), INK); [paint(o, o.groove(q, 1.3, .1), INK) for q in (f'M7 {m - 3.4} L10.4 {m - .2}', f'M10.4 {m - 3.4} L7 {m - .2}')]
def burp(o): bubble(o, 29)
FN = {'arch': ((0, 0, 420, 250), arch), **{f'fish{i}': ((0, 0, 104, 112), lambda o, i=i: fish(o, i)) for i in range(3)}, 'fruit0': ((0, 0, 46, 58), jack), 'stalk0': ((0, 0, 40, 90), stalk), 'jackfruit0': ((0, 0, 60, 78), big), 'springRoot0': ((0, 0, 132, 40), spring), 'nose0': ((0, 0, 46, 20), nose), 'wake0': ((0, 0, 112, 56), wake), 'bubble0': ((0, 0, 14, 14), bubble), 'bones0': ((0, 0, 44, 26), bones), 'burp0': ((0, 0, 74, 66), burp)}
if __name__ == '__main__':
    D = sys.argv[1]; only = sys.argv[2:]
    for n, (b, f) in FN.items():
        if not only or any(n.startswith(k) for k in only): o = Sheet(*b, 7); f(o); o.save(f'{D}/{n}.png')
