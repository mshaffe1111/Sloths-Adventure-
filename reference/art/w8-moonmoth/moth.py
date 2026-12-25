"""THE MOON MOTH of 8-5 and 8-9 (ART-W6, 12-25; the lead: try her from paint we own before we buy), $0: her body is our painted moon (backdrops/w8night-far.webp), her wings the petals of our own moth orchids
(props/w5-props.webp: seen from behind, two broad ones and two long), cool lavender with a light edge, her feelers cut from the Dozer and turned cool, her open eyes by hand, in night blue.
   python3 moth.py <repo> <out> -> body-shut, body-open, wing-up, wing-low, feeler, folded .png (one scale: her body 600 px across), sheet.jpg"""
import sys, math
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; A = root + '/src/assets/'; R = 300; rng = np.random.default_rng(5); LUM = np.array((.3, .55, .15), np.float32)
def crop(f, box, k=1.): a = np.asarray(Image.open(A + f).convert('RGBA').crop(box)).astype(np.float32); a = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]); a = cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC) if k != 1 else a; a = np.clip(a, 0, 255); a[..., :3] = np.clip(a[..., :3] / np.maximum(a[..., 3:] / 255, 1e-2), 0, 255); return a
def poly(shape, pts, soft=1.2): m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.int32(np.round(np.array(pts, float) * 16))], 255, cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., soft)
def over(a, b): k = b[..., 3:] / 255; al = b[..., 3:] + a[..., 3:] * (1 - k); return np.dstack([(b[..., :3] * b[..., 3:] + a[..., :3] * a[..., 3:] * (1 - k)) / np.maximum(al, 1e-3), al])
def place(a, size, about, to, deg=0., kx=1., ky=None, flip=False):
    ky = ky or kx; c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg)); M = np.array([[c, -s], [s, c]]) @ np.diag([kx * (-1 if flip else 1), ky]); t = np.array(to, float) - M @ np.array(about, float); p = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]).astype(np.float32); p = np.clip(cv2.warpAffine(p, np.hstack([M, t[:, None]]).astype(np.float32), size, flags=cv2.INTER_AREA if max(kx, ky) < .7 else cv2.INTER_CUBIC), 0, 255); p[..., :3] = np.clip(p[..., :3] / np.maximum(p[..., 3:] / 255, 1e-2), 0, 255); return p
# ---- HER BODY: the moon, her marks fainter, warm cream
k = R / 140.; m = crop('backdrops/w8night-far.webp', (1700, 180, 2060, 540), k); cy, cx = (np.array((167., 178.)) * k); S = 2 * R + 40; yy, xx = np.mgrid[0:S, 0:S].astype(np.float32); u, v = (xx - S / 2) / R, (yy - S / 2) / R; d = np.hypot(u, v)
l = m[..., :3] @ LUM; L = nd.map_coordinates(l, [cy + v * R * .985, cx - u * R * .985], order=1, mode='nearest'); disc = np.clip((1 - d) * R, 0, 1); big = nd.gaussian_filter(L * disc, 70) / np.maximum(nd.gaussian_filter(disc, 70), 1e-3); t = (L - big) / 46.; t = np.where(t < 0, t * .9, t * .55)
face = np.exp(-(((u) / .62) ** 2 + ((v - .02) / .34) ** 2) ** 2); t = t * (1 - .72 * face)  # (quiet where her face is)
ball = np.clip(.985 - .11 * np.clip((u * .45 + v * .8), -1, 1) - .20 * np.clip(d, 0, 1) ** 5, 0, 1.1)
C0, C1 = np.array((251, 246, 230.)), np.array((205, 198, 186.)); w = np.clip(-t, 0, 1.2)[..., None]; body = (C0 * (1 - w) + C1 * w + np.array((4, 4, 4)) * np.clip(t, 0, 1)[..., None] * 1.0) * ball[..., None]
for x, y, r, dk in ((-.52, -.44, .10, .5), (.40, -.60, .13, .45), (.62, .40, .11, .5), (-.50, .52, .14, .45), (.16, .66, .07, .5), (-.70, .06, .06, .4)):  # (a few round ones, as a child draws a moon: a dent with its light lip)
    q = np.hypot(u - x, (v - y) * 1.04) / r; e = np.clip((1 - q) * r * R / 5, 0, 1); lip = np.exp(-((q - 1.04) / .10) ** 2) * np.clip((u - x) * .5 + (v - y), 0, 1) / r * 1.1; dent = e * (dk + .25 * np.clip(-(v - y) / r, 0, 1)); body = body * (1 - .16 * dent[..., None]) + (255 - body) * np.clip(.5 * lip, 0, .5)[..., None]
