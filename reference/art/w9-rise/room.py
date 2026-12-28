"""9-2's ONE TEST PICTURE (ART-W6, 12-27, the lead's order of 9:10 PM): one room at the size of a phone, both ways up; $0, nothing generated, all of it our own paint.
   python3 room.py <repo> <dir of stuck.py's, crust.py's and more.py's pictures> <out.webp>
px of the game; x 0 the middle of the shaft (inside 420, walls 44), y 0 the floor Pokey stands on. The idea: with every hole he makes the dark shaft brighter"""
import sys, math, numpy as np, cv2; from PIL import Image, ImageDraw, ImageFont; from scipy import ndimage as nd
repo, src, out = sys.argv[1:4]; Z = 2; X0, X1, Y0, Y1 = -464, 464, -720, 480; W, H = (X1 - X0) * Z, (Y1 - Y0) * Z; rng = np.random.default_rng(4)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); X, Y = xx / Z + X0, yy / Z + Y0; ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1)); load = lambda p: np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
def noise(s, seed, sx=None, k=8): n = nd.gaussian_filter(np.random.default_rng(seed).normal(0, 1, (H // k + 2, W // k + 2)), (s * Z / k, (sx or s) * Z / k)); return cv2.resize((n / n.std()).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
def put(C, a, x, y, k=1., at=(0, 0), flip=False, turn=0., tone=1., al=1.):
    """a picture, k px to one of its dots, its point `at` (its own dots) on x, y"""
    if flip: a = a[:, ::-1]; at = (a.shape[1] - at[0], at[1])
    a = a.copy(); a[..., :3] *= a[..., 3:] / 255; f = k * Z; a = cv2.GaussianBlur(a, (0, 0), .45 / f) if f < .8 else a; M = cv2.getRotationMatrix2D((float(at[0]), float(at[1])), -turn, f); M[:, 2] += ((x - X0) * Z - at[0], (y - Y0) * Z - at[1]); b = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR if f < 1 else cv2.INTER_CUBIC); b = np.clip(b, 0, 255); t = np.asarray(tone, np.float32); b[..., :3] = np.minimum(b[..., :3], b[..., 3:]) * t; A = b[..., 3:] / 255 * al; C[:] = b[..., :3] * al + C * (1 - A); return A[..., 0]
# ---- the noon outside: one landscape, and it sinks as he climbs
def noon():
    a = np.asarray(Image.open(repo + '/src/assets/backdrops/w9dawn-far.webp').convert('RGB')).astype(np.float32); h, w = a.shape[:2]; r, g, b = a[..., 0], a[..., 1], a[..., 2]; l = a.mean(-1) / 255; hot = ss((r - b - 70) / 60) * ss((r - g * 1.15 - 30) / 50); green = ss((g - r * .92 - 4) / 14) * (1 - hot); v = np.arange(h)[:, None] / h
    sky = ss((r - 150) / 50) * ss((.80 - v) * 9) * (1 - hot); far = np.stack([l * 118 + 46, l * 168 + 58, l * 206 + 66], -1); o = far * (1 - sky[..., None]) + sky[..., None] * np.stack([92 + 150 * v ** 1.3 + (l - .75) * 160, 172 + 78 * v ** 1.2 + (l - .75) * 120, 232 + 14 * v + (l - .75) * 60], -1)
    low = ss((v - .60) / .10) * (1 - sky); earth = np.stack([l * 210 + 34, l * 232 + 52, l * 120 + 34], -1); o = o * (1 - low[..., None]) + earth * low[..., None]; leaf = np.stack([l * 210 + 6, l * 300 + 22, l * 120 + 8], -1); o = o * (1 - green[..., None]) + leaf * green[..., None]
    river = hot * ss((v - .62) / .04); o = o * (1 - river[..., None]) + np.stack([96 + 110 * l, 176 + 70 * l, 214 + 34 * l], -1) * river[..., None]; up = hot * (1 - ss((v - .62) / .04)); o = o * (1 - up[..., None]) + a * up[..., None]; return np.dstack([np.clip(o, 0, 255), sky * 255 * ss((.62 - v) * 12)])
def cloud(n, w, seed):
    """a noon cloud: heaps, flat below, white with a cool belly, a thin line"""
    r = np.random.default_rng(seed); h = round(w * .62); y, x = np.mgrid[0:h * 2, 0:w * 2].astype(np.float32) / 2; D = np.full(x.shape, -99., np.float32); top = np.zeros(x.shape, np.float32)
    for i in range(n): u = (i + .5) / n; q = w * (.075 + .125 * math.sin(u * math.pi) ** 1.3 * r.uniform(.72, 1.25)); cx, cy = w * (.12 + .76 * u), h * .74 - q * .62; d = q - np.hypot(x - cx, (y - cy) * 1.05); top = np.where(d > D, (cy - y) / q, top); D = np.maximum(D, d)
    D = np.minimum(D, (h * .78 - y) + 1.6 * np.sin(x / 7)); m = np.clip(D * 2 + .5, 0, 1); c = np.array((255, 254, 248.)) * (ss((top + .55) / .5))[..., None] + np.array((190, 214, 234.)) * (1 - ss((top + .55) / .5))[..., None]; return np.dstack([c, m * 255]).astype(np.float32)
def smoke(kind, w, h, seed=1):
    """a shape of smoke, made with great care: puffs of many sizes round its line, white where the noon meets them, lilac below, its edge fraying"""
    r = np.random.default_rng(seed); k = 4; W_, H_ = round(w + 44), round(h + 44); y, x = np.mgrid[0:H_ * k, 0:W_ * k].astype(np.float32) / k; t = np.linspace(0, 2 * math.pi, 400)[:-1]; a, b = w / 2 - 7, h / 2 - 7; sq = lambda v, p: np.sign(v) * np.abs(v) ** p; p = .34 if kind == 'square' else 1.
    px, py = W_ / 2 + a * sq(np.cos(t), p) * (1 + (.10 * np.sin(t + .6) if kind == 'egg' else 0)), H_ / 2 + b * sq(np.sin(t), p); g = np.r_[0, np.cumsum(np.hypot(np.diff(px), np.diff(py)))]; n = round(g[-1] / 5.6); t = np.arange(n); px, py = np.interp(t * g[-1] / n, g, px), np.interp(t * g[-1] / n, g, py); D = np.full(x.shape, -99., np.float32); sh = np.zeros(x.shape, np.float32)
    for i in r.permutation(len(t)):
        q = r.uniform(5.2, 9.6); cx, cy = px[i] + r.normal(0, 1.1), py[i] + r.normal(0, 1.1); d = q - np.hypot(x - cx, y - cy); on = d > D - (1.2 if d.max() > 0 else 0); sh = np.where(on & (d > 0), (cy - y) * .8 / q + (cx - x) * .25 / q, sh); D = np.maximum(D, d)
    for i in range(4): u = r.uniform(3.4, 6.0); q = r.uniform(1.8, 3.6); f = 1 + r.uniform(9, 13) / min(a, b); d = q - np.hypot(x - W_ / 2 - a * f * math.cos(u), y - H_ / 2 - b * f * math.sin(u)); D = np.maximum(D, d); sh = np.where(d > 0, .3, sh)
    l = ss((sh + .75) / 1.1)[..., None]; c = np.array((176, 170, 200.)) * (1 - l) + np.array((255, 252, 246.)) * l; rim = np.clip(1.2 - D, 0, 1)[..., None] * .45; c = c * (1 - rim) + np.array((112, 100, 136.)) * rim; return np.dstack([c, np.clip(D * 1.6 + .5, 0, 1) * 255]).astype(np.float32)
def outside(v, horizon):
    """seen past the shaft: `v` the window (x0, y0, x1, y1), `horizon` px down it"""
    C = np.zeros((H, W, 3), np.float32); a = noon(); k = .40; h, w = a.shape[:2]; M = np.array([[k * Z, 0, (v[0] - X0) * Z - 130 * k * Z], [0, k * Z, (v[1] + horizon - Y0) * Z - .64 * h * k * Z]]); C = cv2.warpAffine(cv2.GaussianBlur(a, (0, 0), .6), M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); clear = C[..., 3:] / 255; C = C[..., :3].copy(); B = C.copy()
    for x, y, w_, s in ((v[0] + 92, v[1] + 66, 176, 1), (v[2] - 66, v[1] + 44, 150, 5), (v[0] + 164, v[1] + 168, 92, 3), (v[2] - 176, v[1] + 150, 84, 8)): c = cloud(8, w_, s); put(C, c, x, y, .5, (c.shape[1] / 2, c.shape[0] / 2), al=.96)
    return C * clear + B * (1 - clear)
# ---- the shaft's wall in three stretches
def tile(a, x0, y0, k): h, w = a.shape[:2]; return cv2.remap(a, np.float32(((X + 500) / k + x0) % (w - 1)), np.float32(((Y + 900) / k + y0) % (h - 1)), cv2.INTER_LINEAR)
def ground(n): return np.asarray(Image.open(f'{repo}/src/assets/ground/w{n}.webp').convert('RGB').crop((0, 0, 2048, 2048))).astype(np.float32)
def fossils(C, lines):
    """what lived here before the mountain: drawn into the stone, a dark line and a lit one under it"""
    D, L_ = np.zeros((H, W), np.uint8), np.zeros((H, W), np.uint8); px = lambda p, d=0: [np.int32((np.array(p) - (X0, Y0 - d)) * Z * 16)]
    def line(p, w, dark=D): cv2.polylines(D, px(p), False, 255, max(1, round(w * Z)), cv2.LINE_AA, 4); cv2.polylines(L_, px(p, w * .9), False, 255, max(1, round(w * Z * .7)), cv2.LINE_AA, 4)
    def snail(x, y, r, t0=0.):
        t = np.linspace(0, 15.4, 150); q = r * np.exp((t - 15.4) * .155); line(np.c_[x + q * np.cos(t + t0), y + q * np.sin(t + t0)], 2.); 
        for a in np.arange(9.4, 15.3, .42): r0, r1 = r * math.exp((a - 6.283 - 15.4) * .155) * 1.12, r * math.exp((a - 15.4) * .155) * .94; line([(x + r0 * math.cos(a + t0), y + r0 * math.sin(a + t0)), (x + r1 * math.cos(a + t0 + .1), y + r1 * math.sin(a + t0 + .1))], 1.2)
    def fern(x, y, l, t):
        c, s = math.cos(t), math.sin(t); at = lambda u, v: (x + u * c - v * s, y + u * s + v * c); line([at(l * k, 5 * math.sin(k * 2)) for k in np.linspace(0, 1, 20)], 1.5)
        for k in np.linspace(.08, .95, 15): w_ = l * .27 * math.sin(math.pi * (.18 + .8 * k)); [line([at(l * k, 5 * math.sin(k * 2)), at(l * k + w_ * .30, 5 * math.sin(k * 2) + g * w_ * .6), at(l * k + w_ * .62, 5 * math.sin(k * 2) + g * w_)], 1.4) for g in (-1, 1)]
    def fish(x, y, l, f):
        t = np.linspace(0, 1, 30); b = .20 * l * np.sin(math.pi * t ** .8) ** .9; line(np.r_[np.c_[x + f * l * t, y - b], np.c_[x + f * l * t, y + b][::-1]], 1.6); line([(x + f * l * .22, y), (x + f * l * 1.0, y)], 1.4); line([(x + f * l, y), (x + f * l * 1.22, y - l * .17), (x + f * l * 1.14, y), (x + f * l * 1.22, y + l * .17), (x + f * l, y)], 1.6); [line([(x + f * l * k, y - .85 * np.interp(k, t, b)), (x + f * l * (k + .035), y), (x + f * l * k, y + .85 * np.interp(k, t, b))], 1.) for k in np.linspace(.34, .9, 8)]; line([(x + f * l * .1 + 2.4 * math.cos(a), y - 3 + 2.4 * math.sin(a)) for a in np.linspace(0, 6.3, 12)], 1.2)
    for f, *a in lines: {'snail': snail, 'fern': fern, 'fish': fish}[f](*a)
    d, l = (D / 255.)[..., None], (L_ / 255.)[..., None]; C[:] = C * (1 - .34 * l) + np.minimum(C * 1.5 + 26, 255) * .34 * l; C[:] = C * (1 - .52 * d) + C * .38 * .52 * d
def wall():
    n1, n2 = noise(16, 1, 30), noise(5, 2); low = cv2.resize(np.asarray(Image.open(src + '/back.webp').convert('RGB')).astype(np.float32), None, fx=1, fy=1); e = np.zeros(420) + 1.; m_ = low.mean((0, 2)); m_ = nd.gaussian_filter1d(m_, 18, mode='wrap'); low = low * (m_.max() / m_)[None, :, None]; low = tile(low, 419 - 290, 0, 1.) ; low = low * np.array((1.14, .98, 1.02), np.float32) * 1.2
    # low: fire under the stone, it glows in the joints of the columns
    g = low.mean(-1); joint = ss((nd.gaussian_filter(g, 7) - g - 3.) / 7) * ss((n1 + .5) / .9) * ss((Y - 165) / 90); low = low + joint[..., None] * np.array((228, 84, 22), np.float32) * .85 + cv2.GaussianBlur(joint, (0, 0), 7)[..., None] * np.array((150, 44, 12), np.float32) * .6
    # the middle: old sea floor in layers, warm gray, each layer a tone of its own, and what lies in it
    a = ground(2); q = tile(a, 100, 40, .36); l = q.mean(-1); l = (l - nd.gaussian_filter(l, 40)) ; band = Y + 7 * np.sin(X / 90 + 1) + 5 * n1; edge = np.array((-560, -505, -452, -418, -350, -302, -268, -205, -158, -122, -70, -20, 28, 84, 120, 170, 230)); tone = rng.uniform(.80, 1.16, 30); hue = rng.uniform(-1, 1, 30); i = np.searchsorted(edge, band); hue = np.where(np.arange(30) % 3 == 1, 1.6, np.where(np.arange(30) % 3 == 2, -1.1, .2)) + .3 * hue; D = np.min(np.stack([np.abs(band - e) for e in edge]), 0); mid = np.stack([112 + 12 * hue[i], 96 + 5 * hue[i], 92 - 7 * hue[i]], -1) * (tone[i] * (1 + .03 * n2))[..., None] + l[..., None] * np.array((1.25, 1.15, 1.05)); mid = mid * (1 - .42 * np.exp(-(D / 1.5) ** 2))[..., None] + 15 * np.exp(-((D - 3) / 1.5) ** 2)[..., None]; mid = mid.astype(np.float32)
    fossils(mid, [('snail', -20, -94, 21, .6), ('fern', 178, -118, 74, 2.2), ('fish', -196, -28, 62, 1), ('snail', 152, -28, 12, 2.), ('snail', 60, -250, 27, 3.), ('fern', -72, -192, 72, -2.6), ('fish', 128, -424, 58, -1), ('snail', -160, -395, 17, 1.), ('fern', -60, 122, 80, -.5), ('snail', 40, 60, 15, 4.), ('fish', -20, -318, 40, -1)])
    # the top: stone the sun has bleached, and roots that found the way in
    a = ground(3); l = tile(a, 300, 700, .40).mean(-1); l = l - nd.gaussian_filter(l, 60); top = (np.array((186, 170, 146), np.float32) + l[..., None] * np.array((1.15, 1.1, 1.), np.float32) + 5 * noise(26, 12)[..., None] * np.array((1., .8, .4), np.float32)).astype(np.float32)
    e1, e2 = 178 + 16 * n1 + 5 * n2, -492 + 16 * noise(18, 9, 30) + 5 * n2; k1, k2 = np.clip((Y - e1) / 2 + .5, 0, 1)[..., None], np.clip((e2 - Y) / 2 + .5, 0, 1)[..., None]; C = mid * (1 - k1) + low * k1; C = C * (1 - k2) + top * k2; C = C * (1 - .5 * np.exp(-((Y - e1) / 2.4) ** 2) - .5 * np.exp(-((Y - e2) / 2.4) ** 2))[..., None]; return C
def roots(C):
    for i, (x, y, l, w, s) in enumerate(((-196, -712, 270, 9, 1), (-150, -716, 180, 6, -1), (60, -716, 150, 6, 1), (130, -716, 226, 8, -1), (190, -716, 300, 10, -1))):
        r = np.random.default_rng(i); t = np.linspace(0, 1, 120); px = x + 14 * np.sin(t * 5 + i) + s * 12 * np.sin(t * 11 + 2 * i) * t; py = y + l * t; ww = w * (1 - t) ** .6 + .8
        for col, g, dx in (((42, 28, 24), 1.6, 0), ((134, 96, 66), 0, 0), ((186, 146, 100), -.62, -.22)):
            m = np.zeros((H, W), np.uint8); 
            for a, b, c in zip(px, py, ww): q = c / 2 + (g if g >= 0 else g * c * .5); q > .2 and cv2.circle(m, (round((a + dx * c - X0) * Z * 16), round((b - Y0) * Z * 16)), round(q * Z * 16), 255, -1, cv2.LINE_AA, 4)
            C[:] = C * (1 - m[..., None] / 255.) + np.array(col, np.float32) * (m[..., None] / 255.)
# ---- light and heat
HOLES = {-165: ((-112,), (92,)), -330: ((-86,), ()), 0: ((), (92,)), 350: ((), (92,))}   # floor: (open to the noon, open to the heat)
def beam():
    """noon falls in: from hole to hole, wider as it falls, soft at its sides, whole on the wall behind"""
    b = np.zeros((H, W), np.float32)
    for y0, y1, x0, x1, w0, w1, k in ((-720, -330, -44, -86, 160, 62, .50), (-330, -165, -86, -112, 58, 60, .80), (-165, 0, -112, -142, 58, 74, 1.)): t = (Y - y0) / (y1 - y0); c, w = x0 + (x1 - x0) * t, w0 + (w1 - w0) * t; soft = 7 + 10 * np.clip(t, 0, 1); b += ss((w - np.abs(X - c)) / soft / 2 + .5) * (t >= 0) * (t < 1) * k * (1 - .28 * np.clip(t, 0, 1)) * (.90 + .10 * np.sin((X - c) / w * 9 + 1) * np.sin((X - c) / w * 4))
    return b
def heat():
    """it breathes up: no edge anywhere, warm below and pale above, in folds that lean on one another; sparks and ash go with it"""
    c = 92 + 5 * np.sin(Y / 46) + 3 * np.sin(Y / 21 + 1); u = (X - c) / 50; body = np.exp(-np.abs(u) ** 2.6 * 1.15); on = ss((Y + 128) / 46); f = np.zeros((H, W), np.float32)
    for k, (o, w, a, p, s) in enumerate(((-28, 12, 15, 232, 0), (-13, 8, 17, 275, 2), (3, 14, 13, 251, 4), (18, 8, 16, 214, 1), (30, 11, 13, 291, 3), (-5, 5, 23, 190, 5), (20, 5, 21, 173, 2.5))): q = o + a * np.sin(Y / p * 6.283 + s); f += np.exp(-((X - c - q) / w) ** 2) * (.5 + .5 * np.sin(Y / (p * .72) * 6.283 + s * 1.7)) * .62
    t = ss((Y + 90) / 420)[..., None]; col = np.array((255, 246, 226), np.float32) * (1 - t) + np.array((255, 156, 70), np.float32) * t; return np.clip(body * (.20 + .42 * f), 0, .80) * on, col
WALLS = []
def main():
    C = wall(); w_ = C.copy(); roots(w_); WALLS.append(w_); sh = np.interp(Y[:, 0], (-720, -500, -330, -165, 0, 180, 480), (1.02, .98, .92, .82, .72, .78, .74)).astype(np.float32)[:, None, None]; side = 1 - .42 * ss((np.abs(X) - 118) / 100)[..., None]; roots(C); shade = np.zeros((H, W), np.float32)
    for y in HOLES: over_ = np.ones((H, W), np.float32); [np.minimum(over_, ss((np.abs(X - x) - 44) / 34), out=over_) for x in HOLES[y][0] + HOLES[y][1]]; shade = np.maximum(shade, np.exp(-np.maximum(Y - y - 30, 0) / 26) * (Y > y + 8) * over_)   # (under each floor it is darkest)
    b = cv2.GaussianBlur(beam(), (0, 0), 1.5 * Z); C = C * (sh * side) * (1 - .42 * shade * (1 - np.clip(b, 0, 1)))[..., None]; h, hc = heat(); C = C + cv2.GaussianBlur(h, (0, 0), 26 * Z)[..., None] * C * np.array((1.6, .8, .3), np.float32)
    C = C * (1 + (1.25 * ss((Y + 900) / 420))[..., None] * b[..., None] * np.array((1.12, 1.0, .72), np.float32)) + b[..., None] * np.array((74, 58, 24), np.float32); C += cv2.GaussianBlur(b, (0, 0), 40 * Z)[..., None] * np.array((44, 36, 20), np.float32); C = np.clip(C, 0, 255); inside = np.abs(X) < 210
    pic = {n: load(f'{src}/crust-{n}.png') for n in 'thin-a thin-b thin-l thin-r solid-a solid-b side square ring egg'.split()}; draw = lambda n, x, y, **k: put(C, pic[n], x, y, 1 / 3, **k)
    C = C * (1 - h[..., None]) + hc * h[..., None]
    for x, y, r_, a in [(rng.normal(92, 30), rng.uniform(-100, 470), rng.uniform(.8, 2.1), rng.uniform(.6, 1)) for _ in range(60)]:   # (sparks: bent up, a glow round them; ash: gray flakes)
        w = 1 - .5 * (y < 0); d = np.hypot(X - x, (Y - y) / 1.7); C += (np.exp(-(d / r_ / 2.6) ** 2)[..., None] * np.array((255, 128, 30)) * .55 + np.clip((r_ - d) * 2 + .5, 0, 1)[..., None] * np.array((255, 226, 130))) * a * w if False else 0
    # floors, each with the noon on its upper edge where it falls
    for y, (n_, h_) in HOLES.items():
        F = np.zeros((H, W, 3), np.float32); al = np.zeros((H, W), np.float32); holes = sorted([(x - 60, x + 60) for x in n_ + h_]); xs = [-210] + [v for q in holes for v in q] + [210]; keep = np.zeros((H, W), bool)
        for a, b_ in zip(xs[::2], xs[1::2]): keep |= (X >= a) & (X < b_)
        T_ = np.zeros((H, W, 4), np.float32)
        for k, x in enumerate((-210, -70, 70)): a = pic[('thin-a', 'thin-b', 'thin-a')[k]]; A = put(F, a, x, y, 1 / 3, (a.shape[1] if k == 2 else 0, 18), flip=k == 2); al = np.maximum(al, A)
        jag = 2.2 * np.sin(Y / 1.9) + 1.6 * np.sin(Y / .83 + 2); keep = np.zeros((H, W), np.float32)
        for a, b_ in zip(xs[::2], xs[1::2]): keep = np.maximum(keep, np.clip(np.minimum(X - a - (jag if a > -210 else -9) - 1, b_ - X + (jag if b_ < 210 else 9) - 1) * Z + .5, 0, 1))
        keep = np.minimum(keep, inside); al = al * keep; rim = cv2.dilate(al, np.ones((5, 5), np.uint8)); C = C * (1 - rim[..., None]) + np.array((34, 26, 30), np.float32) * rim[..., None]; lit = beam_at(y); f = F * (np.interp(y, (-330, 0, 350), (1.02, .80, .58)) * (1 + .55 * lit))[..., None] * (1 + lit[..., None] * np.array((.14, .04, -.22), np.float32)); warm = np.exp(-(np.abs(np.abs(X - 92) - 60) / 13) ** 2) * (len(h_) > 0) * ss((Y - y - 4) / 14); f = f + warm[..., None] * np.array((190, 84, 24), np.float32) * .7; C = C * (1 - al[..., None]) + np.clip(f, 0, 255) * al[..., None]
        edge = np.exp(-((Y - y - 1.5) / 1.8) ** 2) * al * np.clip(lit, 0, 1); C = C + edge[..., None] * np.array((150, 126, 70), np.float32)
    # who is here
    cat = load(src + '/stuck.png'); put(C, cat, 92, -165, 1 / 3, (372, 402), tone=.98); hero = load(repo + '/src/assets/hero/hero-standard.webp')[478:687, 674:801]
    sh_ = np.exp(-(((X + 132) / 34) ** 2 + ((Y - 2) / 4.5) ** 2) ** 1.4) * .5; C = C * (1 - sh_[..., None]); put(C, hero, -132, 1, 89 / 209, (66, 209), tone=(1.07, 1.03, .92))
    for n, x, y, w_, h_, t in (('square', -14, -112, 66, 52, -6), ('ring', 14, -262, 112, 44, 5), ('egg', -8, 98, 72, 52, 8)): a = smoke(n, w_, h_, 3); put(C, a, x, y, .25, (a.shape[1] / 2, a.shape[0] / 2), turn=t, al=.94)
    for n, x, y, f in (('chick-calls', -36, 0, False),): a = load(f'{src}/crust-{n}.png'); q = np.where(a[..., 3] > 60); put(C, a, x, y, 1 / 3, (a.shape[1] / 2, q[0].max()), flip=f)
    a = load(src + '/crust-nest-calls.png'); put(C, a, 96, -686, 1 / 3, (a.shape[1] / 2, 0))
    for i in range(70):   # sparks go up in the heat; ash drifts, gray, slower; dust stands gold in the noon
        x, y, r_ = rng.normal(92, 32), rng.uniform(-150, 470), rng.uniform(.7, 1.7); a = .95 * ss((y + 175) / 60) * rng.uniform(.5, 1); 
        if y > -165 or abs(x - 92) > 74: spot(C, x, y, r_, (255, 214, 120), (255, 120, 30), a, 2.2)
    for i in range(26): x, y = rng.normal(92, 46), rng.uniform(-300, 460); t = rng.uniform(0, 3.1); c, s = math.cos(t), math.sin(t); u, v = X - x, Y - y; m = np.clip((1 - np.hypot((u * c + v * s) / rng.uniform(2, 3.2), (-u * s + v * c) / 1.2)) * 2, 0, 1)[..., None] * .8; C = C * (1 - m) + np.array((196, 188, 186), np.float32) * m
    for i in range(46): t = rng.uniform(0, 1); y = -700 + 690 * t; x = np.interp(y, (-720, -330, -165, 0), (-44, -86, -112, -142)) + rng.uniform(-52, 52); spot(C, x, y, rng.uniform(.5, 1.1), (255, 250, 214), (255, 226, 150), rng.uniform(.35, .85), 1.)
    # the shaft's own two sides, before all of it
    for f in (False, True):
        for y in range(-960, 480, 240): put(C, pic['side'], 210 if f else -210, y, 1 / 3, (pic['side'].shape[1], 0), flip=f, tone=np.interp(y + 120, (-720, 0, 480), (1.5, 1.12, .9)) * np.array((1.04, 1., .96)))
    return C, np.abs(X) < 254
def beam_at(y): x = np.interp(y, (-330, -165, 0), (-86, -112, -142)); w = np.interp(y, (-330, -165, 0), (62, 60, 74)); return (ss((w + 16 - np.abs(X - x)) / 24) * (y <= 0)).astype(np.float32)
def spot(C, x, y, r, core, glow, a, g):
    R = int(r * 9 * Z); i, j = int((x - X0) * Z), int((y - Y0) * Z); s = np.s_[max(0, j - R):j + R, max(0, i - R):i + R]; d = np.hypot(X[s] - x, (Y[s] - y) / 1.4); m = np.clip((r - d) * Z + .5, 0, 1)[..., None] * a; e = np.exp(-(d / r / 2.4) ** 2)[..., None] * a * .28 * g; C[s] = np.clip((C[s] + e * np.array(glow, np.float32)) * (1 - m) + np.array(core, np.float32) * m, 0, 255)
def view(C, v, size, horizon):
    O = outside(v, horizon); a = np.maximum.accumulate(np.zeros(1)); side = load(src + '/crust-side.png'); M = np.zeros((H, W, 3), np.float32); al = (np.abs(X) < 211).astype(np.float32)
    for f in (False, True):
        for y in range(-960, 480, 240): al = np.maximum(al, put(M, side, 210 if f else -210, y, 1 / 3, (side.shape[1], 0), flip=f))
    glow = cv2.GaussianBlur(al, (0, 0), 5 * Z)[..., None] * .35; o = np.clip(O * (1 - glow) * (1 - al[..., None]) + C * al[..., None], 0, 255); s = o[round((v[1] - Y0) * Z):round((v[3] - Y0) * Z), round((v[0] - X0) * Z):round((v[2] - X0) * Z)]; return Image.fromarray(s.round().astype(np.uint8)).resize(size, 1)
if __name__ == '__main__':
    C, _ = main(); up = view(C, (-260, -690, 260, 435), (780, 1688), 330); si = view(C, (-463.5, -345, 463.5, 84), (1688, 780), 262); L = Image.new('RGB', (780 + 24 + 1688, 1688), (24, 22, 28)); L.paste(up, (0, 0)); L.paste(si, (804, 0))
    try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
    except OSError: f = ImageFont.load_default()
    d = ImageDraw.Draw(L); q = Image.fromarray(np.clip(WALLS[0], 0, 255).astype(np.uint8)); d.text((804, 812), 'The wall behind him, from the foot of the shaft to its top', (236, 226, 206), f)
    for i, (n, y0, m) in enumerate((('low: fire under the stone', 190, .86), ('middle: old sea floor', -290, .95), ('top: bleached, roots', -712, 1.))): c = q.crop((round((-206 - X0) * Z), (y0 - Y0) * Z, round((206 - X0) * Z), (y0 + (212 if i == 2 else 284) - Y0) * Z)); c = Image.fromarray((np.asarray(c) * m).astype(np.uint8)); k = 544 / c.width; c = c.resize((544, round(c.height * k)), 1).crop((0, 0, 544, 280 if i == 2 else 375)); L.paste(c, (804 + i * 572, 868)); d.text((804 + i * 572, 868 + 385), n, (206, 196, 186), f)
    d.text((804, 1300), 'Who is in it, larger', (236, 226, 206), f); BG = np.zeros((H, W, 3), np.float32) + (92, 82, 92); put(BG, load(src + '/stuck.png'), X0 + 100, Y0 + 134, 1 / 3, (372, 402))
    for n, x, y, k in (('nest-calls', 268, 4, 1.), ('nest-home', 392, 4, 1.), ('chick-calls', 520, 30, 1.25), ('chick-flap-0', 588, 30, 1.25), ('chick-rush', 520, 92, 1.25), ('chick-flap-1', 588, 92, 1.25)): a = load(f'{src}/crust-{n}.png'); put(BG, a, X0 + x, Y0 + y, k / 3, (a.shape[1] / 2, 0))
    for n, x, y, w_, h_ in (('square', 700, 46, 66, 52), ('ring', 812, 50, 112, 44), ('egg', 740, 122, 72, 52)): a = smoke(n, w_, h_, 3); put(BG, a, X0 + x, Y0 + y, .25, (a.shape[1] / 2, a.shape[0] / 2))
    q = Image.fromarray(np.clip(BG, 0, 255).astype(np.uint8)).crop((0, 0, 890 * Z, 176 * Z)); L.paste(q.resize((1688, round(q.height * 1688 / q.width)), 1), (804, 1348))
    L.save(out, quality=90); L.save(out[:-5] + '.png')
