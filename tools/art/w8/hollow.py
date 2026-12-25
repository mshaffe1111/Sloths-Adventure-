"""THE HOLLOW TRUNK of 8-1 (ART-W6, on ENG-W5T's room): an old round tree with a room in it. Its bark is World 8's own trunk (the kit's), laid round the tree, in deep folds that part at a knot and run up into three boughs;
   each opening has a lip, worn round, and moss on it; the room's back wall bends away into the dark, and the window is a hole in it (the evening behind it is the real one). No picture is bought.
   python3 tools/art/w8/hollow.py <out file>        (needs scipy)
   World px, the room's upper left corner at 0, 0 (sunHarness.ts HOLLOW, REST: 610 x 616; its low floor at 590, its high one at 260). Two rows, in the shade and with the sun on it. A row: the tree, 1.25 px to a world px,
   from IN left of the room and UP over it to 740; under it, 1 px to a world px, a stretch of its bark FOOT long that runs on into itself (and its first 2 px once more, so no gap can show); under that, 1 px to a world px, its head, HEAD high, from 385 over the room to 45 over it: clump over clump, round, in the dim colours of all that is no floor."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import distance_transform_edt as far, gaussian_filter as blur, map_coordinates as pick
sys.path.insert(0, 'tools/art/w8')
from crown import tone, INK
Z, IN, UP, LOW, WIDE, FOOT, HEAD = 1.25, 60, 130, 740, 730, 400, 340; FLOOR, HIGH = 590, 260
K = np.array(Image.open('src/assets/kits/w8.webp').convert('RGBA')).astype(float)
lum = lambda a: a[..., :3] @ [0.3, 0.55, 0.15]
smooth = lambda e0, e1, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - e0) / (e1 - e0), 0, 1))
def bend(v, seed, amp, step):
    """a slow wave along v that comes round again every FOOT px below the floor's edge"""
    r = np.random.RandomState(seed); m = int(round(FOOT / step)); p = r.uniform(-amp, amp, m); q = (v - LOW) / step; i = np.floor(q).astype(int); f = q - i; f = f * f * (3 - 2 * f)
    return p[i % m] * (1 - f) + p[(i + 1) % m] * f
