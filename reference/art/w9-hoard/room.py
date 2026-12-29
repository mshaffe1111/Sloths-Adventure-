"""9-9's LAST ROOM and what hangs and stands about (ART-W6, 12-29; PAINT.md D and E), $0: a small new chair and a very large old one, a table with no cups on it, a twig with one green leaf under a glass, a door with no lock, a
sign on which all but one word is scratched out, pages, a pipe broken open along its side, a lamp.   python3 room.py <out of things.py>   -> ho-*.png, added to at.json, _room.png"""
import sys; from things import *
OLD, NEW = col(104, 68, 52), col(196, 146, 88)
def grain(s, up=False, seed=3): a, b = (s.x, s.y) if up else (s.y, s.x); return .9 * np.sin(a * 1.5 + 1.4 * np.sin(b * .07 + seed) + seed) + .5 * s.noise(.7, 60 + seed, .7 if up else 6)
def chair(w, seat, back, base, old):
    """seen a little from the side, its back at the left; `old`: sat on for a hundred years"""
    t = w * .13; s = P(round(w * 1.8), round(back + t * 2 + 12), round(w * .94), round(back + t * 2 + 4)); x0, x1 = -w * .5, w * .5; g, u = grain(s), grain(s, True)
    s.fill(s.poly([(x0 + t * 1.2, -seat), (x0 + t * 2.1, -seat), (x0 + t * 2., -t * .3), (x0 + t * 1.2, -t * .3)]), base * .56, bevel=2, grain=u); s.fill(s.poly([(x1 - t * 2.4, -seat), (x1 - t * 1.4, -seat), (x1 - t * 1.4, -t * .3), (x1 - t * 2.3, -t * .3)]), base * .56, bevel=2, grain=u)
    s.fill(s.box(x0 + t * .4, -seat * .42, x1 - t * .3, -seat * .42 + t * .62, 1.5), base * .8, bevel=2, grain=g)
    n = 3 if old else 2; bx = lambda y: x0 - w * .11 * ((-y - seat) / (back - seat)) ** 1.5
    for k in range(n): y = -seat - (back - seat) * (.24 + .28 * k); s.fill(s.poly([(bx(y) + t * .6, y - t * .5), (bx(y) + t * 2.5, y - t * .8), (bx(y) + t * 2.5, y + t * .3), (bx(y) + t * .6, y + t * .6)]), base * .78, bevel=2, grain=g)
    up = [(bx(-seat - (back - seat) * q), -seat - (back - seat) * q) for q in np.linspace(0, 1, 9)]; s.fill(s.poly([(x + t * 2., y - t * .3) for x, y in up] + [(x + t * 2.9, y - t * .2) for x, y in up[::-1]]), base * .7, bevel=2, grain=u); s.fill(s.poly([(x - t * .55, y) for x, y in up] + [(x + t * .62, y) for x, y in up[::-1]]), base, bevel=3, grain=u)
    x, y = up[-1]; s.fill(s.poly([(x - t * 1.1, y - t * .2), (x - t * .4, y - t * 1.), (x + t * 3.2, y - t * 1.2), (x + t * 3.7, y - t * .3), (x + t * 3.1, y + t * .5), (x - t * .6, y + t * .7)], 1), base * 1.06, bevel=3, grain=g)
    for a in (x0 + t * .05, x1 - t * .62): s.fill(s.poly([(a - t * .5, -seat), (a + t * .62, -seat), (a + t * .5, 0), (a - t * .42, 0)]), base, bevel=3, grain=u)
    d = s.fill(s.poly([(x0 - t * .5, -seat - t * .1), (x0 + t * .4, -seat - t * .75), (x1 + t * .1, -seat - t * .75), (x1 + t * .6, -seat - t * .1), (x1 + t * .5, -seat + t * .7), (x0 - t * .4, -seat + t * .7)]), base * 1.1, bevel=3, grain=g)
    if old:
        d = s.fill(s.poly([(x0 + t * .5, -seat - t * .5), (x0 + t * .9, -seat - t * 1.5), (0, -seat - t * 1.25), (x1 - t * 1., -seat - t * 1.5), (x1 - t * .1, -seat - t * .5)], 1), RED * .74, bevel=4); s.stroke([(-8, -seat - t * 1.2), (-4, -seat - t * .8), (-9, -seat - t * .55)], 1., a=.5, inside=d); [s.stroke([(x, y), (x + r * 1.2, y - 9 - r)], 1., col(60, 36, 30), .7) for x, y, r in ((x1 - t * .3, -seat * .5, 1.4), (x0, -seat * .3, 2.4), (up[3][0], up[3][1], 2.))]
    else: s.lay(col(255, 236, 196), np.clip(s.disc(x1 - t * .2, -seat - t * .4, 2.4, 1.1), 0, 1) * .8)
    return s
