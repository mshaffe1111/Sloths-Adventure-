"""9-7's SMOKE (ART-W6, 12-29), $0: python3 smoke.py <repo> <out>   -> sm-*.png (2.25 dots a px of the world, as he is painted himself), added to <out>/at.json: the one of smoke is Pokey's own pictures blown out of
puffs (somebody up there dreams of a visitor, and it is he); a table for two and its chairs of the same smoke; mist; soot, and him in it; the light in the last hole"""
import sys, re, json, math, numpy as np, cv2; from PIL import Image
repo, out = sys.argv[1:3]; D = 2.25; ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1)); A = {}
F = {n: list(map(float, v)) for n, *v in re.findall(r"^  (\w+): \{ x: ([\d.]+), y: ([\d.]+), w: ([\d.]+), h: ([\d.]+), ax: ([\d.]+), ay: ([\d.]+)", open(repo + '/src/game/heroStandardData.ts').read(), re.M)}
H, SIT = Image.open(repo + '/src/assets/hero/hero-standard.webp').convert('RGBA'), Image.open(repo + '/src/assets/hero/hero-sits.webp').convert('RGBA')
def hero(n):
    if n in ('sits', 'shut'): return np.asarray(SIT.crop((0, 0, 170, 210) if n == 'sits' else (172, 0, 342, 210))).astype(np.float32), 78., 172.
    x, y, w, h, ax, ay = F[n]; a = np.asarray(H.crop((int(x), int(y), int(x + w), int(y + h)))).astype(np.float32).copy(); k, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 40).astype(np.uint8)); a[..., 3] *= cv2.dilate((lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((3, 3))) if k > 1 else 1; return a, ax, ay
def heap(mask, r0, r1, seed, more=1., round_=False):
    """puffs that fill a shape and fray its edge; `round_`: the puffs may be larger than the shape is thick -> (how deep inside, how light)"""
    r = np.random.default_rng(seed); h, w = mask.shape; y, x = np.mgrid[0:h, 0:w].astype(np.float32); d = cv2.distanceTransform((mask > .5).astype(np.uint8), cv2.DIST_L2, 5); D_ = np.full((h, w), -99., np.float32); sh = np.zeros((h, w), np.float32)
    P = np.argwhere((d > r0 * .55) | ((d > 0) & (d >= cv2.dilate(d, np.ones((3, 3))) - .01))); r.shuffle(P); keep, cell = [], {}
    for py, px in P:
        q = (r.uniform(r0, r1) if round_ else min(r1, max(r0, d[py, px] * 1.12)) * r.uniform(.8, 1.25)); g = q * .72 / more; c = (int(px // 8), int(py // 8))
        if any((px - a) ** 2 + (py - b) ** 2 < g * g for i in (-2, -1, 0, 1, 2) for j in (-2, -1, 0, 1, 2) for a, b in cell.get((c[0] + i, c[1] + j), ())): continue
        cell.setdefault(c, []).append((px, py)); keep.append((px, py, q))
    keep.sort(key=lambda k: -k[2] + r.uniform(0, 5))
    for cx, cy, q in keep: dd = q - np.hypot(x - cx, y - cy); v = (cy - y) * .82 / q + (cx - x) * .3 / q; m = np.clip((dd - .4 * np.minimum(D_, q * .5)) / 1.6 + .2, 0, 1) * (dd > 0); sh = sh * (1 - m) + v * m; D_ = np.maximum(D_, dd)
    D_ = np.where(d > .5, np.maximum(D_, np.minimum(d, 9)), D_); return D_, cv2.GaussianBlur(sh, (0, 0), r0 * .3)
LOW, HIGH = np.array((150, 140, 176.)), np.array((255, 250, 246.))
def ink(D_, l, a=1.): c = LOW * (1 - l[..., None]) + HIGH * l[..., None]; rim = np.clip(1.6 - D_, 0, 1)[..., None] * .4; c = c * (1 - rim) + np.array((104, 92, 134.)) * rim; return np.dstack([c, np.clip(D_ / 2.2 + .15, 0, 1) * a * 255])
def save(n, a, ax, ay, k=1.):
    """`k`: how many of the picture's dots go on one of the sheet's"""
    p = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3:]]).astype(np.float32); p = cv2.resize(p, None, fx=1 / k, fy=1 / k, interpolation=cv2.INTER_AREA) if k != 1 else p
    i = Image.fromarray(np.clip(p, 0, 255).round().astype(np.uint8), 'RGBa').convert('RGBA'); b = i.getchannel('A').point(lambda v: 255 if v > 4 else 0).getbbox(); i = i.crop(b); i.save(f'{out}/sm-{n}.png'); A['sm-' + n] = (ax / k / D - b[0] / D, ay / k / D - b[1] / D, i.width, i.height)
