"""8-6's SKY THAT TRAVELS (ART-W6, 12-24; the lead: the rocks once, then open sea, then far wood; the moon sinks a little and grows warmer), out of our own strips, $0: World 8's own sea (w8glide-far), World 1's far
forest at dusk (w1dusk-far), two of its clouds (w1-far).   python3 sky.py <repo> <the old w8glide-far.webp> <out>
 -> w8glide-far.webp (the strip with nothing on it but night, stars and sea), sky0.webp, sky1.webp (one long far country, drawn past once: swoopSky.ts), moon.webp (cool, warm, its path on the water), sky.json, look.jpg"""
import sys, json
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, old, out = sys.argv[1:4]; B = root + '/src/assets/backdrops/'
F = np.asarray(Image.open(old).convert('RGB')).astype(np.float32); H, W = F.shape[:2]; HOR = 690; LUM = np.array((.3, .55, .15), np.float32); rng = np.random.default_rng(8)
sm = lambda x, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
# ---- the night with nothing on it: each row the colour most of its sky has (the clouds are lighter, the hills by the horizon darker)
sky = np.zeros((HOR, 3), np.float32)
for y in range(HOR): r = F[y]; l = r @ LUM; k = (l >= np.percentile(l, 22)) & (l <= np.percentile(l, 50)); sky[y] = r[k].mean(0)
CLEAR = 560; d = sky[CLEAR - 40:CLEAR].mean(0); g0, g1 = d, np.array((44, 148, 190.))
for y in range(CLEAR - 20, HOR): u = sm(y, CLEAR - 60, HOR); sky[y] = sky[CLEAR - 21] * (1 - u) + g1 * u
sky = nd.gaussian_filter1d(sky, 9, axis=0, mode='nearest')
# ---- the sea with no moon on it: the stretch from under one rock to under the next, laid end to end, crossfaded
sea0 = F[HOR:, 1160:2300].copy(); rock = sm(np.arange(H - HOR), 78, 84)[:, None, None]
band = np.stack([np.median(F[HOR:, 1200:1290], 1)], 1); sea0 = sea0 * rock + band * (1 - rock)  # (its first rows, where the rocks stand in their foam: the open water beside them)
ov = 220; f = np.linspace(0, 1, ov, dtype=np.float32)[None, :, None]; one = sea0[:, :-ov].copy(); one[:, :ov] = sea0[:, :ov] * f + sea0[:, -ov:] * (1 - f); sea = lambda w, x0=0: np.stack([one[:, (x0 + i) % one.shape[1]] for i in range(w)], 1)
# ---- the strip: night, its stars, sea
S = np.zeros_like(F); S[:HOR] = sky[:, None]; S[HOR:] = sea(W)
hi = F[:HOR] - nd.median_filter(F[:HOR], (9, 9, 1)); star = np.clip(hi.mean(-1) / 40, 0, 1) * (np.mgrid[0:HOR, 0:W][0] < 420); yy, xx = np.mgrid[0:HOR, 0:W]; star[(xx - 785) ** 2 + (yy - 260) ** 2 < 135 ** 2] = 0
S[:HOR] = S[:HOR] * (1 - star[..., None]) + np.array((214, 232, 255.)) * star[..., None]
veil = nd.gaussian_filter(rng.normal(0, 1, (HOR, W)), (26, 110), mode=('nearest', 'wrap')); veil /= veil.std(); S[:HOR] *= (1 + .045 * veil * np.clip(1 - np.arange(HOR) / HOR, .25, 1)[:, None])[..., None]
e = 160; g = np.linspace(0, 1, e, dtype=np.float32)[None, :, None]; S[HOR:, W - e:] = S[HOR:, W - e:] * (1 - g) + sea(e, -e) * g
Image.fromarray(np.clip(S, 0, 255).round().astype(np.uint8)).save(out + '/w8glide-far.webp', quality=84, method=6)
# ---- THE LONG FAR COUNTRY: rows TOP..H of it, its horizon at HOR - TOP
TOP = 250; PW = 5400; h = H - TOP; hz = HOR - TOP; P = np.zeros((h, PW, 3), np.float32); P[:hz] = sky[TOP:, None]; P[hz:] = sea(PW, 300); A = np.repeat(sm(np.arange(h), 90, 190)[:, None], PW, 1).astype(np.float32); py, px = np.mgrid[0:h, 0:PW].astype(np.float32)
def over(img, al, x, y=0):
    w = img.shape[1]; q = slice(max(0, x), min(PW, x + w)); s = slice(q.start - x, q.stop - x); hh = img.shape[0]; a = al[:, s, None]; P[y:y + hh, q] = P[y:y + hh, q] * (1 - a) + img[:, s] * a; A[y:y + hh, q] = np.maximum(A[y:y + hh, q], al[:, s])
