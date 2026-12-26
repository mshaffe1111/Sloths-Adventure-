"""9-5 THE CRUST (ART-W6, 12-25), $0, painted here: the step that is hot (soft, light, it bulges and drips) and the step that is cold (flat, dark, cut square out of World 9's columns); the post that carries him up, the boulder
that is cross when it is hot and asleep when it is cold, the ledges.  python3 crust.py <repo> <out>      3 dots a px of the world"""
import sys, os, json, math; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), q) for q in ('../w9-ember', '../w9-pepper', '../w8-moth')]
from ember import *
done = {}; RIM = np.array((104, 30, 18.)); G9 = np.asarray(Image.open(repo + '/src/assets/ground/w9.webp').convert('RGBA')).astype(np.float32)
def lava(v): return np.stack([np.interp(v, (0, .22, .45, .7, 1), c) for c in ((168, 224, 250, 255, 255), (38, 78, 134, 206, 246), (18, 24, 36, 92, 196))], -1)
def bands(v, n=5, s=.3): q = v * n; f = np.floor(q); return (f + np.clip((q - f - (1 - s) / 2) / s, 0, 1)) / n
# THE HOT STEP, 118 x 64, its top's middle at 59, 16; four of them, their drops now long, now short
for k in range(4):
    P = Pic(118, 64); X, Y = P.x - 59, P.y - 16; ph = k * math.pi / 2; half = 48.5; e = np.sqrt(np.clip(1 - (np.abs(X) / half) ** 5, 0, 1)); top = 12 - e * (12 + 3.4 * np.exp(-((np.abs(X) - 23) / 15) ** 2)); bot = 12 + e * 11.5
    for cx, w, l, p in ((-36, 5.2, 8, 0), (-15, 6.4, 13, 1.9), (7, 5, 7, 3.4), (22, 6.8, 15, 4.6), (39, 4.6, 7, 5.6)): bot = bot + (l + 3.6 * math.sin(ph + p)) * np.exp(-np.abs((X - cx) / w) ** 2.6) * e
    d = np.minimum(np.minimum(Y - top, bot - Y), (half - np.abs(X)) * 1.6) - 9. * (np.abs(X) > half - .9); m = np.clip(d * 1.2 + .3, 0, 1); P.lay((255, 150, 60), nd.gaussian_filter(m, 5 * P.Z) * .42); P.lay(RIM, np.clip(d * 1.2 + 2.2, 0, 1))
    v = np.clip(d / 10, 0, 1) * .62 + .42 * np.clip(1 - np.abs(Y - 7) / 13, 0, 1) + .05 * noise(P, 2.6, 11 + k) - .22 * np.clip((Y - 20) / 16, 0, 1); P.lay(lava(bands(np.clip(v, .04, 1))), m)
    # (a skin of thin plates swims on it, the light between them)
    for i, (a, b, y0, r) in enumerate(((-43, -25, 3.2, 3.2), (-21, -5, 1.4, 3.4), (0, 14, 3.4, 2.8), (18, 35, .8, 3.3), (38, 45, 4.4, 2.2))):
        c = (a + b) / 2 + 1.6 * math.sin(ph + i); w = (b - a) / 2; q = [(59 + c - w, 16 + y0 + .6), (59 + c - w * .5, 16 + y0 - r * .8), (59 + c + w * .55, 16 + y0 - r * .65), (59 + c + w, 16 + y0 + .9), (59 + c + w * .4, 16 + y0 + r), (59 + c - w * .55, 16 + y0 + r * .8)]; P.on((206, 92, 38), P.poly(q, 1.2) * .92); P.on((255, 236, 170), P.line([q[0], q[1], q[2], q[3]], .8) * .8)
    for x, y, r in ((-8, 13, 2.2), (27, 11, 2.8), (-31, 12, 1.8)): P.on((255, 250, 220), np.clip((r - np.hypot(X - x, Y - y - 1.2 * math.sin(ph + x))) * 2, 0, 1) * .85)
    done[f'hot{k}'] = P
