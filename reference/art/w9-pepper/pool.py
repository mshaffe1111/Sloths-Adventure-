"""9-1's POOL (ART-W6, 12-26), $0: a hollow in World 9's own black stone, clear dark water in it, the dawn on its skin.   python3 pool.py <repo> <out>   -> w9-pool.webp, pool.json, pool-look.png
Two dots a px of the world. 'pool' lies behind who is in it, 'pool-veil' (the water before them), 'pool-rim' (the stones before that) and 'pool-ring' (the light where a body goes in) before; its middle at x 215, the ground at y 34, its water's line at y 21"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wood; from wood import *
repo, out = sys.argv[1:3]; K = wood.K = 2; W, H, CX, G, LINE, HALF = 430, 140, 215, 34, 21, 160; INKB = np.array((17, 15, 18.)); T9 = np.asarray(Image.open(repo + '/src/assets/ground/w9.webp').convert('RGB').crop((0, 0, 2048, 1024))).astype(np.float32); done = {}
def noise(P, s, seed, sx=None): n = nd.gaussian_filter(np.random.default_rng(seed).normal(0, 1, (P.h * 2, P.w * 2)), (s * 2, (sx or s) * 2)); return cv2.resize((n / n.std()).astype(np.float32), (P.x.shape[1], P.x.shape[0]), interpolation=cv2.INTER_CUBIC)
def rock(P, x0, y0): k = 1024 / 600; return cv2.remap(T9, ((P.x + x0) * k % 2047).astype(np.float32), ((P.y + y0) * k % 1023).astype(np.float32), cv2.INTER_CUBIC)
def col(P, cx, top, w, h, l=1., seed=0, tilt=0., low=0.):
    """one column of the black stone, its flat six-sided head seen a little from above; its body goes out in the ground after h px"""
    r = np.random.default_rng(seed); j = lambda: r.uniform(-.03, .03) * w; q = [(cx - w * .5, top + j()), (cx - w * .27, top - w * .15 + j()), (cx + w * .25, top - w * .17 + j()), (cx + w * .5, top + tilt * w + j()), (cx + w * .21, top + w * .17 + j()), (cx - w * .24, top + w * .16 + j())]; g = np.clip((top + h - P.y) / (h * .55), 0, 1); g = g * g * (3 - 2 * g); n = noise(P, 1.6, seed) ; tex = rock(P, seed * 97, seed * 41).mean(-1); tex = (tex - nd.gaussian_filter(tex, 40)) * .5
    P.lay(INKB, P.line([q[0], (q[0][0], top + h)], 1.7) * g); P.lay(INKB, P.line([q[3], (q[3][0], top + h)], 1.7) * g)
    for a, b, c in ((q[0], q[5], .92), (q[5], q[4], .74), (q[4], q[3], .5)): P.lay(np.clip(np.array((66, 65, 69.)) * l * c * (1 + .05 * n)[..., None] + tex[..., None] * c, 0, 255), P.poly([a, b, (b[0], top + h), (a[0], top + h)]) * g)
    for a in (q[5], q[4]): P.lay(INKB, P.line([a, (a[0], top + h)], 1.) * g * .85); P.on((112, 111, 116), P.line([(a[0] - 1.1, a[1] + 2), (a[0] - 1.1, top + h * .6)], .7) * g * .35 * l)
    P.lay(np.clip(np.array((98, 96, 101.)) * l * (1 + .05 * n)[..., None] + tex[..., None], 0, 255), P.poly(q)); P.on((160, 146, 150), P.line([q[0], q[1], q[2]], 1.2) * .5 * l); P.lay(INKB, P.line(q + q[:1], 1.5)); return q
FLOOR = [(-154, 60, 36), (-124, 84, 40), (-84, 95, 46), (-42, 102, 44), (2, 97, 46), (44, 104, 42), (86, 93, 46), (124, 79, 38), (153, 57, 34)]
floor = lambda x: np.interp(x - CX, [q[0] for q in FLOOR], [q[1] for q in FLOOR])
deep = lambda P: np.clip((P.y - LINE) / 74, 0, 1)
hollow = lambda P: P.poly([(CX - HALF - 6, 12), (CX + HALF + 6, 12)] + [(CX + x + s * w * .5, y + 3) for x, y, w in FLOOR[::-1] for s in (1, -1)])
# behind
P = Pic(W, H); m = hollow(P); d = deep(P); r = rock(P, 300, 420); r = r / 48.; wat = np.stack([np.interp(d, (0, .16, .5, 1), c) for c in ((126, 84, 38, 14), (178, 150, 92, 44), (172, 152, 104, 58))], -1); P.lay(np.clip(wat * (.55 + .45 * np.clip(r, .3, 1.7)), 0, 255), m)
for a, b, l, k in ((-118, 24, 70, .8), (-52, 34, 86, 1.), (22, 22, 78, .8), (78, 30, 66, .9)):   # (the day goes down into it)
    u = (P.x - CX - a - (P.y - LINE) * .34) / (b * (.5 + .5 * d)); P.on((178, 222, 204), np.exp(-u ** 2 * 3) * np.clip(1 - (P.y - LINE) / l, 0, 1) * .30 * k * m)
n = np.abs(noise(P, 1.5, 5, 5.)); P.on((206, 240, 224), np.clip(1 - n / .16, 0, 1) * np.clip(1 - (P.y - LINE - 3) / 26, 0, 1) * (P.y > LINE + 1) * .32 * m); P.on(INKB, np.clip(1 - nd.distance_transform_edt(m > .5) / P.Z / 7, 0, 1) ** 1.6 * .62 * (P.y > LINE + 2) * m)
for i, x in enumerate(np.linspace(-150, 150, 10)): col(P, CX + x, 11.5 + 1.2 * math.sin(i * 2.1), 36, 9, .74 + .05 * (i % 3), 30 + i)
sk = P.poly([(CX - HALF, 13.5), (CX + HALF, 13.5), (CX + HALF + 3, LINE + 1), (CX - HALF - 3, LINE + 1)]); f = np.clip((P.y - 13) / 8, 0, 1); sky = np.array((150, 116, 124.)) * (1 - f)[..., None] + np.array((224, 178, 172.)) * f[..., None]; s2 = noise(P, .5, 8, 9.); P.lay(sky * (.93 + .05 * s2[..., None]), sk); P.on((104, 150, 152), np.clip(s2 - .2, 0, 1) * .6 * sk); P.on((255, 238, 222), np.clip(s2 - 1.3, 0, 1) * .9 * sk); P.on(INKB, np.exp(-((P.y - 13.2) / 1.) ** 2) * .55 * sk)
P.o[..., 3] *= np.clip((P.x - 2) / 6, 0, 1) * np.clip((W - 2 - P.x) / 6, 0, 1); done['pool'] = P
# before: the water, thin and light at its line, dimmer the deeper
P = Pic(W, H); m = hollow(P); d = deep(P); wave = LINE + .9 * np.sin(P.x / 13.) + .6 * np.sin(P.x / 5.7 + 1); u = P.y - wave; a = np.interp(u, (-.3, .3, 5, 16, 34, 80), (0, .40, .46, .66, .84, .92)) * m; c = np.stack([np.interp(d, (0, .2, .55, 1), q) for q in ((74, 44, 20, 9), (142, 104, 62, 32), (146, 116, 76, 44))], -1); P.o[..., :3], P.o[..., 3] = c, a
P.lay((238, 250, 242), np.exp(-(u / .62) ** 2) * m * .95); P.lay((176, 224, 214), np.exp(-((u - 2.2) / 1.1) ** 2) * m * .35); g = noise(P, .55, 12, 7.); P.on((214, 242, 232), np.clip(g - 1.15, 0, 1) * 1.2 * np.clip(1 - (u - 3) / 15, 0, 1) * (u > 3) * m); done['pool-veil'] = P
# and its stones
P = Pic(W, H)
for i, (x, y, w) in sorted(enumerate(FLOOR), key=lambda q: q[1][1]): col(P, CX + x, y, w, 34, .60 + .05 * (i % 3), 50 + i)
for x, y, w, h, l, s in ((-201, 30, 24, 40, .8, 70), (200, 29, 26, 42, .78, 71), (-178, 17, 34, 66, 1.02, 72), (177, 19, 32, 62, .98, 73), (-162, 34, 18, 44, .8, 74), (161, 36, 18, 40, .76, 75)): col(P, CX + x, y, w, h, l, s)
for x in (-178, -160, 161, 177): P.on((206, 240, 228), np.exp(-(((P.x - CX - x) / 9) ** 2 + ((P.y - LINE - 4) / 6) ** 2)) * .22 * (P.o[..., 3] > .5))   # (the water's light on them)
done['pool-rim'] = P
P = Pic(120, 16); u, v = (P.x - 60) / 57, (P.y - 7) / 5.2; e = np.sqrt(np.clip(1 - u * u, 0, 1)); y = 7 + 4.2 * e; P.lay((240, 252, 246), np.exp(-((P.y - y + 1.6) / .75) ** 2) * np.clip(e * 3, 0, 1)); P.lay((198, 234, 224), np.exp(-((P.y - y - 1.8) / .55) ** 2) * np.clip(e * 3 - .8, 0, 1) * (np.sin(P.x / 5.1) > -.35) * .75); done['pool-ring'] = P
P = Pic(40, 70); a = np.zeros(P.x.shape)
for k, (x, w, ph) in enumerate(((15, 4.6, 0), (25, 3.8, 2.1))): t = P.y / 70; a = np.maximum(a, np.exp(-((P.x - x - 5.5 * np.sin(P.y / 11 + ph) * (1.1 - t)) / (w * (1.25 - .5 * t))) ** 2) * np.sin(np.clip(t, 0, 1) * math.pi) ** .9)
P.lay((255, 246, 240), a * .62); done['pool-steam'] = P
y = 0; ims = {n: Q.small() for n, Q in done.items()}; box = {}; o = Image.new('RGBA', (W * 2, H * 6 + 160))
for n in ('pool', 'pool-veil', 'pool-rim'): o.paste(ims[n], (0, y)); box[n] = [0, y, W * 2, H * 2]; y += H * 2 + 4
x = 0
for n in ('pool-ring', 'pool-steam'): o.paste(ims[n], (x, y)); box[n] = [x, y, *ims[n].size]; x += ims[n].width + 4
o = o.crop((0, 0, W * 2, y + 140)); o.save(out + '/w9-pool.webp', quality=88, method=6); json.dump(box, open(out + '/pool.json', 'w')); print(o.size, os.path.getsize(out + '/w9-pool.webp'), box)
L = Image.new('RGBA', (W * 2, H * 2), (232, 168, 160, 255)); L.paste((40, 39, 41, 255), (0, G * 2, W * 2, H * 2)); [L.alpha_composite(ims[n]) for n in ('pool', 'pool-veil', 'pool-rim')]; L.convert('RGB').resize((W * 4, H * 4), 1).save(out + '/pool-look.png')
