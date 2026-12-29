"""9-7's PILLARS (ART-W6, 12-29; the lead: "the pillars are glass, and end in mid-air"), $0: what each ledge stands on: long columns of basalt side by side, each with its lit face, its front and its dark face, broken shoulders that
widen it downwards; solid. A head (`spur`, 430 long) and a shaft that meets itself (`deep`, 300 long), and a bank of cloud (`bank`) so dense that the foot in it is not seen: they rise out of the evening's clouds. (Tried and thrown
away: pillars down to the bottom of every picture: thirty of them stand behind one another, a curtain.)   python3 pillar.py <repo or tree> <out>   -> tr-spur, tr-spur-b, tr-deep, tr-deep-b, tr-bank0, tr-bank1 .png, three dots a px"""
import sys, json, numpy as np, cv2; from PIL import Image
repo, out = sys.argv[1:3]; K = 3; ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1)); F = np.asarray(Image.open(f'{repo}/src/assets/ground/w9.webp').convert('L').crop((0, 0, 1024, 1024))).astype(np.float32); F = F / cv2.GaussianBlur(np.pad(F, 80, mode="wrap"), (0, 0), 24)[80:-80, 80:-80]; W, OX = 330, 165
LIT, MID, DARK, INK, EDGE = (np.array(c, np.float32) for c in ((134, 96, 112), (92, 66, 92), (60, 44, 70), (30, 22, 40), (222, 140, 122)))
def cols(seed):
    """the columns, from left to right: (x0, x1, from which height on): the core from the top, the shoulders lower and lower"""
    r = np.random.default_rng(seed); q, C = -100., []
    while q < 96: w = min(r.uniform(30, 52), 100 - q) if 100 - q > 34 else 100 - q; w = 100 - q if 100 - q - w < 20 else w; C.append([q, q + w, -20.]); q += w
    a, b = -100., 100.
    for y in sorted(r.uniform(70, 390, 4)):
        w = r.uniform(17, 27)
        if (a > -b if abs(a + b) > 4 else r.random() < .5): C.insert(0, [a - w, a, y]); a -= w
        else: C.append([b, b + w, y]); b += w
    return [(*q, r.uniform(.24, .36), r.uniform(.68, .80), r.uniform(.90, 1.10)) for q in C]