def table():
    """140 long, 66 high, one leg that ends in three feet. Nothing stands on it"""
    s = P(170, 86, 78, 76); g, u = grain(s, seed=5), grain(s, True, 5); B = WOOD * .92
    for q in ([(4, -12), (10, -12), (-20, 0), (-28, 0)], [(6, -12), (14, -12), (44, 0), (36, 0)]): s.fill(s.poly(q), B * .8, bevel=2.6, grain=g)
    s.fill(s.poly([(2, -60), (15, -60), (13, -44), (17, -34), (12, -24), (14, -6), (3, -6), (5, -24), (0, -34), (4, -44)], 1), B * .92, bevel=3.4, grain=u); s.fill(s.poly([(-30, -61), (46, -61), (36, -53), (-20, -53)]), B * .66, bevel=2, grain=g); d = s.fill(s.poly([(-62, -68), (-58, -70), (74, -70), (78, -67.6), (77, -60.4), (-61, -60.4)]), B * 1.08, bevel=3, grain=g); s.stroke([(78, -65), (60, -64.6), (54, -65.6)], .9, a=.55, inside=d); s.lay(col(255, 226, 176), np.clip(1 - np.abs(s.y + 68.6) / .9, 0, 1) * np.clip(d, 0, 1) * .5); return s
def relic():
    """a twig with one green leaf, on a cushion, on a stone, under a glass: the first thing he ever kept"""
    s = P(76, 124, 38, 118); d = s.fill(s.poly([(-25, -2), (-26, -42), (-22, -46), (22, -46), (26, -42), (25, -2), (8, 0), (-8, 0)]), STONE * 1.12, bevel=4, tex=.07); s.stroke([(-25, -20), (-16, -16), (-13, -8)], .9, a=.6, inside=d); s.fill(s.box(-27.4, -49, 27.4, -42, 2.4), STONE * 1.3, bevel=2.6, tex=.06)
    d = s.fill(s.poly([(-22, -50), (-24, -55), (-14, -60), (0, -58), (14, -60), (24, -55), (22, -50), (0, -48.6)], 1), RED * .92, bevel=4, tex=.03); [s.stroke([(-20 * k, -54), (-12 * k, -56), (-6 * k, -54.6)], .7, a=.4, inside=d) for k in (-1, 1)]; [s.lay(col(236, 196, 110), s.disc(x, -52, 2) * 2) for x in (-23.4, 23.4)]
    s.fill(s.poly([(-14, -58.6), (-3, -61.6), (6, -66), (13, -73), (14.8, -71.4), (8, -63.6), (-2, -59), (-13, -56.4)], 1), WOOD, bevel=1.5, ink=1.6, grain=grain(s)); s.fill(s.poly([(5, -68), (2, -77), (6, -87), (13, -91), (15.6, -82), (12.6, -73)], 1), col(110, 178, 84), bevel=2.6, ink=1.7); s.stroke([(7.4, -69), (8.6, -78), (12.4, -88)], .8, col(54, 104, 52), .8)
    b = s.poly([(-24.6, -49.6)] + [(-24.6 * math.cos(t), -85 - 24.6 * math.sin(t)) for t in np.linspace(0, math.pi, 30)] + [(24.6, -49.6)]); s.lay(col(206, 226, 240), np.clip(b, 0, 1) * .13); s.lay(col(226, 240, 250), np.clip(1 - np.abs(b - .7) / 1.1, 0, 1) * .75); s.lay(col(255, 255, 255), np.clip(1 - np.abs(b - 5) / 1.5, 0, 1) * np.clip((-s.x - 9) / 4, 0, 1) * np.clip((-s.y - 58) / 6, 0, 1) * .6); s.fill(s.disc(0, -112.4, 3.4), col(206, 170, 96), bevel=1.8, ink=1.5); return s
