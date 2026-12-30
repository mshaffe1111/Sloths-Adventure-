"""9-9 THE DRAKE'S HOARD: its THINGS (ART-W6, 12-29; ENG-W6MUD's PAINT.md, A to D), $0, nothing generated: somebody keeps everything, and mends it. The three things are known by their shape alone (lid round, stick long, sock bent),
their places are the same shapes cut into dust.   python3 things.py <out>   -> ho-*.png (three dots a px), at.json, _things.png"""
import sys, json, math, os, numpy as np, cv2; from PIL import Image
out = sys.argv[1]; K = 6; INK = np.array((26, 20, 28.), np.float32); A = {}; ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1)); col = lambda *c: np.array(c, np.float32)
class P:
    """a picture, `w` by `h` px, 0, 0 at ox, oy; six dots a px while it is painted"""
    def __init__(s, w, h, ox, oy): s.w, s.h, s.ox, s.oy = w, h, ox, oy; s.y, s.x = np.mgrid[0:h * K, 0:w * K].astype(np.float32) / K; s.x = s.x - ox; s.y = s.y - oy; s.c = np.zeros((h * K, w * K, 3), np.float32); s.a = np.zeros((h * K, w * K), np.float32); s.n = 0
    def lay(s, c, a): a = np.clip(a, 0, 1).astype(np.float32); q = a + s.a * (1 - a); s.c = np.where(q[..., None] > 1e-4, (np.broadcast_to(c, s.c.shape) * a[..., None] + s.c * (s.a * (1 - a))[..., None]) / np.maximum(q, 1e-4)[..., None], s.c); s.a = q
    def poly(s, pts, smooth=0):
        p = np.array(pts, np.float32)
        if smooth: n = len(p); t = np.linspace(0, n, n * 14, endpoint=False); i = t.astype(int); u = (t - i)[:, None]; a, b, c, d = p[(i - 1) % n], p[i % n], p[(i + 1) % n], p[(i + 2) % n]; p = .5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (-a + 3 * b - 3 * c + d) * u ** 3)
        m = np.zeros(s.a.shape, np.uint8); cv2.fillPoly(m, [np.round((p + (s.ox, s.oy)) * K * 16).astype(np.int32)], 1, cv2.LINE_8, 4); return s.sd(m)
    def sd(s, m): return (cv2.distanceTransform(m, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - m, cv2.DIST_L2, 5)) / K
    def disc(s, x, y, rx, ry=None): ry = ry or rx; return (1 - np.hypot((s.x - x) / rx, (s.y - y) / ry)) * min(rx, ry)
    def box(s, x0, y0, x1, y1, r=2.): dx, dy = np.maximum(x0 + r - s.x, s.x - x1 + r), np.maximum(y0 + r - s.y, s.y - y1 + r); return r - np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) - np.minimum(np.maximum(dx, dy), 0)
    def line(s, pts, w): m = np.zeros(s.a.shape, np.uint8); cv2.polylines(m, [np.round((np.array(pts, np.float32) + (s.ox, s.oy)) * K * 16).astype(np.int32)], False, 1, max(1, round(w * K)), cv2.LINE_8, 4); return s.sd(m)
    def noise(s, q, seed=None, qx=None): s.n += 1; n = cv2.GaussianBlur(np.random.default_rng(seed or 90 + s.n).normal(0, 1, s.a.shape).astype(np.float32), (0, 0), sigmaX=(qx or q) * K, sigmaY=q * K); return n / n.std()
    def fill(s, d, base, deep=.55, bevel=4., ink=2.1, tex=.05, grain=None, clip=None):
        """a body: its ink, its color, light from the upper left, dark where it turns away, a little uneven"""
        e = cv2.GaussianBlur(np.clip(d, -1, bevel).astype(np.float32), (0, 0), .5 * K); gy, gx = np.gradient(e); l = np.clip((gy * .85 + gx * .5) * K, -1, 1); n = s.noise(2.4) if grain is None else grain; c = np.broadcast_to(base, s.c.shape) * (1 + tex * n)[..., None]
        c = c + (np.array((255, 244, 226.)) - c) * (np.clip(l, 0, 1) * .42)[..., None]; c = c * (1 - deep * np.clip(-l, 0, 1))[..., None]; k = 1 if clip is None else clip
        if ink: s.lay(INK, np.clip((d + ink) * K / 2 + .5, 0, 1) * k)
        s.lay(c, np.clip(d * K / 2 + .5, 0, 1) * k); return d
    def stroke(s, pts, w, c=INK, a=1., inside=None): d = s.line(pts, w); s.lay(c, np.clip(d * K / 2 + .5, 0, 1) * a * (1 if inside is None else np.clip(inside * 2 + .5, 0, 1)))
    def rust(s, d, amount, seed): n = s.noise(1.8, seed) + .5 * s.noise(.6, seed + 1); m = np.clip((n - 1.6 + amount) * 3, 0, 1) * np.clip((d - .6) * 2, 0, 1); s.lay(col(142, 74, 40), m * .85); e = np.clip((n - 1.9 + amount) * 3, 0, 1) * np.clip((d - .6) * 2, 0, 1); s.lay(col(94, 46, 30), e * .6)
    def out(s, n): i = Image.fromarray(np.dstack([np.clip(s.c, 0, 255) * s.a[..., None], s.a * 255]).round().astype(np.uint8), 'RGBa').resize((s.w * 3, s.h * 3), Image.BOX).convert('RGBA'); b = i.getchannel('A').point(lambda v: 255 if v > 4 else 0).getbbox(); i = i.crop(b); i.save(f'{out}/ho-{n}.png'); A[n] = (s.ox - b[0] / 3, s.oy - b[1] / 3, i.width, i.height); return i