# THE COLD STEP, 104 x 44, its top's middle at 52, 7: five or six columns, cut flat on top; three of them, none like the other
def prisms(P, x0, x1, y0, lens, seed, tops=5., dark=1., lit=1.):
    r = np.random.default_rng(seed); n = len(lens); cut = np.linspace(x0, x1, n + 1); cut[1:-1] += r.uniform(-2.6, 2.6, n - 1); N = noise(P, 1.6, seed)
    for i, l in enumerate(lens):
        a, b = cut[i], cut[i + 1]; m_ = a + (b - a) * r.uniform(.40, .62); y1 = y0 + l; q = [(a, y0), (b, y0), (b, y1 - 1.6), (m_, y1 + 1.8), (a, y1 - 2.2)]; P.lay(INK9, P.poly(q)); g = (1.12 - .34 * np.clip((P.y - y0) / 26, 0, 1)) * (1 + .05 * N)
        P.on(np.array((74, 71, 80.)) * dark * g[..., None] * r.uniform(.92, 1.10), P.poly([(a + .8, y0), (m_, y0), (m_, y1 + .6), (a + .8, y1 - 2.8)], 1.)); P.on(np.array((45, 43, 51.)) * dark * g[..., None] * r.uniform(.92, 1.10), P.poly([(m_, y0), (b - .8, y0), (b - .8, y1 - 2.4), (m_, y1 + .6)], 1.)); P.on((112, 108, 118), P.line([(m_, y0 + 2), (m_, y1 - 1)], .8) * .55); P.lay(INK9, P.line([(a, y0), (a, y1 - 2)], 1.1)); P.lay(INK9, P.line([(a, y1 - 2.2), (m_, y1 + 1.8), (b, y1 - 1.6)], 1.2))
    P.lay(INK9, P.line([(x1, y0), (x1, y0 + lens[-1] - 1.6)], 1.2)); return cut
def lid(P, x0, x1, y, cut, col, h=5.):  # (the tops, seen a little from above: one flat line)
    P.lay(np.array(col, float), P.poly([(x0 + 3, y - h), (x1 - 3, y - h), (x1, y), (x0, y)])); [P.on(INK9, P.line([(c, y), (c + (1.6 if i % 2 else -1.6), y - h)], .8) * .55) for i, c in enumerate(cut[1:-1])]; P.on((226, 222, 230), P.line([(x0 + 4, y - h + 1.1), (x1 - 4, y - h + 1.1)], .9) * .7); P.lay(INK9, P.line([(x0, y), (x0 + 3, y - h), (x1 - 3, y - h), (x1, y), (x0, y)], 1.3))
for k, lens in enumerate(((23, 27, 21, 29, 23), (26, 21, 28, 23, 26, 21), (21, 29, 24, 21, 27))):
    P = Pic(104, 44); cut = prisms(P, 5, 99, 8, lens, 40 + k); lid(P, 5, 99, 8, cut, (134, 130, 140), 5.4)
    for q in ([[(33, 9), (38, 16), (35, 21), (39, 27)], [(74, 27), (71, 20), (77, 14)]], [[(26, 24), (30, 17), (27, 11)], [(68, 9), (72, 15), (69, 22)]], [[(47, 10), (43, 17), (48, 23)], [(85, 26), (81, 19), (86, 13)]])[k]: P.on((14, 11, 17), P.line(q, 1.1)); P.on((116, 112, 122), P.line([(x + 1.1, y + .3) for x, y in q], .6) * .6)
    done[f'cold{k}'] = P