def door():
    """a door seen from its edge, 176 tall (its foot at 0); planks and two hinges, no lock"""
    s = P(44, 194, 22, 188); u = grain(s, True, 8); d = s.fill(s.poly([(-9, -178), (9, -179), (9.6, -90), (9, 0), (-9, 0), (-9.6, -80)]), WOOD * .86, bevel=3, grain=u, tex=.09); s.stroke([(.6, -178), (0, -100), (1, 0)], 1., a=.55, inside=d); [(s.fill(s.box(-11.6, y - 7, 11.6, y + 7, 2.4), IRON * .7, bevel=2, ink=1.7), [s.lay(col(200, 208, 214), s.disc(x, y - .4, 1.5) * 2) for x in (-7, 7)]) for y in (-150, -34)]; s.stroke([(-9, -112), (-3, -104), (-5, -94)], .9, a=.5, inside=d); return s
def sign():
    """a sign, 122 by 62 (its middle at 0): where words were, somebody has scratched; the one that is left the code writes"""
    s = P(144, 96, 72, 56); g = grain(s, seed=9); [s.stroke([(x, -30), (0, -46)], 1.8, col(150, 118, 76)) for x in (-44, 44)]; s.fill(s.disc(0, -47, 3), IRON, bevel=1.6, ink=1.4); d = s.fill(s.poly([(-60, -29), (-10, -31), (60, -29.4), (61, 28), (12, 30.4), (-61, 29)]), WOOD * 1.12, bevel=3.4, grain=g); s.lay(col(226, 196, 146), np.clip(d - 4.6, 0, 1) * .55); r = np.random.default_rng(4)
    for y, a, b in ((9.6, -44, 42), (20.4, -40, 20)):
        for _ in range(3): s.stroke([(x, y + r.uniform(-3.4, 3.4)) for x in np.arange(a + r.uniform(-3, 3), b, 7)], 1.1, col(74, 46, 34), .75, d)
    return s
def page():
    s = P(64, 22, 32, 14); s.fill(s.poly([(-22, 1), (-16, -7.4), (23, -8), (18, .4), (0, 1.6)], 1), col(240, 230, 206), bevel=1.6, ink=1.5, tex=.02); [s.stroke([(-12 + k, -4.8 + 2.3 * k * .9), (14 + k * -1.4, -5.2 + 2.3 * k * .9)], .8, col(120, 104, 96), .7) for k in (0, 1, 2)]; return s
def held():
    s = P(36, 46, 18, 23); s.fill(s.poly([(-11.6, -15.6), (10, -16.4), (11.4, 14), (6, 15.6), (-11, 15.2)]), col(240, 230, 206), bevel=1.8, ink=1.6, tex=.02); [s.stroke([(-7.6, y), (7 - (y == 8.) * 6, y + .5)], 1., col(120, 104, 96), .7) for y in (-10., -5.5, -1., 3.5, 8.)]; return s
