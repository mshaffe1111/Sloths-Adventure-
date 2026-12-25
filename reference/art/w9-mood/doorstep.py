"""9-4 THE DRAKE'S DOORSTEP, a mood still, phone size upright (780 x 1688): a dark road; the lamps he has had lit stand burning behind him; before him the huge door, the doormat, the one lamp still dark, and a slow coal that comes rolling.
   python3 doorstep.py <game tree> <out.png>"""
from lib import *
W, H, Y = 780, 1688, 1262; yy, xx = np.mgrid[0:H, 0:W].astype(float); q = 2048 / 900
# far off, nearly dark: the mountain's own night
F = A('backdrops/w9night-far.webp'); k = 1.02; B = F.crop((330, 0, 330 + int(W / k), 1302)).resize((W, int(1302 * k)), Image.LANCZOS); base = Image.new('RGBA', (W, H), (34, 8, 18, 255)); top = Y + 60 - B.height
a = arr(B); up = np.repeat(blur(a[:1], (0, 60, 0)), max(1, top + 90), 0); base.paste(pic(up), (0, 0)); a[..., 3] *= smooth(0, 90, np.arange(B.height))[:, None]; base.alpha_composite(pic(a), (0, top)); base = light(base, np.ones((H, W)), (150, 110, 130), 0.75, 'mul')
# the rock the door stands in: the ground's own columns, its near edge stepping up
R = arr(A('ground/w9.webp').crop((0, 0, 1024, 1024)).resize((900, 900), Image.LANCZOS)); R = np.vstack([R, R])[:Y + 4, 60:60 + W]; edge = np.full(H, 0.0); steps = [(0, 330), (150, 372), (330, 344), (520, 392), (760, 362), (980, 330), (1130, 300)]
for i, (y0, x0) in enumerate(steps): p = steps[i - 1][1] if i else x0; t = np.clip((np.arange(H) - y0) / 26, 0, 1); edge = np.where(np.arange(H) >= y0, p + (x0 - p) * t, edge)
cliff = np.clip(xx - edge[:, None], 0, 1) * (yy < Y); a = np.zeros((H, W, 4)); a[:Y + 4] = R; a[..., :3] = a[..., :3] * 1.35 + 6; a[..., 3] = cliff * 255; a[..., :3] *= (0.62 + 0.38 * smooth(0, 200, xx - edge[:, None]))[..., None]; base.alpha_composite(pic(a))
def ink(d, k=4): d.line([(edge[y] * k, y * k) for y in range(0, Y, 3)], fill=(14, 8, 14, 255), width=6 * k, joint='curve')
over(base, ink)
# the road
g = ground(A('backdrops/w9-near.webp'), 2700, W, 1.0, H - Y); g = pic(np.dstack([arr(g)[..., :3] * 1.25 + 8, arr(g)[..., 3]])); base.alpha_composite(g, (0, Y)); over(base, lambda d, k=4: d.line([(x * k, (Y + 2 * np.sin(x / 37) + 1.4 * np.sin(x / 13)) * k) for x in range(-4, W + 6, 6)], fill=(14, 8, 14, 255), width=5 * k))
# the door, as high as a house
D = part(A('props/gates/w9.webp'), (0, 0, 502, 640)); put(base, D, 566, Y + 8, 512, foot=True)
# the doormat: he wrote on it himself
font = lambda n: ImageFont.truetype(sys.argv[3], n)
M = Image.new('RGBA', (1160, 460)); d = ImageDraw.Draw(M); d.rounded_rectangle([20, 20, 1140, 440], 40, fill=(150, 104, 60, 255), outline=(30, 18, 16, 255), width=16); d.rounded_rectangle([58, 58, 1102, 402], 26, outline=(196, 146, 88, 255), width=12)
for x in range(80, 1090, 22): d.line([(x, 70), (x + 8, 392)], fill=(138, 94, 54, 255), width=6)
def words(t, f, y, col):
    x = 580 - sum(f.getlength(c) + 6 for c in t) / 2; rng = np.random.RandomState(len(t))
    for c in t: L = Image.new('RGBA', (240, 240)); ImageDraw.Draw(L).text((120, 120), c, font=f, fill=col, anchor='mm'); L = L.rotate(rng.uniform(-6, 6), Image.BICUBIC); M.alpha_composite(L, (int(x + f.getlength(c) / 2 - 120), int(y - 120 + rng.uniform(-7, 7)))); x += f.getlength(c) + 6
