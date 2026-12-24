"""7-2's great noses and climbing stones out of the wall's own stone (ART-W6): the same parts, names and boxes as stoneFacesArt.ts bakes. python3 faces.py [name ...]"""
import sys, json
from sculpt import *
OUT = os.environ.get('PARTS', '/tmp/parts'); os.makedirs(OUT, exist_ok=True); ONLY = sys.argv[1:]; BOX = {}; FN = {}
def part(name, x, y, w, h):
    def deco(f): FN[name] = (f, (x, y, w, h)); return f
    return deco
NOSE, PALE = (131, 125, 110), (150, 143, 125); INK = (25, 22, 21)
def eyeball(o, x, y, rx, ry, line=5.5):
    """an eye that glows in stone: a dark ring, amber, the lid's shade on its upper side"""
    q = np.hypot((o.gx - x) / (rx + line), (o.gy - y) / (ry + line)); paint(o, smooth(1.02, .985, q), INK); e = np.hypot((o.gx - x) / rx, (o.gy - y) / ry); k = np.hypot((o.gx - x + rx * .2) / rx, (o.gy - y + ry * .1) / ry) + o.noise(5) * .03
    c = lerp(np.array((253, 238, 188.)), np.array((232, 196, 108.)), smooth(.15, .8, k)[..., None]); c = lerp(c, np.array((150, 104, 48.)), smooth(.72, 1.05, e + o.noise(4) * .02)[..., None]); c = c * lerp(.55, 1., smooth(-1.05, -.35, (o.gy - y) / ry + o.noise(8) * .05))[..., None]; o.over(c, smooth(1.01, .97, e))
# ---------------- the great nose
@part('noseHead', -192, -226, 384, 306)
def _(o):
    m = o.mask('M-178 32 C-190 -36 -184 -112 -146 -158 C-116 -194 -58 -196 -6 -190 C52 -200 116 -192 148 -154 C186 -108 190 -36 177 34 C170 62 134 70 92 70 L-94 70 C-138 70 -170 62 -178 32 Z', 1.2, [(-186, -30, 9), (184, -72, 10), (152, 62, 9), (30, -197, 9), (-150, 62, 7)]); B, G = o.bump, o.groove
    h = dome(o, m, 38, 84) + 9 * B(0, -152, 150, 28) - 11 * (B(-104, -92, 50, 38) + B(104, -92, 50, 38)) + 12 * (B(-130, 0, 42, 44) + B(130, 0, 42, 44)) - 8 * B(0, 50, 110, 24) + 5 * (B(-104, -58, 50, 9) + B(104, -58, 50, 9))
    cuts = [(G('M-84 -22 Q-106 16 -80 52', 2.4, .5), 3.4), (G('M84 -22 Q106 16 80 52', 2.4, .5), 3.4), (G('M-72 -57 Q-100 -45 -136 -59', 1.5, .4), 1.8), (G('M72 -57 Q100 -45 136 -59', 1.5, .4), 1.8), (G('M-36 -138 Q0 -147 35 -137', 1.7, .5), 1.7), (G('M-31 -125 Q0 -133 32 -124', 1.6, .5), 1.7),
        (G('M-160 -118 L-146 -104 L-150 -88 L-134 -70 L-137 -58', 1.9, 1.1), 4.4), (G('M-150 -88 L-162 -76', 1.2, .6), 3), (G('M112 -186 L105 -168 L116 -154 L108 -140 L112 -128', 2, 1.1), 4.4), (G('M116 -154 L128 -146', 1.2, .6), 3), (G('M170 26 L154 32 L148 48 L136 54', 1.7, .8), 3.6), (G('M-120 66 L-116 54 L-124 46', 1.4, .6), 3), (G('M-58 -190 L-52 -176 L-57 -166', 1.4, .7), 3)]
    carve(o, m, h, NOSE, 83, cuts=cuts, planes=.7)
    hang(o, [(-181, -92), (-170, -122), (-146, -156), (-122, -177), (-92, -189), (-60, -193), (-30, -192)], 104, 1.05, .95); hang(o, [(56, -194), (90, -191), (122, -178), (150, -152), (170, -122), (178, -100)], 118, 1.0, .9)
    hang(o, [(-176, 34), (-166, 50), (-150, 58)], 19, .5, .5, 2)
    ferns(o, -4, -190, 1.)
