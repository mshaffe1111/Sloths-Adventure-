"""9-2's WALL BEHIND HIM, three stretches from the foot of the shaft to its top (ART-W6, 12-28; the lead's yes, with: roots flat on the wall, short, broken, grown into the stone, none hanging free), $0, our own rock.
   python3 wall.py <repo> <the first w9-rise-back.webp> <out>   -> wall-low, wall-mid, wall-top .png (420 x 1024 px, one and a half dots a px, each follows on itself upward), seam-mid, seam-top .png (the ragged lower edge of a stretch, 70 px, that lies over the one below; it goes on with row 0), _walls.png
Low: World 9's black columns, fire in their joints. Middle: an old sea floor, layer on layer, and what lived there. Top: stone the sun has bleached, roots grown into it. Never as pale as the crust that breaks, never as flat and black as the rock that holds: the floors must stand out from it at any height"""
import sys, math, numpy as np, cv2; from PIL import Image; from scipy import ndimage as nd
repo, back, out = sys.argv[1:4]; Z = 3; W, H = 420, 1024; yy, xx = np.mgrid[0:H * Z, 0:W * Z].astype(np.float32); X, Y = (xx + .5) / Z, (yy + .5) / Z; ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1))
def noise(s, seed, sx=None, k=4): n = nd.gaussian_filter(np.random.default_rng(seed).normal(0, 1, (H * Z // k, W * Z // k)), (s * Z / k, (sx or s) * Z / k), mode=('wrap', 'nearest')); return cv2.resize((n / n.std()).astype(np.float32), (W * Z, H * Z), interpolation=cv2.INTER_CUBIC)
def ground(n, x0, k=.5): a = np.asarray(Image.open(f'{repo}/src/assets/ground/w{n}.webp').convert('RGB').crop((0, 0, 2048, 2048))).astype(np.float32); return cv2.remap(a, np.float32((X / k + x0) % 2047), np.float32((Y / k) % 2047), cv2.INTER_LINEAR)
blur = lambda a, s: nd.gaussian_filter(a, s * Z, mode=('wrap', 'nearest'))
def pen(): return np.zeros((H * Z, W * Z), np.uint8)
def stroke(m, p, w):
    """one line on the wall; it goes on over the upper and the lower edge"""
    for d in (-H, 0, H): cv2.polylines(m, [np.int32((np.array(p) + (0, d)) * Z * 16)], False, 255, max(1, round(w * Z)), cv2.LINE_AA, 4)
def low():
    a = np.asarray(Image.open(back).convert('RGB')).astype(np.float32); m = nd.gaussian_filter1d(a.mean((0, 2)), 18, mode='wrap'); a = a * (m.max() / m)[None, :, None]; a = cv2.resize(a, (W * Z, H * Z), interpolation=cv2.INTER_CUBIC); a = a + 1.1 * (a - np.dstack([blur(a[..., k], 1.) for k in range(3)])); a = a * np.array((1.02, .90, .98), np.float32) * 1.06; g = a.mean(-1); n = noise(30, 1)
    j = ss((blur(g, 7) - g - 3.) / 7) * ss((n - .1) / .9); a = a + j[..., None] * np.array((206, 72, 20), np.float32) * .78 + blur(j, 7)[..., None] * np.array((120, 34, 10), np.float32) * .5; return a
def fossils(C, L, pale=()):
    """drawn into the stone: a dark line, and a lit one under it; those in `pale` are bone, lighter than their stone, so that upright too somebody finds them"""
    D, U, P_, now = pen(), pen(), pen(), [0]
    def line(p, w):
        p = np.array(p, float)
        if now[0] in pale: stroke(P_, p, w * 1.25); stroke(D, p + (0, w * 1.1), w * .7)
        else: stroke(D, p, w); stroke(U, p + (0, w * .9), w * .7)
    def snail(x, y, r, t0):
        t = np.linspace(0, 15.4, 150); q = r * np.exp((t - 15.4) * .155); line(np.c_[x + q * np.cos(t + t0), y + q * np.sin(t + t0)], 2.)
        for a in np.arange(9.4, 15.3, .42): r0, r1 = r * math.exp((a - 6.283 - 15.4) * .155) * 1.12, r * math.exp((a - 15.4) * .155) * .94; line([(x + r0 * math.cos(a + t0), y + r0 * math.sin(a + t0)), (x + r1 * math.cos(a + t0 + .1), y + r1 * math.sin(a + t0 + .1))], 1.2)
    def fern(x, y, l, t):
        c, s = math.cos(t), math.sin(t); at = lambda u, v: (x + u * c - v * s, y + u * s + v * c); line([at(l * k, 5 * math.sin(k * 2)) for k in np.linspace(0, 1, 20)], 1.5)
        for k in np.linspace(.08, .95, 15): w_ = l * .27 * math.sin(math.pi * (.18 + .8 * k)); [line([at(l * k, 5 * math.sin(k * 2)), at(l * k + w_ * .30, 5 * math.sin(k * 2) + g * w_ * .6), at(l * k + w_ * .62, 5 * math.sin(k * 2) + g * w_)], 1.4) for g in (-1, 1)]
    def fish(x, y, l, f):
        t = np.linspace(0, 1, 30); b = .20 * l * np.sin(math.pi * t ** .8) ** .9; line(np.r_[np.c_[x + f * l * t, y - b], np.c_[x + f * l * t, y + b][::-1]], 1.6); line([(x + f * l * .22, y), (x + f * l, y)], 1.4); line([(x + f * l, y), (x + f * l * 1.22, y - l * .17), (x + f * l * 1.14, y), (x + f * l * 1.22, y + l * .17), (x + f * l, y)], 1.6); [line([(x + f * l * k, y - .85 * np.interp(k, t, b)), (x + f * l * (k + .035), y), (x + f * l * k, y + .85 * np.interp(k, t, b))], 1.) for k in np.linspace(.34, .9, 8)]; line([(x + f * l * .1 + 2.4 * math.cos(a), y - 3 + 2.4 * math.sin(a)) for a in np.linspace(0, 6.3, 12)], 1.2)
    def star(x, y, r, t0): q = [(x + (r if i % 2 == 0 else r * .36) * math.cos(t0 + i * math.pi / 5), y + (r if i % 2 == 0 else r * .36) * math.sin(t0 + i * math.pi / 5)) for i in range(11)]; line(q, 1.8); [line([(x, y), (x + r * .72 * math.cos(t0 + i * 2 * math.pi / 5), y + r * .72 * math.sin(t0 + i * 2 * math.pi / 5))], 1.1) for i in range(5)]
    for now[0], (f, *a) in enumerate(L): {'snail': snail, 'fern': fern, 'fish': fish, 'star': star}[f](*a)
    d, l = (D / 255.)[..., None], (U / 255.)[..., None]; C = C * (1 - .30 * l) + np.minimum(C * 1.45 + 22, 255) * .30 * l; C = C * (1 - .50 * d) + C * .40 * .50 * d; b = (P_ / 255.)[..., None] * .74; return C * (1 - b) + np.array((186, 166, 136.)) * b
def mid():
    l = ground(2, 300).mean(-1); l = l - blur(l, 26); n1, n2 = noise(30, 4), noise(5, 5); band = (Y + 7 * np.sin(X / 90 + 1) + 5 * n1) % H; E = np.array((34, 92, 128, 196, 262, 300, 372, 418, 470, 548, 604, 640, 706, 772, 812, 880, 936, 978)); r = np.random.default_rng(4); i = np.searchsorted(E, band) % len(E); tone = r.uniform(.84, 1.13, 30); hue = np.where(np.arange(30) % 3 == 1, 1.6, np.where(np.arange(30) % 3 == 2, -1.1, .2)) + .3 * r.uniform(-1, 1, 30); D = np.min(np.stack([np.minimum(np.abs(band - e), H - np.abs(band - e)) for e in E]), 0); below = np.min(np.stack([np.abs((band - e - 3) % H) for e in E]), 0)
    a = np.stack([106 + 12 * hue[i], 91 + 5 * hue[i], 88 - 7 * hue[i]], -1) * (tone[i] * (1 + .03 * n2))[..., None] + l[..., None] * np.array((1.2, 1.1, 1.)); a = a * (1 - .42 * np.exp(-(D / 1.5) ** 2))[..., None] + 13 * np.exp(-(below / 1.5) ** 2)[..., None]
    return fossils(a, [('snail', 330, 60, 22, .6), ('fern', 60, 170, 80, .5), ('fish', 250, 232, 62, 1), ('star', 130, 336, 15, .3), ('snail', 356, 398, 13, 2.), ('fern', 300, 510, 84, 2.5), ('snail', 82, 578, 28, 3.), ('fish', 216, 672, 58, -1), ('star', 352, 742, 19, 1.1), ('fern', 96, 850, 76, -.4), ('snail', 262, 908, 17, 1.), ('fish', 330, 1000, 44, 1)], pale=(2, 6, 9))
def roots(C):
    """in the stone, not on it: short, broken off, both ends gone into the rock; the light runs along their upper side only"""
    r = np.random.default_rng(12); cover = np.zeros((H * Z, W * Z), np.float32); n = noise(9, 21)
    for x, y, t, l, w in ((44, 90, .5, 120, 7), (330, 60, 2.7, 110, 8), (200, 214, .2, 96, 5.5), (380, 330, 2.2, 130, 7.5), (56, 398, -.5, 110, 7), (232, 500, 2.9, 90, 5), (120, 640, .9, 116, 7.5), (356, 700, 2.5, 108, 7), (60, 850, .1, 100, 6), (300, 900, 3.4, 120, 7.5)):
        def one(x, y, t, l, w, deep=0):
            nonlocal C
            u = np.linspace(0, 1, 60); a = t + .5 * np.sin(u * 4 + x) + .25 * np.sin(u * 9 + y); px, py = x + np.cumsum(np.cos(a)) * l / 60, y + np.cumsum(np.sin(a)) * l / 60; ww = w * np.sin(np.pi * np.clip(u * .94 + .04, 0, 1)) ** .5
            for col, k, dy, al in (((72, 58, 50), 1.45, 1.2, .42), ((112, 92, 73), 1., 0, .80), ((134, 113, 90), .40, -.22, .55)):
                m = pen()
                for q in range(59): stroke(m, [(px[q], py[q] + dy * (1 if k > 1 else w)), (px[q + 1], py[q + 1] + dy * (1 if k > 1 else w))], max(.5, ww[q] * k))
                m = (m / 255. * al * np.clip((n + .72) * 1.7, 0, 1))[..., None]; C = C * (1 - m) + np.array(col) * m   # (where the stone has grown over it, it is gone for a bit)
            if not deep: [one(px[q], py[q], a[q] + s * .8, l * .42, w * .55, 1) for q, s in ((18, 1), (36, -1))]
        one(x, y, t, l, w)
    return C
def top():
    l = ground(3, 640).mean(-1); o = np.roll(ground(3, 1500).mean(-1), 260 * Z, 0); k = (np.exp(-((Y - 512) / 30) ** 4) + np.exp(-((np.minimum(Y, H - Y)) / 30) ** 4)).clip(0, 1); l = l * (1 - k) + o * k; l = l - blur(l, 34);   # (the ground's picture meets itself in a straight line there: other stones lie over it)
    a = np.array((146, 130, 110.)) + l[..., None] * np.array((.98, .94, .86)) + 5 * noise(30, 12)[..., None] * np.array((1., .8, .4)); return roots(a)
def seam(a, seed):
    e = 30 + 11 * noise(18, seed)[0] + 5 * noise(4, seed + 1)[0]; y = Y[:70 * Z]; d = e[None] - y; b = a[:70 * Z] * (1 - .5 * np.exp(-((d - 1) / 2.) ** 2))[..., None]; sh = np.clip(1 + (d + 12) / 12, 0, 1) * (d < 0) * .45; al = np.clip(d * Z + .5, 0, 1); al2 = al + (1 - al) * sh; return np.dstack([b * (al / np.maximum(al2, 1e-3))[..., None] + np.array((16, 11, 14)) * (1 - al / np.maximum(al2, 1e-3))[..., None], al2 * 255])
if __name__ == '__main__':
    side = 1 - .40 * ss((np.abs(X - W / 2) - 112) / 104)[..., None]; A = {'low': low() * .92, 'mid': mid() * .90, 'top': top() * .94}; A = {n: np.clip(a * side, 0, 255) for n, a in A.items()}; A['seam-mid'], A['seam-top'] = seam(A['mid'], 31), seam(A['top'], 41); P = {}
    for n, a in A.items(): P[n] = Image.fromarray(np.clip(cv2.resize(a.astype(np.float32), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA), 0, 255).round().astype(np.uint8)); P[n].save(f'{out}/{n if n[0:4] == "seam" else "wall-" + n}.png')
    L = Image.new('RGB', (630 * 3 + 40, 1536)); [L.paste(P[n], (k * 650, 0)) for k, n in enumerate(('low', 'mid', 'top'))]; L.paste(P['seam-mid'], (0, 700), P['seam-mid']); L.paste(P['seam-top'], (650, 1400), P['seam-top']); L.save(out + '/_walls.png')
