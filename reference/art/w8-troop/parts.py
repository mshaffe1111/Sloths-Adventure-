"""python3 parts.py <repo>: (TROOP_IN as get.py leaves it, TROOP_OUT for its own stills) writes src/assets/w8/troop.webp + troop.json: 8-3's night monkeys and Pokey as the game bends them. Nothing made new.
Every part stands as she hangs: her feet up, her hands down. In the json x, y, w, h in the picture; ax, ay the px (in the picture's own) that stands on the joint; k px of the picture for one of the world. An arm, a tail are straight strips: the game lays them along a curve."""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import puppet as P
from puppet import Z, cut, night, smooth, SRC, HEADS, FORE, HAND, LEG, BODY, BELLY
A = os.environ['TROOP_IN'] + '/'; ROOT = sys.argv[1]; K = 2.5; parts = {}
def put(n, im, ax, ay, k=K):
    b = im.getbbox(); im = im.crop(b); parts[n] = (im, ax - b[0], ay - b[1], k)
def strip(im, sa, sb, long, wide, k=K, z=Z, over=0.0):
    """the piece turned so that sa -> sb runs straight down, `long` of the world from joint to joint, `wide` the world's px for one of the source's; `over`: so much more at each end"""
    W, H = int(60 * k), int((long + 2 * over) * k); sa, sb = np.array(sa, float) * z, np.array(sb, float) * z; u = sb - sa; L = np.hypot(*u); u /= L; v = np.array([-u[1], u[0]]); sy = L / (long * k); sx = z / (wide * k)
    M = np.array([[-v[0] * sx, u[0] * sy], [-v[1] * sx, u[1] * sy]]); t = sa - M @ np.array([W / 2, over * k]); return im.convert('RGBa').transform((W, H), Image.AFFINE, (M[0, 0], M[0, 1], t[0], M[1, 0], M[1, 1], t[1]), Image.BICUBIC).convert('RGBA'), W / 2, over * k