# 1. the two rocks, once
a0, a1 = 1300, 2700; R = F[TOP:, a0:a1]; w = a1 - a0; xs = np.arange(w, dtype=np.float32); al = (sm(xs, 0, 150) * (1 - sm(xs, w - 260, w - 20)))[None] * np.ones((h, 1), np.float32); al = al * sm(np.arange(h), 150, 175)[:, None]; over(R, al, -60)
# 2. the open sea: a low bank of cloud far out, and two clouds of World 1's
def cloud(box, wide, flip):
    c = np.asarray(Image.open(B + 'w1-far.webp').convert('RGB').crop(box)).astype(np.float32); bl = np.median(np.concatenate([c[:6], c[-6:]]), (0, 1)); r = (c[..., 0] - c[..., 2]); r0 = np.percentile(r, 12); a = np.clip((r - r0 - 22) / 40, 0, 1); a[:3] = a[-3:] = 0; a[:, :3] = a[:, -3:] = 0; a = nd.gaussian_filter(nd.binary_opening(a > .35, iterations=2).astype(np.float32), 2.); l, n = nd.label(a > .4); a = a * nd.binary_dilation(l == 1 + int(np.argmax(nd.sum(a > .4, l, range(1, n + 1)))), iterations=4); cv = nd.gaussian_filter1d((a > .4).sum(0).astype(np.float32), 4); a = a * np.clip((cv - 9) / 14, 0, 1)[None]; t = c @ LUM; lo, hi_ = np.percentile(t[a > .7], [5, 95]); t = np.clip((t - lo) / (hi_ - lo), 0, 1)[..., None]
    col = np.array((52, 112, 168)) * (1 - t) + np.array((118, 184, 222)) * t; k = wide / c.shape[1]; q = cv2.resize(np.dstack([col, a]).astype(np.float32), None, fx=k, fy=k, interpolation=cv2.INTER_AREA); q = q[:, ::-1] if flip else q; return q[..., :3], q[..., 3] * .72
