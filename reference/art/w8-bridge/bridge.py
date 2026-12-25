"""8-9's BRIDGE (ART-W6, 12-25), $0, nothing generated: Pokey hangs from the night flower by both paws and does the splits over the hole, a foot on each bank; the flower; its stem; the moss pillow.
  him      his own climbing pictures (hero-climb2.webp: the body with both arms up, and a leg as it hangs), his eye in three states
  flower   painted here, petal by petal; stem too;  pillow: a cushion of the moss we own (hf678), turned to the slate hour
  python3 reference/art/w8-bridge/bridge.py <out dir>      (from the repo's root)      3 dots for one px of the world"""
import sys, math, json
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
out = sys.argv[1]; K = 3; INK = np.array((74, 42, 28.)); parts = {}
def mask(shape, pts, soft=.8): m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.int32(np.array(pts, float) * 16)], 255, cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., soft)
def stroke(shape, pts, wide, soft=.5): m = np.zeros(shape, np.uint8); cv2.polylines(m, [np.int32(np.array(pts, float) * 16)], False, 255, wide, cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., soft)
def brown(a): v = a[..., :3].max(-1); t = np.clip((95 - v) / 70, 0, 1)[..., None]; a[..., :3] = a[..., :3] * (1 - t) + INK * t; return a
def size(a, w, h):
    p = a.astype(np.float32).copy(); p[..., :3] *= p[..., 3:] / 255; p = cv2.resize(p, (max(1, round(w)), max(1, round(h))), interpolation=cv2.INTER_AREA if w < a.shape[1] else cv2.INTER_CUBIC); p = np.clip(p, 0, 255); p[..., :3] = np.clip(p[..., :3] / np.maximum(p[..., 3:] / 255, 1e-2), 0, 255); return p
def keep(name, a, left, top):
    """left, top: where its corner lies, px of the world from its own point"""
    al = a[..., 3] > 3; y, x = np.where(al); y0, y1, x0, x1 = max(0, y.min() - 1), y.max() + 2, max(0, x.min() - 1), x.max() + 2; b = a[y0:y1, x0:x1]; parts[name] = (b, round(left + x0 / K, 2), round(top + y0 / K, 2))
sheet = np.asarray(Image.open('src/assets/hero/hero-climb2.webp').convert('RGBA')).astype(float)

# --- HIM: the frame with both paws up (its corner 358, 0), without its legs; its scale: his head's top where Dot sleeps on it, his seat 16 over the road
U = .272; f = brown(sheet[0:339, 350:690].copy()); H = f.shape[:2]
legs = mask(H, [(94, 262), (108, 270), (122, 268), (138, 266), (152, 272), (168, 276), (186, 274), (200, 264), (214, 246), (224, 226), (340, 226), (340, 339), (60, 339), (60, 262)], .6)
f[..., 3] *= 1 - legs; lab, n = nd.label(f[..., 3] > 20); f[..., 3] *= nd.binary_dilation(lab == 1 + int(np.argmax(nd.sum(np.ones(H), lab, range(1, n + 1)))), iterations=2)   # (the neighbour frames' claws go)
EYE = (182, 100)
def face(a, how):
    if how == 'open': return a
    # (his lid: the dark patch round the eye closes over it; shut, a bow of lashes; half, a heavy lid and the lower half of the eye)
    yy, xx = np.mgrid[0:H[0], 0:H[1]]; ex, ey = EYE; r = np.hypot((xx - ex) / 14.5, (yy - ey) / 16.5); dark = np.array((92, 46, 30.)); e = np.clip((1 - r) * 8, 0, 1)
    if how == 'half': e = e * np.clip((ey + 2.5 - yy + (xx - ex) * .12) / 1.5, 0, 1)
    a[..., :3] = a[..., :3] * (1 - e[..., None]) + dark * e[..., None]; pts = [(ex - 11, ey + 1), (ex - 6, ey + 6), (ex, ey + 8), (ex + 6, ey + 6), (ex + 11, ey + 1)] if how == 'shut' else [(ex - 13, ey + .5), (ex, ey + 3), (ex + 13, ey + 4)]
    l = stroke(H, pts, 3)[..., None]; a[..., :3] = a[..., :3] * (1 - l) + np.array((40, 20, 14.)) * l; return a
