"""9-1 PEPPER AIR, a mood still, phone size upright (780 x 1688): the pink dawn; behind him a row of little green trees he planted himself, each with its patch of cool blue; before him the hot stretch; he is on his stick.
   python3 dawn.py <game tree> <out.png>"""
from lib import *
W, H, Y = 780, 1688, 1236; yy, xx = np.mgrid[0:H, 0:W].astype(float)
F = A('backdrops/w9dawn-far.webp'); k = 0.86; B = F.crop((1610, 0, 1610 + int(W / k), 1302)).resize((W, int(1302 * k)), Image.LANCZOS); top = Y + 70 - B.height
base = Image.new('RGBA', (W, H)); a = arr(B); sky = np.zeros((top, W, 4)); c0 = a[2:14, 40:90, :3].mean((0, 1))
# (over the painting: its own pink, a little deeper upward, and the smoke that goes on)
row = arr(F.crop((1610, 0, 1610 + int(W / k), 330)).resize((W, 330), Image.LANCZOS))[::-1]; e = np.clip(np.arange(top) / top, 0, 1)[:, None, None]; sky[...] = 255; sky[..., :3] = np.array([244, 160, 190]) * (1 - e) + c0 * e
m = min(330, top); sky[-m:, :, :3] = row[-m:, :, :3] * smooth(0, 1, np.linspace(0, 1, m))[:, None, None] + sky[-m:, :, :3] * (1 - smooth(0, 1, np.linspace(0, 1, m)))[:, None, None]
base.paste(pic(sky), (0, 0)); base.alpha_composite(B, (0, top)); base = light(base, smooth(Y - 330, Y - 200, yy) * (yy < Y), (236, 168, 178), 0.42, 'screen')               # (morning haze: what is far is paler)
# the hot stretch: the air over it trembles
hot = smooth(400, 520, xx); b = arr(base); amp = hot * smooth(Y - 330, Y - 60, yy) * (yy < Y); b2 = np.stack([pick(b[..., i], [yy, xx + amp * 7 * np.sin(yy / 9 + np.sin(xx / 60) * 2)], order=1, mode='nearest') for i in range(4)], -1); base = pic(b2)
base = light(base, amp, (255, 150, 90), 0.16, 'screen')
g = ground(A('backdrops/w9dawn-near.webp'), 372, W, 1.0, H - Y); base.alpha_composite(g, (0, Y))
base = light(base, smooth(H - 190, H - 20, yy), (30, 20, 30), 0.85, 'mul')
# cool, soft earth on the left, dry hot plates on the right
soil = (yy > Y) * (1 - hot); base = light(base, soil, (150, 160, 205), 0.55, 'mul')
band = (yy > Y) * hot; base = light(base, band * np.exp(-(yy - Y) / 120), (255, 96, 30), 0.62, 'screen')
rng = np.random.RandomState(4); px = np.stack([rng.uniform(430, 800, 70), Y + rng.uniform(-10, 130, 70)], 1); d = np.sort(np.stack([np.hypot(xx[Y:Y + 150] - a, (yy[Y:Y + 150] - b) * 1.9) for a, b in px]), 0); crack = np.zeros((H, W)); crack[Y:Y + 150] = np.exp(-((d[1] - d[0]) / 3.0) ** 2) * smooth(150, 50, np.arange(150))[:, None]; crack *= smooth(455, 520, xx)
base = light(base, crack, (70, 22, 14), 0.9, 'mul')
def edge(d, k=4):
    p = [(x * k, (Y + 2 * np.sin(x / 37) + 1.4 * np.sin(x / 13)) * k) for x in range(-4, W + 6, 6)]; d.line(p, fill=INK + (255,), width=5 * k)