for box, wide, x, y, fl in (((575, 0, 1085, 196), 400, 1650, 205, False), ((975, 215, 1480, 356), 330, 2420, 285, True), ((575, 0, 1085, 196), 240, 2900, 262, True)): c, a = cloud(box, wide, fl); over(c, a, x, y)
i_ = np.arange(PW); bank = 15 + 9 * np.sin(i_ / 131.) + 8 * np.sin(i_ / 57. + 1) + 3 * np.sin(i_ / 23.); on = sm(np.arange(PW), 1300, 1600) * (1 - sm(np.arange(PW), 3300, 3700)); m = np.clip((py - (hz - bank * on)) / 2, 0, 1) * (py < hz) * (on > .02); depth = np.clip((py - (hz - bank * on)) / 40, 0, 1); P = P * (1 - .55 * m[..., None]) + (np.array((104, 180, 212)) * (1 - depth[..., None]) + np.array((60, 140, 184)) * depth[..., None]) * .55 * m[..., None]
# 3. the far wood: World 1's forest at dusk, turned to this night; out of the sea it comes with the mist
G = np.asarray(Image.open(B + 'w1dusk-far.webp').convert('RGB')).astype(np.float32); k = .86; G = cv2.resize(G, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); gh = round(581 * k); l = G @ LUM; GW = G.shape[1]
X_ = [0, 28, 52, 84, 118, 150, 200, 255]; RC = np.array([(5, 11, 26), (10, 24, 48), (17, 42, 74), (30, 70, 108), (50, 106, 146), (70, 140, 178), (84, 160, 196), (100, 176, 208.)]); N = np.stack([np.interp(l, X_, RC[:, i]) for i in range(3)], -1)
gy, gx = np.mgrid[0:G.shape[0], 0:GW].astype(np.float32); tree = nd.gaussian_filter((nd.gaussian_filter(l, .8) < 112).astype(np.float32), .8) * (gy > gh - 66); body = sm(gy, gh - 1, gh + 3); al = np.maximum(tree, body)
near = gh + 250 - 250 * sm(gx, 60, 760) - 34 * np.abs(np.sin(gx / 62.)) - 12 * np.abs(np.sin(gx / 23.)); dk = nd.gaussian_filter((nd.gaussian_filter(l, 1.) < 84).astype(np.float32), .7); dk = np.maximum(dk, nd.gaussian_filter(nd.binary_fill_holes(dk > .5).astype(np.float32), .7) * (gy > gh + 120)); op = nd.gaussian_filter(nd.binary_opening(dk > .5, iterations=5).astype(np.float32), .7); lowly = (gy > gh + 128) & (gx < 640); dk = np.where(lowly, np.minimum(dk, nd.maximum_filter(op, 3)), dk); al = np.maximum(body * sm(gx, 560, 1500), np.maximum(tree, body) * dk * np.maximum(sm(gy, near, near + 9), sm(gx, 516, 522))) * sm(gx, 0, 20)
top_ = gh - hz; N, al = N[top_:top_ + h], al[top_:top_ + h]; x0 = 3060; over(N, al, x0)
tail = PW - (x0 + GW)
if tail > 0: nq = 300; f = sm(np.arange(nq, dtype=np.float32), 0, nq)[None]; b2 = N[:, 300:300 + tail + nq]; a2 = al[:, 1500:1500 + 1].max() * np.maximum(tree, body)[top_:top_ + h][:, 300:300 + tail + nq] * np.concatenate([np.repeat(f, h, 0), np.ones((h, tail), np.float32)], 1); over(b2, a2, x0 + GW - nq)
low = sm(py, h - 150, h)[..., None]; P = P * (1 - .35 * low) + np.array((10, 34, 66)) * .35 * low
Q = np.dstack([P, A * 255]); Q = np.clip(Q, 0, 255).round().astype(np.uint8); half = PW // 2
for i in range(2): Image.fromarray(Q[:, i * half:(i + 1) * half]).save(f'{out}/sky{i}.webp', quality=82, method=6, alpha_quality=80)
# ---- THE MOON, cool and warm, with the light round it; and its path on the water
mx, my, r = 784, 260.5, 105; R_ = 300; yy, xx = np.mgrid[-R_:R_, -R_:R_].astype(np.float32); dist = np.hypot(xx, yy); src = nd.map_coordinates(F, [my + yy[..., None] + 0 * np.arange(3), mx + xx[..., None] + 0 * np.arange(3), np.broadcast_to(np.arange(3), (*yy.shape, 3))], order=1, mode='nearest'); disc = np.clip(r - dist, 0, 1); glow = np.clip(1 - (dist - r) / (R_ - r), 0, 1) ** 2.6 * .55
def moon(tint, halo, k): c = np.clip(src * np.array(tint), 0, 255); al = np.maximum(disc, glow * k); return np.dstack([c * disc[..., None] + np.array(halo) * (1 - disc[..., None]), al * 255])
cool, warm = moon((1.04, 1.02, 1.), (96, 170, 224), 1.), moon((1.22, 1.0, .70), (255, 186, 104), 1.)
gl = F[HOR + 70:, 500:1120]; ref = nd.median_filter(gl, (1, 1, 1)); hi = np.clip((gl @ LUM - np.percentile(gl @ LUM, 45, axis=1, keepdims=True)) / 60, 0, 1); w_ = gl.shape[1]; hi = hi * np.exp(-((np.arange(w_) - w_ / 2) / (w_ * .27)) ** 2)[None] * sm(np.arange(gl.shape[0]), 0, 24)[:, None]; path = np.dstack([np.ones_like(gl) * np.array((214, 236, 250)), hi * 235])
AT = np.zeros((600 + path.shape[0] + 4, 1204, 4), np.float32); AT[:600, :600] = cool; AT[:600, 604:] = warm; AT[604:604 + path.shape[0], :w_] = path; Image.fromarray(np.clip(AT, 0, 255).round().astype(np.uint8)).resize((1204 * 3 // 4, AT.shape[0] * 3 // 4), Image.LANCZOS).save(out + '/moon.webp', quality=86, method=6, alpha_quality=90)
json.dump({'w': PW, 'h': h, 'top': TOP, 'horizon': hz, 'strip': H, 'half': half, 'moon': {'hi': .75, 'r': r, 'half': R_, 'path': [604, w_, path.shape[0], 70]}}, open(out + '/sky.json', 'w'), separators=(',', ':'))
bg = Image.fromarray(np.clip(np.repeat(sky[TOP:, None], PW, 1), 0, 255).astype(np.uint8)); L = Image.new('RGB', (PW, h)); L.paste(bg, (0, 0)); L.paste(Image.fromarray(Q[..., :3]), (0, 0), Image.fromarray(Q[..., 3])); L2 = Image.new('RGB', (2700, 2 * h + 700), (20, 30, 60)); L2.paste(L.crop((0, 0, 2700, h)), (0, 0)); L2.paste(L.crop((2700, 0, 5400, h)), (0, h + 4)); m_ = Image.open(out + '/moon.webp'); L2.paste(m_, (0, 2 * h + 10), m_); s_ = Image.open(out + '/w8glide-far.webp').resize((1466, 488)); L2.paste(s_, (1000, 2 * h + 10)); L2.save(out + '/look.jpg', quality=88)
