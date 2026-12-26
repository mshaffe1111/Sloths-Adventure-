"""9-2's HEAT AND ITS SIDE WALLS (ART-W6, 12-26, ENG-W5G's wishes 4 and 9), $0.   python3 air.py <repo> <out>   -> crust-breath.png, crust-rush.png (120 x 240, they run upward without a seam), crust-side.png (68 x 240, repeats downward; the shaft on its right), crust-cap.png, air-all.png
The heat is steam and light, no red, no flame: lava costs a heart, this never does. Out of one hole a slow breath in curls; out of two a white rush"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w9-pepper'))
import wood; from wood import *
W, H = 120, 240; done = {}; INKB = np.array((20, 17, 21.))
def wrap(p): return p % 1
side = lambda P, soft: np.clip(np.minimum(P.x - 5 + 2.5 * np.sin(P.y / H * 2 * math.pi * 3), 115 - P.x + 2.5 * np.sin(P.y / H * 2 * math.pi * 2 + 1)) / soft, 0, 1)
def curl(P, x, y, l, w, bend, a, seed):
    """one curl of steam that climbs, its foot at x, y (it goes on over the picture's end)"""
    m = 0
    for k in (-1, 0, 1): u = (y + k * H - P.y) / l; on = (u > 0) & (u < 1); c = x + bend * np.sin(u * 5.6 + seed) * (.35 + .65 * u); ww = w * np.maximum(0, np.sin(np.clip(u, 0, 1) * math.pi)) ** .7 + .01; m = np.maximum(m, np.exp(-((P.x - c) / ww) ** 2 * 1.6) * on * np.clip(np.minimum(u, 1 - u) * 6, 0, 1))
    return m * a
r = np.random.default_rng(6)
P = Pic(W, H); e = side(P, 22); e = e * e * (3 - 2 * e); a = .20 * e
for i in range(13): a = np.maximum(a, curl(P, r.uniform(20, 100), (i * 97) % H, r.uniform(56, 96), r.uniform(3.4, 7), r.uniform(4, 9), r.uniform(.4, .72), i) * np.clip(e * 1.6, 0, 1))
for i in range(12): x, y, q = r.uniform(18, 102), r.uniform(0, H), r.uniform(1.3, 2.6); a = np.maximum(a, np.clip((q - np.hypot(P.x - x, (P.y - y + H / 2) % H - H / 2)) * 1.4, 0, 1) * .85)
P.o[..., :3] = np.array((255, 247, 228.)); P.o[..., 3] = nd.gaussian_filter(a, 1.5); done['breath'] = P
P = Pic(W, H); e = side(P, 12); e = e * e * (3 - 2 * e); a = .54 * e; core = np.exp(-((P.x - 60) / 34) ** 2) * .12; a = a + core
for i in range(34):
    x, y, l, w, al = r.uniform(12, 108), r.uniform(0, H), r.uniform(60, 190), r.uniform(.9, 3.4), r.uniform(.6, .98)
    for k in (-1, 0, 1): u = (y + k * H - P.y) / l; c = x + 1.6 * np.sin(u * 3 + i); a = np.maximum(a, np.exp(-((P.x - c) / (w * (.35 + .75 * np.clip(u, 0, 1)))) ** 2) * ((u > 0) & (u < 1)) * np.clip((1 - u) * 14, 0, 1) * np.clip(u * 1.5, 0, 1) * al * np.clip(e * 1.5, 0, 1) + 0)
P.o[..., :3] = np.array((255, 250, 236.)); P.o[..., 3] = np.clip(nd.gaussian_filter(a, 1.2), 0, 1); done['rush'] = P
# the wall: 44 of it is the wall he meets, at the right; to the left its torn outside, out in the open air
def wall(top):
    P = Pic(68, 60 if top else H); r = np.random.default_rng(12); n = nd.gaussian_filter(np.random.default_rng(3).normal(0, 1, (P.h * 3, 68 * 3)), (4, 3), mode='wrap'); n = cv2.resize((n / n.std()).astype(np.float32), (P.x.shape[1], P.x.shape[0])); per = 2 * math.pi / H; out_ = 12 + 5 * np.sin(P.y * per * 2 + 1) + 3.4 * np.interp((P.y / H * 5 + .2) % 1, (0, .62, 1), (-1, 1, -1)) + 2 * np.interp((P.y / H * 13 + .1) % 1, (0, .3, 1), (-1, 1, -1)); cols = [(-4, 22, 74), (22, 38, 60), (38, 56, 48), (56, 68, 58)]; mid = np.zeros(P.x.shape)
    for a, b, l in cols: g = (P.x >= a) & (P.x < b); f = (P.x - a) / (b - a); P.lay(np.array((1., .97, 1.08)) * (l * (1.14 - .34 * f) * (1 + .06 * n))[..., None], g * 1.)
    for a, b, l in cols[1:]: P.lay(INKB, P.line([(a, -2), (a, P.h + 2)], 1.4)); P.on((126, 121, 136), P.line([(a + 1.3, -2), (a + 1.3, P.h + 2)], .7) * .45)
    if not top:
        for a, b, ys in ((-4, 22, (40, 118, 196)), (22, 38, (14, 92, 150, 214)), (38, 56, (58, 134, 226)), (56, 68, (30, 104, 178))):
            for y in ys: q = [(a, y), ((a + b) / 2, y + 3.4), (b, y - .6)]; P.lay(INKB, P.line(q, 1.4)); P.on((132, 126, 142), P.line([(u, v + 1.6) for u, v in q], .8) * .55)
    d = P.x - out_; P.o[..., 3] *= np.clip(d * 3 + .5, 0, 1); P.on(INKB, np.exp(-((d - .8) / .9) ** 2)); P.on((140, 134, 150), np.exp(-((d - 3) / .9) ** 2) * .35); P.on(INKB, np.clip((P.x - 66.4) * 1.2, 0, 1)); P.on(INKB, np.clip((P.x - 58) / 10, 0, 1) * .28)
    if top:   # (its head: three stones, flat on top)
        P.o[..., 3] *= (P.y > 10); fade = np.clip((58 - P.y) / 22, 0, 1); P.o[..., 3] *= fade
        for a, b, y in ((6, 26, 12), (26, 47, 8), (47, 68, 10)): q = [(a, y), (a + 3, y - 4.6), (b - 2, y - 5), (b, y - .4), (b - 4, y + 3), (a + 5, y + 3.4)]; P.lay(np.array((64, 62, 71.)), P.poly([(a, y), (b, y), (b, 20), (a, 20)])); P.lay(np.array((112, 108, 121.)), P.poly(q)); P.lay(INKB, P.line(q + q[:1], 1.4)); P.lay(INKB, P.line([(a, y), (a, 20)], 1.4)); P.lay(INKB, P.line([(b, y), (b, 20)], 1.4))
    return P
P = Pic(90, 20); q = np.clip(np.minimum(P.x, 90 - P.x) / 16, 0, 1); q = q * q * (3 - 2 * q); P.o[..., :3] = np.array((255, 176, 96.)) + np.array((0, 60, 96.)) * np.exp(-((P.y - 8.5) / 1.6) ** 2)[..., None]; P.o[..., 3] = np.maximum(np.exp(-((P.y - 8.5) / np.where(P.y < 8.5, 5., 2.6)) ** 2) * .62, np.exp(-((P.y - 8.5) / 1.5) ** 2)) * q; done['glow'] = P   # (the floor that glows beside a hole; its line at y 8)
done['side'], done['cap'] = wall(False), wall(True)
ims = {n: P.small() for n, P in done.items()}; [i.save(f'{out}/crust-{n}.png') for n, i in ims.items()]; L = Image.new('RGB', (1500, 1460), (56, 53, 66)); x = 0
for n in ('breath', 'rush', 'side'): [L.paste(ims[n], (x, y), ims[n]) for y in (0, 720)]; x += ims[n].width + 60
L.paste((200, 150, 150), (x, 0, 1500, 1460)); [L.paste(ims['side'], (x, y), ims['side']) for y in (40, 760)]; L.paste(ims['cap'], (x + 260, 40), ims['cap']); L.save(out + '/air-all.png')
