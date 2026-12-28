"""9-2's CRUST AND SMOKE (ART-W6, 12-26, ENG-W5G's wishes 2 and 3), $0.   python3 crust.py <repo> <out>   -> crust-*.png, smoke-*.png, all-crust.png
Three dots a px. A tile is 140 wide and 30 thick, its top at y 6, and hangs 16 more. What holds is the black stone: whole, flat, blunt heads of columns under it. What breaks is a thin shell of pale ash: cracked in plates, flaking, the day in its cracks. Told apart by shape before color"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w9-pepper'))
import wood; from wood import *
INKB = np.array((20, 17, 21.)); W, H, T = 140, 54, 6; T9 = np.asarray(Image.open(repo + '/src/assets/ground/w9.webp').convert('RGB').crop((0, 0, 2048, 1024))).astype(np.float32); done = {}
def noise(P, s, seed, sx=None): n = nd.gaussian_filter(np.random.default_rng(seed).normal(0, 1, (P.h * 3, P.w * 3)), (s * 3, (sx or s) * 3), mode=('nearest', 'wrap')); return cv2.resize((n / n.std()).astype(np.float32), (P.x.shape[1], P.x.shape[0]), interpolation=cv2.INTER_CUBIC)
def tex(P, x0, y0): k = 1024 / 600; q = cv2.remap(T9, ((P.x + x0) * k % 2047).astype(np.float32), ((P.y + y0) * k % 1023).astype(np.float32), cv2.INTER_CUBIC).mean(-1); return q - nd.gaussian_filter(q, 60)
def solid(seed, w=W, light=1., dent=False):
    """it holds: one flat slab, and under it the blunt heads of its columns"""
    P = Pic(w, H); r = np.random.default_rng(seed); n = round(w / 28); cut = np.linspace(0, w, n + 1); cut[1:-1] += r.uniform(-3.5, 3.5, n - 1); t = tex(P, seed * 131, seed * 57) * .55; nn = noise(P, 1.6, seed)
    for i in range(n):
        a, b = cut[i], cut[i + 1]; m = a + (b - a) * r.uniform(.42, .6); y1 = T + 30 + r.uniform(7, 15); q = [(a, T + 20), (b, T + 20), (b, y1 - 3), (m, y1 + 1.5), (a, y1 - 3)]; g = 1 - .42 * np.clip((P.y - T - 18) / 26, 0, 1)
        P.lay(np.clip(np.array((76, 73, 82.)) * light * (g * (1 + .05 * nn))[..., None] + t[..., None], 0, 255), P.poly([(a, T + 20), (m, T + 20), (m, y1 + 1.5), (a, y1 - 3)])); P.lay(np.clip(np.array((50, 48, 56.)) * light * (g * (1 + .05 * nn))[..., None] + t[..., None], 0, 255), P.poly([(m, T + 20), (b, T + 20), (b, y1 - 3), (m, y1 + 1.5)])); P.lay(INKB, P.line(q[1:] + q[:1], 1.5)); P.on((118, 114, 126), P.line([(m, T + 24), (m, y1 - 2)], .8) * .4)
    slab = (P.y >= T) & (P.y < T + 27); P.lay(np.clip(np.array((66, 64, 73.)) * light * (1.12 - .012 * (P.y - T) + .04 * nn)[..., None] + t[..., None], 0, 255), slab * 1.); P.on(np.array((112, 108, 120.)) * light, ((P.y >= T) & (P.y < T + 5.4)) * .95); P.on((150, 145, 158), np.exp(-((P.y - T - 1.6) / .7) ** 2) * .7); P.on(INKB, np.exp(-((P.y - T - 5.6) / .6) ** 2) * .75); [P.lay(INKB, np.exp(-((P.y - y) / .85) ** 2)) for y in (T, T + 27)]
    if dent:   # (somebody large and round has been up against it: one great bowl in its underside, its edge pushed up; it did not give)
        u = (P.x - w / 2) / 50; bowl = T + 45 - 24 * np.sqrt(np.clip(1 - u * u, 0, 1)); m = np.clip((P.y - bowl) * 2 + .5, 0, 1) * (np.abs(u) < 1); P.o[..., 3] *= 1 - np.clip((P.y - bowl - 7) * 2, 0, 1) * (np.abs(u) < 1); P.on(np.array((52, 49, 57.)) * light, m * .8); P.on(INKB, np.exp(-((P.y - bowl) / .9) ** 2) * (np.abs(u) < .995)); P.on((190, 182, 196), np.exp(-((P.y - bowl - 2.4) / .9) ** 2) * (np.abs(u) < .93) * .5)
        for q in ([(w / 2 - 20, T + 25), (w / 2 - 27, T + 17), (w / 2 - 22, T + 10)], [(w / 2 + 16, T + 23), (w / 2 + 22, T + 15), (w / 2 + 30, T + 12)], [(w / 2 - 1, T + 20), (w / 2 + 3, T + 13)]): P.on(INKB, P.line(q, 1.3) * .85)
    return P
def thin(seed, w=W, h0=22, warm=0., base=(196, 182, 186.), wrap=True):
    """it breaks: a shell of ash, thinner than it is hung, in plates that have lifted at their edges; ragged flakes under it"""
    P = Pic(w, H); r = np.random.default_rng(seed); nn = noise(P, 1.3, seed); wob = noise(P, 3.2, seed + 1)[0]; saw = np.interp((np.arange(w * P.Z) / P.Z), np.linspace(0, w, 15), np.r_[0, r.uniform(0, 1, 13), 0]) ; edge = (np.minimum(np.arange(w * P.Z), np.arange(w * P.Z)[::-1]) / P.Z); wob = wob * np.clip(edge / 9, 0, 1); hang = T + h0 + 1.3 * wob + 9 * saw ** 1.4 * (h0 / 22); up = T + .3 + .28 * wob; d = np.minimum(P.y - up[None], hang[None] - P.y); m = np.clip(d * 3 + .5, 0, 1); P.lay(INKB, np.clip(d * 3 + 4.4, 0, 1)); f = np.clip((P.y - T) / h0, 0, 1.3); c = np.array(base)[None, None] * (1.06 - .40 * f + .05 * nn)[..., None]; P.lay(np.clip(c, 0, 255), m); P.on((246, 238, 236), np.exp(-((P.y - up[None] - 1.7) / 1.1) ** 2) * m * .85)
    # (its plates: how far a place is from the nearest crack)
    xs = np.linspace(-10, w + 10, 8) + r.uniform(-6, 6, 8); S_ = [(x, T + (5 if i % 2 else 13) + r.uniform(-2, 2)) for i, x in enumerate(xs)] + [(x + 10, T + 22 + r.uniform(-2, 2)) for x in xs]; D = np.sort(np.stack([np.hypot((P.x - x + .9 * nn) * .72, (P.y - y + .9 * nn) * 1.25) for x, y in S_]), 0); k = (D[1] - D[0]) / 2; near = np.argmin(np.stack([np.hypot((P.x - x + .9 * nn) * .72, (P.y - y + .9 * nn) * 1.25) for x, y in S_]), 0); P.on(np.array(base) * .82, m * (near % 3 == 0) * .28); P.on((255, 250, 244), np.exp(-((k - 1.5) / .55) ** 2) * m * .45); P.on(np.array((74, 58, 66.)) if not warm else np.array((122, 52, 30.)), np.exp(-(k / .8) ** 2) * m * .95)
    if warm: P.on((255, 164, 84), np.exp(-(k / .55) ** 2) * m * warm); P.on((255, 236, 176), np.exp(-(k / .26) ** 2) * m * warm); P.on((255, 170, 96), np.clip(1 - k / 5, 0, 1) * m * .30 * warm)
    else: P.on((255, 246, 222), np.exp(-(k / .34) ** 2) * m * .55 * np.clip((P.y - T - 6) / 10, 0, 1))
    return P
def torn(P, left):
    """what is left at a hole's side, 10 px of it and a few broken teeth"""
    x = P.x if left else P.w - P.x; y = P.y; e = 11.2 + 3.4 * np.interp(((y - T + 60) / 8.6) % 1, (0, .5, 1), (-1, 1, -1)) + 1.6 * np.interp(((y - T + 62) / 5.3) % 1, (0, .4, 1), (-1, 1, -1)) - .16 * np.maximum(0, y - T - 16); d = e - x; P.o[..., 3] *= np.clip(d * 3 + .5, 0, 1); P.on(INKB, np.exp(-((d - .6) / .7) ** 2) * (P.o[..., 3] > .1)); P.on((255, 240, 220), np.exp(-((d - 2.2) / .6) ** 2) * (P.o[..., 3] > .1) * .35); return P