IRON, WOOD, RED, CREAM, STONE, DUST = col(134, 146, 160), col(150, 98, 58), col(186, 58, 48), col(236, 222, 192), col(74, 66, 76), col(176, 160, 142)
def lid():
    """a pot's lid, on its edge: a round rim, a dome, a wooden knob in the middle; rust where it was wet"""
    s = P(44, 48, 22, 40); d = s.fill(s.disc(0, -16, 16.4), IRON, bevel=3.); s.stroke([(11.6 * math.cos(t), -16 + 11.6 * math.sin(t)) for t in np.linspace(0, 6.3, 60)], 1.3, a=.55); r = np.hypot(s.x, s.y + 16); s.lay(col(196, 208, 218), np.exp(-((r - 13.9) / 1.) ** 2) * np.clip(-(s.x + s.y + 16) / 9, 0, 1) * .8); dome = np.clip(1 - np.hypot(s.x + 4, s.y + 20) / 11, 0, 1); s.lay(col(214, 224, 232), dome ** 1.6 * .7)
    s.rust(d, .75, 4); s.fill(s.disc(0, -16, 4.9), col(172, 92, 48), bevel=2.6, ink=1.8); s.lay(col(255, 232, 200), s.disc(-1.5, -17.8, 1.5) * 2); return s
def stick(twig=True):
    """the one he bounces on: 34 high, leaning, a short twig off it; its ends are broken pale"""
    s = P(48, 52, 24, 44); q = [(-15.5, -1.6), (-12, -8), (-5, -17), (2, -26), (8.5, -36.5), (14.6, -34), (9, -25), (3, -15), (-4, -6), (-9.6, .4)]
    if twig: d = s.fill(s.poly([(-3, -17), (-9.5, -23), (-10.6, -28.4), (-6.8, -28.6), (-4.6, -24), (2.4, -20.5)], 1), WOOD * .92, bevel=2., ink=1.9)
    u = (s.x * .62 - s.y * .78); v = s.x * .78 + s.y * .62; g = .9 * np.sin(v * 2.6 + 1.4 * np.sin(u * .24) + 2) + .5 * s.noise(1.2); d = s.fill(s.poly(q, 1), WOOD, bevel=2.6, tex=.10, grain=g); s.lay(col(228, 190, 140), s.disc(11.4, -35, 3.4, 2.) * 1.4 * np.clip(d * 3, 0, 1)); s.lay(col(212, 172, 124), s.disc(-12.8, -.8, 3., 1.7) * 1.4 * np.clip(d * 3, 0, 1)); s.stroke([(-6, -14), (-3.4, -17.4)], .9, a=.6); s.stroke([(3, -24.4), (5.4, -28)], .9, a=.6); return s