def draw(C, y0, h, seed, tone0, tone1, tile):
    r = np.random.default_rng(seed); yy, xx = np.mgrid[0:h * K, 0:W * K].astype(np.float32) / K; X, Y = xx - OX, yy + y0; c = np.zeros((h * K, W * K, 3), np.float32); a = np.zeros((h * K, W * K), np.float32); tex = cv2.remap(F, np.float32((X * 1.7 + 500) % 1023), np.float32((yy / h * 1024) % 1023) if tile else np.float32((Y * 1.7) % 1023), cv2.INTER_LINEAR)
    for i, (x0, x1, top, l, m, g) in enumerate(C):
        u = (X - x0) / (x1 - x0); inn = (u >= 0) & (u < 1); slope = np.where(u < l, u / l, np.where(u < m, 1, (1 - u) / (1 - m))) * 7   # (how a level cut runs over its three faces, seen from a little above)
        f = np.where(u < l, 0, np.where(u < m, 1, 2)); k = np.stack([LIT, MID * g, DARK * g])[f]; k = k * (1 + .10 * np.clip((l - u) / l, 0, 1) * (u < l))[..., None]; k = k * (.80 + .20 * np.clip(tex, .4, 1.6))[..., None]
        for e in (l, m): k = k * (1 - .30 * np.exp(-(((u - e) * (x1 - x0)) / .8) ** 2))[..., None]
        js = np.sort(r.uniform(0, h, max(2, h // 120))) + y0
        for j in js:
            dy = Y - j - slope; dy = (dy + h / 2) % h - h / 2 if tile else dy; line = np.exp(-(dy / 1.0) ** 2); k = k * (1 - .55 * line)[..., None]; k = k + (np.array((40, 26, 26.)) * (np.exp(-((dy - 2.6) / 1.4) ** 2) * (f < 2) * .7)[..., None])
        seam = np.exp(-(((u - 0) * (x1 - x0)) / 1.3) ** 2) + np.exp(-(((1 - u) * (x1 - x0)) / 1.3) ** 2); k = k * (1 - np.clip(seam, 0, 1)[..., None] * .8) + INK * np.clip(seam, 0, 1)[..., None] * .8; on = inn & (Y >= top + slope - 7 if top > -10 else inn)
        if top > -10:   # (a shoulder: its top is a plate, and there the light lies)
            plate = inn & (Y < top + slope) & (Y >= top - 7 + 3 * np.abs(u - .5)); k = np.where(plate[..., None], LIT * 1.22, k); rim = np.exp(-((Y - top - slope) / .9) ** 2)[..., None] * .8; k = k * (1 - rim) + INK * rim; on = inn & (Y >= top - 7 + 3 * np.abs(u - .5)); rim = np.exp(-((Y - (top - 7 + 3 * np.abs(u - .5))) / 1.5) ** 2)[..., None]; k = k * (1 - rim) + INK * rim
        c = np.where(on[..., None], k, c); a = np.where(on, 1, a)
    d = cv2.distanceTransform((np.pad(a, ((40, 40), (0, 0)), mode='wrap' if tile else 'edge') > .5).astype(np.uint8), cv2.DIST_L2, 5)[40:-40] / K; ink = np.clip(2.1 - d, 0, 1)[..., None]; side = ss((60 - np.abs(X + 30) * .0 - (X + 130)) / 90)[..., None]
    c = c * (1.05 - .30 * ss((X + 20) / 130))[..., None]; warm = np.exp(-((d - 3.2) / 1.3) ** 2)[..., None] * (X < -60)[..., None] * .55; c = c * (1 - warm) + EDGE * warm; c = c * (1 - ink) + INK * ink
    t = tone0 + (tone1 - tone0) * (yy / h); soft = cv2.GaussianBlur(np.where(a[..., None] > .5, c, np.float32((92, 66, 92))), (0, 0), 7); far = np.array((116, 72, 92.)); c = c * (1 - t[..., None]) + (far + (soft - 80) * np.array((.13, .10, .08))) * t[..., None]; sh = (np.exp(-Y / 26.) * .55 if y0 <= 0 else np.zeros_like(Y))[..., None]; c = c * (1 - sh) + INK * sh   # (the ledge's own shade on it)
    al = cv2.GaussianBlur(np.pad(a, ((9, 9), (0, 0)), mode='wrap' if tile else 'edge'), (0, 0), .7)[9:-9]; return Image.fromarray(np.dstack([np.clip(c, 0, 255), al * 255]).round().astype(np.uint8), 'RGBA')
A = json.load(open(out + '/at.json')); S = Image.new('RGB', (1500, 1500), (196, 112, 98)); V = Image.new('RGBA', (W * 2, 1330), (196, 112, 98, 255))
for i, (n, seed) in enumerate((('', 5), ('-b', 12))):
    C = cols(seed); L = [draw(C, 0, 430, seed + 1, .0, .22, False), draw([(x0, x1, -20., *q) for x0, x1, _, *q in C], 430, 300, seed + 3, .22, .22, True)]; y = 0
    for m, im, h in zip(('spur', 'deep'), L, (430, 300)): im.save(f'{out}/tr-{m}{n}.png'); A[m + n] = [OX, 0, W, h]
    for im in L: j = im.resize((W, im.height // 3), Image.LANCZOS); V.alpha_composite(j, (i * W, y)); y += j.height
def bank(n, seed):
    """a bank of the evening's cloud, 500 wide, 150 high (0, 0: where a foot stands in it), drawn as the mountain's own plume is: a few large rounds, one light over all of them, thin lines where one lies before the other; dense
    in its middle, its underside goes soft"""
    w, h = 560, 210; r = np.random.default_rng(seed); yy, xx = np.mgrid[0:h * 2, 0:w * 2].astype(np.float32) / 2; X, Y = xx - w / 2, yy - 100; D = np.full(X.shape, -99., np.float32); t, ink = np.zeros_like(X), np.zeros_like(X); L = []
    for cy, q0, q1, wide, m in ((-20, 46, 62, 96, 3), (6, 44, 58, 168, 5), (34, 30, 44, 226, 8)):
        for k in range(m): u = (k + .5 + r.uniform(-.18, .18)) / m * 2 - 1; L.append((u * wide, cy + 10 * u * u + r.uniform(-8, 8), r.uniform(q0, q1) * (1 - .34 * abs(u) ** 2.4)))
    for cx, cy, q in L:
        d = q - np.hypot((X - cx) * .92, (Y - cy) * 1.12); v = (cy - Y) * .9 / q - (X - cx) * .3 / q; m = np.clip(d / 1.2 + .5, 0, 1); part = np.clip((v - .05) * 2.4, 0, 1); t = t * (1 - m) + v * m; ink = ink * (1 - m * .92); ink = np.maximum(ink, np.exp(-((d - .5) / 1.0) ** 2) * part); e = d - q * .26; ink = np.maximum(ink, np.exp(-(e / .8) ** 2) * np.clip((v - .30) * 3, 0, 1) * np.clip((.62 - np.abs((X - cx) / q + .1)) * 4, 0, 1) * .6 * m); D = np.maximum(D, d)
    wob = cv2.GaussianBlur(np.random.default_rng(seed).normal(0, 1, X.shape).astype(np.float32), (0, 0), 16); wob /= wob.std(); g = np.clip(.62 - (Y + 34) / 130 + .30 * t + .05 * wob, 0, 1)[..., None]; c = np.array((96, 64, 96.)) * (1 - ss(g)) + np.array((206, 138, 134.)) * ss(g); hi = np.exp(-((D - 4.) / 3.4) ** 2)[..., None] * np.clip((-Y + 24) / 50, 0, 1)[..., None] * .55; c = c * (1 - hi) + np.array((244, 188, 164.)) * hi; k = ink[..., None] * .42; c = c * (1 - k) + np.array((84, 54, 84.)) * k
    al = np.clip(D / 1.4 + .5, 0, 1) * (1 - ss((Y - 26) / 50)); al = al * ss((272 - np.abs(X)) / 40); im = Image.fromarray(np.dstack([np.clip(c, 0, 255), al * 255]).round().astype(np.uint8), 'RGBA').resize((w * 3, h * 3), Image.BICUBIC); im.save(f'{out}/tr-{n}.png'); A[n] = [w / 2, 100, w, h]; return im
[A.pop(k, None) for k in ('shaft', 'shaft-b')]
for i in (0, 1): j = bank(f'bank{i}', 21 + i).resize((560, 210), Image.LANCZOS); V.alpha_composite(j.resize((330, 124)), (i * W, 640)); V.alpha_composite(j, (60, 800 + i * 230))
json.dump(A, open(out + '/at.json', 'w')); V.convert('RGB').save(out + '/_pillar.png')