# (stone for good: it has grown a foot; and the post under the step that carries him up, 40 x 60, repeats)
P = Pic(76, 34); prisms(P, 6, 70, -2, (9, 19, 31, 24, 12), 51, dark=.86); done['root'] = P
P = Pic(40, 60); wob = np.sin(P.y / 60 * 2 * math.pi)
for a, b, c in ((3, 12, 78), (12, 21, 52), (21, 30, 66), (30, 37, 40)): P.lay(np.array((1, .96, 1.06)) * c * (1 + .05 * wob)[..., None], ((P.x >= a) & (P.x < b)) * 1.)
for x in (3, 12, 21, 30, 37): P.lay(INK9, P.line([(x, -1), (x, 61)], 1.5 if x in (3, 37) else 1.)); P.on((128, 124, 134), P.line([(x + 1.3, -1), (x + 1.3, 61)], .6) * (.5 if x < 30 else 0))
for q in ([(3, 14), (7.5, 16.5), (12, 14.5)], [(12, 38), (16.5, 40.5), (21, 38.6)], [(21, 22), (25.5, 24.4), (30, 22.4)], [(30, 48), (33.5, 49.8), (37, 48.4)], [(3, 50), (7.5, 52.4), (12, 50.4)]): P.on(INK9, P.line(q, 1.) * .9); P.on((128, 124, 134), P.line([(x, y + 1.2) for x, y in q], .6) * .5)
done['post'] = P
# THE BOULDER, 76 x 76, its middle at 38, 38, 58 across. Hot: plates that swim on fire (this turns); its light and shade lie still on it; cold: cut, black, flat on top
def ball(P, r, n=40, a=1.1, seed=1): g = np.random.default_rng(seed); return [(38 + (r + a * math.sin(5 * q + seed) + a * .7 * math.sin(9 * q)) * math.cos(q), 38 + (r + a * math.sin(5 * q + seed) + a * .7 * math.sin(9 * q)) * math.sin(q)) for q in np.linspace(0, 2 * math.pi, n + 1)[:-1]]
P = Pic(76, 76); R = np.hypot(P.x - 38, P.y - 38); P.lay((255, 146, 56), np.clip(1 - (R - 27) / 10, 0, 1) ** 2 * .5 * (R > 20)); P.lay(RIM, P.poly(ball(P, 29.6))); n = noise(P, 2.2, 3); P.on(lava(np.clip(.72 - .012 * R + .06 * n, 0, 1)), P.poly(ball(P, 28)))
seeds = [(38 + r * math.cos(a), 38 + r * math.sin(a)) for r, a in ((0, 0), (17, .3), (17.5, 1.35), (16.5, 2.4), (18, 3.5), (17, 4.5), (17, 5.45), (28, .85), (28, 1.95), (28, 3.0), (28, 4.0), (28, 5.0), (28, 6.0))]; D = np.sort(np.stack([np.hypot(P.x - x, P.y - y) for x, y in seeds]), 0); near = np.argmin(np.stack([np.hypot(P.x - x, P.y - y) for x, y in seeds]), 0); gap = D[1] - D[0] + .8 * n
pl = np.clip((gap - 3.4) * .9, 0, 1) * P.poly(ball(P, 28)); tone = np.array([1, 1.1, .9, 1.05, .94, 1.12, .92, 1, .9, 1.08, .95, 1.06, .9])[near]; P.on(np.array((172, 62, 32)) * tone[..., None], pl); P.on((226, 116, 54), np.clip(1 - np.abs(gap - 5.4) / 1.4, 0, 1) * pl * .7); done['ball-hot'] = P
P = Pic(76, 76); c = P.poly(ball(P, 29.6)); L = np.clip(((38 - P.x) * .5 + (38 - P.y) * .85) / 29, -1, 1); P.lay((40, 8, 14), c * np.clip(-L - .15, 0, 1) * .55); P.lay((255, 240, 190), c * np.clip(L - .45, 0, 1) * .55 * np.clip((R - 14) / 10, 0, 1)); done['ball-light'] = P
P = Pic(76, 76); pts = [(38 + r * math.cos(a), 38 + r * math.sin(a)) for r, a in ((29, .12), (28, .82), (29.6, 1.5), (28.4, 2.15), (29, 2.85), (28.6, 3.5), (29.8, 4.2), (29.4, 5.2), (28.6, 5.75))]; hub = [(27, 27), (47, 25), (52, 43), (39, 54), (24, 43)]; P.lay(INK9, P.poly(pts, 2.)); n = noise(P, 1.5, 6)
F = [([pts[5], pts[6], hub[0]], 1.15), ([pts[6], pts[7], hub[1], hub[0]], 1.75), ([pts[7], pts[8], hub[1]], 1.2), ([pts[8], pts[0], hub[2], hub[1]], .72), ([pts[0], pts[1], hub[2]], .56), ([pts[1], pts[2], hub[3], hub[2]], .50), ([pts[2], pts[3], hub[3]], .54), ([pts[3], pts[4], hub[4], hub[3]], .66), ([pts[4], pts[5], hub[0], hub[4]], .92), (hub, 1.0)]
for q, l in F: cx, cy = np.mean(q, 0); P.lay(np.array((78, 75, 85.)) * l * (1 + .05 * n)[..., None], P.poly([(cx + (x - cx) * .95, cy + (y - cy) * .95) for x, y in q], 1.2))
P.on((222, 218, 228), P.line([pts[6], pts[7]], 1.4) * .8); P.lay(INK9, P.line(pts + pts[:1], 1.8)); [P.on(INK9, P.line(q, 1.1) * .9) for q in ([(60, 34), (55, 38), (58, 44), (53, 49)], [(17, 46), (22, 49), (20, 55)])]; done['ball-cold'] = P
# its face, 52 x 30, between its eyes at 26, 15: cross; asleep; and waking, one lid up. Its pupils go where it looks
P = Pic(52, 34)
for s in (-1, 1): cx = 26 + s * 10.5; P.lay(INK9, np.clip((1 - np.hypot((P.x - cx) / 9.2, (P.y - 17) / 9.6)) * 9, 0, 1)); P.lay((255, 244, 208), np.clip((1 - np.hypot((P.x - cx) / 7.8, (P.y - 17) / 8.2)) * 8, 0, 1))
done['eyes'] = P
P = Pic(52, 34)
for s in (-1, 1): cx = 26 + s * 10.5; P.lay((120, 40, 24), P.poly([(cx - s * 10.5, 5), (cx + s * 10, 3), (cx + s * 9.6, 9.6), (cx, 13), (cx - s * 9.6, 17)])); P.lay(INK9, P.line([(cx - s * 10.6, 17.2), (cx - s * 1, 13.4), (cx + s * 10.4, 8.6)], 3.2))
P.lay(INK9, P.line([(21, 31.5), (26, 29.4), (31, 31.5)], 2.)); done['brows'] = P
P = Pic(10, 10); P.lay(INK9, np.clip((4.4 - np.hypot(P.x - 5, P.y - 5)) * 2, 0, 1)); P.lay((255, 250, 235), np.clip((1.4 - np.hypot(P.x - 6.3, P.y - 3.6)) * 2, 0, 1)); done['pupil'] = P
P = Pic(52, 34)
for s in (-1, 1): cx = 26 + s * 10.5; P.lay((198, 194, 206), P.line([(cx - 6.6, 16), (cx - 3.4, 19.4), (cx, 20.4), (cx + 3.4, 19.4), (cx + 6.6, 16)], 2.4)); [P.lay((198, 194, 206), P.line([(cx + s * a, 18.6 - abs(a - 4) * .5), (cx + s * (a + 1.4), 21.4 - abs(a - 4) * .5)], 1.1)) for a in (2.4, 4.6, 6.4)]
P.lay((160, 156, 170), P.line([(22.6, 27), (25, 29), (28, 29), (30.4, 27)], 1.6)); done['shut'] = P
P = Pic(52, 34)
for s in (-1, 1): cx = 26 + s * 10.5; h = 3.4 if s < 0 else 1.7; P.lay(INK9, np.clip((1 - np.hypot((P.x - cx) / 8.6, (P.y - 17) / (h + 1.6))) * 5, 0, 1)); P.lay((255, 206, 120), np.clip((1 - np.hypot((P.x - cx) / 7.2, (P.y - 17) / h)) * 4, 0, 1)); P.lay(INK9, np.clip((2.2 - np.hypot(P.x - cx, (P.y - 17) * 1.3)) * 2, 0, 1))
done['waking'] = P
# THE LEDGE at the top, 172 x 92, his feet at y 22, and the lizard's, 100 x 66, y 20: the ground's own rock and its own crown, hung with short columns, baked by the sun
CROWN = G9[2050:2210, 0:1024]
def ledge(w, h, foot, lens, seed, off):
    P = Pic(w, h); prisms(P, 10, w - 10, foot + 4, lens, seed, dark=1.12); P.o[..., :3] = P.o[..., :3] * np.array((1.32, 1.08, .84)); k = CROWN[:, off:off + int(w * 2)]; big = cv2.resize(k, (P.x.shape[1], int(k.shape[0] * P.x.shape[1] / k.shape[1])), interpolation=cv2.INTER_CUBIC).clip(0, 255); r = np.where((big[..., 3] > 128).mean(1) > .92)[0][0]; y0 = int(foot * P.Z) - r; q = np.zeros(P.x.shape + (4,)); ys = slice(max(0, y0), min(q.shape[0], y0 + big.shape[0])); q[ys] = big[ys.start - y0:ys.stop - y0]; f = np.clip((P.x - 2) / 7, 0, 1) * np.clip((w - 2 - P.x) / 7, 0, 1); slab = P.poly([(5, foot - 3), (w - 5, foot - 3), (w - 6, foot + 5), (w - 12, foot + 13), (12, foot + 13), (6, foot + 5)], 2.); keep = np.where(P.y < foot + 1, f, np.maximum(slab, (P.y > foot + 12.5) * (np.abs(P.x - w / 2) < w / 2 - 14))); P.lay(q[..., :3] * np.array((1.10, 1.0, .86)), q[..., 3] / 255 * keep); P.lay(INK9, P.line([(5, foot), (6, foot + 5), (12, foot + 13), (w - 12, foot + 13), (w - 6, foot + 5), (w - 5, foot)], 1.3) * .9); return P