def smoked(n, pose, seed=3, eyes=True, low=.86):
    """he himself, of smoke: his shape filled with puffs, his light and dark laid over them, his feet thinning away"""
    a, ax, ay = hero(pose); P = 14; a = np.pad(a, ((P, P), (P, P), (0, 0))); k = 2; a = cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC); al = np.clip(a[..., 3] / 255, 0, 1); L = a[..., :3] @ np.array((.3, .59, .11), np.float32); L = np.where(al > .5, L, 150)
    soft = cv2.GaussianBlur(L, (0, 0), 2.2 if eyes else 5); d, sh = heap(al, 8, 30, seed, .9); face = np.zeros_like(al); own = ss((soft - 40) / 185); l = np.clip(.46 * ss((sh + .9) / 1.4) + .74 * own - .10, 0, 1)
    y = np.arange(a.shape[0])[:, None] / k - P; foot = ay if pose not in ('sits', 'shut') else 205; thin = 1 - .75 * ss((y / foot - low) / (1.02 - low)); r = ink(d, l, .95 * np.broadcast_to(thin, al.shape)); save(n, r, (ax + P) * k, (ay + P) * k, k)
def shape(n, w, h, ax, ay, draw, r0=6, r1=15, seed=5, more=.8):
    """a thing of smoke: `draw(line, disc, box)` in px of the world, 4.5 dots a px, 0, 0 at ax, ay"""
    k = D * 2; m = np.zeros((round(h * k), round(w * k)), np.uint8); P = lambda x, y: (round((x + ax) * k), round((y + ay) * k))
    line = lambda t, *p: [cv2.line(m, P(*p[i]), P(*p[i + 1]), 1, max(1, round(t * k)), cv2.LINE_8) for i in range(len(p) - 1)]; poly = lambda *p: cv2.fillPoly(m, [np.array([P(*q) for q in p], np.int32)], 1); draw(line, poly)
    d, sh = heap(m.astype(np.float32), r0, r1, seed, more); save(n, ink(d, ss((sh + .8) / 1.15) * .96 + .04, .95), ax * k, ay * k, 2)
def chair(w, seat, back):
    """side on: a back that leans and rolls over at the top, a fat cushion, two legs that splay, a rung"""
    t = w * .15; x0, x1 = -w / 2, w / 2
    def draw(line, poly):
        B = [(x0 - w * (.02 + .17 * u ** 1.7), -seat - (back - seat - t * .9) * u) for u in np.linspace(0, 1, 14)]; line(t * 1.25, *B); line(t * 1.9, B[-1], (B[-1][0] - w * .035, B[-1][1] + t * .35)); line(t * 1.7, *B[4:10])
        line(t * 1.02, (x0, -seat), (x0 - w * .06, -t * .5)); line(t * 1.02, (x1 - w * .04, -seat), (x1 + w * .04, -t * .5)); line(t * .72, (x0 - w * .03, -seat * .38), (x1, -seat * .38))
        line(t * 1.95, (x0 + w * .06, -seat + t * .98), (x1 - w * .02, -seat + t * .98))
    return draw
def table(line, poly): line(11, (-63, 1), (63, 1)); line(5, (-26, 8), (26, 8)); line(13, (0, 6), (0, 24)); line(17, (0, 24), (0, 34)); line(12, (0, 30), (0, 54)); line(10, (0, 50), (-16, 54), (-30, 61)); line(10, (0, 50), (16, 54), (30, 61))
def cup(line, poly): poly((-13, -18), (13, -18), (11, -7), (6, 0), (-6, 0), (-11, -7)); line(3.4, (12, -14), (18, -13), (18, -7), (10, -5))
def soft(n, w, h, L, c0, c1, a, seed=1, k=1.):
    """something soft: heaps `L` (x, y, r) far out of focus"""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); s = np.zeros((h, w), np.float32); t = np.zeros((h, w), np.float32)
    for cx, cy, q in L: v = np.clip(1 - ((x - cx) ** 2 + ((y - cy) * 1.5) ** 2) / (q * q), 0, 1); s = 1 - (1 - s) * (1 - .62 * ss(v)); t = np.maximum(t, ss(v) * np.clip(.65 + (cy - y) / q, 0, 1))
    c = np.array(c0, np.float32) * (1 - t[..., None]) + np.array(c1, np.float32) * t[..., None]; edge = np.minimum.reduce([x / 26, (w - 1 - x) / 26, y / 9, (h - 1 - y) / 9]).clip(0, 1); save(n, np.dstack([c, np.clip(s * a, 0, 1) * ss(edge) * 255]), w / 2, h / 2, k)