def knit(s, d, k=1.): r = np.abs(((s.x / (2.1 * k)) % 1) - .5) * 2; row = ((s.y / (1.7 * k) + r * .7) % 1); s.lay(col(70, 48, 44), np.clip((.24 - np.abs(row - .5)) * 5, 0, 1) * .15 * np.clip(d - .8, 0, 1))
def sock(k=1., big=False):
    """one very large sock, cream, two red stripes, a red heel and toe, a cuff that is folded; somebody has darned it"""
    s = P(round(52 * k), round(56 * k), round(20 * k), round(48 * k)); T = lambda q: [(x * k, y * k) for x, y in q]
    leg = [(-10, -33), (6.4, -33), (6.2, -15.4), (13, -13), (18.6, -8.6), (18.4, -2.4), (13, .2), (-3.4, .2), (-10, -2.6), (-10.8, -10), (-9.6, -20)] if not big else [(-11.4, -24), (11.6, -24), (10, -9.6), (17, -7.4), (19.6, -3.4), (17, .2), (-4, .2), (-10.6, -1.6), (-11, -8), (-11.8, -16)]
    d = s.fill(s.poly(T(leg), 1), CREAM, bevel=4. * k, tex=.03); knit(s, d, max(1, k * .8)); inn = np.clip(d * 2 + .5, 0, 1)
    for y, h in (((-25, 3.6), (-18.6, 3.6)) if not big else ((-18.4, 3.), (-13.2, 3.))): b = np.clip((h * k / 2 - np.abs(s.y - y * k + .06 * s.x)) * 3, 0, 1) * inn; s.lay(RED * (1.06 - .22 * np.clip(s.x / (9 * k), -1, 1))[..., None], b * .94)
    for c in ((s.disc(-8.6 * k, -2 * k, 6.6 * k, 6 * k)), (s.disc((18 if not big else 18.6) * k, -5 * k, 6.4 * k, 7 * k))): s.lay(RED * (1 - .3 * np.clip((s.y / k + 5) / 6, 0, 1))[..., None], np.clip(c * 2, 0, 1) * inn * .94)
    if not big: s.lay(col(96, 128, 150), np.clip(s.disc(5.6 * k, -7 * k, 3.6 * k, 3. * k) * 2, 0, 1) * inn * .9); [s.stroke(T([(x, y), (x + 1.6, y + 1.6)]), .55, a=.55) for x in (3.4, 5.2, 7.) for y in (-8.6, -6.6)]
    knit(s, d, max(1, k * .8)); c = s.fill(s.poly(T([(-11.6, -39), (7.8, -39), (8.4, -31.4), (-12, -31.4)] if not big else [(-13.4, -29), (13.6, -29), (13.8, -22.4), (-13.8, -22.4)]), 0), CREAM * 1.02, bevel=2. * k, tex=.02); [s.stroke([(x * k, (-37.6 if not big else -28) * k), (x * k, (-32.6 if not big else -23.4) * k)], .7 * k, col(150, 126, 104), .7) for x in np.arange(-9.4 if not big else -11.4, 8 if not big else 13, 2.6)]; return s
def hole(n, make):
    """its place: the same shape pressed into the dust, dark, its upper edge in shade, dust lying on its lower edge"""
    m = make; d = m.sd((m.a > .5).astype(np.uint8)); s = P(m.w, m.h, m.ox, m.oy); s.lay(col(38, 32, 40), np.clip(d * K / 2 + .5, 0, 1)); e = cv2.GaussianBlur(np.clip(d, 0, 3).astype(np.float32), (0, 0), .5 * K); gy, gx = np.gradient(e); l = (gy * .85 + gx * .5) * K; s.lay(col(14, 10, 16), np.clip(l, 0, 1) * .8 * (d > 0)); s.lay(col(216, 200, 178), np.clip(-l, 0, 1) * .55 * np.clip(d * 3, 0, 1)); s.lay(col(228, 214, 192), np.clip(1 - np.abs(d + .9) / .8, 0, 1) * np.clip((s.y - s.y.min() - m.h * .3) / 20, 0, 1) * .6); return s.out(n)