words('WELCOME', font(176), 178, (52, 26, 18, 255)); words('GO AWAY', font(84), 326, (92, 52, 34, 255))
m = M.resize((250, 99), Image.LANCZOS); mw = m.width; m = m.transform((mw + 60, 80), Image.QUAD, (-24, 0, 0 - 0, 99, mw, 99, mw + 24, 0), Image.BICUBIC); base.alpha_composite(m, (398, Y + 12))
# the lamps: World 9's own columns, with fire in their tops; the last one, over the mat, still cold
P = A('w6to10/props-made/w9b.webp'); lit = part(P, tuple(int(v * q) for v in (188, 0, 249, 188))); kit = A('kits/w9.webp'); cold = part(kit, tuple(int(v * q) for v in (581, 0, 636, 158)))
lamps = [(48, 312, 64), (170, 268, 55)]
for x, h, w in lamps: im = lit.resize((w, h), Image.LANCZOS); put(base, im, x, Y + 6, foot=True)
put(base, cold.resize((52, 236), Image.LANCZOS), 372, Y + 6, foot=True)
# he, seen from behind the way he goes
HS = A('hero/hero-atlas.webp'); he = part(HS, (222, 292, 424, 620)); h = 168; he = he.resize((int(he.width * h / he.height), h), Image.LANCZOS); hx = 270; base.alpha_composite(he, (hx - he.width // 2, Y - h + 4))
# the light: all of it comes from the lamps and the coal
cx, cy, cr = 470, Y - 27, 27; amb = np.array([0.34, 0.27, 0.36]); L = np.ones((H, W, 3)) * amb
def glow(x, y, r, col, k): global L; d = np.hypot(xx - x, (yy - y) * 0.92) / r; L = L + (np.exp(-d * d * 1.1) * 0.75 + np.exp(-d * 4) * 0.6)[..., None] * np.array(col) * k
for x, h, w in lamps: glow(x + 30, Y - h + 14, 330, (1.0, 0.76, 0.52), 0.95)
glow(cx, cy, 170, (1.0, 0.48, 0.2), 0.95); glow(566, Y - 190, 300, (0.5, 0.3, 0.26), 0.5)
lum = L.max(-1, keepdims=True); L = L * np.minimum(1, (1.0 + 0.28 * np.tanh((lum - 1.0) / 0.28)) / np.maximum(lum, 1e-3) + (lum < 1.0)); far_ = (xx < edge[:, None]) * (yy < Y); L = L + far_[..., None] * np.array([0.34, 0.10, 0.06]) * smooth(-200, 900, yy)[..., None]
b = arr(base); b[..., :3] = b[..., :3] * L; base = pic(b)
for x, h, w in lamps: d = np.hypot(xx - x, (yy - (Y - h + 4)) * 1.1); base = light(base, np.exp(-(d / 34) ** 2), (255, 214, 120), 0.9, 'screen'); base = light(base, np.exp(-(d / 120)), (255, 140, 56), 0.5, 'screen')
def flame(x, y, s):
    def dr(d, k=4):
        for c, r in (((255, 122, 36), 1), ((255, 190, 70), 0.66), ((255, 244, 190), 0.34)):
            p = [(x + s * r * v * k0, y - s * r * u) for u, v, k0 in [(t, np.sin(np.pi * t) ** 0.7 * (1 - t * 0.45) * 0.42 + 0.06 * np.sin(t * 7), 1) for t in np.linspace(0, 1, 16)]] + [(x - s * r * (np.sin(np.pi * t) ** 0.7 * (1 - t * 0.45) * 0.42 - 0.06 * np.sin(t * 7)), y - s * r * t) for t in np.linspace(1, 0, 16)]
            d.polygon([(u * k, v * k) for u, v in p], fill=c + (255,))
    over(base, dr)
for x, h, w in lamps: flame(x, Y - h + 20, 46 * w / 58)
# the coal: a round black crust, its cracks alight, its light and its shadow on the road before it. It rolls; lava runs
d = np.hypot(xx - cx, yy - cy); base = light(base, np.exp(-np.maximum(0, d - cr) / 22), (255, 110, 30), 0.75, 'screen'); rng = np.random.RandomState(9); px = [(cx + rng.uniform(-cr, cr), cy + rng.uniform(-cr, cr)) for _ in range(7)]; e = np.sort(np.stack([np.hypot(xx - u, yy - v) for u, v in px]), 0); crack = np.exp(-((e[1] - e[0]) / 2.6) ** 2); warm = np.exp(-((e[1] - e[0]) / 8) ** 2); ball = np.clip(cr - d + 0.5, 0, 1); c = np.array([44, 30, 32.]) * (1 + 0.7 * np.clip((cy - yy) / cr, -0.5, 1))[..., None]; c = c + np.array([170, 44, 6.]) * warm[..., None]; c = c * (1 - crack[..., None]) + np.array([255, 176, 72.]) * crack[..., None]; b = arr(base); b[..., :3] = b[..., :3] * (1 - ball[..., None]) + c * ball[..., None]; rim = np.exp(-((d - cr) / 1.8) ** 2)[..., None]; b[..., :3] = b[..., :3] * (1 - rim) + np.array([26, 12, 14]) * rim; base = pic(b)
base.convert('RGB').save(sys.argv[2])