@part('noseShadow', -230, -216, 470, 306)
def _(o):
    m = o.mask('M-178 32 C-190 -36 -184 -112 -146 -158 C-116 -194 -58 -196 -6 -190 C52 -200 116 -192 148 -154 C186 -108 190 -36 177 34 C170 62 134 70 92 70 L-94 70 C-138 70 -170 62 -178 32 Z'); shadow(o, m, 11, 5, 7, .42); f = smooth(1, .2, np.hypot((o.gx - 6) / 205, (o.gy - 71) / 10)); paint(o, f * smooth(82, 74, o.gy), (18, 16, 16), .62)
def ferns(o, x, y, k):
    """a few fern fronds bending over like a fountain: long and narrow, many small leaves"""
    r = np.random.default_rng(5)
    for bx, t, L, c in ((-7, -1.5, 40, (72, 90, 40)), (8, 1.45, 42, (70, 87, 38)), (-3, -.75, 38, (92, 112, 48)), (5, .85, 40, (88, 108, 46)), (1, -.12, 30, (116, 136, 60))):
        n = 17; P = [(x + bx, y + 3)]
        for i in range(n): u = i / n; a = t * (.18 + 1.35 * u * u + .25 * u); P.append((P[-1][0] + math.sin(a) * L * k / n, P[-1][1] - math.cos(a) * L * k / n))
        paint(o, o.groove('M' + ' L'.join(f'{a:.1f} {b:.1f}' for a, b in P), 2.6), (32, 36, 20)); 
        for i in range(3, n + 1):
            u = i / n; dx, dy = P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]; a = math.atan2(dy, dx); l = 6.4 * k * math.sin(min(1, .35 + (1 - u) * 1.1) * 1.57) * (1 if u < .85 else .7)
            for d in (-1, 1):
                b = a + d * 1.25; e = (P[i][0] + math.cos(b) * l, P[i][1] + math.sin(b) * l); nx, ny = -math.sin(b) * 1.15 * k, math.cos(b) * 1.15 * k; m = (P[i][0] + math.cos(b) * l * .5, P[i][1] + math.sin(b) * l * .5); g = o.mask([[P[i], (m[0] + nx, m[1] + ny), e, (m[0] - nx, m[1] - ny)]]); paint(o, cv2.dilate(g, np.ones((S, S))), (34, 38, 22), .55); paint(o, g, np.array(c) * r.uniform(.88, 1.16) * (1.1 if P[i][1] + math.sin(b) < P[i][1] else .86))
        paint(o, o.groove('M' + ' L'.join(f'{a:.1f} {b:.1f}' for a, b in P), 1.1), (58, 70, 32))
def lips(name, d=None, cut=()):
    @part(name, -48, -16, 96, 32)
    def _(o):
        if d: m = o.mask(d, .5); shadow(o, m, .6, 2.2, .5, .0); paint(o, np.clip(nd.shift(m, (2.1 * S, .6 * S), order=1), 0, 1), (176, 168, 146), .55); paint(o, m, (17, 15, 15)); paint(o, m * smooth(-2, 10, o.gy), (52, 46, 42), .8)
        for c, w in cut: g = o.groove(c, w, .3); paint(o, np.clip(nd.shift(g, (1.5 * S, .6 * S), order=1), 0, 1), (180, 172, 150), .5); paint(o, g, INK)