done['ledge'] = ledge(172, 92, 24, (30, 47, 38, 58, 44, 60, 40, 26), 61, 60); done['nub'] = ledge(100, 78, 22, (18, 34, 44, 30, 16), 62, 420)
# steam as one turns cold, 44 x 44; the shadow of who comes down, 100 x 20
P = Pic(44, 44); m = np.zeros(P.x.shape)
for x, y, r in ((16, 26, 10), (28, 25, 11), (22, 16, 9.5), (32, 17, 6), (12, 18, 6)): d = np.hypot(P.x - x, P.y - y) / r; a = np.clip((1 - d) * 3.2, 0, 1); P.lay(np.array((255, 252, 246)) * (1 - .10 * np.clip((P.y - y) / r, 0, 1))[..., None], a * .92)
done['puff'] = P; P = Pic(100, 20); P.lay((18, 12, 16), np.clip(1 - np.hypot((P.x - 50) / 48, (P.y - 10) / 9), 0, 1) ** .7 * .8); done['drop'] = P
# (12-26, ENG-W5H's three) THE LEDGES AT THE ROADS' TURNS, 124 x 56, his feet at y 16: noon's own warm stone, flat on top and as wide as he can stand on, a little dry grass; two of them
NOON = np.array((1.42, 1.13, .84))
def blades(P, x, y, n, long, seed, col):
    r = np.random.default_rng(seed)
    for i in range(n): t = r.normal(0, .5); l = long * r.uniform(.55, 1.1); bx = x + r.uniform(-4, 4); q = [(bx - 1.1, y), (bx + math.sin(t) * l * .45 - .8, y - math.cos(t) * l * .6), (bx + math.sin(t) * l, y - math.cos(t) * l * .92), (bx + math.sin(t) * l * .45 + .8, y - math.cos(t) * l * .55), (bx + 1.1, y)]; P.lay(INK9, P.line(q, 1.5)); P.lay(np.array(col, float) * r.uniform(.8, 1.15), P.poly(q))