TAIL = 96  # her tail, px of the world
def tail(pale):
    """World 4's own tail, laid straight along its middle"""
    im = night(smooth(SRC['capStartled'], Z), pale); a = np.asarray(im.convert('RGBa')).astype(float); mid = np.array([(84, 109), (92, 107), (101, 102), (109, 93), (116, 83), (123, 74), (131, 69.5), (139, 70), (145, 76), (147.5, 84), (145, 91), (140, 96)], float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(mid, axis=0).T))]
    n, w = int(74 * K), int(17 * K); s = np.linspace(0, d[-1], n); fine = np.linspace(0, d[-1], 400); cx, cy = np.interp(fine, d, mid[:, 0]), np.interp(fine, d, mid[:, 1]); g = np.ones(41) / 41; pad = lambda q: np.convolve(np.pad(q, 20, mode='reflect', reflect_type='odd'), g, 'valid'); cx, cy = pad(cx), pad(cy); tx, ty = np.gradient(cx), np.gradient(cy); l = np.hypot(tx, ty)
    X = np.interp(s, fine, cx)[:, None] - np.interp(s, fine, ty / l)[:, None] * np.linspace(-9.5, 9.5, w); Y = np.interp(s, fine, cy)[:, None] + np.interp(s, fine, tx / l)[:, None] * np.linspace(-9.5, 9.5, w); xi, yi = np.clip((X * Z).astype(int), 0, a.shape[1] - 1), np.clip((Y * Z).astype(int), 0, a.shape[0] - 1)
    # (World 4's is a bare rope with a thick line round it. A night monkey's is long and full: the same painted fur, combed toward the tip, narrow at the root, fullest near its dark end)
    flat = a[yi, xi].copy(); fur = flat[int(n * .08):int(n * .7), int(w * .44):int(w * .6), :3]; LN, WD = int(TAIL * K), int(20 * K); o = 3; rng = np.random.default_rng(11 + bool(pale))
    base = np.asarray(Image.fromarray(fur.astype(np.uint8)).resize((WD * o, LN * o), Image.BICUBIC).filter(ImageFilter.GaussianBlur(9 * o))).astype(float); u = np.linspace(0, 1, LN * o); half = (3.6 + 4.4 * np.clip(u / .75, 0, 1) ** 1.3) * K * o; half *= np.sqrt(np.clip((.93 - u) / .13, 0, 1)); mx = WD * o / 2
    end = int(.93 * len(u)); inn, out = Image.new('L', (WD * o, LN * o), 0), Image.new('L', (WD * o, LN * o), 0); di, do = ImageDraw.Draw(inn), ImageDraw.Draw(out); edge = lambda q, more: [(mx - half[y] - more, y) for y in range(0, end, 6)] + [(mx + half[y] + more, y) for y in range(end - 1, -1, -6)]
    di.polygon(edge(half, 0), fill=255); do.polygon(edge(half, 1.1 * o), fill=255)
    for y in np.arange(.05, .925, .013):  # (tufts at both sides, lying toward the tip)
        for e in (-1, 1):
            r, l = int(y * len(u)), rng.uniform(9, 19) * o * .8; x0 = mx + e * (half[r] - 2.5 * o); x1 = mx + e * (half[r] + rng.uniform(1.2, 3.4) * o); y1 = min(len(u) - 3, r + l); do.polygon([(x0, r - 5 * o), (x0, r + 6 * o), (x1 + e * o, y1 + o)], fill=255); di.polygon([(x0, r - 4 * o), (x0, r + 5 * o), (x1, y1)], fill=255)
    ink = Image.new('L', inn.size, 0); hi = Image.new('L', inn.size, 0); dk, dh = ImageDraw.Draw(ink), ImageDraw.Draw(hi)
    for _ in range(260):  # (the comb: hairs dark and light, no two alike)
        y = rng.uniform(.0, .92); r = int(y * len(u)); f = rng.uniform(-.85, .85); x = mx + f * half[r]; l = rng.uniform(8, 20) * o; (dk if rng.random() < .55 else dh).line([(x, r), (x + f * 3 * o, r + l)], fill=int(rng.uniform(40, 120)), width=int(rng.uniform(1, 2.4) * o * .6) or 1)
    ink, hi = [np.asarray(q.filter(ImageFilter.GaussianBlur(.5 * o))).astype(float)[..., None] / 255 for q in (ink, hi)]; side = np.clip(np.abs(np.arange(WD * o) - mx)[None, :] / np.maximum(half[:, None], 1), 0, 1)[..., None]; tip = np.clip((u - .62) / .3, 0, 1)[:, None, None]
    col = base * 1.16 * (1 - .30 * side ** 2) * (1 - .42 * tip); col = col * (1 - .45 * ink) + (col * 1.35 + 14) * hi * .55 - col * hi * .55 * 1.0 + 0; line = np.array([30, 26, 42.]) if not pale else np.array([52, 48, 66.]); ii = np.asarray(inn).astype(float)[..., None] / 255
    q = np.dstack([np.clip(col * ii + line * (1 - ii), 0, 255), np.asarray(out).astype(float)]).astype(np.uint8); return Image.fromarray(q, 'RGBA').convert('RGBa').resize((WD, LN), Image.LANCZOS).convert('RGBA')
def eyes_of(head):
    src, poly, eyes, mid = HEADS[head]; (ax, ay), (bx, by) = [(-(ex - mid[0]) * .76, -(ey - mid[1]) * .76) for ex, ey in eyes]; l = math.hypot(ax - bx, ay - by); ux, uy = (ax - bx) / l, (ay - by) / l; mx, my = (ax + bx) / 2 * .5, (ay + by) / 2
    return [(mx + ux * 11.1, my + uy * 11.1), (mx - ux * 11.1, my - uy * 11.1)]  # (a hand's breadth of face between them: each lies in a socket of its own)