CX, SEAT = 162, 268   # (the middle between his paws; where his legs begin)
for n in ('open', 'half', 'shut'): a = face(f.copy(), n); k = U * K; keep('him-' + n, size(a, H[1] * k, H[0] * k), -CX * U, -SEAT * U - 13)

# --- A LEG, lying: the hanging leg of the last frame, turned with its foot to the right. Its thigh and its foot stay as they are, the plain piece between them is as long as the hole asks
g = brown(sheet[0:385, 1310:1637].copy()); m = mask(g.shape[:2], [(97, 262), (100, 262), (155, 285), (153, 300), (147, 322), (140, 350), (140, 385), (92, 385), (92, 262)], .6); g[..., 3] *= m; leg = np.rot90(g[262:385, 90:160], 1); leg = leg[:, :].copy()
# (long as he makes it: 132 px. A full thigh, a knee, a thinner shin; fur that stands out under it; light along its top)
leg = size(leg, leg.shape[1] * .33 * K * 4, leg.shape[0] * .36 * K * 4); Q = 4 * K; L = 132; HL = 26; yy, xx = np.mgrid[0:HL * Q, 0:L * Q].astype(np.float32) / Q; have = leg.shape[1] / Q; th, ft = 6, 16; sx = np.where(xx < th, xx, np.where(xx > L - ft, have - (L - xx), th + (xx - th) / (L - ft - th) * (have - ft - th - 5)))
q = xx / L; thick = 1.0 + .20 * np.exp(-(q / .22) ** 2) + .26 * np.exp(-((q - .5) / .085) ** 2) - .16 * np.exp(-((q - .76) / .13) ** 2)
col = leg[:, :, 3]; cen = np.array([np.average(np.arange(leg.shape[0]), weights=col[:, i] + 1e-3) for i in range(leg.shape[1])]); half = np.maximum(1, (col > 128).sum(0) / 2.); full = np.median(half[int(have * .3 * Q):int(have * .55 * Q)]); cen, half = nd.gaussian_filter1d(cen, 9), nd.gaussian_filter1d(half, 9); ix = np.clip(sx * Q, 0, leg.shape[1] - 1).astype(int); foot = np.clip((xx - (L - ft - 8)) / 12, 0, 1); want = (full * thick) * (1 - foot) + half[ix] * foot * 1.18
p = leg.astype(np.float32).copy(); p[..., :3] *= p[..., 3:] / 255; l = cv2.remap(p, (sx * Q).astype(np.float32), (cen[ix] + (yy - HL / 2) * Q * half[ix] / want).astype(np.float32), cv2.INTER_LINEAR, borderValue=0); l[..., :3] /= np.maximum(l[..., 3:] / 255, 1e-2)
v = (yy - HL / 2) * Q / want; ins = np.clip((l[..., 3] - 200) / 55, 0, 1); lit = ins * (1 - foot); l[..., :3] *= (1 + lit * (.13 * np.exp(-((v + .55) / .22) ** 2) - .05 * np.exp(-((v - .1) / .3) ** 2)))[..., None]
ink = np.array((82, 44, 28.)); rng = np.random.default_rng(3); S_ = l.shape[:2]
def lay(c, k): k = np.clip(k, 0, 1)[..., None]; A = l[..., 3:] / 255 * (1 - k) + k; l[..., :3] = np.where(A > 1e-3, (l[..., :3] * l[..., 3:] / 255 * (1 - k) + np.asarray(c) * k) / np.maximum(A, 1e-3), 0); l[..., 3:] = A * 255
for x in np.r_[14:112:7.2] + rng.uniform(-2.4, 2.4, 14):   # (the fur's edge under it, as on his arms: small, close, swept to his foot, larger under thigh and calf)
    i = int(x * Q); big = .75 + .45 * math.exp(-((x - 32) / 13) ** 2) + .35 * math.exp(-((x - 88) / 12) ** 2); y = HL / 2 + want[0, i] / Q * .94; w_, d_ = 3.3 * big, rng.uniform(1.5, 2.1) * big; t = np.array([(x - w_, y - .8), (x - w_ * .1, y + d_ * .35), (x + w_ * .9, y + d_), (x + w_ * .45, y - .2), (x + w_, y - 1)]) * Q; lay(l[int(y * Q) - 26, i, :3], mask(S_, t, 1.)); lay(ink, stroke(S_, t[:4], round(1.0 * Q), 1.))