def pipe(n):
    """a bit of an old clay pipe, 60 long (0, 0: its left end's top), 84 high in all; it meets itself. Broken open along its side: there one looks in; `cap`: its thick end, 24 wide"""
    if n == 'cap': s = P(40, 100, 20, 8); s.fill(s.box(-12, -3, 12, 87, 5), col(156, 92, 66), bevel=5, tex=.06); s.lay(col(255, 200, 150), np.clip(1 - np.abs(s.x + 6) / 2, 0, 1) * np.clip((s.a - .9) * 10, 0, 1) * .25); s.lay(INK, np.clip(1 - np.abs(s.y - 42) / 24, 0, 1) * 0); return s
    s = P(60, 100, 0, 8); y = s.y; c = np.broadcast_to(col(156, 92, 66), s.c.shape); v = np.clip(y / 84, 0, 1); tile = lambda q, seed: (lambda z: cv2.GaussianBlur(np.hstack([z] * 3), (0, 0), q * K)[:, z.shape[1]:2 * z.shape[1]])(np.random.default_rng(seed).normal(0, 1, s.a.shape).astype(np.float32)); m = tile(2.2, 5); m /= m.std(); c = c * (1.18 - .75 * v ** 1.6 + .05 * m)[..., None]; c = c + (np.array((255, 226, 190.)) - c) * (np.exp(-((y - 10) / 5) ** 2) * .34)[..., None]
    s.lay(c, np.where((y >= 0) & (y <= 84), 1, 0)); w = 2 * math.pi / 60; lo = 46 + 2.4 * np.sin(s.x * w * 2 + 1) + 1.4 * np.sin(s.x * w * 5); hi = 80 + 1.2 * np.sin(s.x * w * 3); gap = np.minimum(y - lo, hi - y); s.lay(INK, np.clip(gap + 2.6, 0, 1)); s.lay(col(226, 150, 108), np.clip(gap + 1., 0, 1) * np.clip((hi - 6 - y) / 4, 0, 1) * .8); inside = col(62, 38, 38) * (1.2 - .5 * np.clip((y - lo) / 34, 0, 1))[..., None]; s.lay(inside, np.clip(gap, 0, 1)); s.lay(col(116, 74, 60), np.clip(gap, 0, 1) * np.clip((y - hi + 5) / 2, 0, 1)); s.lay(INK, np.clip(1.9 - np.abs(y - .2), 0, 1)); s.lay(INK, np.clip(1.9 - np.abs(y - 84), 0, 1)); s.lay(INK, np.clip(1 - np.abs(s.x - 30) / .9, 0, 1) * (y > 2) * (y < lo - 3) * .4); return s
def wrapx(s, q, seed): z = np.random.default_rng(seed).normal(0, 1, s.a.shape).astype(np.float32); n = cv2.GaussianBlur(np.hstack([z] * 3), (0, 0), sigmaX=q[0] * K, sigmaY=q[1] * K)[:, z.shape[1]:2 * z.shape[1]]; return n / n.std()
def beam():
    """60 of a floor of boards, 24 thick, seen from its edge (0, 0: the walked line); it meets itself. Under it the ends of the joists"""
    s = P(60, 40, 0, 6); g = .8 * np.sin(s.y * 1.6 + 1.2 * np.sin(s.x * 2 * math.pi / 60 + 1)) + .5 * wrapx(s, (7, .7), 3); y = s.y; c = WOOD * .84 * (1 + .09 * g)[..., None]; c = c * (1 - .34 * np.clip((y - 3) / 14, 0, 1))[..., None]; c = c + (col(255, 222, 170) - c) * (np.exp(-((y - 1.6) / 1.3) ** 2) * .45)[..., None]; s.lay(c, (y >= 0) & (y <= 14)); s.lay(INK, np.clip(1.9 - np.abs(y), 0, 1)); s.lay(INK, np.clip(1.7 - np.abs(y - 14.4), 0, 1))
    for x in (0, 30, 60): s.lay(INK, np.clip(1.1 - np.abs(s.x - x), 0, 1) * (y > 0) * (y < 14) * .8)
    [s.lay(col(196, 204, 210), s.disc(x, 4.6, 1.3) * 2) for x in (5, 25, 35, 55)]
    for x in (15, 45): s.fill(s.box(x - 6, 15, x + 6, 26, 1.4), WOOD * .6, bevel=2.4, ink=1.8, grain=g)
    return s
def cap_():
    """the end of such a floor: an iron shoe round it (0, 0: the walked line's very end)"""
    s = P(28, 40, 14, 6); d = s.fill(s.box(-7, -1.4, 5, 16.4, 2), IRON * .62, bevel=2.2, ink=1.9); [s.lay(col(200, 208, 214), s.disc(-1, y, 1.5) * 2) for y in (3.4, 11.4)]; return s