for k, (lens, seed, grass) in enumerate((((17, 25, 21, 32, 24, 28, 16), 71, ((14, 5), (104, 7))), ((19, 29, 33, 22, 27, 18), 75, ((22, 7), (92, 4))))):
    P = Pic(124, 56); cut = prisms(P, 5, 119, 17, lens, seed, dark=1.16); P.o[..., :3] = np.clip(P.o[..., :3] * NOON, 0, 255); lid(P, 5, 119, 17, cut, (226, 196, 150), 6.4); n = noise(P, 2.4, seed); P.on((190, 154, 112), np.clip(n - .7, 0, 1) * .5 * ((P.y > 11.6) & (P.y < 16.4) & (P.x > 9) & (P.x < 115)))
    for x, m in grass: blades(P, x, 13.4, m, 9, seed + int(x), (142, 128, 74))
    for q in ([[(30, 18), (34, 26), (31, 32)], [(84, 40), (80, 33), (85, 27)]], [[(48, 44), (52, 36), (49, 30)], [(98, 18), (94, 25), (97, 31)]])[k]: P.on((58, 36, 28), P.line(q, 1.1)); P.on((214, 176, 134), P.line([(x + 1.1, y + .3) for x, y in q], .6) * .6)
    done['turn' + 'ab'[k]] = P