done['thin-a'], done['thin-b'] = thin(3), thin(8); done['solid-a'], done['solid-b'] = solid(5), solid(9); done['last'] = solid(12, light=1.42, dent=True); done['grown'] = thin(21, 124, 13, 1., (150, 118, 110.))
for n, f in (('thin', lambda: thin(3)), ('solid', lambda: solid(5)), ('last', lambda: solid(12, light=1.42))):
    P = f(); Q = Pic(22, H); Q.o = P.o[:, :22 * P.Z].copy(); done[n + '-l'] = torn(Q, True); Q = Pic(22, H); Q.o = P.o[:, -22 * P.Z:].copy(); done[n + '-r'] = torn(Q, False)
# the teeth that close in on him, 52 x 34, its root at the left: thin, warm from inside; and the cold ones that shut a hole of the black stone
def tooth(warm):
    P = Pic(54, 36); q = [(-6, 3), (10, 2.2), (22, 5.4), (33, 5), (50, 9.5), (37, 12), (27, 12.6), (33, 16), (42, 21.5), (28, 21), (17, 20), (21, 25), (9, 29), (-6, 31)]; m = P.poly(q); d = (nd.distance_transform_edt(m > .5) - nd.distance_transform_edt(m <= .5)) / P.Z; nn = noise(P, 1.2, 4); P.lay(INKB, np.clip(d * 3 + 4.4, 0, 1)); b = np.array((156, 122, 112.)) if warm else np.array((70, 67, 76.)); P.lay(b * (1.12 - .5 * np.clip(P.y / 36, 0, 1) + .06 * nn)[..., None], np.clip(d * 3 + .5, 0, 1)); g = np.exp(-(np.abs(nn * 1.1 + np.sin(P.x / 5)) / .22) ** 2) * np.clip(d, 0, 1)
    if warm: P.on((255, 156, 78), np.exp(-((d - .9) / 1.) ** 2) * (d > 0) * .85); P.on((255, 232, 170), np.exp(-((d - .7) / .45) ** 2) * (d > 0) * .8); P.on((255, 170, 96), g * .55)
    else: P.on((150, 145, 158), np.exp(-((d - 1.2) / .6) ** 2) * (P.y < 14) * (d > 0) * .6)
    return P
