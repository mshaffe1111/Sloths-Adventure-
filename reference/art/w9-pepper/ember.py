"""9-1: THE STICK'S LAST BIT (ART-W6, 12-26), $0: its foot charred and split, the fire in it (laid over it, coming and going), and three splinters that fly off as it burns.
   python3 ember.py <repo> <out>   -> into the free place of src/assets/w9/w9-sleeper.webp (from x 996, y 388), its five rows for w9PaintData.ts printed; ember-look.png. Three dots are one px of the world"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wood import *
repo, out = sys.argv[1:3]; INK = np.array((26, 15, 15.)); CHAR = np.array((44, 31, 32.)); ASH = np.array((104, 88, 86.)); RED = np.array((206, 52, 22.)); ORA = np.array((255, 132, 34.)); YEL = np.array((255, 226, 138.))
def noise(P, s, seed): n = nd.gaussian_filter(np.random.default_rng(seed).normal(0, 1, (P.h * 3, P.w * 3)), s * 3); return cv2.resize((n / n.std()).astype(np.float32), (P.x.shape[1], P.x.shape[0]), interpolation=cv2.INTER_CUBIC)
def cracks(P, seeds, seed):
    """the lumps the wood has split into: how far a place is from the nearest split, px"""
    r = np.random.default_rng(seed); d = np.stack([np.hypot((P.x - a + .5 * noise(P, 1.2, seed + 1)) * 1.15, (P.y - b + .5 * noise(P, 1.2, seed + 2)) * .9) for a, b in seeds]); d.sort(0); return (d[1] - d[0]) / 2
def coal(P, inside, lumps, seed, hot=1.):
    """`inside`: px in from its edge. Black lumps with ash on their upper left, fire in the splits between them"""
    d = cracks(P, lumps, seed); m = np.clip(inside * 3 + .5, 0, 1); P.lay(INK, np.clip(inside * 3 + 3.4, 0, 1)); c = CHAR + (ASH - CHAR) * (np.clip(.36 + .3 * noise(P, 1.1, seed + 5), 0, 1) * np.clip((d - .7) / 1., 0, 1) * np.clip((inside - .6) / 1.2, 0, 1))[..., None]; P.lay(c, m)
    f = np.exp(-(d / .62) ** 2) * np.clip((inside + .2) / .8, 0, 1) * hot; P.lay(RED * .8, f * .85); return d, m
def out3(P): p = P.o.astype(np.float32).copy(); p[..., :3] *= p[..., 3:]; p = cv2.resize(p, (P.w * 3, P.h * 3), interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:], 1e-3); p[..., 3] *= 255; return Image.fromarray(np.clip(p, 0, 255).round().astype(np.uint8), 'RGBA')
W, H, CX, FOOT = 40, 46, 20, 38   # (its foot's middle at 20, 38)
def body(P):
    """how far in from the edge of the burnt foot: as wide as the stick, a little waisted, its end in three teeth, its top eaten into the wood above"""
    side = 5.0 + .5 * np.sin(P.y * .8) + .35 * noise(P, 1.5, 3) - .04 * np.maximum(0, P.y - 24) ** 1.4 * .5; end = FOOT - 1 + 1.6 * np.sin((P.x - CX) * 1.35 + .6) - .10 * (P.x - CX) ** 2 * .55; return np.minimum(side - abs(P.x - CX), end - P.y)
lumps = [(17, 22), (22.4, 20.8), (19.4, 26), (24, 26.4), (16.4, 29), (21.6, 30.8), (17.8, 34.4), (23.6, 33.6), (20.6, 37), (19, 17), (24, 15.6)]
P = Pic(W, H); ins = body(P); top = 17.5 + 1.9 * np.sin(P.x * 1.25) + .9 * noise(P, 1., 9)
d, m = coal(P, np.minimum(ins, (P.y - top) * 1.0 + .2), lumps, 11, .8); P.o[..., 3] *= np.where(P.y < top + .4, np.clip((P.y - top + 2.6) / 1.6, 0, 1) * (ins > -1.1), 1)
P.on(np.array((58, 30, 24.)), (np.exp(-((P.y - top + 2.2) / 2.2) ** 2) * (ins > 0) * .0))
A = out3(P)
F = Pic(W, H); near = np.clip(ins + 1, 0, 1); r2 = ((P.x - CX) / 13.) ** 2 + ((P.y - 28) / 15.) ** 2; F.lay(np.array((255, 122, 34.)), np.clip(np.exp(-r2 * 1.5) - .1, 0, 1) * .5)
f = np.exp(-(d / .95) ** 2) * np.clip((ins + .3) / .8, 0, 1) * (P.y > top - .4); F.lay(RED * 1.12, np.clip(f * 1.5, 0, 1) * .9); F.lay(ORA, np.exp(-(d / .62) ** 2) * np.clip(ins / .7, 0, 1) * (P.y > top)); F.lay(YEL, np.exp(-(d / .3) ** 2) * np.clip(ins / 1.4, 0, 1) * (P.y > top + 1) * np.clip(.75 + .45 * noise(P, 2, 8), 0, 1))
e = np.exp(-((P.y - top) / .75) ** 2) * np.clip((ins + .5) / .8, 0, 1); F.lay(ORA, e * .95); F.lay(YEL, np.exp(-((P.y - top) / .34) ** 2) * np.clip(ins / .8, 0, 1) * .9)   # (the edge the fire has reached: it eats upward)
B = out3(F); chips = []
for n, pts, k in (('a', [(3.5, 8.6), (9, 4.2), (17, 3.2), (21, 5.4), (14.5, 8.2), (8.2, 10.6)], 1), ('b', [(3, 5), (10, 3.4), (15, 6.2), (20.5, 7.6), (14, 10.4), (6.2, 9.4)], 2), ('c', [(5, 9.8), (7.2, 4), (12.6, 2.8), (17.8, 6.6), (16, 10.6), (10, 11.2)], 3)):
    Q = Pic(24, 14); mk = Q.poly(pts); s = nd.distance_transform_edt(mk > .5) / Q.Z - nd.distance_transform_edt(mk <= .5) / Q.Z; r = np.random.default_rng(k); d2, _ = coal(Q, s, [(5, 8), (9.5, 6), (13.5, 7.6), (18, 6)], 20 + k); hot = np.clip((Q.x - 12.5 + 1.2 * noise(Q, 1.5, k)) / 4, 0, 1) if k != 2 else np.clip((9.5 - Q.x + 1.2 * noise(Q, 1.5, k)) / 4, 0, 1); g = np.exp(-(s / .8) ** 2) * hot * (s > -.9); Q.lay(RED * 1.1, g); Q.lay(ORA, np.exp(-((s - .3) / .5) ** 2) * hot); Q.lay(YEL, np.exp(-((s - .3) / .24) ** 2) * hot * .9); Q.lay(ORA, np.exp(-(d2 / .5) ** 2) * (s > .3) * (.35 + .65 * hot)); chips.append((f'chip-{n}', out3(Q)))
p = repo + '/src/assets/w9/w9-sleeper.webp'; o = Image.open(p).convert('RGBA'); x, y = 996, 388
for n, i in [('coal', A), ('coal-hot', B)] + chips: o.paste(i, (x, y)); print(f"  '{n}': ['sleeper', {x}, {y}, {i.width}, {i.height}],"); x += i.width + 4
o.save(p, quality=92, alpha_quality=95, method=6); print(o.size, os.path.getsize(p))
L = Image.new('RGB', (1500, 620), (232, 214, 190)); st = Image.open(repo + '/src/assets/w9/w9-pepper.webp').convert('RGBA').crop((0, 592, 90, 976)); st = st.crop((0, 0, 90, 210))
for k in range(3):
    q = Image.new('RGBA', (160, 200)); q.alpha_composite(st.crop((0, 84, 90, 210)), (35, 20 + 40)); q2 = q.copy(); c = Image.new('RGBA', q.size); c.alpha_composite(A, (20, 200 - 46 * 3)); q.alpha_composite(c); h = B.copy(); h.putalpha(h.getchannel('A').point(lambda v: int(v * (.35, .7, 1)[k]))); c = Image.new('RGBA', q.size); c.alpha_composite(h, (20, 200 - 46 * 3)); q.alpha_composite(c); q = q.resize((480, 600), 1); L.paste(q, (k * 330 - 60, 10), q)
for k, (n, i) in enumerate(chips): j = i.resize((i.width * 5, i.height * 5), 1); L.paste(j, (1050, 10 + k * 200), j)
L.save(out + '/ember-look.png')