edge = np.exp(-((1 - d) * R / 5.5) ** 2) * (d <= 1); body = body + (np.array((255, 254, 246)) - body) * (.6 * edge)[..., None]
def lid(a, x, dark, wide=.15, thick=1.):  # (a shut eye: one more mark of hers, a soft bow, thicker in its middle, with no hard edge)
    q = (u - x) / wide; y = .10 + .085 * (1 - q ** 2) * 1.0 - .0; h = (.017 * np.clip(1 - q ** 2, 0, 1) ** .5 + .006) * thick; e = np.clip((h - np.abs(v - y)) * R / 2.2 + .5, 0, 1) * (np.abs(q) < 1); sh = np.exp(-np.clip((y - v) / .10, 0, 9) ** 2) * (v < y) * np.clip(1 - q ** 2, 0, 1); return a * (1 - dark * e[..., None]) * (1 - .10 * sh[..., None]) + np.array((92, 84, 100)) * (dark * .55 * e)[..., None]
# as the moon of 8-5 they are two marks more, hardly darker than the others; asleep in 8-9, 40 px across on the phone, they have to be eyes
shut = np.dstack([np.clip(lid(lid(body, -.27, .20, .15, 1.25), .27, .20, .15, 1.25), 0, 255), disc * 255]); sleeps = np.dstack([np.clip(lid(lid(body, -.29, .86, .19, 1.7), .29, .86, .19, 1.7), 0, 255), disc * 255])
def eye(a, x):  # (large and dark, night in them, the light he brings in them twice)
    r = .165; q = np.hypot(u - x, (v - .10) / 1.12) / r; e = np.clip((1 - q) * r * R / 1.6, 0, 1); up = np.clip((v - .10) / r * .5 + .5, 0, 1); c = np.array((22, 20, 38.)) * (1 - up[..., None] ** 2) + np.array((74, 70, 122.)) * up[..., None] ** 2; c = c * (1 - .5 * np.clip((q - .78) / .22, 0, 1)[..., None]); g1 = np.clip((1 - np.hypot(u - x + .055, (v - .035) / 1.1) / .058) * R * .03, 0, 1)[..., None]; g2 = np.clip((1 - np.hypot(u - x - .06, v - .175) / .026) * R * .012, 0, 1)[..., None]; c = c * (1 - g1) + 255 * g1; c = c * (1 - .85 * g2) + np.array((226, 226, 250)) * .85 * g2; ring = np.exp(-((q - 1.1) / .07) ** 2)[..., None] * .12; a = a * (1 - ring); return a * (1 - e[..., None]) + c * e[..., None]
opened = np.dstack([np.clip(eye(eye(body, -.27), .27), 0, 255), disc * 255])
# ---- HER WINGS: petals of a moth orchid
F = 'props/w5-props.webp'; K = 4.; P = crop(F, (1015, 1130, 1260, 1330), K); H, W = P.shape[:2]
def round_(pts, n=14):  # (a smooth line through the points)
    q = np.array(pts, float); o = []
    for i in range(len(q)):
        a, b, c, d = q[i - 1], q[i], q[(i + 1) % len(q)], q[(i + 2) % len(q)]
        for j in range(n): t = j / n; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o
def petal(pts, tone, tip, mark):
    pts = round_(pts)
    a = P.copy(); a[..., 3] *= poly((H, W), [(x * K, y * K) for x, y in pts], 1.4); al = a[..., 3] / 255; on = al > .5; d_ = nd.distance_transform_edt(on); lum = a[..., :3] @ LUM; ink = np.clip((96 - lum) / 60, 0, 1) * (d_ < 26); lum = np.where(ink > .15, np.nan, lum); f = np.where(np.isnan(lum), 0, lum); n = nd.gaussian_filter((~np.isnan(lum) & on).astype(np.float32), 5); f = np.where(np.isnan(lum), nd.gaussian_filter(f * on, 5) / np.maximum(n, 1e-3), f)
    b_ = nd.gaussian_filter(f * on, 40) / np.maximum(nd.gaussian_filter(on.astype(np.float32), 40), 1e-3); t = np.clip((f - b_) / 40, -1, 1)[..., None]; g = np.clip(d_ / 150, 0, 1)[..., None]; c = np.array(tone) * g + np.array(tip) * (1 - g); c = c * (1 + .34 * np.minimum(t, 0) + .10 * np.maximum(t, 0)) * np.clip(b_ / 225, .82, 1.04)[..., None]
    line = np.exp(-((d_ - 17) / 3.4) ** 2)[..., None]; c = c * (1 - .42 * line) + np.array((78, 76, 112)) * .42 * line; rim = np.clip(1 - (d_ - 10) / 3, 0, 1)[..., None] * on[..., None]; c = c * (1 - rim) + np.array((240, 240, 252)) * rim
    if mark:  # (a small pale moon on each, a crescent)
        mx, my, r = mark; mx, my, r = mx * K, my * K, r * K; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); s = np.clip(r - np.hypot(xx - mx, yy - my), 0, 1.5) / 1.5 * (1 - np.clip(r * .86 - np.hypot(xx - mx - r * .42, yy - my - r * .10), 0, 1.5) / 1.5); c = c * (1 - .6 * s[..., None]) + np.array((246, 242, 228)) * .6 * s[..., None]
    return np.dstack([np.clip(c, 0, 255), al * 255])