done['tooth'], done['tooth-cold'] = tooth(True), tooth(False)
# where the crust has always been missing: a stump of the black stone, 20 wide
P = Pic(24, 48); m = P.poly([(-4, 6), (13, 6), (15, 11), (8, 17), (12, 24), (6, 29), (9, 36), (-4, 45)]); d = (nd.distance_transform_edt(m > .5) - nd.distance_transform_edt(m <= .5)) / P.Z; P.lay(INKB, np.clip(d * 3 + 4.4, 0, 1)); P.lay(np.clip(np.array((68, 65, 74.)) * (1.2 - .5 * P.y / 48)[..., None] + tex(P, 40, 90)[..., None] * .5, 0, 255), np.clip(d * 3 + .5, 0, 1)); P.on((150, 145, 158), np.exp(-((P.y - 8) / 1.2) ** 2) * (d > 0) * .7); done['stump'] = P
for k in range(3): P = Pic(18, 16); r = np.random.default_rng(40 + k); q = [(9 + r.uniform(4.6, 7) * math.cos(a), 8 + r.uniform(3.6, 5.8) * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 7)[:-1] + r.uniform(0, 1)]; m = P.poly(q); P.lay(INKB, P.line(q + q[:1], 2.6)); P.lay(np.array((200, 186, 190.)) * (1.12 - .03 * P.y)[..., None], m); P.on((250, 244, 240), P.line([q[3], q[4]], 1.2) * m * .8); done[f'chip{k}'] = P
# THE SMOKE SHAPES: puff by puff along the way somebody has bent them, white, lilac below; a dark soft edge, for the last ones float over a pale sky. 160 x 100, their middle at 80, 50
def smoke(path, fat, seed, uneven, closed=True):
    P = Pic(160, 100); r = np.random.default_rng(seed); q = np.array(path, float); q = np.r_[q, q[:1]] if closed else q; s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; n = int(s[-1] / (fat * 1.12)); u = np.linspace(0, s[-1], n, endpoint=not closed); C = [(np.interp(v, s, q[:, 0]) + r.normal(0, uneven), np.interp(v, s, q[:, 1]) + r.normal(0, uneven), fat * r.uniform(.9, 1.22)) for v in u]; f = np.stack([rr - np.hypot(P.x - x, P.y - y) for x, y, rr in C]); d = 1.1 * np.log(np.exp(np.clip(f / 1.1, -40, 40)).sum(0) + 1e-9); near = f.argmax(0); cx, cy, cr = [np.array([c[i] for c in C])[near] for i in range(3)]; l = np.clip((-.5 * (P.x - cx) - .85 * (P.y - cy)) / cr, -1, 1); soft = nd.gaussian_filter(l, 9); l = nd.gaussian_filter(l, 5)
    P.lay((96, 90, 112), np.clip((d + 3.6) / 3.2, 0, 1) * .62); P.lay(np.array((226, 220, 232.)) + np.array((29, 33, 20.)) * np.clip(soft + .25, 0, 1)[..., None] - np.array((52, 54, 34.)) * np.clip(-soft - .1, 0, 1)[..., None], np.clip(d / 1.1 + .4, 0, 1)); P.on((255, 255, 252), np.exp(-((d - 2.6) / 1.2) ** 2) * np.clip(l, 0, 1) * .75); return P
