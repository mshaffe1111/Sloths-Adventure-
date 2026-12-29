"""9-6's THINGS (ART-W6, 12-29), $0: the coat by itself, the ash he hides under, the mud, the tail that is climbed, the shorts, the big paw, a clump. Same tools and same mud as cats.py.   python3 things.py <repo> <out>   -> thing-*.png (three dots a px), things.json, _things.png"""
import sys, math, json; sys.argv = sys.argv[:3]
from cats import *
S.spots_; sp = S.spots_()[1]; T = {}
def save(n, C, keep=False): i = S.out(C); b = (0, 0, *i.size) if keep else trim(i)[1]; i = i.crop(b); i.save(f'{out}/thing-{n}.png'); T[n] = [S.AT[0] * S.K - b[0], S.AT[1] * S.K - b[1], *i.size]; return i
def coat():
    """held up by its hood at 0, 0: a sloth's round ears, two short arms, it drips"""
    C = blank()
    for d in (-1, 1): e = S.shape(F.loop([(d * 15 + 9 * math.cos(a), 7 + 9.5 * math.sin(a)) for a in np.linspace(0, 6.28, 9)[:-1]])); D = S.dist(e); S.over(C, S.INK, np.clip((D + 1.8) * 2 + .5, 0, 1)); S.over(C, mudcolor(D, S.X, S.Y, 70 + d, S.K).astype(np.float32), np.clip(D * 2 + .5, 0, 1)); q = np.clip((1 - np.hypot((S.X - d * 15.6) / 4.8, (S.Y - 7.6) / 5.4)) * 5 + .5, 0, 1); S.over(C, np.float32(MLITE), q)
    mud(C, [(-13, 0), (0, -4), (13, 0), (16, 12), (17, 22), (28, 33), (25, 41), (17, 39), (17, 52), (18, 61), (0, 64), (-18, 61), (-17, 52), (-17, 39), (-25, 41), (-28, 33), (-17, 22), (-16, 12)], 33, ((-12, 61, 7, 3), (2, 63, 5, 2.6), (13, 61, 8, 3)))
    q = (1 - np.hypot(S.X / 9.6, (S.Y - 11) / 8.4)) * 8.4; S.over(C, S.INK, np.clip((q + 1.4) * 2 + .5, 0, 1)); S.over(C, np.float32(MDEEP * .72), np.clip(q * 2 + .5, 0, 1)); return np.clip(C, 0, 255)
def ash(seed=4):
    """a hump of soft gray ash, 124 wide, 26 high: coarse on top, thin at its two ends; a few warm crumbs in it"""
    C = blank(); X, Y = S.X, S.Y; rng = np.random.default_rng(seed); n1 = noise(X.shape, 8, seed); n2 = noise(X.shape, 2.2, seed + 1); u = np.clip(np.abs(X) / 63, 0, 1); top = -25 * (1 - u ** 2.2) ** 1.35 + 1.0 * n1 * (1 - u); d = np.minimum((Y - top) * .8, 5.5 - Y + 1.2 * n1 * .4); d = np.where(u >= 1, -9, d).astype(np.float32); a = np.clip(d * 1.6 + .5, 0, 1)
    fade = np.clip((1 - u) * 9, 0, 1) * np.clip((6 - Y) / 5, 0, 1); a = a * fade; S.over(C, np.array((92, 86, 88), np.float32), np.clip((d + 1.7) * 2 + .5, 0, 1) * fade * (Y < 3)); l = np.clip(-(X * .35 + (Y + 8) * 1.6) / 26, -1, 1); c = np.array((168, 162, 162.)) * (1 + .20 * l + .035 * n2 + .05 * n1)[..., None]; S.over(C, np.float32(c), a)
    for _ in range(26): x = rng.uniform(-50, 50); y = -25 * (1 - (abs(x) / 63) ** 2.2) ** 1.35 * rng.uniform(.05, .85) + 2; r = rng.uniform(.8, 2.); q = np.clip((r - np.hypot(X - x, (Y - y) * 1.3)) * 2 + .5, 0, 1) * a; S.over(C, np.float32((206, 201, 199)) if rng.random() < .5 else np.float32((112, 104, 106)), q * .8)
    return np.clip(C, 0, 255)