kn = np.exp(-(((xx - L * .5) / 7) ** 2 + ((yy - HL / 2 + 2) / 4.5) ** 2)) * lit; l[..., :3] *= (1 + .10 * kn)[..., None]   # (his knee: a soft round light, no line: lines across it read as a log)
l[..., :3] = np.clip(l[..., :3] * (1 + (np.array((1.14, 1.12, .93)) - 1) * (ins * np.clip((l[..., 0] - 105) / 40, 0, 1) * (1 - np.clip((l[..., 2] - 130) / 40, 0, 1)))[..., None]), 0, 255)   # (the warmer brown of his body)
keep('leg', size(l, L * K, HL * K), 0, -HL / 2)

# --- THE NIGHT FLOWER, head down: 0, 0 its cup
def petals(name, spread, long, wide, sky):
    Z = 4 * K; W, HH = 110, 84; img = np.zeros((HH * Z, W * Z, 4)); o = np.array((W / 2, 18))
    def one(ang, l, w, far, curl):
        N, M = 64, 40; t = np.linspace(0, 1, N + 1); half = w * np.sin(math.pi * np.clip(t, 0, 1) ** .80) ** .8 * (1 - .12 * t) + 2.6 * (1 - t) ** 2; a = ang + curl * t ** 2.2; dx, dy = np.sin(a), np.cos(a); c = np.c_[np.r_[0, np.cumsum((dx[1:] + dx[:-1]) / 2)] * l / N, np.r_[0, np.cumsum((dy[1:] + dy[:-1]) / 2)] * l / N]; n = np.c_[dy, -dx]; s = np.linspace(-1, 1, M + 1)
        P = o + c[:, None] + n[:, None] * (half[:, None] * s[None])[..., None]; q = np.int32(P * Z * 16); layer = np.zeros(img.shape[:2] + (3,), np.uint8); a8 = np.zeros(img.shape[:2], np.uint8)
        base, mid, tip = np.array((116, 104, 168.)), np.array((214, 204, 236.)), np.array((250, 246, 253.)); side = math.sin(ang)
        for i in range(N):
            u = (i + .5) / N; col = base * max(0, 1 - u / .34) + 0; r = np.interp(u, (0, .16, .42, .62, 1), (0, .35, 1, 1.55, 2)); col = base * max(0, 1 - r) + mid * (1 - abs(r - 1)) + tip * max(0, r - 1)
            for j in range(M):
                v = s[j] + 1 / M; fold = math.exp(-(v / .10) ** 2) * .16 * (1 - .5 * u); vein = sum(math.exp(-((abs(v) - x * (1 - .25 * u)) / .035) ** 2) for x in (.34, .64)) * .085 * math.sin(math.pi * min(1, u * 1.12)); light = 1.03 - .11 * v * (1 if side <= 0 else -1) - fold - vein + .06 * max(0, abs(v) - .8) / .2 - .16 * abs(v) ** 3 * (1 - u) ** 1.5 - (.17 if far else 0) - .05 * abs(side)
                cc = np.clip(col * light, 0, 255); cc = cc * .86 + np.array((150, 160, 206.)) * .14 if far else cc; cv2.fillConvexPoly(layer, np.array([q[i, j], q[i, j + 1], q[i + 1, j + 1], q[i + 1, j]]), tuple(map(float, cc)), cv2.LINE_8, 4)
        rim = np.r_[q[:, 0], q[::-1, -1]]; cv2.fillPoly(a8, [rim], 255, cv2.LINE_AA, 4); a_ = nd.gaussian_filter(a8 / 255., 1.5); layer = nd.grey_dilation(layer, (3, 3, 1)).astype(float); ln = np.zeros_like(a8); cv2.polylines(ln, [rim], True, 255, round(1.7 * Z), cv2.LINE_AA, 4); L = nd.gaussian_filter(ln / 255., 1.5)
        # (the petal before it throws a soft shade on the ones behind)
        sh = nd.gaussian_filter(nd.shift(a_, (2.2 * Z, 0), order=0), 2.2 * Z) * .34 * (img[..., 3] > .5); img[..., :3] = img[..., :3] * (1 - sh[..., None]) + np.array((64, 62, 116.)) * sh[..., None]
        for col, k in ((layer, a_), (np.array((66, 60, 104.)), L)): k = np.clip(k, 0, 1)[..., None]; A = img[..., 3:] * (1 - k) + k; img[..., :3] = np.where(A > 1e-4, (img[..., :3] * img[..., 3:] * (1 - k) + col * k) / np.maximum(A, 1e-4), 0); img[..., 3:] = A
    for x in (-1.5, 1.5, -.55, .55): one(x * spread, long * .86, wide * .9, True, .10 * np.sign(x))
    for x in (-2, 2, -1, 1, 0): one((x if not sky or abs(x) != 1 else x * 1.22) * spread, long * (1 - .035 * abs(x)), wide * (1 - .05 * abs(x)), False, (.16 if sky else .02) * np.sign(x) * (abs(x) > .5))
    # its cup, five blunt sepals, and the knuckle of the stem
    yy, xx = np.mgrid[0:img.shape[0], 0:img.shape[1]] / Z; X, Y = xx - W / 2, yy - o[1]
    def lay(col, k): k = np.clip(k, 0, 1)[..., None]; A = img[..., 3:] * (1 - k) + k; img[..., :3] = np.where(A > 1e-4, (img[..., :3] * img[..., 3:] * (1 - k) + col * k) / np.maximum(A, 1e-4), 0); img[..., 3:] = A
    for ang in (-1.15, 1.15, -.55, .55, 0):
        l = 17 + 1.5 * (ang == 0); q = [(o[0] + math.sin(ang) * l * u + math.cos(ang) * h * 5.2 * math.sin(math.pi * (.22 + .78 * u)) , o[1] - 7 + math.cos(ang) * l * u - math.sin(ang) * h * 5.2 * math.sin(math.pi * (.22 + .78 * u))) for h, us in ((-1, np.linspace(0, 1, 14)), (1, np.linspace(1, 0, 14))) for u in us]; k = mask(img.shape[:2], np.array(q) * Z, 1.2); lit = (.86 + .2 * np.clip((Y + 6) / 18, 0, 1) - .14 * np.exp(-((X * math.cos(ang) - (Y + 7) * math.sin(ang)) / .9) ** 2))[..., None]; lay(np.array((104, 122, 148.)) * lit, k); lay(np.array((38, 46, 72.)), stroke(img.shape[:2], np.array(q + q[:1]) * Z, round(1.5 * Z), 1.2))
    k = np.clip((1 - np.hypot(X / 5.6, (Y + 8) / 7.4)) * 8, 0, 1); lay(np.array((38, 46, 72.)), np.clip((1 - np.hypot(X / 6.7, (Y + 8) / 8.5)) * 9, 0, 1)); lay(np.array((112, 130, 156.)) * (1.02 - .055 * X + .05 * np.sin(X * 2.2))[..., None].clip(.7, 1.2), k)
    p = img.copy(); p[..., 3] *= 255; keep(name, size(p, W * K, HH * K), -W / 2, -18)