R0 = 10.4  # her eye (px of the world)
def head(name, pale):
    """her head, upside down, two holes in it for the eyes that lie behind: a dark painted rim, the socket's shade round it, and her own fur a little over the edge, most on the brow's side (down)"""
    src, poly, _, mid = HEADS[name]; h = cut(src, poly, pale); N = int(90 * K); k = .76 * K / Z; c = h.convert('RGBa').transform((N, N), Image.AFFINE, (-1 / k, 0, mid[0] * Z + N / 2 / k, 0, -1 / k, mid[1] * Z + N / 2 / k), Image.BICUBIC).convert('RGBA'); a = np.asarray(c).astype(float); yy, xx = np.mgrid[0:N, 0:N]; rng = np.random.default_rng(7)
    fur = np.array([116, 108, 136.]) if not pale else np.array([186, 184, 200.]); skin = np.array([238, 214, 196.]) if not pale else np.array([242, 226, 214.])
    hole = np.zeros((N, N)); shade = np.zeros((N, N)); rim = np.zeros((N, N)); cover = np.zeros((N, N))
    for ex, ey in eyes_of(name):
        x, y = (xx - N / 2) / K - ex, (yy - N / 2) / K - ey; d = np.hypot(x, y); an = np.arctan2(y, x); brow = np.clip(np.sin(an), 0, 1)  # (1: the brow's side, down)
        # the edge: tufts, finer under, longer on the brow; and the lid lies a little over the eye there
        w = sum(np.sin(an * f + p) * s for f, p, s in zip((9, 15, 23, 31), rng.uniform(0, 6, 4), (.16, .2, .2, .14))); r = R0 * .93 + w * (.45 + .8 * brow) - brow ** 2 * 2.3
        q = np.clip((r - d) * K * .9 + .5, 0, 1); hole = np.maximum(hole, q); rim = np.maximum(rim, np.clip(1.5 - np.abs(d - r - .7) / (.8 + .45 * brow), 0, 1)); shade = np.maximum(shade, np.exp(-((d - r) / (3.2 + 1.5 * brow)) ** 2) * (d > r) * (.34 + .22 * brow)); cover = np.maximum(cover, np.clip((R0 + 1.7 - d) * K, 0, 1))
    al = np.maximum(a[..., 3], cover * 255); col = np.where((a[..., 3:4] > 40), a[..., :3], skin)
    # (the old small eyes of the day monkey under the holes' edge: painted out with her own face)
    near = np.zeros((N, N)); 
    for ex, ey in eyes_of(name): near = np.maximum(near, np.clip((R0 + 3.2 - np.hypot((xx - N / 2) / K - ex, (yy - N / 2) / K - ey)) / 2.2, 0, 1))
    inside = (a[..., 3] > 40)[..., None]; col = np.where(inside, col * (1 - near[..., None]) + skin * near[..., None], col); col *= (1 - shade)[..., None]; ink = np.array([40, 26, 34.]); col = col * (1 - rim[..., None] * .92) + ink * rim[..., None] * .92
    return Image.fromarray(np.dstack([np.clip(col, 0, 255), al * (1 - hole)]).astype(np.uint8), 'RGBA'), N / 2, N / 2
def iris(pale, n=int(2 * (R0 + 1.2) * K)):
    yy, xx = np.mgrid[0:n, 0:n]; x, y = (xx - n / 2 + .5) / (n / 2), (yy - n / 2 + .5) / (n / 2); d = np.hypot(x, y); an = np.arctan2(y, x); deep = np.array([176, 70, 10.]) if not pale else np.array([58, 108, 22.]); hi = np.array([255, 178, 58.]) if not pale else np.array([186, 230, 90.])
    g = np.clip(1.08 - .72 * d ** 1.6, 0, 1) * np.clip(.96 - .16 * y, 0, 1.15); g *= 1 + .07 * np.sin(an * 21 + 2 * np.sin(an * 5)) * np.clip((d - .3) * 3, 0, 1); g = np.clip(g, 0, 1)[..., None]; col = deep * (1 - g) + hi * g; col *= (1 - .55 * np.clip((d - .78) / .22, 0, 1))[..., None]; return Image.fromarray(np.dstack([np.clip(col, 0, 255), np.clip((1 - d) * n / 2, 0, 1) * 255]).astype(np.uint8), 'RGBA')
def pupil(n=int(16 * K)):
    yy, xx = np.mgrid[0:n, 0:n]; d = np.hypot(xx - n / 2 + .5, yy - n / 2 + .5) / (n / 2); return Image.fromarray(np.dstack([np.full((n, n), 24), np.full((n, n), 14), np.full((n, n), 26), np.clip((1 - d) / .16, 0, 1) * 255]).astype(np.uint8), 'RGBA')
def lidshade(n=int(2 * (R0 + 1.2) * K)):
    """the lid's shadow on the ball, from the brow's side"""
    yy, xx = np.mgrid[0:n, 0:n]; x, y = (xx - n / 2 + .5) / (n / 2), (yy - n / 2 + .5) / (n / 2); d = np.hypot(x, y); s = np.clip((y + .12 + .25 * x * x) / .75, 0, 1) ** 1.3 * .74 + np.clip((d - .8) / .2, 0, 1) * .35; return Image.fromarray(np.dstack([np.full((n, n), 30), np.full((n, n), 12), np.full((n, n), 34), np.clip(s, 0, .85) * np.clip((1 - d) * n / 2, 0, 1) * 255]).astype(np.uint8), 'RGBA')