def slab(coal):
    """a slab at the wall, 56 by 58, furred with dust: only where the thing always lay is there none. `coal`: a hole goes in there, and it is hot"""
    s = P(76, 76, 38, 68); q = [(-27, -3), (-28.4, -30), (-26, -54), (-20, -58.6), (4, -59.4), (22, -58), (27, -53), (28.6, -26), (27.4, -2.6), (12, .4), (-12, .6)]; d = s.fill(s.poly(q), STONE * 1.05, bevel=5., tex=.07); s.stroke([(27, -40), (19, -36), (16, -28)], 1., a=.7, inside=d); s.stroke([(-28, -14), (-21, -11), (-19, -4)], 1., a=.7, inside=d)
    f = s.box(-22.6, -53, 22.6, -5, 5) + .7 * s.noise(1.6); s.lay(DUST * (.95 + .05 * s.noise(.7))[..., None], np.clip(f * 1.2, 0, 1) * .92); s.lay(col(122, 106, 98), np.clip(1 - np.abs(f - .6) / 1.1, 0, 1) * .5); s.lay(col(226, 212, 190), np.clip((d - .6), 0, 1) * np.clip((-s.y - 53 + .8 * s.noise(1.2)) / 3, 0, 1) * .9)
    if coal: r = s.disc(0, -27, 17.4); s.lay(col(20, 12, 14), np.clip(r * 3, 0, 1)); s.lay(col(255, 128, 44), np.clip(1 - np.hypot(s.x, s.y + 20) / 17, 0, 1) ** 1.2 * np.clip(r * 2, 0, 1) * .95); s.lay(col(255, 220, 130), np.clip(1 - np.hypot(s.x / 1.4, s.y + 13) / 8, 0, 1) * np.clip(r * 2, 0, 1) * .8); s.lay(col(255, 150, 70), np.clip(1 - np.abs(r) / 1.3, 0, 1) * np.clip((s.y + 30) / 16, 0, 1) * .7)
    return s
def bars():
    """a gate of iron, 22 wide, 176 high, its foot at 0: what is up is cut away from above"""
    s = P(36, 190, 18, 184)
    for x in (-7.4, 0, 7.4): s.fill(s.poly([(x - 2.1, -178), (x + 2.1, -178), (x + 2.1, -7), (x, .6), (x - 2.1, -7)]), IRON * .74, bevel=1.7, ink=1.6)
    for y in list(range(-170, -20, 34)) + [-13]: b = s.fill(s.box(-10.6, y - 2.8, 10.6, y + 2.8, 1.4), IRON * .66, bevel=1.8, ink=1.6); [s.lay(col(196, 206, 214), s.disc(x, y - .3, 1.3) * 2) for x in (-7.4, 0, 7.4)]
    s.rust(s.sd((s.a > .5).astype(np.uint8)) - .8, .7, 11); return s
def hooks():
    """a board with two hooks, 60 apart, its middle at 0: here one hangs up what one still holds"""
    s = P(148, 50, 74, 16); g = .9 * np.sin(s.y * 1.5 + 1.3 * np.sin(s.x * .05) + 1) + .5 * s.noise(.7, qx=8); d = s.fill(s.poly([(-64, -8), (-20, -9), (30, -8.4), (64.6, -8.8), (65, 8), (20, 8.8), (-30, 8.2), (-64.8, 8.6)]), WOOD * 1.04, bevel=3., tex=.08, grain=g); s.stroke([(-65, -1), (-50, .4), (-44, -.4)], .9, a=.6, inside=d); s.stroke([(65, 3), (54, 2), (49, 3)], .9, a=.6, inside=d); [s.fill(s.disc(x, 0, 2.2), IRON * .8, bevel=1.4, ink=1.) for x in (-57, 57)]
    for x in (-30, 30): s.fill(s.box(x - 4.6, -5.6, x + 4.6, 5, 2), IRON * .8, bevel=1.8, ink=1.5); s.fill(s.line([(x, 2), (x, 15)] + [(x + 6.2 - 6.2 * math.cos(t), 15 + 6.2 * math.sin(t)) for t in np.linspace(0, 2.7, 16)], 4.), IRON * .92, bevel=1.7, ink=1.6)
    return s
def coal():
    """30 across, black, its cracks glow; turned as it rolls (0, 0: its middle)"""
    s = P(46, 46, 23, 23); r = np.random.default_rng(5); q = [(15 * r.uniform(.88, 1.04) * math.cos(t), 15 * r.uniform(.88, 1.04) * math.sin(t)) for t in np.linspace(0, 6.283, 11, endpoint=False)]; d = s.fill(s.poly(q), col(58, 42, 46), bevel=4.4, tex=.12); c = [(-1, 1)]
    for L in ([(-13, -6), (-6, -3), (-1, 1), (5, -2), (9, -10)], [(-1, 1), (1, 7), (-4, 13)], [(5, -2), (12, 3)], [(-6, -3), (-9, 6)]): s.stroke(L, 3.4, col(214, 74, 24), .9, d); s.stroke(L, 1.7, col(255, 196, 92), 1., d)
    g = np.clip(1 - np.hypot(s.x + 1, s.y - 1) / 9, 0, 1); s.lay(col(255, 140, 60), g * .35 * np.clip(d, 0, 1)); return s