lips('noseMouthglad', None, (('M-35 -6 Q0 14 35 -7', 4.4), ('M-41 -9 L-33 -3', 2.6), ('M41 -10 L33 -4', 2.6))); lips('noseMouthoh', 'M-24 0 C-22 -11 22 -12 24 0 C22 12 -22 13 -24 0 Z'); lips('noseMouthsad', 'M-38 7 C-26 -8 14 -10 36 -2 C28 8 -20 5 -38 7 Z')
def big(k):
    @part('noseEye' + k, -46, -40, 92, 80)
    def _(o):
        G = o.groove
        if k in ('tight', 'glad'):
            sock = o.bump(0, 0, 46, 34); paint(o, sock, (40, 36, 34), .5)
            for d, w in ((('M36 -17 Q8 -12 -26 2 Q8 9 36 20', 6.), ('M42 -27 Q14 -22 -14 -13', 2.6), ('M42 30 Q16 26 -12 14', 2.6), ('M44 1 L20 1', 2.4)) if k == 'tight' else (('M-30 9 Q0 -27 30 8', 6.2), ('M-22 19 Q0 27 25 18', 2.4), ('M-34 -10 Q-10 -31 14 -27', 2.))): g = G(d, w, .3); paint(o, np.clip(nd.shift(g, (2 * S, 1.1 * S), order=1), 0, 1), (186, 178, 154), .6); paint(o, g, INK)
            return
        lid = 'M-37 3 C-33 -31 32 -33 38 1 C33 22 -29 24 -37 3 Z'; m = o.mask(lid, .7); shadow(o, m, 2.5, 4, 3, .75)
        if k == 'shut':
            carve(o, m, dome(o, m, 15, 21, 2), PALE, 87, cuts=[(G('M-21 -13 Q3 -23 26 -11', 1.3, .3), 1.5)], planes=.35, line=1.1); g = G('M-36 4 Q1 28 38 2', 6., .25); paint(o, g, INK); return
        eyeball(o, 0, 0, 28.5, 23.5)
        if k == 'half': up = o.mask('M-40 -36 L40 -36 L40 2 Q0 -9 -40 2 Z') * smooth(1.02, .98, np.hypot(o.gx / 35, o.gy / 30)); shadow(o, up, 0, 4, 2, .7); carve(o, up, dome(o, up, 13, 18, 2), PALE, 89, planes=.35, line=1.3); paint(o, G('M-34 1 Q0 -9 34 1', 4.6), INK)
        else: rim = o.mask('M-38 -4 C-34 -37 34 -38 39 -5 C31 -29 -30 -28 -38 -4 Z', .5); carve(o, rim, dome(o, rim, 6, 5, 1), PALE, 91, planes=.2, line=1.)
        under = o.mask('M-30 27 C-14 39 18 39 31 26 C22 46 -20 47 -30 27 Z', .5); carve(o, under, dome(o, under, 5, 6, 1), NOSE, 93, planes=.2, line=.6)
for k in ('shut', 'half', 'wide', 'tight', 'glad'): big(k)
def pupil(name, b, q):
    @part(name, -b, -b, b * 2, b * 2)
    def _(o): e = np.hypot(o.gx, o.gy) / q; o.over(lerp(np.array((44, 32, 26.)), np.array((14, 12, 13.)), smooth(1, .5, e)[..., None]), smooth(1.04, .96, e)); paint(o, smooth(1.15, .85, np.hypot(o.gx + q * .34, o.gy + q * .4) / (q * .3)), (255, 252, 240)); paint(o, smooth(1.3, .5, np.hypot(o.gx - q * .35, o.gy - q * .42) / (q * .24)), (214, 176, 104), .7)
pupil('nosePupil', 14, 11); pupil('stonePupil', 5, 3.6)
@part('noseBrow', -52, -24, 104, 56)
def _(o):
    m = o.mask('M-47 -4 C-34 -20 14 -24 49 10 C44 17 30 9 18 3 C-6 -6 -30 -4 -45 5 Z', .8); shadow(o, m, 1.5, 4, 2.4, .6); carve(o, m, dome(o, m, 9, 9, 1.5), NOSE, 95, planes=.3, line=1.1)
    hang(o, [(-49, -3), (-36, -14), (-12, -19), (14, -15), (34, -4), (51, 11)], 131, .72, .8, 1.5)
@part('noseNose', -96, -96, 192, 156)
def _(o):
    G = o.groove; a = o.mask('M-25 -80 C-14 -88 14 -88 25 -80 C30 -50 50 -22 74 6 L-74 6 C-50 -22 -30 -50 -25 -80 Z', .8); b = o.mask('M-79 4 C-94 30 -72 52 -42 47 C-26 56 26 56 42 47 C72 52 94 30 79 4 Z', .8); shadow(o, np.maximum(a, b), 6, 6, 5, .6); ins = dome(o, a, 26, 34, 3)
    carve(o, a, ins, (139, 132, 116), 97, cuts=[(G('M-23 -62 Q0 -70 23 -61', 1.7, .3), 2), (G('M-30 -47 Q0 -56 29 -47', 1.7, .3), 2), (G('M12 -84 L15 -72 L9 -64', 1.3, .5), 3)], planes=.5); sh = smooth(-34, 4, o.gy) * a; o.rgb = o.rgb * (1 - .42 * sh)[..., None]
    carve(o, b, dome(o, b, 22, 26, 2.5) + 5 * (o.bump(-62, 26, 22, 22) + o.bump(62, 26, 22, 22)), PALE, 101, cuts=[(G('M-14 20 Q0 29 14 20', 1.6, .3), 1.8), (G('M80 16 L68 24 L73 34 L64 40', 1.6, .7), 3.4)], planes=.45, line=1.15)
