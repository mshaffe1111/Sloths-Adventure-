"""castle_sky.py (ART-W6, 12-31): the painting of the General's fortress (castle6.webp) ended in the middle of its moon, and upright its sky was a smear. The rest of the moon is the same moon, turned; the sky over it is the
painting's own, by its distance from the moon. $0, no painter. python3 castle_sky.py <castle6.webp as it was, 828x732: git show 275689b462:src/assets/story/castle6.webp> <out.webp>   UP px are added above (castleSprites.ts CASTLES[6].sky)"""
import sys, numpy as np, cv2
from PIL import Image
UP = 420; im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); H, W = im.shape[:2]; assert (W, H) == (828, 732)
CX, CY, R = 0, 0, 0
# the moon's round edge, read off the ink on its left and under it
g = cv2.GaussianBlur(im.mean(2), (0, 0), 1.2); P = []
for a in np.radians(np.arange(95, 186, 3)):
    r = np.arange(165, 215, .5); x, y = 353 + r * np.cos(a), 112 + r * np.sin(a); ok = y > 2
    if ok.sum() < 60: continue
    v = cv2.remap(g, x[None].astype(np.float32), y[None].astype(np.float32), cv2.INTER_LINEAR)[0]; k = np.argmin(np.where(ok, v - .12 * 0, 999)[:]); k = np.argmin(np.gradient(v)); P.append((x[k], y[k]))
P = np.array(P); A = np.c_[2 * P, np.ones(len(P))]; s = np.linalg.lstsq(A, (P ** 2).sum(1), rcond=None)[0]; CX, CY = s[:2]; R = np.sqrt(s[2] + CX ** 2 + CY ** 2); print('moon', CX, CY, R, 'off by', np.abs(np.hypot(P[:, 0] - CX, P[:, 1] - CY) - R).max())
out = np.zeros((H + UP, W, 3), np.float32); out[UP:] = im; yy, xx = np.mgrid[-UP:H, 0:W].astype(np.float32); d = np.hypot(xx - CX, yy - CY)
# its sky: the colour at each distance from the moon, from what is sky in the top of the painting
src = im[:150]; ds = d[UP:UP + 150]; sky = (ds > R + 6) & ((xx[UP:UP + 150] < 225) | (xx[UP:UP + 150] > 660)); lum = src.mean(2); sky &= np.abs(lum - cv2.medianBlur(lum.astype(np.uint8), 5)) < 10
rs = np.arange(R + 6, 520, 6); prof = np.array([np.median(src[sky & (ds >= a) & (ds < a + 14)], 0) if (sky & (ds >= a) & (ds < a + 14)).sum() > 30 else (np.nan,) * 3 for a in rs]); good = ~np.isnan(prof[:, 0]); prof = np.stack([np.interp(rs, rs[good], prof[good, c]) for c in range(3)], 1); prof = cv2.GaussianBlur(prof.astype(np.float32), (1, 0), sigmaX=.1, sigmaY=3) if False else np.stack([np.convolve(np.pad(prof[:, c], 4, 'edge'), np.ones(9) / 9, 'valid') for c in range(3)], 1)
new = np.stack([np.interp(d, rs, prof[:, c]) for c in range(3)], 2); new *= (1 - .3 * np.clip(-yy / UP, 0, 1) ** 1.1)[..., None]
r = np.random.default_rng(6); n = sum(cv2.resize(r.standard_normal((int((H + UP) / k * 2.2) + 3, int(W / k) + 3)).astype(np.float32), (W, H + UP), interpolation=cv2.INTER_CUBIC) * a for k, a in ((190, .055), (80, .03), (34, .012))); new *= (1 + n * np.clip((d - R) / 60, 0, 1))[..., None]; new += cv2.GaussianBlur(r.standard_normal((H + UP, W)).astype(np.float32), (0, 0), .8)[..., None] * 1.6
for x, y, q in ((70, -150, 1.8), (188, -262, 1.4), (640, -196, 1.8), (742, -92, 1.5), (560, -330, 1.4), (322, -352, 1.7), (770, -300, 1.3), (28, -330, 1.3)): new += np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (q * q))[..., None] * 150 + np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / 60)[..., None] * 12
# the moon again, turned about its middle, so that what is seen of it below and at the left stands above
a = np.radians(-114); mx = CX + (xx - CX) * np.cos(a) - (yy - CY) * np.sin(a); my = CY + (xx - CX) * np.sin(a) + (yy - CY) * np.cos(a); t = cv2.remap(im, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); m = np.clip((R + 5.5 - d) / 3, 0, 1) * ((my > 0) & (mx > 0)); new = new * (1 - m[..., None]) + t * m[..., None]
k = np.clip((yy - 2) / 26, 0, 1); k = k * k * (3 - 2 * k); tower = np.zeros((H + UP, W), np.uint8); cv2.fillPoly(tower, [np.array([(527, UP), (541, UP), (563, UP + 66), (563, UP + 90), (508, UP + 90), (508, UP + 66)])], 255, cv2.LINE_AA); tower = cv2.GaussianBlur(tower.astype(np.float32) / 255, (0, 0), 1.2)
k = np.maximum(k, tower * (yy >= 0)); res = out * k[..., None] + new * (1 - k[..., None])
# (the tip of the tallest tower)
big = 8; tip = np.zeros((40 * big, 40 * big, 3), np.uint8); al = np.zeros((40 * big, 40 * big), np.uint8); q = lambda *p: np.round((np.array(p, float) - (514, -30)) * big).astype(np.int32); ink = (38, 48, 62); shape = q((528.6, 3), (533.4, -19), (535, -19), (540.4, 3)); cv2.fillPoly(al, [shape], 255); tip[:] = (92, 104, 122); cv2.fillPoly(tip, [q((534.6, -19), (541, 3), (536, 3))], (66, 78, 96)); cv2.polylines(tip, [q((529.6, 4), (533.8, -18))], False, ink, 3 * big, cv2.LINE_AA); cv2.polylines(tip, [q((538.6, 4), (534.4, -18))], False, ink, 4 * big, cv2.LINE_AA)
tip = cv2.resize(tip, (40, 40), interpolation=cv2.INTER_AREA).astype(np.float32); al = cv2.GaussianBlur(cv2.resize(al, (40, 40), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, (0, 0), .5) * np.clip((33 - np.arange(40)) / 3, 0, 1)[:, None]; w = np.s_[UP - 30:UP + 10, 514:554]; res[w] = res[w] * (1 - al[..., None]) + tip * al[..., None]
Image.fromarray(np.clip(res, 0, 255).round().astype(np.uint8)).save(sys.argv[2], quality=86, method=6)