def lid(pale, n=int(2 * (R0 + 1.2) * K)):
    """her eyelid, shut: the skin of the face, rounder and darker toward the brow (down: she hangs), two creases, and at its far edge the lashes, a dark soft line that sags a little"""
    yy, xx = np.mgrid[0:n, 0:n]; c = (n - 1) / 2; u, v = (xx - c) / c, (yy - c) / c; r = np.hypot(u, v); skin = np.array([226, 196, 180.]) if not pale else np.array([228, 210, 200.]); fur = np.array([128, 112, 130.]) if not pale else np.array([186, 180, 196.]); ink = np.array([44, 32, 46.])
    brow = np.clip((v + .15) / 1.05, 0, 1)[..., None] ** 1.3; col = skin * (1 - .72 * brow) + fur * .72 * brow; col *= (1 - .22 * np.clip(r - .45, 0, 1) ** 1.2 * 1.8)[..., None]; col += (22 * np.exp(-((u + .25) ** 2 + (v + .12) ** 2) / .10))[..., None]
    for at, dark in ((.18, .20), (.46, .16)): col *= (1 - dark * np.exp(-((v - at + .22 * u ** 2) / .045) ** 2) * np.clip(1.1 - np.abs(u) * 1.25, 0, 1))[..., None]
    line = -.60 + .34 * u ** 2; q = np.clip(1 - np.abs(v - line) / (.115 * (1 - .45 * np.abs(u))), 0, 1)[..., None] ** .6; lash = np.zeros((n, n))
    im = Image.new('L', (n * 4, n * 4), 0); d = ImageDraw.Draw(im)
    for x in (-.74, -.5, -.22, .08, .36, .62): y = -.60 + .34 * x * x; X, Y = (x * c + c) * 4, (y * c + c) * 4; d.line([(X, Y), (X + x * 9 * K / 2.5, Y - 7.5 * K / 2.5 * 1.6)], fill=230, width=int(2.4 * K / 2.5 * 1.6))
    lash = np.asarray(im.resize((n, n), Image.LANCZOS)).astype(float)[..., None] / 255; w = np.maximum(q * .95, lash * .9); below = np.clip((line - v) / .08, 0, 1)[..., None]; col = col * (1 - .20 * below); col = col * (1 - w) + ink * w
    a = np.clip((1 - r) * c / 1.3, 0, 1) * 255; return Image.fromarray(np.dstack([np.clip(col, 0, 255), a]).astype(np.uint8), 'RGBA')
def glint(n=int(6 * K)):
    yy, xx = np.mgrid[0:n, 0:n]; d = np.hypot(xx - n / 2 + .5, yy - n / 2 + .5) / (n / 2); return Image.fromarray(np.dstack([np.full((n, n), 255), np.full((n, n), 250), np.full((n, n), 236), np.clip((1 - d) / .3, 0, 1) * 250]).astype(np.uint8), 'RGBA')
def body(pale):
    c = Image.new('RGBA', (int(80 * K), int(90 * K)), (0, 0, 0, 0)); o = lambda x, y: (40 * K + x * K, 8 * K + y * K)
    P.seg(c, cut(*BODY, pale), (64, 112), (66, 68), o(0, 17), o(0, 66), 1.02); P.seg(c, cut(*BELLY, pale), (56, 104), (53, 62), o(0, 26), o(0, 66), .95); return c, 40 * K, 8 * K
for pale, s in ((False, ''), (True, 'P')):
    b, x, y = body(pale); put('body' + s, b, x, y)
    im, x, y = strip(cut(FORE[0], FORE[1], pale), FORE[2], FORE[3], 88, .62, over=5); put('arm' + s, im, x, y)
    im, x, y = strip(cut(HAND[0], HAND[1], pale), HAND[2], HAND[3], 17, .62, over=6); put('hand' + s, im, x, y)
    im, x, y = strip(cut(LEG[0], LEG[1], pale), LEG[3], LEG[2], 42, .8, over=8); put('leg' + s, im, x, y)
    t = tail(pale); put('tail' + s, t, t.width / 2, 0)
    for n in ('calm', 'joy') + (('giggle', 'helpless') if pale else ()): 
        # (each face with its eyes in it already, but for the pupils, which look; `shut`: asleep, or in a blink; `old`: the lids a third down)
        for name, down in ((n, 0),) + (((('shut', 1), ('old', .34))) if n == 'calm' else ()):
            im, x, y = head(n, pale); under = Image.new('RGBA', im.size, (0, 0, 0, 0)); ball, l = iris(pale), lid(pale); sh = lidshade()
            for ex, ey in eyes_of(n):
                at = (round(x + ex * K - ball.width / 2), round(y + ey * K - ball.height / 2)); under.alpha_composite(ball, at); under.alpha_composite(sh, at)
                if down: h = max(1, round(l.height * down)); q = l.resize((l.width, h), Image.LANCZOS); under.alpha_composite(q, (at[0], at[1] + l.height - h))
            under.alpha_composite(im); put(name + s, under, x, y)