def puddle():
    """152 wide, wet: his feet at y 0"""
    C = blank(); X, Y = S.X, S.Y; th = np.arctan2((Y - 5) * 5.5, X); w = 1 + .035 * np.sin(th * 5 + 1) + .03 * np.sin(th * 9); d = S.dist((np.hypot(X / (76 * w), (Y - 5) / (12.5 * w)) < 1).astype(np.float32)); a = np.clip(d * 1.6 + .5, 0, 1); S.over(C, S.INK, np.clip((d + 1.8) * 2 + .5, 0, 1)); g = np.clip((Y + 6) / 20, 0, 1)[..., None]; n = noise(X.shape, 7, 9)[..., None]; c = (MUD * 1.08) * (1 - g) + MDEEP * .92 * g; S.over(C, np.float32(c * (1 + .06 * n)), a)
    lip = np.clip((d - 1) / 1.2, 0, 1) * np.clip((4.4 - d) / 1.6, 0, 1) * (Y > 6); S.over(C, np.float32(MLITE), lip * .55 * a)
    for x, y, rx, ry, k in ((-30, .4, 24, 2.3, .85), (24, 2.2, 15, 1.7, .7), (50, 5.4, 9, 1.3, .55), (-58, 5.6, 7, 1.2, .5), (0, 9, 18, 1.3, .35)): q = np.clip((1 - np.hypot((X - x) / rx, (Y - y) / ry)) * ry * 1.6 + .2, 0, 1); S.over(C, np.float32((222, 184, 140)), q * k * a)
    for x, y, r in ((-50, 3, 5.4), (8, 4.6, 4.2), (40, .6, 5.8), (58, 7, 3.4)): e = (1 - np.hypot((X - x) / r, (Y - y) / (r * .8))) * r; e = np.where(Y > y + r * .3, -3, e); S.over(C, S.INK, np.clip((e + 1.2) * 2 + .5, 0, 1) * .9); S.over(C, np.float32(MUD * 1.12), np.clip(e * 2 + .5, 0, 1)); h = np.clip((1 - np.hypot((X - x + r * .35) / (r * .34), (Y - y + r * .42) / (r * .22))) * 2 + .3, 0, 1); S.over(C, np.float32((240, 214, 180)), h * .9)
    return np.clip(C, 0, 255)
def tailbit(tip):
    """her ringed tail, hanging: 0, 0 is the middle of its top. A bit of 60 that meets itself, and the tip"""
    C = blank(); X, Y = S.X, S.Y; h = 60 if not tip else 58; r = np.full(Y.shape, 10.2, np.float32) if not tip else np.float32(10.2 * np.sqrt(np.clip(1 - np.clip((Y - 26) / 30, 0, 1) ** 2, 0, 1))); d = r - np.abs(X + (0 if not tip else 2.4 * np.clip(Y / 56, 0, 1) ** 2)); d = np.where((Y < 0) | (Y > h), -9, d) if tip else d
    a = np.clip(d * 2 + .5, 0, 1); S.over(C, S.INK, np.clip((d + 1.9) * 2 + .5, 0, 1)); ring = np.sin(Y * 2 * math.pi / 30 - .9 * (X / 10) ** 2) > .12
    if tip: ring = ring | (Y > 16 + 4 * (X / 10) ** 2)
    c = np.where(ring[..., None], np.array((66, 42, 34.)), np.array(S.TAN)); lite = np.clip(-(X + 1) / 10, -1, 1)[..., None]; S.over(C, np.float32(c * (1 + .16 * lite)), a); return np.clip(C, 0, 255)
def shorts(flap):
    """white, red spots, a size too large: 46 x 26, the middle of his hips at 0, 0. `flap`: how the legs fly as he runs"""
    f = flap; p = [(-19, -9), (0, -10.4), (17.5, -9), (20 + f * .5, 2), (24 + f, 14), (14, 16.4), (4, 15), (1, 6), (-4.6, 15), (-14, 16.4), (-24.6 - f, 13.4), (-21 - f * .5, 2)]; C = blank(); m = S.shape(F.loop(p)); d = S.dist(m); a = np.clip(d * 2 + .5, 0, 1); S.over(C, S.INK, np.clip((d + 1.7) * 2 + .5, 0, 1)); X, Y = S.X, S.Y; sh = np.clip(.5 - d / 9, 0, .5) * (X + Y > -4) + .12 * np.clip((Y - 6) / 9, 0, 1); S.over(C, np.float32(np.array((253, 250, 243.)) * (1 - sh[..., None] * np.array((.36, .36, .26)))), a)
    for x, y, r in ((-14, 1.5, 3.2), (-3, -2, 3), (10, .5, 3.3), (16.5, 9.5, 2.9), (-17, 10.5, 2.9), (7.6, 10, 2.6), (-8.4, 8.4, 2.5)): S.over(C, np.float32((216, 72, 62)), np.clip((r - np.hypot(X - x, Y - y)) * 2 + .5, 0, 1) * a)
    S.over(C, np.float32((216, 72, 62)), np.clip((1.3 - np.abs(Y + 7.4 - .006 * X * X)) * 2 + .5, 0, 1) * a); [S.ink(C, [(x, -5), (x + 1.5, 1), (x + g, 6)], .3, .55) for x, g in ((-9, -1), (4, 1))]; return np.clip(C, 0, 255)