def line(points, n=24):
    """a round line through these points"""
    P = np.array(points, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
    for i in range(1, len(P) - 2):
        for t in np.linspace(0, 1, n, endpoint=False): out.append(0.5 * (2 * P[i] + (P[i + 1] - P[i - 1]) * t + (2 * P[i - 1] - 5 * P[i] + 4 * P[i + 1] - P[i + 2]) * t * t + (3 * P[i] - P[i - 1] - 3 * P[i + 1] + P[i + 2]) * t ** 3))
    return [tuple(q) for q in out] + [tuple(P[-2])]
class Sheet:
    def __init__(s, y0, y1, z): s.y0, s.z = y0, z; s.W, s.H = int(WIDE * z), int(round((y1 - y0) * z)); yy, xx = np.mgrid[0:s.H, 0:s.W]; s.x, s.y = (xx + 0.5) / z - IN, (yy + 0.5) / z + y0
    def poly(s, pts, k=3): im = Image.new('L', (s.W * k, s.H * k)); ImageDraw.Draw(im).polygon([((a + IN) * s.z * k, (b - s.y0) * s.z * k) for a, b in pts], fill=255); return np.array(im.resize((s.W, s.H), Image.LANCZOS)) / 255.0
    def dist(s, m): return np.where(m > 0.5, -far(m > 0.5), far(m <= 0.5)) / s.z                     # (px from its edge: outside it more than 0)
# the trunk's two sides (y, x): the same where it runs on
LEFT = [(-400, 60), (-130, 14), (-84, -8), (-40, -4), (0, 6), (60, -4), (140, -20), (260, -24), (380, -34), (560, -26), (640, -30), (LOW, -34)]
RIGHT = [(-400, 480), (-130, 552), (-84, 584), (-40, 598), (0, 602), (60, 614), (160, 622), (300, 628), (420, 640), (560, 634), (640, 636), (LOW, 640)]
side = lambda S, y: np.interp(y, *zip(*S))
def round_(S, y, seed): v = np.minimum(y, 9999); return blur(side(S, np.linspace(-400, 1200, 1601)), 26)[np.clip((v + 400).astype(int), 0, 1600)] + bend(y, seed, 5, 50)
MEANDER = 15
def bark(s, seed, deep, pitch, knots=(), edges=None):
    """the wood's light and dark (0 to 255) and its furrows (0 to 1): round the tree, so its folds crowd together at its sides"""
    l, r = edges if edges else (round_(LEFT, s.y, 1), round_(RIGHT, s.y, 2)); q = np.clip((s.x - l) / (r - l) * 2 - 1, -1.0, 1.0); u = np.arcsin(q * 0.95) / np.arcsin(0.95) * 420
    u = u + bend(s.y + 31, seed + 5, MEANDER, 100) * np.cos(q * 1.4) + bend(s.y, seed + 6, 7, 40)
    for (kx, ky, kr, tall) in knots: dx, dy = s.x - kx, (s.y - ky) / tall; d2 = dx * dx + dy * dy; u = u - dx * np.minimum(1, kr * kr / np.maximum(d2, 1)) * 1.25 * np.exp(-np.maximum(0, np.sqrt(d2) - kr) / (kr * 2.2))
    # its fine lines: the kit's own trunk, strip by strip, each another stretch of it, one strip to a fold
    rng = np.random.RandomState(seed); cuts = [-470.0]
    while cuts[-1] < 470: cuts.append(cuts[-1] + rng.uniform(*pitch))
    cuts = np.array(cuts); which = np.clip(np.searchsorted(cuts, u) - 1, 0, len(cuts) - 2); a, b = cuts[which], cuts[which + 1]; f = (u - a) / (b - a)
    T = lum(K[4:404, 550:658]); e = np.linspace(0, 1, 60)[:, None]; T = np.vstack([T[340:] * (1 - e) + T[:60] * e, T[60:340]]); flip = rng.randint(0, 2, len(cuts)); off = rng.uniform(0, 340, len(cuts)); g = np.where(flip[which] == 1, 1 - f, f)
    val = pick(T, [((s.y - LOW) * 340 / FOOT + off[which]) % 340, 4 + g * 99], order=1, mode='grid-wrap')
    fold = 0.6 + 0.62 * np.sin(np.pi * np.clip(f, 0, 1) ** 0.72) ** 0.8; val = val * (1 - deep + deep * fold)            # (each fold round, lit from the left)
    gu = np.hypot(*np.gradient(u)) * s.z; gu = np.maximum(gu, 0.25); near = np.minimum(u - a, b - u) / gu; k = which + (f > 0.5)
    thick = 1.6 + 1.5 * np.clip(bend(s.y + k * 57.0, seed + 9, 1.3, 50) + 0.35, 0, 1.4); furrow = 1 - smooth(thick - 0.7, thick + 0.7, near)
    lit = np.exp(-((((u - a) / gu) - thick - 2.2) / 1.5) ** 2) * (f < 0.5); val = val + 34 * lit * deep
    return val * (0.72 + 0.34 * np.sqrt(np.clip(1 - (q + 0.12) ** 2, 0, 1))), furrow
def forks(s):
    """over the room the trunk parts: what is open between its three boughs"""
    return np.maximum(s.poly(line([(22, -170), (40, -110), (78, -62), (122, -42), (164, -56), (198, -100), (212, -170)])), s.poly(line([(356, -170), (368, -104), (402, -56), (448, -42), (480, -66), (506, -110), (516, -170)])))
def paint():
    s = Sheet(-UP, LOW, Z); L, R = round_(LEFT, s.y, 1), round_(RIGHT, s.y, 2)
    body = np.clip((s.x - L) * Z + 0.5, 0, 1) * np.clip((R - s.x) * Z + 0.5, 0, 1) * (1 - forks(s))
    top = [(305 + np.cos(t) * 272 + np.sin(t * 5) * 3, 250 + np.sin(t) * (230 + 3 * np.sin(t * 7))) for t in np.linspace(np.pi, 2 * np.pi, 60)]
    room = s.poly(top + line([(577, 280), (548, 306), (516, 336), (508, 400), (500, 480), (512, 560), (520, 660)]) + line([(12, 660), (28, 560), (38, 470), (28, 380), (33, 250)]))
    door = s.poly(line([(-90, FLOOR - 206), (-20, FLOOR - 200), (30, FLOOR - 186), (62, FLOOR - 156), (76, FLOOR - 104), (78, FLOOR - 40), (88, FLOOR + 40)]) + [(-90, FLOOR + 40)])
    way = s.poly([(700, HIGH + 40), (546, HIGH + 40)] + line([(546, HIGH + 20), (544, HIGH - 40), (546, HIGH - 104), (560, HIGH - 146), (590, HIGH - 168), (640, HIGH - 178), (700, HIGH - 182)]))
    win = s.poly(line([(424, 146), (384, 134), (360, 104), (364, 70), (384, 48), (404, 30), (420, 18), (440, 34), (470, 48), (486, 78), (484, 112), (462, 138), (424, 146)]))
    room, door, way = room * (s.y < FLOOR + 6), door * (s.y < FLOOR + 6), way * (s.y < HIGH + 6); cut = np.maximum(door, way)
    dr, dc, dw, db = s.dist(room), s.dist(cut), s.dist(win), s.dist(body)
    f, fl = bark(s, 11, 0.62, (44, 92), knots=[(566, 470, 17, 1.5), (120, 684, 15, 1.3), (0, 330, 12, 1.6)]); w, wl = bark(s, 40, 0.42, (60, 120), knots=[(424, 84, 74, 0.95), (170, 300, 16, 1.5)], edges=(np.full_like(s.x, -20.0), np.full_like(s.x, 625.0)))
    up = s.y < 10; blend = smooth(40, -10, s.y)[..., None]
    # (the knots: a dark heart and two rings)
    for kx, ky, kr, tall, on in ((566, 470, 17, 1.5, 0), (120, 684, 15, 1.3, 0), (0, 330, 12, 1.6, 0), (170, 300, 16, 1.5, 1)):
        a = np.arctan2((s.y - ky) / tall, s.x - kx); d = np.hypot(s.x - kx, (s.y - ky) / tall) * (1 + 0.09 * np.sin(3 * a + kx)); ring = np.maximum.reduce([np.exp(-((d - kr * q) / 1.1) ** 2) for q in (0.45, 0.8, 1.12)]) * (0.55 + 0.45 * np.sin(a * 2 + ky)); heart = 1 - smooth(kr * 0.24, kr * 0.42, d); t = w if on else f; t[...] = np.where(d < kr * 1.1, t * 0.5 + 78, t) * (1 - 0.85 * heart); tl = wl if on else fl; tl[...] = np.maximum(np.where(d < kr * 1.1, 0, tl), ring)
    wide = 16 + bend(s.y + s.x * 0.8, 71, 6.5, 40) + bend(s.y * 0.7 - s.x, 72, 3, 25)
    def lip(d, wide):
        """an opening's rim, healed round: light on its upper left, a line at both its edges, a few along it"""
        t = np.clip(d / wide, 0, 1); gy, gx = np.gradient(blur(d, 3)); lit = np.clip((gx * 0.5 + gy * -0.2) / np.maximum(np.hypot(gx, gy), 1e-3), -1, 1); on = (d > 0) & (d < wide)
        along = s.x * 0.8 + s.y * 1.1; r1, r2 = (wide * (0.42 + 0.1 * np.sin(along / 23)), wide * (0.72 + 0.08 * np.sin(along / 31 + 2)))
        v = 74 + 50 * np.sin(np.pi * np.clip(t * 0.8 + 0.12, 0, 1)) + 26 * lit * (0.75 - t) - 22 * smooth(r1 - 1, r1 + 1, d) + 10 * np.sin(along / 13 + 3 * np.sin(along / 40)) - 14 * smooth(r2 - 1, r2 + 1, d)
        return on, v, np.maximum.reduce([np.exp(-((d - 1.1) / 1.2) ** 2), np.exp(-((d - wide) / 1.4) ** 2), 0.75 * np.exp(-((d - r1) / 0.9) ** 2) * (np.sin(along / 19) > -0.35), 0.6 * np.exp(-((d - r2) / 0.8) ** 2) * (np.sin(along / 15 + 1) > 0.1)])
    out = []
    for light in ('shade', 'sun'):
        sun = light == 'sun'; F = tone(np.dstack([f] * 3 + [f]), light, True)[..., :3]; B = tone(np.dstack([w] * 3 + [w]), 'dim' if sun else 'shade', True)[..., :3]
        F = F * (1 - 0.86 * fl[..., None]) + INK * 0.86 * fl[..., None]; B = B * (1 - 0.7 * wl[..., None]) + INK * 0.7 * wl[..., None]
        # the room: dark where its wall bends away and under its roof, warm about the window and where the light falls
        deep = smooth(0, 120, -dr) ; q = np.abs((s.x - 300) / 285); glow = np.exp(-(((s.x - 424) / 150) ** 2 + ((s.y - 120) / 135) ** 2)) + 0.75 * np.exp(-(((s.x - 432) / 120) ** 2 + ((s.y - 236) / 60) ** 2)); low = smooth(260, 590, s.y)
        B = B * ((0.8 if sun else 0.62) * (0.5 + 0.5 * deep) * (1 - 0.22 * low) * (1 + 1.05 * glow))[..., None] + np.array([255, 178, 84.]) * ((0.13 if sun else 0.08) * glow * (0.3 + 0.7 * deep))[..., None]
        rgb = F * (1 - room[..., None]) + B * room[..., None]; ink = np.zeros_like(s.x)
        cast = np.exp(-np.maximum(0, -dr) / 11.0) * (room > 0.5); rgb = rgb * (1 - 0.5 * cast)[..., None]                       # (the lip's shadow on the wall behind it)
        inner = (dr > 0) & (s.y < FLOOR) & (s.y > 0)
        for dd, wd, ok, k in ((dr, wide * 0.82, inner, 1.0), (dc, wide * 1.15, s.y < np.where(s.x > 300, HIGH + 6, FLOOR + 6), 1.0), (dw, 17 + 5 * np.sin(np.arctan2(s.y - 86, s.x - 424) * 2 + 0.7) + 2.5 * np.sin(np.arctan2(s.y - 86, s.x - 424) * 5), s.y < 400, 0.92)):
            on, v, li = lip(dd, wd); on = on & ok; c = tone(np.dstack([v * k] * 4), light if k == 1 or not sun else 'sun', True)[..., :3]; m = blur(on.astype(float), 0.6)[..., None]; rgb = rgb * (1 - m) + c * m; ink = np.where(on | (np.abs(dd - wd) < 3) & ok, np.maximum(li, 0), ink)
        # moss: on the lips' upper sides and in the boughs' forks, lobe by lobe, as the crowns hang
        rng = np.random.RandomState(8); im = Image.new('L', (s.W * 2, s.H * 2)); d = ImageDraw.Draw(im); lobes = []
        def cushion(x0, x1, y, r, drop):
            x = x0
            while x < x1: t = (x - x0) / (x1 - x0); q = rng.uniform(0.75, 1.2) * r * (0.55 + 0.45 * np.sin(np.pi * t)); yy = y(x) + rng.uniform(0, drop) * np.sin(np.pi * t); d.ellipse([(x - q + IN) * Z * 2, (yy - q * 0.8 + UP) * Z * 2, (x + q + IN) * Z * 2, (yy + q + UP) * Z * 2], fill=255); x += q * 1.05
        def hang(xs, y, long):
            for x in xs:
                q, n, w = rng.uniform(5, 8), rng.uniform(0.35, 1) * long, rng.uniform(-3, 3)
                for t in np.linspace(0, 1, 14): e = q * (1 - 0.55 * t); a, b = x + w * t * t, y(x) + n * t; d.ellipse([(a - e + IN) * Z * 2, (b - e + UP) * Z * 2, (a + e + IN) * Z * 2, (b + e + UP) * Z * 2], fill=255)
        for x0, x1, y, q, drop, long in ((74, 172, lambda x: -44 + ((x - 122) / 50) ** 2 * 12, 13, 14, 46), (392, 506, lambda x: -44 + ((x - 448) / 55) ** 2 * 12, 14, 16, 54), (-50, 52, lambda x: FLOOR - 222 + max(0, x - 4) * 0.28, 13, 12, 30), (556, 640, lambda x: HIGH - 194 + max(0, 596 - x) * 0.5, 12, 10, 30), (392, 452, lambda x: 158 - abs(x - 424) * 0.2, 8, 8, 20), (532, 646, lambda x: HIGH + 17, 11, 12, 44)):
            cushion(x0, x1, y, q, drop); hang(rng.uniform(x0 + 12, x1 - 12, 3), lambda x: y(x) + 4, long * 0.8)
        moss = np.array(im.resize((s.W, s.H), Image.LANCZOS)) / 255.0 * np.maximum(body, 0) * (1 - win) * (1 - cut); dm = s.dist(moss)
        ks = [0, 0.5, 1]; pal = [[104, 88, 26], [160, 136, 40], [214, 184, 80]] if sun else [[34, 58, 62], [58, 92, 80], [96, 130, 104]]; t = np.clip(0.42 + 0.30 * np.sin(s.x / 4.7 + 1.6 * np.sin(s.y / 5.1)) * 0.6 + 0.35 * smooth(3, 11, -dm) - 0.1, 0, 1); g = np.stack([np.interp(t, ks, [p[i] for p in pal]) for i in range(3)], -1)
        rgb = rgb * (1 - ink[..., None] * 0.94) + INK * ink[..., None] * 0.94; rgb = rgb * (1 - moss[..., None]) + g * moss[..., None]; ml = np.exp(-(dm / 1.25) ** 2) * (np.maximum(0, body - cut) > 0.5) * (win < 0.5); rgb = rgb * (1 - ml[..., None]) + INK * ml[..., None]
        shape = body * (1 - win) * (1 - cut); rim = np.exp(-(np.minimum(np.abs(db), 9) / 1.9) ** 2) * (s.y < LOW - 0) ; rim = np.maximum(rim, np.exp(-(dw / 1.9) ** 2)); rim = np.maximum(rim, np.exp(-(dc / 1.9) ** 2)); rgb = rgb * (1 - rim[..., None]) + INK * rim[..., None]
        out.append((rgb, shape))
    return s, out
def foot():
    s = Sheet(LOW, LOW + FOOT + 2, 1.0); L, R = round_(LEFT, s.y, 1), round_(RIGHT, s.y, 2); f, fl = bark(s, 11, 0.62, (44, 92)); body = np.clip(s.x - L + 0.5, 0, 1) * np.clip(R - s.x + 0.5, 0, 1); out = []
    for light in ('shade', 'sun'):
        F = tone(np.dstack([f] * 4), light, True)[..., :3]; F = F * (1 - 0.86 * fl[..., None]) + INK * 0.86 * fl[..., None]; rim = np.maximum(np.exp(-((s.x - L - 1) / 1.9) ** 2), np.exp(-((R - s.x - 1) / 1.9) ** 2)); out.append((F * (1 - rim[..., None]) + INK * rim[..., None], body))
    return s, out
def head():
    """its leaves, as the sunset's trees have them: scalloped clumps, the upper over the lower, each with its shadow on what is under it. Round everywhere: nobody may take it for a place to stand"""
    s = Sheet(-385, -385 + HEAD, 1.0); rng = np.random.RandomState(21); val, al, ink = np.zeros_like(s.x), np.zeros_like(s.x), np.zeros_like(s.x)
    def ring(cx, cy, rx, ry, lean, n, deep, a0=0.0, a1=2 * np.pi):
        a = np.linspace(a0, a1, 400); ph = (a * n / (2 * np.pi)) % 1; lobe = np.sin(np.pi * ph) ** 0.6; r = 1 - deep * (1 - lobe) * (0.6 + 0.4 * np.sin(a) ** 2); p, q = np.cos(a) * rx * r, np.sin(a) * ry * r; q = np.where(np.sin(a) > 0, q * 0.72, q); return [(cx + x * np.cos(lean) - y * np.sin(lean), cy + x * np.sin(lean) + y * np.cos(lean)) for x, y in zip(p, q)]
    rows = [(-128, [(34, 82, 54), (118, 104, 50), (300, 116, 52), (428, 104, 52), (532, 86, 54)]), (-180, [(66, 104, 66), (196, 122, 64), (366, 120, 66), (496, 100, 64)]), (-236, [(104, 112, 66), (278, 128, 70), (452, 110, 64)]), (-286, [(196, 112, 58), (356, 110, 56)]), (-318, [(276, 92, 40)])]
    for y, row in rows:
        for x, rx, ry in [row[i] for i in rng.permutation(len(row))]:
            u = (x - 274) / 330; lean = 0.42 * u; cy = y + 34 * u * u + rng.uniform(-6, 6); m = s.poly(ring(x, cy, rx, ry, lean, int(rx / 5.2), 0.13)); sh = blur(np.roll(m, 13, 0), 7); val = val * (1 - 0.42 * sh * (1 - m)); d = s.dist(m)
            t = np.clip((cy - s.y) / ry * 0.5 + 0.5, 0, 1); v = 0.24 + 0.5 * t + 0.07 * np.sin((s.x * 0.7 + s.y) / 23 + x) + 0.05 * np.sin(s.x / 11 - s.y / 17 + y)
            for k, dy in ((0.74, 0.02), (0.44, -0.12)):
                w = s.poly(ring(x + rng.uniform(-9, 9), cy + dy * ry, rx * k, ry * k, lean, int(rx * k / 5.4), 0.2)); e = s.dist(w); low = smooth(cy - ry * 0.1, cy + ry * 0.2, s.y); v = v + 0.1 * w; il = np.exp(-(e / 1.0) ** 2) * low * smooth(-1, 0.4, np.sin(s.x / 26 + x)); v = v * (1 - il * 0.75)
            val = val * (1 - m) + v * m; al = np.maximum(al, m); line = np.exp(-((d + 0.9) / 1.35) ** 2); ink = ink * (1 - m); ink = np.maximum(ink, line * (al > 0.3))
    out = []
    for pal in ([[18, 24, 36], [30, 45, 54], [48, 74, 72], [72, 104, 90]], [[38, 24, 18], [72, 52, 28], [108, 82, 40], [146, 112, 54]]):
        rgb = np.stack([np.interp(np.clip(val, 0, 1), [0, 0.3, 0.7, 1], [c[i] for c in pal]) for i in range(3)], -1); out.append((rgb * (1 - ink[..., None] * 0.9) + INK * ink[..., None] * 0.9, al))
    return s, out
if __name__ == '__main__':
    (a, A), (b, B), (c, C) = paint(), foot(), head(); H = a.H + b.H + c.H; S = Image.new('RGBA', (a.W, 2 * H))
    for r in (0, 1):
        for s, (rgb, al), y in ((a, A[r], 0), (b, B[r], a.H), (c, C[r], a.H + b.H)): S.paste(Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).astype('uint8')), (0, r * H + y))
    S.save(sys.argv[1], quality=84, method=6); print(S.size, 'a row', H, 'the tree', a.H, 'the foot', b.W, b.H)