# THE LIFT at a road's end, 104 x 92, its top's middle at 52, 7: the cold step on the head of its own post. Three points cut into the post, one over the other, and the light runs up through them ('lift-lit', 40 x 26: one of them, alight)
UP = (43, 56, 69); peak = lambda y, w=11., h=7.5: [(52 - w, y + h), (52, y), (52 + w, y + h)]
P = Pic(104, 92); P.lay(np.array((66, 63, 72.)), P.poly([(33, 24), (71, 24), (71, 84), (62, 89), (52, 85.5), (43, 90), (33, 85)])); hub = done['post'].o; ph, pw = hub.shape[:2]
for y0 in (24, 84): ys = np.arange(int(y0 * P.Z), min(P.x.shape[0], int((y0 + 60) * P.Z))); src = hub[(ys - int(24 * P.Z)) % ph]; x0 = int(32 * P.Z); m = P.poly([(33, 24), (71, 24), (71, 84), (62, 89), (52, 85.5), (43, 90), (33, 85)])[ys][:, x0:x0 + pw] * src[..., 3]; P.o[ys, x0:x0 + pw, :3] = P.o[ys, x0:x0 + pw, :3] * (1 - m[..., None]) + src[..., :3] * m[..., None]
P.lay(INK9, P.line([(33.4, 26), (33.4, 85), (43, 90), (52, 85.5), (62, 89), (70.6, 84), (70.6, 26)], 1.5))
for y in UP: P.lay((22, 17, 24), P.line(peak(y), 4.6)); P.on((132, 126, 138), P.line([(x, y_ + 2.9) for x, y_ in peak(y)], .8) * .8)
cut = prisms(P, 5, 99, 8, (20, 25, 22, 24, 19), 93); lid(P, 5, 99, 8, cut, (156, 150, 160), 5.8); done['lift'] = P
P = Pic(40, 28); q = [(9, 18), (20, 10.5), (31, 18)]; g = P.line(q, 3.); P.lay((255, 214, 130), np.clip(nd.gaussian_filter(g, 4.2 * P.Z) * 2.6, 0, 1) * .75); P.lay((255, 206, 112), P.line(q, 4.4)); P.lay((255, 246, 208), P.line(q, 2.2)); done['lift-lit'] = P
# THE TWO THAT HAVE MET, asleep, 100 x 66, their step's top at y 62: one big, one small, each its own stone, the small one's head against the big one's side
def stone(P, cx, cy, r, turn, col, seed, corners):
    g = np.random.default_rng(seed); at = lambda a, q: (cx + r * q * math.cos(a), cy + r * q * math.sin(a)); A = np.linspace(0, 2 * math.pi, corners + 1)[:-1] + turn + g.uniform(-.09, .09, corners); O = [at(a, g.uniform(.97, 1.03)) for a in A]; O = [(x, min(y, cy + r * .955)) for x, y in O]; inner = [at(a + math.pi / corners, .54 + g.uniform(-.05, .05)) for a in A[::2]]; I = sorted(inner, key=lambda p: math.atan2(p[1] - cy, p[0] - cx)); n = noise(P, 1.5, seed)
    P.lay(INK9, P.poly(O, 2.)); col = np.array(col, float); hub = (np.mean([p[0] for p in I]), np.mean([p[1] for p in I]))
    def tone(q): x, y = np.mean(q, 0); return .98 + .62 * (-.45 * (x - cx) / r - .89 * (y - cy) / r)
    near = [min(range(len(I)), key=lambda j: math.hypot(I[j][0] - (a[0] + b[0]) / 2, I[j][1] - (a[1] + b[1]) / 2)) for a, b in zip(O, O[1:] + O[:1])]; F = [[a, b, I[j]] for a, b, j in zip(O, O[1:] + O[:1], near)] + [[O[(i + 1) % corners], I[near[i]], I[near[(i + 1) % corners]]] for i in range(corners) if near[i] != near[(i + 1) % corners]] + [I]
    for q in F: P.lay(INK9, P.poly(q, .5))
    for q in F: x, y = np.mean(q, 0); P.lay(col * tone(q) * (1 + .05 * n)[..., None], P.poly([(x + (u - x) * .95, y + (v - y) * .95) for u, v in q], .8))
    P.lay(INK9, P.line(O + O[:1], 1.8)); top = min(range(corners), key=lambda i: O[i][1] + O[(i + 1) % corners][1]); P.on((226, 222, 232), P.line([O[top], O[(top + 1) % corners]], 1.3) * .8)