over(base, edge)
# his trees: the stick, and the painting's own green crown on it
C = F.crop((20, 440, 372, 700)); c = arr(C); green = (c[..., 1] > c[..., 0] * 1.02) & (c[..., 1] > c[..., 2] * 1.12); L, n = label(green); s = np.bincount(L.ravel()); s[0] = 0; gm = fill(grow(L == s.argmax(), iterations=3)); c[..., 3] = np.clip(blur(gm.astype(float), 0.8) * 1.4 - 0.2, 0, 1) * 255; q = far(c[..., 3] > 120); rim = np.exp(-((q - 1.2) / 1.5) ** 2)[..., None] * 0.8; c[..., :3] = c[..., :3] * (1 - rim) + np.array([30, 44, 30]) * rim; C = pic(c).crop(pic(c).getbbox())
def tree(x, w, tall, lean, flip):
    global base
    pool = np.exp(-np.maximum(0, ((xx - x - 6) / (w * 0.62)) ** 2 + ((yy - Y - 16) / 34) ** 2 - 0.55) * 5) * (yy > Y + 2); base = light(base, pool, (120, 152, 232), 0.62, 'mul'); base = light(base, pool, (84, 132, 226), 0.34, 'screen')
    t = (x + lean, Y - tall)
    def dr(d):
        for q, r in ((-0.30, 0.34), (0.26, 0.40), (0.02, 0.5)): stick(d, [(x + lean * 0.75, Y - tall * 0.72), (x + lean + w * q * 0.6, Y - tall * 0.95), (x + lean + w * q, Y - tall - w * r * 0.5)], 5)
        stick(d, [(x, Y + 6), (x + lean * 0.3 + 3, Y - tall * 0.35), (x + lean * 0.75, Y - tall * 0.72)], 12)
    over(base, dr); put(base, C, x + lean, Y - tall - w * 0.62, w, flip=flip); sp = A('backdrops/w9dawn-near.webp')
tree(62, 206, 196, 8, False); tree(236, 158, 150, -6, True); tree(372, 116, 104, 5, False)
# he and his stick
V = A('hero/hero-vine.webp'); P = part(V, (0, 0, 212, 431)); h = 214; P = P.resize((int(P.width * h / P.height), h), Image.LANCZOS); X, T = 560, Y - 352; hx = X + P.width * 0.36
def st(d):
    stick(d, [(hx - 16, T + h + 72), (hx - 9, T + h - 20), (hx - 3, T + 60), (hx + 3, T - 34)], 11); stick(d, [(hx - 11, T + h + 4), (hx - 34, T + h - 6)], 8)
over(base, st); base.alpha_composite(P, (int(X - P.width / 2), int(T)))
hand = P.crop((int(P.width * 0.70), int(h * 0.04), P.width, int(h * 0.36))); 
def leaf(d, k=4):
    for a, l in ((-0.5, 30), (0.75, 24)): 
        x, y = hx + 3, T - 34; q = [(x + np.sin(a) * l * t - np.cos(a) * s * 8 * np.sin(np.pi * t), y - np.cos(a) * l * t - np.sin(a) * s * 8 * np.sin(np.pi * t)) for s, ts in ((1, np.linspace(0, 1, 9)), (-1, np.linspace(1, 0, 9))) for t in ts]; d.polygon([(u * k, v * k) for u, v in q], fill=(122, 178, 72, 255)); d.line([(u * k, v * k) for u, v in q + q[:1]], fill=INK + (255,), width=2 * k)
over(base, leaf)
# the last hop's dust, and the air that trembles over the plates
D = np.zeros((H, W))
for dx, r, up in ((-34, 13, 2), (-14, 17, 9), (12, 15, 7), (34, 11, 1)): D = np.maximum(D, np.clip(r - np.hypot(xx - X + 22 - dx, (yy - Y + up + r * 0.4) * 1.15) + 0.5, 0, 1))
D *= yy < Y; e = np.clip(blur(D, 1.6) * 3, 0, 1) * (1 - D) * (yy < Y); b = arr(base); b[..., :3] = b[..., :3] * (1 - e[..., None]) + np.array(INK) * e[..., None]; b[..., :3] = b[..., :3] * (1 - D[..., None]) + np.array([240, 204, 178]) * D[..., None]; base = pic(b)
for x in (470, 655, 712, 762):
    t = np.clip((Y - 14 - yy) / 120, 0, 1); w = np.exp(-((xx - x - 9 * np.sin(yy / 17 + x)) / 2.2) ** 2) * np.sin(np.pi * t) * (yy < Y - 14) * (yy > Y - 134); base = light(base, w, (255, 226, 190), 0.36, 'screen')
base.convert('RGB').save(sys.argv[2])
