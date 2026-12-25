"""9-1's OTHER PICTURES (ART-W6, 12-25), $0: the big ones on their backs (the jaguar as the game has him, and a belly painted for him), the basin and its pot, puffs. python3 rest.py <repo> <out>   3 dots a px"""
import sys, math; sys.argv = [sys.argv[0], sys.argv[1], sys.argv[2]]
from wood import *
G = repo + '/src/assets/'; J = Image.open(G + 'enemies/jaguar-atlas.webp').convert('RGBA'); done = {}
def up(im, w):
    """larger, its lines kept clean"""
    a = np.asarray(im).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; h = im.height * w / im.width; b = cv2.resize(a, (round(w * K), round(h * K)), interpolation=cv2.INTER_LANCZOS4); g = cv2.GaussianBlur(b, (0, 0), 2.2); b = np.clip(b + .7 * (b - g), 0, 255); al = np.clip((b[..., 3:] - 128) * 1.7 + 128, 0, 255); b[..., :3] = np.clip(b[..., :3] / np.maximum(b[..., 3:] / 255, .05), 0, 255); b[..., 3:] = al; return b
def paste(P, b, x, y): Z = P.Z // K; q = cv2.resize(b, None, fx=Z, fy=Z, interpolation=cv2.INTER_CUBIC); x, y = round(x * P.Z), round(y * P.Z); sx, sy = max(0, -x), max(0, -y); q = q[sy:, sx:][:P.o.shape[0] - max(0, y), :P.o.shape[1] - max(0, x)]; f = np.zeros(P.o.shape); f[max(0, y):max(0, y) + q.shape[0], max(0, x):max(0, x) + q.shape[1]] = q; P.lay(f[..., :3], f[..., 3] / 255)
if __name__ == '__main__':
    # him, flat on his back: 236 x 120, his back's lowest at y 114, the belly's middle at x 110
    P = Pic(236, 120); a = np.asarray(J.crop((470, 398, 714, 522))).copy(); lb, n = nd.label(a[..., 3] > 60); a[..., 3] = a[..., 3] * nd.binary_dilation(lb == 1 + np.argmax(nd.sum(np.ones(lb.shape), lb, range(1, n + 1)))); b = up(Image.fromarray(a), 226); print(b.shape); paste(P, b, 2, 114 - (118 / 244 * 226)); done['flop'] = P
    # his belly, 130 x 66: pale, round, warm at its sides, his spots round its edge, a navel; drawn new
    P = Pic(130, 66); X, Y = P.x - 65, (P.y - 63); e = lambda rx, ry: np.hypot(X / rx, Y / ry); m = np.clip((1 - e(61, 57)) * 40, 0, 1) * (P.y < 65.4); fur = np.array((226, 160, 74.)) * (1.10 - .30 * np.clip(X / 61, -1, 1) * .5 - .22 * np.clip((Y + 30) / 30, 0, 1))[..., None]; P.lay(fur, m)
    ang = np.arctan2(Y, X); jag = 1 + .012 * np.sin(ang * 47) + .010 * np.sin(ang * 83 + 1); pale = np.clip((1 - e(56, 53.5) * jag) * 16, 0, 1); P.on(np.array((244, 232, 212.)) * (1.05 - .12 * np.clip((X + 10) / 50, -1, 1) - .20 * np.clip((Y + 26) / 26, 0, 1))[..., None], pale * m); P.on((255, 253, 246), np.exp(-(((X + 17) / 18) ** 2 + ((Y + 42) / 7) ** 2)) * .8 * m)
    rng = np.random.default_rng(11); spots = []   # (the blotches he has on his real belly: long, dark, going round it, small toward the middle)
    for ring, n_, big in ((.90, 12, 1.), (.72, 9, 1.05), (.53, 6, .8)):
        for k_ in range(n_):
            t = math.pi * (1.05 + .90 * (k_ + rng.uniform(.25, .75)) / n_); r = ring + rng.uniform(-.03, .03); x, y = 65 + 61 * r * math.cos(t), 63 + 57 * r * math.sin(t); l, w_ = rng.uniform(3.4, 5.4) * big, rng.uniform(1.5, 2.3) * big; c, s_ = -math.sin(t) , math.cos(t); q = [(x + l * math.cos(b) * c * rng.uniform(.85, 1.1) - w_ * math.sin(b) * s_, y + l * math.cos(b) * s_ + w_ * math.sin(b) * c * rng.uniform(.8, 1.2)) for b in np.linspace(0, 6.28, 11)[:-1]]
            if y < 60 and not (abs(x - 65) < 9 and y < 34): P.on((58, 38, 30), P.poly(q, 2.) * m * .94)
    P.on((150, 104, 78), P.line([(62, 25), (64.6, 27.2), (68, 25.2)], 1.5) * m); P.on((206, 176, 144), P.line([(61, 29.4), (65, 31), (69, 29.4)], 1.) * m)
    P.lay((52, 30, 22), P.line([(65 + 61 * math.cos(t), 63 + 57 * math.sin(t)) for t in np.linspace(math.pi * .985, math.pi * 2.015, 90)], 1.7)); done['belly'] = P
    # the basin, 220 x 60: water between two of World 9's own columns
    P = Pic(220, 60); X, Y = P.x, P.y; d = Y - 7 - .5 * np.sin(X / 9); w = np.clip(d * 2, 0, 1) * (X > 14) * (X < 206) * (Y < 52); P.lay(np.array((74, 158, 196.)) * (1.12 - np.clip(d, 0, 50) / 95)[..., None] + np.array((10, 14, 20.)) * (np.sin(X / 13 + d / 3) * np.sin(d / 5))[..., None], w * .96); P.on((214, 244, 252), np.clip(1.2 - np.abs(d - 1) / 1.1, 0, 1) * w); P.on((166, 220, 238), np.clip(1 - np.abs(d - 7 - 1.3 * np.sin(X / 11)) / .8, 0, 1) * w * (np.sin(X / 17) > .1) * .8)
    col = Image.open(G + 'kits/w9.webp').convert('RGBA').crop((1325, 0, 1443, 236)); c = np.asarray(col).astype(np.float32).copy(); c[..., :3] = np.clip((c[..., :3] - 40) * 1.25 + 56, 0, 255); c = Image.fromarray(c.astype(np.uint8)); s_ = up(c, 27); paste(P, s_, 0, 0); P.o[..., 3] *= (P.x < 30) | (P.x > 100) | (P.o[..., 2] > .0); paste(P, s_, 193, 0); done['bowl'] = P
    for n, P in done.items(): P.small().save(f'{out}/{n}.png'); print(n, P.w, P.h)
    # the pot on its rim, 50 x 46: World 5's stained teapot
    i = Image.open(G + 'props/w5-props.webp').convert('RGBA').crop((0, 1478, 184, 1605)); i = i.crop(i.getbbox()); h = round(i.height * 150 / i.width); o = Image.new('RGBA', (150, 138)); o.paste(i.resize((150, h), Image.LANCZOS), (0, 138 - h)); o.save(f'{out}/pot.png')
