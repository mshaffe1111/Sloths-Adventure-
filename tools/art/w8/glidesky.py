"""8-6's own night, made from World 8's own paint (ENG-SWIM, 12-24): the middle of `w8night-far.webp`, over the sea of mist, with nothing in front of it. He flies OVER the wood, so no bough may hang
over him and no leaf stand before him: they are taken out, the clean middle is laid beside its own mirror (so it repeats without a seam), one of the two moons is taken out, and the night goes on up
out of its own top row. Nothing bought. The lead, 12-24: "the look of 8-6: decided".

    python3 -I tools/art/w8/glidesky.py src/assets/backdrops src/assets/backdrops      -> w8glide-far.webp, w8glide-sky.webp, and w8glide-mid.webp, which is empty: nothing stands before him but the
    treetops he flies over (one all but clear dot on its last row: stripInk.ts then draws next to nothing of it). Then: node tools/perf/stripink.mjs"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

back, out = Path(sys.argv[1]), Path(sys.argv[2])
src = Image.open(back / 'w8night-far.webp').convert('RGB')
A = np.asarray(src).astype(np.float32)
H, W, _ = A.shape
X0, X1 = 1121, 2098  # the clean middle, from the middle of the left rock to the middle of the right one: mirrored there, each rock is whole again
SKY_FROM = (1560, 1680)  # columns with nothing but sky in them, down to HAZE
HAZE = 640
rng = np.random.default_rng(6)


def blur1(a, s):
    k = np.exp(-0.5 * (np.arange(-3 * s, 3 * s + 1) / s) ** 2); k /= k.sum()
    p = np.pad(a, ((3 * s, 3 * s), (0, 0)), mode='edge')
    return np.stack([np.convolve(p[:, c], k, 'valid') for c in range(3)], 1)


night = blur1(np.median(A[:, SKY_FROM[0]:SKY_FROM[1]], 1), 9)  # the sky's colour, row by row
P = A[:, X0:X1].copy()
w = X1 - X0


def soft(draw, r=9):
    m = Image.new('L', (w, H), 0); draw(ImageDraw.Draw(m))
    return np.asarray(m.filter(ImageFilter.GaussianBlur(r))).astype(np.float32)[..., None] / 255


def star(img, x, y, s, a):
    x0, y0 = int(x) - 7, int(y) - 7
    if x0 < 0 or y0 < 0 or x0 + 15 > img.shape[1] or y0 + 15 > img.shape[0]: return
    yy, xx = np.mgrid[y0:y0 + 15, x0:x0 + 15]
    b = np.exp(-(np.hypot(xx - x, yy - y) / s) ** 2)[..., None] * a
    img[y0:y0 + 15, x0:x0 + 15] = img[y0:y0 + 15, x0:x0 + 15] * (1 - b) + np.array([226, 236, 250]) * b


# the boughs over it: pure sky there
at = lambda *pts: [(x + 1078 - X0, y) for x, y in pts]
leaves = soft(lambda d: (d.polygon(at((-90, -40), (500, -40), (490, 70), (420, 120), (330, 150), (285, 235), (150, 250), (-90, 290)), 255), d.polygon(at((880, -40), (1200, -40), (1200, 260), (1010, 215), (900, 110)), 255)))
P = P * (1 - leaves) + np.repeat(night[:, None], w, 1) * leaves
for _ in range(26): star(P, rng.uniform(10, 480) if rng.random() < 0.7 else rng.uniform(900, w - 10), rng.uniform(8, 230), rng.uniform(1.3, 2.4), rng.uniform(0.4, 0.95))
# the fat gold stars and the broken white ones out (the lead, 12-24: they read as something to pick up): what is round each of them runs in over it
gold = (P[..., 0] > 118) & (P[..., 0] > P[..., 2] + 18) & (np.arange(H)[:, None] < 760)
m = np.zeros((H, w), np.uint8); m[gold] = 255; g_ = ImageDraw.Draw(im_ := Image.fromarray(m))
for x, y in [(557, 112), (326, 594), (278, 173), (251, 238), (14, 291), (305, 594)]: g_.ellipse([x - 20, y - 20, x + 20, y + 20], fill=255)
m = np.asarray(im_.filter(ImageFilter.MaxFilter(41))).astype(np.float32) / 255
def spread(a, r):  # (three box blurs are as good as a soft one)
    for _ in range(3):
        for ax in (0, 1):
            q = np.pad(a, [(r + 1, r) if k == ax else (0, 0) for k in range(3)], mode='edge').cumsum(ax, dtype=np.float64); n = a.shape[ax]
            a = ((np.take(q, range(2 * r + 1, 2 * r + 1 + n), ax) - np.take(q, range(n), ax)) / (2 * r + 1)).astype(np.float32)
    return a
keep_ = (1 - m)[..., None]; near = spread((P * keep_).astype(np.float32), 18) / np.maximum(spread(keep_.astype(np.float32), 18), 1e-3)
soft_ = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))).astype(np.float32)[..., None] / 255; P = P * (1 - soft_) + near * soft_
# the leaves at its foot: the clouds beside them, turned round
foot = P[1165:, 330:330 + 300][:, ::-1]
m = soft(lambda d: d.rectangle([w - 190, 1180, w + 40, H + 40], 255), 22)[1165:]
patch = np.zeros_like(P[1165:]); patch[:, w - 300:] = foot
P[1165:] = P[1165:] * (1 - m) + patch * m
# the mirror half has no moon and none of the first half's stars: the plain night (with what is left of the moon's glow beside the joint), and its own small stars
Q = P[:, ::-1].copy()
cx, cy = (X1 - 1) - 1875, 347
yy, xx = np.mgrid[0:H, 0:w].astype(np.float32)
ease = lambda v: (lambda c: c * c * (3 - 2 * c))(np.clip(v, 0, 1))
glow = blur1(np.median(P[:, w - 12:], 1), 14) - night
other = blur1(np.median(P[:, :12], 1), 14) - night
plain = night[:, None] + glow[:, None] * np.exp(-(xx / 170) ** 2)[..., None] + other[:, None] * np.exp(-((w - xx) / 170) ** 2)[..., None]
gone = np.maximum(ease((560 - yy) / 90), ease((335 - np.hypot(xx - cx, yy - cy)) / 120) * ease((HAZE + 20 - yy) / 90))[..., None]
gone = np.maximum(gone, ease((62 - np.hypot(xx - 710, yy - 510)) / 22)[..., None])  # one yellow star that stood in the fade
Q = Q * (1 - gone) + plain * gone
for _ in range(58): star(Q, rng.uniform(8, w - 8), rng.uniform(8, 520), rng.uniform(1.2, 2.5), rng.uniform(0.35, 0.95))
# NO MIRROR TO BE SEEN AT THE ROCKS: the second half is drawn together at its left end and out at its right one, and its clouds are lower in the middle: the same line at both joins, and nowhere the same shape
def warp(b, k, low):
    u = np.arange(w, dtype=np.float32); xs = np.clip(u + k * u * (1 - u / w) * 2, 0, w - 1.001); x0 = xs.astype(int); fx = (xs - x0)[None, :, None]
    b = b[:, x0] * (1 - fx) + b[:, x0 + 1] * fx
    # (what stands over the horizon, in `sea`, is so much lower, most in the middle; the sky over it follows)
    sea, sky_ = 921.0, 380.0; s_ = 1 - low * np.sin(np.pi * u / w)[None] ** 0.7; y = np.arange(H, dtype=np.float32)[:, None]
    ys = np.where(y < sea, sea - (sea - y) / s_, y); ys = np.where(y < sea, np.maximum(ys, np.minimum(y, sky_)), y); ys = np.clip(ys, 0, H - 1.001); y0 = ys.astype(int); fy = (ys - y0)[..., None]; xi = np.broadcast_to(np.arange(w)[None], y0.shape)
    return b[y0, xi] * (1 - fy) + b[y0 + 1, xi] * fy
stars_ = Q.copy(); Q = warp(Q, 0.42, 0.34); hold = ease((548 - yy) / 50)[..., None]; Q = Q * (1 - hold) + stars_ * hold
# four halves, one moon: two in a strip would both stand in a turned phone's picture
R = P.copy(); g = (ease((335 - np.hypot(xx - (1875 - X0), yy - 347)) / 120) * ease((HAZE + 20 - yy) / 90))[..., None]
R = R * (1 - g) + np.repeat(night[:, None], w, 1) * g
R = R * (1 - ease((xx - (w - 200)) / 200)[..., None] * ease((560 - yy) / 90)[..., None]) + Q[:, ::-1] * (ease((xx - (w - 200)) / 200) * ease((560 - yy) / 90))[..., None]
far = np.concatenate([P, Q, R, Q], 1)
# clouds over the horizon only (the lead, 12-24): under the mist at the rocks' feet there is nothing but the sea, darker towards him, with the moon's light on it in short strokes
fw = far.shape[1]; Y0 = 1004; at_ = far[985:1004]; lum_ = at_ @ np.array([0.3, 0.55, 0.15]); calm = at_[lum_ < np.percentile(lum_, 35)].mean(0); down = np.clip((np.arange(H, dtype=np.float32) - Y0) / (H - Y0), 0, 1)[:, None, None]
sea_ = np.repeat(calm[None, None] * (1 - 0.42 * down) + np.array([6, 20, 52], np.float32) * 0.42 * down, fw, 1)
g_ = Image.new('L', (fw, H), 0); dr = ImageDraw.Draw(g_)
for _ in range(900):
    y_ = Y0 + (H - Y0) * rng.random() ** 1.3; k_ = (y_ - Y0) / (H - Y0); x_ = (1875 - X0) + rng.normal(0, 150 + 160 * k_) if rng.random() < 0.3 else rng.random() * fw
    l_, h_ = rng.uniform(12, 46) * (1 + 1.6 * k_), rng.uniform(1.2, 2.4) * (1 + 1.3 * k_); a_ = int(rng.uniform(16, 58) * (1.9 if abs(x_ - (1875 - X0)) < 330 else 1))
    dr.ellipse([x_ - l_, y_ - h_, x_ + l_, y_ + h_], fill=min(150, a_))
g_ = np.asarray(g_.filter(ImageFilter.GaussianBlur(0.9))).astype(np.float32)[..., None] / 255; sea_ = sea_ * (1 - g_) + np.array([150, 206, 232], np.float32) * g_
mk = ease((np.arange(H, dtype=np.float32) - Y0) / 16)[:, None, None]; far = far * (1 - mk) + sea_ * mk
# (the moon a little further on: it stands ahead of him at the brink, behind him in the middle of the flight, and is still there near the end)
far = np.roll(far, 290, 1)
Image.fromarray(far.clip(0, 255).round().astype(np.uint8)).resize((far.shape[1] * 3 // 4, H * 3 // 4), Image.LANCZOS).save(out / 'w8glide-far.webp', 'WEBP', quality=88, method=6)
# the night over it, upright: on up out of its top row, darker, with stars
keep = round(H * 0.05); E = 448
t = (np.arange(E, 0, -1, dtype=np.float32) / E)[:, None]
top = night[:12].mean(0); deep = np.array([9, 12, 44], np.float32)
up = np.repeat((top + (deep - top) * (t ** 0.9))[:, None], far.shape[1], 1)
for _ in range(300): star(up, rng.uniform(8, far.shape[1] - 8), rng.uniform(8, E - 8), rng.uniform(1.1, 2.4), rng.uniform(0.3, 0.9))
up += rng.normal(0, 0.7, up.shape[:2])[..., None]
s = np.zeros((E + keep, far.shape[1], 4), np.float32); s[:E, :, :3] = up; s[:E, :, 3] = 255; s[E:, :, :3] = far[:keep]
f = np.linspace(0, 1, keep)[:, None]; s[E:, :, 3] = 255 * (1 - f * f * (3 - 2 * f))
Image.fromarray(s.clip(0, 255).round().astype(np.uint8), 'RGBA').resize((s.shape[1] * 3 // 4, s.shape[0] * 3 // 4), Image.LANCZOS).save(out / 'w8glide-sky.webp', 'WEBP', quality=88, method=6)
clear = np.zeros((1302, 512, 4), np.uint8); clear[-1, 256] = (20, 40, 80, 3); Image.fromarray(clear, 'RGBA').save(out / 'w8glide-mid.webp', 'WEBP', lossless=True, exact=True)
print('w8glide', far.shape, (out / 'w8glide-far.webp').stat().st_size // 1024, 'KB', (out / 'w8glide-sky.webp').stat().st_size // 1024, 'KB')