def post():
    """60 of an upright beam, 22 wide (0, 0: its middle's top); it meets itself"""
    s = P(36, 60, 18, 0); u = .8 * np.sin(s.x * 1.5 + 1.2 * np.sin(s.y * 2 * math.pi / 60 + 2)) + .3 * s.noise(.6, 7, .6) * np.clip(np.minimum(s.y, 60 - s.y) / 8, 0, 1); x = s.x; c = WOOD * .78 * (1 + .10 * u)[..., None]; c = c * (1.12 - .42 * np.clip((x + 8) / 18, 0, 1))[..., None]; s.lay(INK, np.clip(12.8 - np.abs(x), 0, 1)); s.lay(c, np.clip(11 - np.abs(x), 0, 1)); s.lay(col(255, 222, 170), np.clip(1 - np.abs(x + 9) / 1.2, 0, 1) * .34); return s
def band():
    """an iron band round such a beam, where it stands or hangs"""
    s = P(40, 24, 20, 12); s.fill(s.box(-13.4, -6, 13.4, 6, 2), IRON * .66, bevel=2.4, ink=1.9); [s.lay(col(200, 208, 214), s.disc(x, -.4, 1.6) * 2) for x in (-8, 8)]; return s
def chain():
    """32 of a chain (0, 0: its middle's top); it meets itself"""
    s = P(20, 32, 10, 0)
    for y in (-16, 16, 48): d = s.disc(0, y, 5.4, 9.6); r = 1.9 - np.abs(d - 1.9); s.fill(r, IRON * .62, bevel=1.4, ink=1.6)
    for y in (0, 32): s.fill(s.box(-1.9, y - 9, 1.9, y + 9, 1.8), IRON * .7, bevel=1.4, ink=1.6)
    return s
def lamp():
    """an oil lamp on a hook (0, 0: the hook in the wall)"""
    s = P(48, 76, 24, 6); s.stroke([(0, 0), (0, 14)], 2.4, INK); s.fill(s.line([(-9, 26), (-8, 15), (0, 12), (8, 15), (9, 26)], 2.2), IRON * .8, bevel=1, ink=1.4); s.fill(s.poly([(-10, 27), (-5, 21), (5, 21), (10, 27)]), IRON * .84, bevel=2, ink=1.7); b = s.poly([(-8, 28), (-12, 38), (-9, 49), (9, 49), (12, 38), (8, 28)], 1); s.lay(INK, np.clip((b + 1.6) * 3, 0, 1)); s.lay(col(255, 196, 96), np.clip(b * 3, 0, 1)); s.lay(col(255, 244, 200), np.clip(1 - np.hypot(s.x / 5, (s.y - 40) / 8), 0, 1) * 1.4 * np.clip(b, 0, 1)); s.lay(col(255, 255, 255), np.clip(1 - np.abs(b - 3) / 1, 0, 1) * (s.x < -4) * .6); s.fill(s.box(-11, 48, 11, 57, 3), IRON * .74, bevel=2.4, ink=1.7); return s
if __name__ == '__main__':
    A.update(json.load(open(out + '/at.json'))); L = [chair(50, 40, 104, NEW, False).out('chair'), chair(96, 92, 236, OLD, True).out('big'), table().out('table'), relic().out('relic'), door().out('door'), sign().out('sign'), page().out('page'), held().out('held'), pipe('').out('pipe'), pipe('cap').out('cap'), lamp().out('lamp'), beam().out('beam'), cap_().out('shoe'), post().out('post'), band().out('band'), chain().out('chain')]
    json.dump(A, open(out + '/at.json', 'w')); S = Image.new('RGB', (1800, 1300), (78, 66, 76)); x = y = m = 8
    for i in L:
        if x + i.width > 1790: x, y, m = 8, y + m + 14, 0
        S.paste(i, (x, y), i); x += i.width + 14; m = max(m, i.height)
    S.crop((0, 0, 1800, y + m + 8)).save(out + '/_room.png')