@part('noseHole', -24, -18, 48, 36)
def _(o): e = np.hypot(o.gx / 18, o.gy / 12) + o.noise(9) * .015; paint(o, smooth(1.22, 1., np.hypot(o.gx / 18, (o.gy - 1.8) / 12)), (198, 188, 164), .6); o.over(lerp(np.array((8, 7, 8.)), np.array((50, 43, 40.)), smooth(0, 13, o.gy)[..., None]), smooth(1.03, .97, e))
@part('noseShelf', -96, -8, 192, 44)
def _(o):
    G = o.groove; m = o.mask('M-88 3 L-84 0 L85 0 L88 4 L85 12 L60 13 L57 11 L22 13 L-30 12.5 L-34 14 L-84 12 Z', .5); shadow(o, m, 1, 8, 2.6, .7)
    carve(o, m, dome(o, m, 3, 4, .6), (168, 160, 140), 107, planes=.3, line=1.15, grain=.6); top = m * smooth(6.6, 5.2, o.gy + o.noise(7) * .7); sk = skin(o, 9); o.over(np.array((226, 219, 196.)) * (.6 + .4 * sk) * (1 + o.noise(20)[..., None] * .025), top * smooth(-.4, 1.3, o.gy)); paint(o, m * smooth(5.4, 6, o.gy) * smooth(7.8, 6.8, o.gy), (92, 84, 72), .55)
    for d in ('M-21 1 L-17 6 L-21 12', 'M44 1 L41 7 L45 11'): paint(o, G(d, 1.5, .4), INK, .9)
    hang(o, [(-88, 5), (-82, 1), (-62, .4)], 41, .42, .75, 1.6); hang(o, [(56, .4), (76, .6), (88, 5)], 43, .42, .7, 1.6)
# ---------------- the sneeze: the level's own green water (World 4's painted fall, turned green as wallWaterArt.ts does), going up
def water(x, y, w, h):
    a = np.asarray(Image.open(ROOT + '/src/assets/w4/falls.webp').convert('RGBA')).astype(np.float32)[y:y + h, x:x + w]; l = np.clip((a[..., :3] @ (.3, .59, .11)) / 255, 0, 1) ** 1.35; R = [(0, 12, 30, 25), (.3, 24, 62, 50), (.62, 62, 120, 88), (.82, 122, 174, 124), (1, 214, 236, 190)]
    return np.dstack([np.interp(l, [q[0] for q in R], [q[c] for q in R]) for c in (1, 2, 3)]).astype(np.float32), a[..., 3].astype(np.float32) / 255
def lay(o, rgb, a, x, y, w, h, keep=1.):
    mx, my = ((o.gx - x) / w * rgb.shape[1]).astype(np.float32), ((o.gy - y) / h * rgb.shape[0]).astype(np.float32); f = lambda i: cv2.remap(i.astype(np.float32), mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT); al = f(a); o.over(np.clip(f(rgb * a[..., None]) / np.maximum(al, .01)[..., None], 0, 255), np.clip(al, 0, 1) * keep)
@part('noseJet', -52, -326, 104, 332)
def _(o):
    c, a = water(172, 0, 233, 598); lay(o, c[::-1], a[::-1], -50, -296, 100, 300, smooth(-302, -270, o.gy)); o.a *= smooth(6, -10, o.gy)
    c, a = water(500, 622, 250, 185); lay(o, c, a * smooth(1, .72, np.mgrid[0:185, 0:250][0] / 185.) * np.hanning(250)[None, :].clip(.0, .35) / .35, -52, -325, 104, 77)