petals('flower-open', .52, 60, 13.5, True); petals('flower-half', .335, 59, 13.0, False)

# --- ITS STEM: 60 px of it that repeat, 7 thick, seen from its middle
h, w = 60 * K * 4, 12 * K * 4; yy, xx = np.mgrid[0:h, 0:w] / (4. * K); X = xx - 6 + .5 * np.sin(yy / 60 * 2 * math.pi); q = np.abs(X); c = np.array((112, 130, 156.)) * (1.10 - .085 * X + .05 * np.sin((X * 2.2 + yy / 60 * 4 * math.pi)))[..., None]; e = np.clip((q - 2.6) * 6, 0, 1)[..., None]; c = c * (1 - e) + np.array((38, 46, 72.)) * e; a = np.dstack([np.clip(c, 0, 255), np.clip((3.6 - q) * 8, 0, 1) * 255]); a = size(a, 12 * K, 60 * K); parts['stem'] = (a, -6, 0)

# --- THE PILLOW: a cushion of moss, pressed in where a cub lies
im = np.asarray(Image.open('reference/art/hf678/raw/moss-37.webp').convert('RGB')).astype(np.float32)[420:680, 60:640]; d = np.abs(im - im[4, 4]).sum(-1); al = np.clip((d - 90) / 110, 0, 1); lab, n = nd.label(al > .3); al = al * (nd.binary_dilation(lab == 1 + int(np.argmax(nd.sum(al, lab, range(1, n + 1)))), iterations=2)); hole = nd.minimum_filter(al, 3); al = hole
im[..., :] = np.where((im[..., 0] > im[..., 1] * 1.25)[..., None], (20, 22, 30), im)   # (no pink left on its edge)
g = im @ np.array((.3, .55, .15), np.float32); g = np.clip(g / 190, 0, 1.1)[..., None]; im = np.array((20, 23, 38.)) * (1 - g) + (np.array((150, 172, 176.)) * g + np.array((52, 66, 92.)) * (1 - g)) * g + np.array((30, 34, 54.)) * g * (1 - g); src = np.dstack([im * al[..., None], al * 255]).astype(np.float32)
Z = 4 * K; W, HH = 84, 26; yy, xx = np.mgrid[0:HH * Z, 0:W * Z] / Z; X, up = xx - W / 2, HH - 2 - yy; u = np.clip(X / 41, -1, 1); high = 15.5 * (1 - np.abs(u) ** 5) ** .5 - 5.5 * np.exp(-(X / 19) ** 2) + .3; dome = 212 * np.sqrt(np.clip(1 - np.abs(u) ** 2.6, 0, 1)) * (1 - .28 * u * u) + 4
q = cv2.remap(src, (290 + X * 252 / 41).astype(np.float32), (240 - up / high * dome).astype(np.float32), cv2.INTER_AREA, borderValue=0); q[up / high * dome > 236] = 0; q[..., :3] = q[..., :3] / np.maximum(q[..., 3:] / 255, 1e-2); rng = np.random.default_rng(4)
def hi(x): v = min(1, abs(x) / 41); return 15.5 * (1 - v ** 5) ** .5 - 5.5 * math.exp(-(x / 19) ** 2) + .3
for i in range(900):   # (small blades every way, the dark ones under, the light ones on top)
    x = rng.uniform(-38, 38); lift = rng.uniform(.18, 1) ** (1.6 - i / 900); y = hi(x) * lift; l = rng.uniform(1.8, 4.2); t = rng.normal(x / 60, .75); p = np.array((x + W / 2, HH - 2 - y)); e = p + (math.sin(t) * l, -math.cos(t) * l); n_ = np.array((math.cos(t), math.sin(t))) * .62; k = mask(q.shape[:2], np.array([p - n_, p + n_, e]) * Z, .6)[..., None]; lit = (.42 + .62 * lift) * rng.uniform(.8, 1.12) * (.55 + .45 * i / 900); c = np.array((178, 204, 190.)) * lit + np.array((44, 58, 80.)) * max(0, 1 - lit)
    A = q[..., 3:] / 255 * (1 - k) + k; q[..., :3] = np.where(A > 1e-3, (q[..., :3] * q[..., 3:] / 255 * (1 - k) + c * k) / np.maximum(A, 1e-3), 0); q[..., 3:] = A * 255