def asleep(P, cx, cy, tilt, k, wide=1.):
    c, s = math.cos(tilt), math.sin(tilt); T = lambda q: [(cx + (x * c - y * s) * k, cy + (x * s + y * c) * k) for x, y in q]; col = (212, 208, 220)
    for e in (-1, 1):
        x = e * 9.8 * wide; P.lay(INK9, P.line(T([(x - 6.4, -1), (x - 3.3, 2.2), (x, 3.2), (x + 3.3, 2.2), (x + 6.4, -1)]), 3.6 * k) * .7); P.lay(col, P.line(T([(x - 6.4, -1), (x - 3.3, 2.2), (x, 3.2), (x + 3.3, 2.2), (x + 6.4, -1)]), 2.3 * k)); [P.lay(col, P.line(T([(x + e * a, 1.6 - abs(a - 4) * .5), (x + e * (a + 1.5), 4.6 - abs(a - 4) * .5)]), 1.1 * k)) for a in (2.4, 4.6, 6.4)]
P = Pic(100, 66); stone(P, 74, 40.5, 22.5, .35, (92, 84, 88), 5, 8); P.lay(INK9, np.clip(1 - np.hypot((P.x - 60) / 13, (P.y - 46) / 20), 0, 1) * .5 * P.poly([(50, 18), (97, 18), (97, 62), (50, 62)])); asleep(P, 75, 41, -.30, .84); P.lay((188, 180, 190), P.line([(74.5, 50.2), (76.8, 51.6), (79.4, 50.4)], 1.4))
stone(P, 31, 33.6, 28.6, .12, (78, 75, 85), 12, 9); asleep(P, 33, 33, .16, 1.); P.lay((178, 174, 188), P.line([(27.5, 42.6), (30.5, 45), (34, 45.2), (36.8, 43.6)], 1.6)); [P.on(INK9, P.line(q, 1.1) * .9) for q in ([(12, 36), (16, 40), (14, 46), (19, 50)], [(84, 28), (81, 32), (84.6, 35)])]
P.lay(INK9, P.poly([(4, 61), (96, 61), (92, 63), (8, 63)], .5) * .35); done['two'] = P
WD = 1240; xx_ = yy_ = row = 0; o = Image.new('RGBA', (WD, 2400)); box = {}
for n, i in sorted(((n, P.small()) for n, P in done.items()), key=lambda q: -q[1].height):
    if xx_ + i.width > WD: xx_, yy_, row = 0, yy_ + row + 4, 0
    o.paste(i, (xx_, yy_)); box[n] = [xx_, yy_, i.width, i.height]; xx_ += i.width + 4; row = max(row, i.height)
o = o.crop((0, 0, WD, yy_ + row)); o.save(out + '/w9-crust.webp', quality=88, method=6); print(o.size, os.path.getsize(out + '/w9-crust.webp')); json.dump(box, open(out + '/crust.json', 'w')); b = Image.new('RGB', o.size, (246, 226, 176)); b.paste(o, (0, 0), o); b.save(out + '/crust-look.png')