UPL = [(125, 4), (100, 17), (86, 47), (84, 62), (87, 83), (99, 102), (116, 111), (123, 111), (141, 105), (156, 85), (163, 65), (163, 50), (156, 27), (141, 9)]; up = petal(UPL, *(PALE := ((188, 186, 212), (214, 212, 232))), (124, 34, 15)); plain = petal(UPL, *PALE, None)
low = petal([(128, 107), (150, 105), (173, 114), (191, 135), (204, 162), (206, 182), (200, 189), (180, 192), (157, 188), (139, 175), (128, 157), (124, 140), (125, 120)], (206, 204, 222), (226, 224, 238), None)
UPR, LOWR = (122 * K, 108 * K), (131 * K, 109 * K)  # (where each grows out of her)
# ---- HER FEELERS: the Dozer's, turned cool
Z = crop('enemies/dozer-poses.webp', (699, 0, 952, 180), 4.); 
def feeler():
    a = Z.copy(); a[..., 3] *= poly(a.shape[:2], [(x * 4, y * 4) for x, y in FEEL], 1.); l = a[..., :3] @ LUM; t = np.clip(l / 215, 0, 1)[..., None]; a[..., :3] = np.array((44, 42, 70)) * (1 - t) + np.array((206, 206, 228)) * t; return a
FEEL = [(197, 46), (206, 46), (222, 34), (240, 14), (240, 1), (226, 1), (208, 12), (199, 28)]
SZ = (1500, 1200); C = (750, 640)
def moth(b, spread, feel=True):
    """seen from the front, her wings `spread` (1 out, less: raised)"""
    o = np.zeros((SZ[1], SZ[0], 4), np.float32)
    for s in (1, -1):
        o = over(o, place(low, SZ, LOWR, (C[0] + s * R * .62, C[1] + R * .30), s * -14, 1.02, 1.0, flip=s < 0)); o = over(o, place(up, SZ, UPR, (C[0] + s * R * .70, C[1] - R * .08), s * (74 - 40 * (1 - spread)), 1.06, 1.30, flip=s < 0))
    if feel:
        for s in (1, -1): o = over(o, place(feeler(), SZ, (201 * 4, 43 * 4), (C[0] + s * R * .22, C[1] - R * .93), s * -6, 1.25, 1.35, flip=s < 0))
    return over(o, place(b, SZ, (S / 2, S / 2), C))
def shadow(under, a, dy, soft, k): m = nd.shift(nd.gaussian_filter(a[..., 3] / 255, soft), (dy, 0), order=0); u_ = under.copy(); u_[..., :3] *= (1 - k * m)[..., None]; return u_
def folded(b, feel=0):
    """asleep: her wings round her like a blanket, up to her chin"""
    o = place(b, SZ, (S / 2, S / 2), C); bodym = o[..., 3] > 128
    if feel:
        f = np.zeros_like(o)
        for s in (1, -1): f = over(f, place(feeler(), SZ, (201 * 4, 43 * 4), (C[0] + s * R * .28, C[1] - R * .90), s * feel, 1.25, 1.35, flip=s < 0))
        o = over(f, o)
    for s in (-1, 1):
        w = place(plain, SZ, UPR, (C[0] + s * R * 1.18, C[1] + R * .84), s * -101, 1.26, 1.40, flip=s < 0); o = over(shadow(o, w, -10, 16, .30), w)
    yy, xx = np.mgrid[0:SZ[1], 0:SZ[0]]; o[..., 3] *= np.clip((C[1] + R * 1.06 + 10 * np.cos((xx - C[0]) / 120.) - yy) / 3, 0, 1); return o
def save(a, n): ys, xs = np.where(a[..., 3] > 12); Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]).save(f'{out}/{n}.png')
if __name__ == '__main__':
    for n, a in (('body-shut', shut), ('body-open', opened), ('wing-up', up), ('wing-low', low), ('feeler', feeler()), ('out', moth(opened, 1)), ('raised', moth(opened, .2)), ('folded', folded(sleeps, 52)), ('sits', folded(opened, -4))): save(a, n)
    B = Image.new('RGB', (2000, 1560), (16, 34, 70)); x = y = h = 0
    for n in ('out', 'raised', 'folded', 'sits', 'wing-up', 'wing-low', 'feeler'):
        i = Image.open(f'{out}/{n}.png'); i = i.resize((i.width // 2, i.height // 2), Image.LANCZOS)
        if x + i.width > 2000: x, y, h = 0, y + h + 10, 0
        B.paste(i, (x, y), i); x += i.width + 12; h = max(h, i.height)
    B.save(out + '/_look.jpg', quality=90)