keep('pillow', size(q, W * K, HH * K), -W / 2, -(HH - 2))
for n, (a, l, t) in parts.items():
    if n[0] != '_': Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8), 'RGBA').save(f'{out}/{n}.png'); print(n, a.shape[1], a.shape[0], l, t)
# one sheet for the game, and where each lies in it: x, y, w, h (dots), corner (px of the world)
x = y = row = 0; box = {}; wide = 850; sheet = Image.new('RGBA', (wide, 1400))
for n, (a, l, t) in sorted(parts.items(), key=lambda q: -q[1][0].shape[0]):
    i = Image.open(f'{out}/{n}.png')
    if x + i.width > wide: x, y, row = 0, y + row + 4, 0
    sheet.paste(i, (x, y)); box[n] = [x, y, i.width, i.height, float(l), float(t)]; x += i.width + 4; row = max(row, i.height)
sheet = sheet.crop((0, 0, wide, y + row)); sheet.save(out + '/bridge.webp', quality=90, method=6); print(sheet.size); print(json.dumps(box))
look = Image.new('RGB', (1500, 640), (74, 84, 124)); x = 10
for n in ('him-open', 'him-half', 'him-shut', 'flower-open', 'flower-half'): i = Image.open(f'{out}/{n}.png'); look.paste(i, (x, 10), i); x += i.width + 10
for n, y in (('leg', 330), ('pillow', 420)): i = Image.open(f'{out}/{n}.png').convert('RGBA'); look.paste(i, (10, y), i)
look.save(out + '/_look.png')