@part('noseBead', -9, -12, 18, 24)
def _(o): m = o.mask('M0 -9 Q8 3 0 9 Q-8 3 0 -9 Z'); paint(o, cv2.dilate(m, np.ones((5, 5))), (14, 40, 32)); o.over(lerp(np.array((62, 128, 94.)), np.array((168, 214, 164.)), smooth(7, -6, o.gy + o.gx)[..., None]), m); paint(o, smooth(1.2, .8, np.hypot((o.gx + 1.6) / 1.4, (o.gy - 3) / 2.8)), (232, 248, 222))
@part('noseCold', -13, -2, 26, 46)
def _(o):
    m = o.mask('M-4 0 L4 0 Q3 16 8 27 Q10 40 0 41 Q-10 40 -8 27 Q-3 16 -4 0 Z'); paint(o, cv2.dilate(m, np.ones((7, 7))), (14, 40, 32), .9); o.over(lerp(np.array((44, 104, 76.)), np.array((150, 202, 150.)), smooth(6, 36, o.gy + o.noise(6) * 2 - o.gx * .5)[..., None]), m); paint(o, m * smooth(2, 5, o.gx - (o.gy - 28) * .1) * smooth(16, 30, o.gy), (40, 96, 72), .6); paint(o, smooth(1.2, .7, np.hypot((o.gx + 3.2) / 1.9, (o.gy - 30) / 4.6)), (236, 250, 226)); paint(o, o.groove('M-1.5 4 Q-1.5 14 -3 21', 1.2), (190, 228, 184), .7)
# ---------------- the stones that climb with him
SHAPE = ['M-41 7 C-41 2 -37 0 -30 0 L30 0 C37 0 41 2 41 7 C43 24 34 36 17 36 L-17 36 C-34 36 -43 24 -41 7 Z', 'M-41 1 L-39 0 L40 0 L41 2 L41 17 L34 20 L32 27 L24 29 L21 35 L-39 35 L-41 33 Z', 'M-42 4 L-38 0 L38 0 L42 4 C43 13 39 19 31 21 C26 33 14 39 0 39 C-14 39 -26 33 -31 21 C-39 19 -43 13 -42 4 Z', 'M-42 0 L42 0 L40 12 L31 33 L13 35 L0 32 L-13 35 L-31 33 L-40 12 Z']
TINT = [(136, 133, 112), (150, 140, 122), (128, 134, 136), (146, 126, 113)]
def stone(k):
    @part(f'climb{k}', -50, -14, 100, 62)
    def _(o):
        G = o.groove; m = o.mask(SHAPE[k], .45); shadow(o, m, 3, 4.5, 2.2, .5); cuts = [[('M31 7 L26 14 L31 21', 1.2)], [('M-41 27 L-22 26', 1.2), ('M-30 6 L-31 13', 1.1)], [('M-37 7 L-32 13', 1.2), ('M-13 35 Q0 38 13 35', 1.)], [('M37 7 L31 15 L34 22', 1.3), ('M-36 9 L-32 18', 1.2)]][k]
        carve(o, m, dome(o, m, 10, 13, 1.6), TINT[k], 61 + k * 7, cuts=[(G(d, w, .3), 3) for d, w in cuts], planes=.55, line=1.15); sk = skin(o, 5 + k); edge = 6. + o.noise(16) * .5
        top = m * smooth(edge + .7, edge - .7, o.gy); o.over(lerp(np.array((248, 243, 224.)), np.clip(np.array(TINT[k], np.float32) * 1.6, 0, 240), .16) * (.75 + .25 * sk) * (1 + o.noise(14)[..., None] * .03), top * smooth(-.3, 1.4, o.gy)); paint(o, m * smooth(edge, edge + .6, o.gy) * smooth(edge + 2.6, edge + 1.2, o.gy), (60, 54, 48), .55)
        if k == 0: hang(o, [(-42, 8), (-39, 2), (-30, -2), (-11, -1)], 33, .5, .8, 2)
        if k == 2: hang(o, [(18, 0), (31, -1), (42, 3)], 59, .42, .7, 2)
        if k == 1: hang(o, [(-6, 0), (8, 0)], 61, .3, .6, 1.5)
    @part(f'hole{k}', -50, -14, 100, 62)
    def _(o):
        # (a hole in a thick wall: a ring of the wall's stone chipped by all its goings, the wall's own thickness lit on its sill and far side, and back in the dark the brow of who sleeps in there)
        m = o.mask(SHAPE[k], .5); rim = np.clip(cv2.GaussianBlur(m, (0, 0), 1.6 * S) * 2.4, 0, 1); paint(o, np.clip(cv2.GaussianBlur(rim, (0, 0), .7 * S) * 1.5, 0, 1), (20, 21, 20), .75); carve(o, rim * (1 - m), dome(o, rim, 3, 4, .8), (104, 103, 94), 87 + k, planes=.6, line=.8, grain=1.2, edge=1.6, soft=.6)
        back = m * np.clip(nd.shift(m, (-6 * S, -3.4 * S), order=1), 0, 1); o.over(lerp(np.array((52, 50, 46.)), np.array((142, 136, 120.)), smooth(16, 33, o.gy + o.noise(7) * 2)[..., None]) * (.8 + .2 * skin(o, 7)), m); paint(o, np.clip(cv2.GaussianBlur(back, (0, 0), .5 * S) * 1.5, 0, 1) * m, (9, 9, 10), .96)
        him = back * smooth(7, 10, o.gy - .005 * o.gx ** 2) * smooth(37, 31, np.abs(o.gx + 1.6)); o.over(lerp(np.array((58, 56, 52.)), np.array((26, 25, 25.)), smooth(8, 26, o.gy + o.noise(8) * 3)[..., None]) * (.7 + .3 * skin(o, 9 + k)), cv2.GaussianBlur(him, (0, 0), .5 * S)); paint(o, him * smooth(3.2, .6, np.abs(o.gy - .005 * o.gx ** 2 - 10)), (92, 90, 80), .55)
        if k == 0: hang(o, [(-42, 8), (-39, 2), (-30, -2), (-11, -1)], 33, .5, .7, 2)