def sooty(n, pose, eye, shut):
    """him, black with soot: his own shape and a little of his own light, and two eyes"""
    a, ax, ay = hero(pose); a = cv2.resize(a, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC); al = np.clip(a[..., 3:] / 255, 0, 1); L = cv2.GaussianBlur(a[..., :3] @ np.array((.3, .59, .11), np.float32), (0, 0), 1.4); r = np.random.default_rng(4); g = cv2.resize(r.random((a.shape[0] // 9, a.shape[1] // 9)).astype(np.float32), (a.shape[1], a.shape[0]), interpolation=cv2.INTER_CUBIC); l = (ss((L - 30) / 220) * (.55 + .5 * g))[..., None]
    c = np.array((24, 20, 28.)) * (1 - l) + np.array((104, 92, 98.)) * l; y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]].astype(np.float32) / 2
    for ex, ey, q in eye:
        w = (np.clip((q - np.hypot(x - ex, (y - ey) * .86)) * 2 + .5, 0, 1) if not shut else np.clip((1.3 - np.abs(np.hypot(x - ex, y - ey + 4) - q * .8)) * 2 + .5, 0, 1) * (y > ey))[..., None]; c = c * (1 - w) + np.array((252, 248, 238.)) * w
        if not shut: w = np.clip((q * .46 - np.hypot(x - ex - q * .16, y - ey)) * 2 + .5, 0, 1)[..., None]; c = c * (1 - w) + np.array((30, 22, 26.)) * w
    P_ = 14; c = np.pad(c, ((P_, P_), (P_, P_), (0, 0)), mode='edge'); a_ = np.pad(al[..., 0], P_); d = cv2.distanceTransform((a_ > .5).astype(np.uint8), cv2.DIST_L2, 5); gy, gx = np.gradient(cv2.GaussianBlur(a_, (0, 0), 5)); n_ = np.hypot(gx, gy) + 1e-4; lit = (.34 + .66 * np.clip((gy * .8 + gx * .6) / n_, 0, 1)) * np.exp(-((d - 3.) / 3.2) ** 2); c = c * (1 - lit[..., None] * .8) + np.array((250, 176, 128.)) * lit[..., None] * .8   # (one soft edge of the evening on him: he does not melt into the blue; the lead, 12-29)
    save(n, np.dstack([c, a_ * 255]), (ax + P_ / 2) * 2, (ay + P_ / 2) * 2, 2)
def eyes(n, shut):
    y, x = np.mgrid[0:120, 0:180].astype(np.float32) / 4; c = np.zeros((120, 180, 3), np.float32) + np.array((252, 248, 238.)); a = np.zeros((120, 180), np.float32)
    for cx in (13, 32):
        a = np.maximum(a, np.clip((8.2 - np.hypot(x - cx, (y - 15) * .86)) * 4 + .5, 0, 1) if not shut else np.clip((1.1 - np.abs(np.hypot(x - cx, y - 11) - 6.6)) * 4 + .5, 0, 1) * (y > 14))
        if not shut: w = np.clip((3.8 - np.hypot(x - cx - .8, y - 15.4)) * 4 + .5, 0, 1)[..., None]; c = c * (1 - w) + np.array((34, 24, 28.)) * w; w = np.clip((1.2 - np.hypot(x - cx + .8, y - 13.8)) * 4 + .5, 0, 1)[..., None]; c = c * (1 - w) + 255 * w
    save(n, np.dstack([c, a * 255]), 90, 60, 4 / D)
def glow(n, q, c, p):
    y, x = np.mgrid[0:q * 2, 0:q * 2].astype(np.float32); v = np.clip(1 - np.hypot(x - q + .5, y - q + .5) / q, 0, 1); t = v[..., None] ** .8; k = np.array(c[0], np.float32) * (1 - t) + np.array(c[1], np.float32) * t; save(n, np.dstack([k, v ** p * 255]), q, q)
def lit():
    """the light inside the last hole, in the hole's own shape (mount.py's: 3 dots a px): brightest low in its middle, amber at its broken rim"""
    i = np.asarray(Image.open(out + '/tr-hole.png').convert('RGBA')).astype(np.float32); ox, oy = json.load(open(out + '/at.json'))['hole'][:2]; m = ((i[..., :3].mean(-1) < 30) & (i[..., 3] > 200)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); k, lab, st, _ = cv2.connectedComponentsWithStats(m); m = cv2.morphologyEx((lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    d = cv2.distanceTransform(m, cv2.DIST_L2, 5); y, x = np.mgrid[0:m.shape[0], 0:m.shape[1]].astype(np.float32); r = np.hypot((x / 3 - ox) / 62, (y / 3 - oy - 22) / 88); t = ss(1.05 - r)[..., None] * (.35 + .65 * ss(d / 26))[..., None]; c = np.array((126, 58, 34.)) * (1 - t) + np.array((252, 186, 96.)) * t; t = ss((.62 - r) / .6)[..., None]; c = c * (1 - t) + np.array((255, 236, 184.)) * t
    save('lit', np.dstack([c, cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8) * 255]), ox * 3, oy * 3, 3 / D)
if __name__ == '__main__':
    smoked('sit', 'sits'); smoked('sit-shut', 'shut'); smoked('turn', 'turn'); smoked('stand', 'idle'); smoked('offer', 'punch_2'); smoked('push', 'mega_1'); smoked('duck', 'bounce_squash'); smoked('fly', 'apex', low=.8)
    for i in range(8): smoked(f'run{i}', f'run_{i}', low=.8)
    shape('chair', 88, 126, 50, 118, chair(50, 40, 104), 12, 30); shape('big', 160, 262, 96, 252, chair(92, 92, 236), 17, 44, 6); shape('table', 156, 84, 78, 12, table, 13, 30, 7); shape('trunk', 172, 30, 11, 15, lambda line, poly: line(13, *[(150 * u, 2.2 * math.sin(u * 7)) for u in np.linspace(0, 1, 20)]), 12, 30, 9); shape('cup', 44, 30, 18, 24, cup, 8, 22, 8)
    r = np.random.default_rng(3)
    for j in (0, 1): soft(f'mist{j}', 560, 128, [(60 + 440 * (i + .5) / 22 + r.uniform(-10, 10), 62 + r.uniform(-14, 10), r.uniform(52, 84) * (1 - .4 * abs(i / 10.5 - 1) ** 2)) for i in range(22)], (164, 138, 170), (240, 208, 206), .86, k=1)
    for j in (0, 1, 2): L = [(60 + 26 * math.cos(i * 2.4 + j) * r.uniform(.3, 1), 60 + 22 * math.sin(i * 2.4 + j) * r.uniform(.3, 1), r.uniform(22, 36)) for i in range(8)]; soft(f'soot{j}', 120, 120, L, (22, 18, 26), (92, 78, 90), 1.); soft(f'puff{j}', 120, 120, L, (164, 146, 170), (250, 236, 230), 1.)
    a = hero('apex'); sooty('black', 'apex', ((106, 39, 9.8), (127, 41, 7.8)), False); sooty('black-shut', 'apex', ((106, 39, 9.8), (127, 41, 7.8)), True); eyes('eyes', False); eyes('eyes-shut', True)
    lit(); glow('light', 150, ((236, 150, 70), (255, 244, 206)), 1.15); glow('spark', 12, ((255, 196, 92), (255, 250, 224)), .9)
    J = json.load(open(out + '/at.json')); J = {k: v for k, v in J.items() if not k.startswith('sm-')}; J.update(A); json.dump(J, open(out + '/at.json', 'w'))
    S = Image.new('RGB', (2000, 1500), (74, 62, 92)); x = y = m = 0
    for n in A:
        i = Image.open(f'{out}/{n}.png')
        if x + i.width > 2000: x, y, m = 0, y + m + 8, 0
        S.paste(i, (x, y), i); x += i.width + 10; m = max(m, i.height)
    S.crop((0, 0, 2000, y + m)).save(out + '/_smoke.png'); print(len(A), 'pictures')