# the old one, sitting: World 4's sitting monkey without the arm it points with, its shouting face changed for the quiet one; a grey beard out of World 4's own tuft of hair
for s, sit in [(s, cut('capScreech', [(33, 69), (46, 70.5), (60, 70), (69, 71), (76, 76), (80, 90), (100, 86), (104, 104), (112, 114), (112, 126), (0, 126), (-2, 92), (12, 74), (24, 68)], s == 'P')) for s in ('', 'P')]: sk = .74; put('sit' + s, sit.convert('RGBa').resize((int(sit.width * sk * K / Z), int(sit.height * sk * K / Z)), Image.LANCZOS).convert('RGBA'), 54 * sk * K, 124 * sk * K)
b = cut('capStartled', [(56, 9), (62, 0), (68, -1), (80, 1), (84, 10), (78, 15), (62, 15)], True); b = b.crop((54 * Z, 0, 88 * Z, 16 * Z)).transpose(Image.FLIP_TOP_BOTTOM); b = b.resize((int(b.width * .62 * K / Z), int(b.height * .95 * K / Z)), Image.LANCZOS); put('beard', b, b.width / 2, 2)
im = pupil(); g_ = glint(); im.alpha_composite(g_, (round(im.width * (.5 - .26)) - g_.width // 2, round(im.height * (.5 - .32)) - g_.height // 2)); put('pupil', im, im.width / 2, im.height / 2)
# POKEY, held: the hanging picture of November, its fingers back at the hand they were cut from (a vine lay between); head, arms and the rest apart
H = Image.open(A + 'hd.png').convert('RGBA'); hk = .24; Q = 4
def hcut(poly, im=H):
    m = Image.new('L', (im.width * Q, im.height * Q), 0); ImageDraw.Draw(m).polygon([(x * Q, y * Q) for x, y in poly], fill=255); m = m.filter(ImageFilter.GaussianBlur(Q * .4)); s = smooth(im, Q); s.putalpha(ImageChops.multiply(s.split()[3], m)); return s
F = Image.new('RGBA', (H.width, H.height), (0, 0, 0, 0)); F.alpha_composite(H.crop((44, 0, 140, 190)), (44, 0)); F.alpha_composite(H.crop((0, 0, 31, 50)), (21, 3))
im, x, y = strip(hcut([(20, 0), (56, 0), (62, 34), (72, 56), (102, 96), (134, 139), (140, 160), (120, 182), (112, 182), (60, 120), (46, 96), (44, 50), (20, 50)], F), (121, 158), (52, 22), 35, hk, z=Q, over=5); put('hisArm', im, x, y)
def plain(poly, n, ax, ay): im = hcut(poly); w, h = int(im.width * hk * K / Q), int(im.height * hk * K / Q); put(n, im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'), ax * hk * K, ay * hk * K)
plain([(108, 150), (133, 141), (160, 132), (205, 132), (212, 150), (212, 180), (222, 230), (216, 300), (205, 330), (206, 385), (100, 385), (98, 330), (92, 262), (94, 220), (106, 196), (110, 178)], 'hisBody', 165, 12)
plain([(98, 104), (98, 78), (108, 56), (130, 42), (150, 36), (164, 24), (190, 26), (200, 44), (208, 58), (216, 77), (234, 80), (234, 100), (230, 114), (222, 128), (208, 139), (196, 144), (170, 146), (146, 144), (134, 141), (120, 124)], 'hisHead', 165, 12)
# the wood: a bough's log, the bank, the mossy bough, ART-W6's crowns (those without strands)
kit = Image.open(A + 'kit.webp').convert('RGBA'); put('log', kit.crop((848, 612, 1428, 816)), 0, 60, 1.1); bank = np.asarray(kit.crop((0, 622, 560, 866))).astype(float).copy(); bk = np.clip((np.arange(bank.shape[0]) - 96) / (bank.shape[0] - 104), 0, 1)[:, None, None]; bk = bk * bk * (3 - 2 * bk); bank[..., :3] = bank[..., :3] * (1 - bk) + np.array([11, 21, 38.]) * bk; put('bank', Image.fromarray(bank.astype(np.uint8), 'RGBA'), 0, 32, 1.0); 
# the bough of one alone: no twig (nothing thin hangs in the air), a short thick log of the same wood, its own two ends brought together
lg = kit.crop((848, 612, 1428, 816)); W_ = 300; lf = np.asarray(lg.crop((0, 0, 170, 204)).convert('RGBa')).astype(float); rt = np.asarray(lg.crop((580 - 170, 0, 580, 204)).convert('RGBa')).astype(float); st = np.zeros((204, W_, 4)); st[:, :150] = lf[:, :150]; st[:, 150:] = rt[:, 20:]
for i in range(40): q = i / 39; q = q * q * (3 - 2 * q); st[:, 130 + i] = lf[:, 130 + i] * (1 - q) + rt[:, i] * q
put('bough', Image.fromarray(st.astype(np.uint8), 'RGBa').convert('RGBA'), W_ / 2, 60, 1.9)
CR = Image.open(A + 'crowns.webp').convert('RGBA'); CJ = json.load(open(A + 'crowns.json'))['crowns']
for n in ('ceiba', 'mangrove', 'fig', 'bush'): b = CJ[n]['box']; c = CR.crop((b[0], b[1], b[0] + b[2], b[1] + b[3])); put('crown_' + n, c, b[2] / 2, 0, 1.6); q = c.resize((b[2] // 2, b[3] // 2), Image.LANCZOS); r_, g_, b_, a_ = q.split(); put('far_' + n, Image.merge('RGBA', (r_.point(lambda v: int(v * .42)), g_.point(lambda v: int(v * .46)), b_.point(lambda v: int(v * .56)), a_)), b[2] / 4, 0, .8)
# a pair of eyes in the dark, and nothing of her but the fur close round them (upright: turned half round)
N = int(90 * K); yy, xx = np.mgrid[0:N, 0:N]; near = np.zeros((N, N))
for ex, ey in eyes_of('calm'): near = np.maximum(near, np.clip((R0 + 6.5 - np.hypot((xx - N / 2) / K - ex, (yy - N / 2) / K - ey)) / 5.5, 0, 1))
gz = Image.fromarray(np.dstack([np.full((N, N), v) for v in (24, 26, 44)] + [near ** 1.4 * 235]).astype(np.uint8), 'RGBA'); ball = iris(False); sh = lidshade()
for ex, ey in eyes_of('calm'): at = (round(N / 2 + ex * K - ball.width / 2), round(N / 2 + ey * K - ball.height / 2)); gz.alpha_composite(ball, at); gz.alpha_composite(sh, at)
put('gaze', gz.transpose(Image.ROTATE_180), N / 2, N / 2)
# nobody's log looks the same (the lead): a mossy blue one out of the kit's post and its great trunk laid down, the roost's own mossy one; and for one alone the post, and the red stump with its branch
def join(ims, over):
    h = ims[0].height; w = sum(i.width for i in ims) - over * (len(ims) - 1); o = np.zeros((h, w, 4)); x = 0
    for n, i in enumerate(ims):
        a = np.asarray(i.convert('RGBa')).astype(float); r = np.ones(i.width)
        if n: r[:over] = np.linspace(0, 1, over)
        if n < len(ims) - 1: r[-over:] = np.linspace(1, 0, over)
        o[:, x:x + i.width] += a * r[None, :, None]; x += i.width - over
    return Image.fromarray(np.clip(o, 0, 255).astype(np.uint8), 'RGBa').convert('RGBA')
post = kit.crop((1190, 0, 1392, 382)).rotate(-90, expand=True); post = post.crop(post.getbbox()); mid = kit.crop((198, 0, 462, 520)).rotate(-90, expand=True); mid = mid.crop((4, 2, 516, 262)).resize((390, post.height), Image.LANCZOS)
long = join([post.crop((0, 0, 130, post.height)), mid, mid.transpose(Image.FLIP_LEFT_RIGHT), post.crop((post.width - 170, 0, post.width, post.height))], 36); lk = .62; put('logC', long.resize((int(long.width * lk), int(long.height * lk)), Image.LANCZOS), 0, 9 * lk, 2.35 * lk)
put('logB', Image.open(A + 'roost.webp').convert('RGBA').crop((0, 0, 482, 150)), 0, 42, 1.2)
pk = .8; put('boughB', post.resize((int(post.width * pk), int(post.height * pk)), Image.LANCZOS), post.width * pk / 2, 9 * pk, 2.6 * pk)
stump = kit.crop((1392, 0, 1740, 346)).rotate(-90, expand=True); b_ = stump.getbbox(); stump = stump.crop(b_); put('boughC', stump.resize((int(stump.width * pk), int(stump.height * pk)), Image.LANCZOS), stump.width * pk / 2, 32 * pk, 2.35 * pk)
# a trunk of the way in, gone dark: what stands behind him is no way up
rt = np.asarray(kit.crop((140, 0, 518, 605))).astype(float).copy()
for row in rt[:480]:  # only what hangs together with its middle: a sliver of the kit's next piece lay beside it, and the trunk repeats it up into the sky
    on = row[:, 3] > 20; r = l = 189
    while r < len(on) and on[r]: r += 1
    while l >= 0 and on[l]: l -= 1
    row[r:, 3] = 0; row[:l + 1, 3] = 0
rt[..., :3] = rt[..., :3] * .42 + np.array([14, 26, 48.]) * .42; put('root', Image.fromarray(rt.astype(np.uint8), 'RGBA'), 189, 600, 1.15)
put('jar', Image.open(A + 'lantern.webp').convert('RGBA').crop((0, 0, 63, 110)), 31.5, 66, 1.6)
mt = Image.open(A + 'lantern.webp').convert('RGBA').crop((133, 0, 299, 96)); al = Image.new('L', (206, 136), 0); al.paste(mt.split()[3], (20, 20)); al = al.filter(ImageFilter.GaussianBlur(3.2)); sd = Image.new('RGBA', al.size, (7, 14, 32, 0)); sd.putalpha(al); put('shadow', sd, 103, 68, 1.0)
# the sheet
order = sorted(parts, key=lambda n: -parts[n][0].height); W = 1536; x = y = row = 0; at = {}
for n in order:
    im = parts[n][0]
    if x + im.width + 2 > W: x = 0; y += row + 2; row = 0
    at[n] = (x, y); x += im.width + 2; row = max(row, im.height)
S = Image.new('RGBA', (W, y + row), (0, 0, 0, 0))
for n in order: S.paste(parts[n][0], at[n])
out = {n: [*at[n], parts[n][0].width, parts[n][0].height, round(parts[n][1], 1), round(parts[n][2], 1), parts[n][3]] for n in sorted(parts)}; out['eyes'] = {n: [[round(a, 2), round(b, 2)] for a, b in eyes_of(n)] for n in ('calm', 'joy', 'giggle', 'helpless')}
S.save(ROOT + '/src/assets/w8/troop.webp', quality=90, method=6, alpha_quality=95); open(ROOT + '/src/assets/w8/troop.json', 'w').write(json.dumps(out, separators=(',', ':'))); print(S.size, os.path.getsize(ROOT + '/src/assets/w8/troop.webp') // 1024, 'KB')
# the night: World 8's far picture without its moon, and the moon by itself (moon.py)
import moon
Image.open(os.environ['TROOP_OUT'] + '/far-no-moon.png').save(ROOT + '/src/assets/w8/troop-far.webp', quality=84, method=6); Image.open(os.environ['TROOP_OUT'] + '/far-land.png').save(ROOT + '/src/assets/w8/troop-land.webp', quality=84, method=6, alpha_quality=90); Image.open(os.environ['TROOP_OUT'] + '/moon-piece.png').save(ROOT + '/src/assets/w8/troop-moon.webp', quality=86, method=6, alpha_quality=90); print([os.path.getsize(ROOT + f'/src/assets/w8/troop-{n}.webp') // 1024 for n in ('far', 'land', 'moon')], 'KB')
bg = Image.new('RGBA', S.size, (66, 98, 146, 255)); bg.alpha_composite(S); bg.convert('RGB').save(os.environ['TROOP_OUT'] + '/sheet-parts.jpg', quality=90)