def paw():
    """the one at the end: her big paw from below, 95 wide; the middle of its pad at 0, 0"""
    C = blank(); S.limb(C, [(4, 170, 31), (2, 110, 31), (0, 60, 32), (0, 30, 36)], sp, root=.02, spots=tuple((t, o, i, 2.6) for i, (t, o) in enumerate(((.10, -.5), (.2, .45), (.30, -.1), (.40, .6), (.48, -.55), (.60, .1)))), toes=-math.pi / 2); X, Y = S.X, S.Y
    def ball(x, y, rx, ry, c, line=2.4): d = ((1 - np.hypot((X - x) / rx, (Y - y) / ry)) * min(rx, ry)).astype(np.float32); S.over(C, S.INK, np.clip((d + line) * 2 + .5, 0, 1)); l = np.clip(-(X - x) / rx * .4 - (Y - y) / ry * .7, -1, 1); S.over(C, np.float32(np.array(c) * (1 + .12 * l)[..., None]), np.clip(d * 2 + .5, 0, 1))
    P = S.dist(S.shape(F.loop([(-34, 6), (0, -8), (34, 6), (45, 26), (40, 48), (30, 66), (0, 72), (-30, 66), (-40, 48), (-45, 26)]))); S.over(C, S.INK, np.clip((P + 2.4) * 2 + .5, 0, 1) * np.clip((62 - Y) / 3, 0, 1))
    for x, y in ((-33, 2), (33, 2), (-12, -14), (12, -14)): ball(x, y, 14.5, 17, S.TAN)
    S.over(C, np.float32(S.TAN), np.clip(P * 1.2 + .5, 0, 1) * np.clip((Y - 6 + np.abs(X) * .1) / 6, 0, 1)); pk = (224, 134, 128); ball(0, 28, 21, 16, pk, 1.6); [ball(x, y, 7.6, 9, pk, 1.4) for x, y in ((-32, 1), (32, 1), (-12, -15), (12, -15))]; return np.clip(C, 0, 255)
def clump(): C = blank(); mud(C, [(-27, 6), (-22, -12), (-6, -19), (12, -18), (25, -8), (27, 7), (14, 12), (0, 13), (-15, 12)], 51, ((-14, 11, 8, 3.6), (4, 12, 6, 3), (17, 9, 9, 3.6))); return np.clip(C, 0, 255)
def tile():
    """mud for him to wear, 200 x 176: his feet at 100, 160 (laid on his own picture, where he is): dark and wet, in lumps that hang a little over one another, each lit on its shoulder"""
    X, Y = S.X, S.Y; rng = np.random.default_rng(6); h = np.zeros(X.shape, np.float32); c = np.zeros(X.shape + (3,), np.float32) + np.float32(MUD * .74); n = noise(X.shape, 3.2, 83)
    for y in range(-168, 30, 13):
        for x in range(-108, 112, 17):
            a, b = x + rng.uniform(-5, 5) + (8 if (y // 13) % 2 else 0), y + rng.uniform(-3, 3); rx, ry = rng.uniform(11, 15), rng.uniform(9, 12); q = np.hypot((X - a) / rx, (Y - b) / ry); d = (1 - q) * ry + .5 * n; k = np.clip(d * 1.2 + .5, 0, 1)[..., None]; u, v = (X - a) / rx, (Y - b) / ry; l = np.clip(-.35 * u - .9 * v, -1, 1)[..., None]
            col = MUD * (.84 + rng.uniform(-.05, .05)) + (MLITE - MUD) * .62 * np.clip(l - .15, 0, 1) - (MUD - MDEEP) * 1.25 * np.clip(-l, 0, 1); g = np.clip((1 - np.hypot((X - a + rx * .28) / (rx * .34), (Y - b + ry * .55) / (ry * .13))) * 2.4, 0, 1)[..., None] * (rng.random() < .55); col = col * (1 - .7 * g) + np.array((236, 204, 166.)) * .7 * g; c = c * (1 - k) + np.float32(col) * k
    return np.dstack([c, np.full(X.shape, 255.)]).astype(np.float32)
if __name__ == '__main__':
    room(70, 90, (35, 14)); save('mantle', coat()); room(136, 44, (68, 36)); save('ash', ash()); room(170, 34, (85, 13)); save('mud', puddle())
    room(30, 60, (15, 0)); save('tail', tailbit(False), True); room(30, 62, (15, 0)); save('tailtip', tailbit(True), True)
    room(64, 38, (32, 16)); [save(f'shorts{i}', shorts(f)) for i, f in enumerate((0, 2.4, 5))]; room(120, 210, (60, 38)); save('paw', paw()); room(70, 50, (35, 24)); save('clump', clump()); S.K = 2; room(200, 176, (100, 160)); save('tile', tile(), True)
    json.dump(T, open(out + '/things.json', 'w')); L = Image.new('RGB', (1900, 900), (200, 186, 182)); x = y = 20
    for n in T:
        i = Image.open(f'{out}/thing-{n}.png')
        if x + i.width > 1880: x, y = 20, y + 300
        L.paste(i, (x, y), i); x += i.width + 30
    L.save(out + '/_things.png')