for k in range(4): stone(k)
def small(k):
    @part(f'stoneEye{k}', -12, -12, 24, 24)
    def _(o):
        if not k: m = o.mask('M-10 1 C-9 -9 9 -9 10 1 C7 7 -7 7 -10 1 Z'); shadow(o, m, .4, 1, .8, .5); carve(o, m, dome(o, m, 5, 6, .8), (150, 144, 126), 71, planes=.2, line=.5, grain=.5); paint(o, o.groove('M-10 1.2 Q0 9.6 10 1.2', 2.9), INK); return
        shadow(o, smooth(10.6, 9.8, np.hypot(o.gx, o.gy)), .3, .8, .8, .6); eyeball(o, 0, 0, 7.4, 7.4, 2.1)
        if k == 1: up = smooth(9.7, 9.2, np.hypot(o.gx, o.gy)) * smooth(-.1, -.6, o.gy); carve(o, up, dome(o, up, 5, 5, .8), (150, 144, 126), 73, planes=.2, line=.9, grain=.5); paint(o, o.groove('M-9.6 -.3 L9.6 -.3', 2.7, taper=False), INK)
for k in range(3): small(k)
for n, d in (('calm', 'M-5 -.6 Q0 2.4 5 -.6'), ('cross', 'M-6.4 1.8 Q0 -2.9 6.4 1.8')):
    def f(o, d=d): g = o.groove(d, 1.9); paint(o, np.clip(nd.shift(g, (1 * S, .4 * S), order=1), 0, 1), (196, 188, 166), .6); paint(o, g, INK)
    part('stoneMouth' + n, -9, -7, 18, 16)(f)
@part('stoneMouthoh', -9, -7, 18, 16)
def _(o): paint(o, smooth(1.35, 1, np.hypot(o.gx / 3.8, (o.gy - .9) / 4.2)), (190, 182, 160), .6); paint(o, smooth(1.05, .92, np.hypot(o.gx / 3.7, o.gy / 4.1)), (17, 15, 15))
@part('frown', -30, -10, 60, 22)
def _(o):
    for d in (-1, 1): m = o.mask([[(x * d, y) for x, y in points('M3 5 L5 0 L26 -7 L28 -2 L6 7.5 Z')[0]]], .3); shadow(o, m, .6, 1.8, 1, .6); carve(o, m, dome(o, m, 4, 4, .6), (138, 116, 103), 71 + d, planes=.4, line=1., grain=.6)
def go(n): f, b = FN[n]; o = Sheet(*b, seed=sum(map(ord, n))); f(o); o.save(f'{OUT}/{n}.png'); return n
def run():
    from multiprocessing import Pool
    with Pool(4) as p: [print(n, end=' ', flush=True) for n in p.imap_unordered(go, [n for n in FN if not ONLY or n in ONLY])]
    json.dump({n: FN[n][1] for n in FN}, open(f'{OUT}/boxes.json', 'w'))
if __name__ == '__main__': run()