an = np.linspace(0, 2 * math.pi, 60)[:-1]; done['ring'] = smoke([(80 + 58 * math.cos(a), 50 + 22 * math.sin(a)) for a in an], 8.6, 2, .25)
done['egg'] = smoke([(80 + (33 - 5 * math.cos(a) - 3 * math.sin(2 * a)) * math.cos(a), 50 + (24 + 3 * math.cos(a)) * math.sin(a) - 3 * math.cos(a)) for a in an], 8.2, 5, .7)
done['square'] = smoke([(50 + 60 * t, 27 - 2 * t) for t in np.linspace(0, 1, 9)] + [(110 + 2 * t, 25 + 47 * t) for t in np.linspace(0, 1, 9)][1:] + [(112 - 64 * t, 72 + 3 * t) for t in np.linspace(0, 1, 9)][1:] + [(48 + 2 * t, 75 - 48 * t) for t in np.linspace(0, 1, 9)][1:-1], 8., 7, .9)
done['sausage'] = smoke([(46 + 68 * t, 57 - 17 * math.sin(math.pi * (t * .94 + .04))) for t in np.linspace(0, 1, 20)], 13.2, 9, 1.3, False)
if __name__ == '__main__':
    ims = {n: P.small() for n, P in done.items()}; [i.save(f'{out}/crust-{n}.png') for n, i in ims.items()]; L = Image.new('RGB', (1380, 1240), (72, 70, 80)); x = y = row = 0
    for n, i in ims.items():
        if x + i.width > 1380: x, y, row = 0, y + row + 14, 0
        L.paste(i, (x, y), i); x += i.width + (0 if n in ('thin-a', 'solid-a') else 24); row = max(row, i.height)
    L.save(out + '/all-crust.png')