def plank(seed):
    """a loose board, 30 long, 14 thick, seen from its end grain's side; two nails that hold nothing"""
    s = P(44, 28, 22, 14); r = np.random.default_rng(seed); g = .9 * np.sin(s.y * 1.7 + 1.2 * np.sin(s.x * .16 + seed) + seed) + .5 * s.noise(.6, 40 + seed, 5); d = s.fill(s.poly([(-14.6, -6 - r.uniform(0, 1.2)), (-3, -6.6), (14.4, -6 - r.uniform(0, 1.2)), (15, 5.4), (4, 6.6), (-14.8, 5.8)]), WOOD * r.uniform(.84, 1.08), bevel=2.8, tex=.10, grain=g); s.lay(col(226, 180, 124), np.clip(d - .4, 0, 1) * np.clip((-s.y - 3.8) / 1.4, 0, 1) * .55)
    [s.fill(s.disc(x, r.uniform(-1.4, .6), 1.5), IRON * .7, bevel=1., ink=.8) for x in (-9.6, 9.8)]; s.stroke([(-15, 1.6 * r.uniform(-1, 1)), (-6, .4), (r.uniform(-4, 4), 1.4)], .8, a=.55, inside=d); return s
def rope():
    """34 of rope with a knot in it, hanging; it meets itself. And a roll of it, 18 across"""
    s = P(28, 34, 14, 0); T = ((s.y * .30 + s.x * .22) % 1); w = 3.; d = w - np.abs(s.x); base = col(206, 170, 112); c = base * (1 - .34 * ss(np.abs(T - .5) * 2.4 - .4))[..., None] * (1.08 - .26 * np.clip(s.x / 3, -1, 1))[..., None]; s.lay(INK, np.clip((d + 1.8) * K / 2 + .5, 0, 1)); s.lay(c, np.clip(d * K / 2 + .5, 0, 1)); s.fill(s.disc(0, 17, 6.2, 5.4), base * .96, bevel=2.8, ink=1.8); [s.stroke([(-5, 17 + o), (0, 15 + o * .8), (5, 17.6 + o)], .8, col(112, 78, 48), .8, s.disc(0, 17, 6.2, 5.4)) for o in (-2, 1.4)]; return s
def roll():
    s = P(40, 40, 20, 20); base = col(206, 170, 112)
    for q, k in ((10.6, .84), (7.6, .98), (4.4, 1.08)): s.fill(s.disc(0, 0, q), base * k, bevel=2., ink=1.7 if q > 10 else 1.)
    for t in np.linspace(0, 6.283, 22, endpoint=False): s.stroke([(8.2 * math.cos(t), 8.2 * math.sin(t)), (10.2 * math.cos(t + .16), 10.2 * math.sin(t + .16))], .7, col(120, 84, 50), .7)
    s.fill(s.line([(6, 7), (10, 11), (9, 16)], 3.2), base, bevel=1.4, ink=1.6); return s
if __name__ == '__main__':
    os.makedirs(out, exist_ok=True); L = [lid().out('lid'), stick().out('stick'), sock().out('sock'), sock(1.62, True).out('worn'), hole('lid-hole', lid()), hole('stick-hole', stick()), hole('sock-hole', sock()), slab(False).out('slab'), slab(True).out('slab-coal'), bars().out('bars'), hooks().out('hooks'), coal().out('coal'), plank(1).out('plank0'), plank(2).out('plank1'), plank(6).out('plank2'), rope().out('rope'), roll().out('roll')]
    json.dump(A, open(out + '/at.json', 'w')); S = Image.new('RGB', (1500, 1240), (78, 66, 76)); x = y = m = 8
    for i in L:
        if x + i.width > 1490: x, y, m = 8, y + m + 14, 0
        S.paste(i, (x, y), i); x += i.width + 14; m = max(m, i.height)
    S.crop((0, 0, 1500, y + m + 8)).save(out + '/_things.png')
