"""9-7's dusk (src/assets/backdrops/w9dusk-far, -sky, -mid.webp; ART-W6, 12-29), out of 9-6's ash field (ashfield.py: run it first), $0: the same quiet country an hour later: violet above, the last warm light low behind the
mountain, the land gone dark and soft, so that whoever flies up the trees is seen against it. Its lava still glows.
   python3 tools/art/w9/dusk.py [picture to look at]     (from the repo root)     then node tools/perf/stripink.mjs"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
D = 'src/assets/backdrops/'; FROM = os.environ.get('FIELD', D); ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1)); L_ = lambda n: np.array(Image.open(FROM + n).convert('RGBA')).astype(np.float32)
R = np.array([(0, 14, 11, 26), (70, 40, 32, 62), (120, 66, 52, 88), (160, 92, 70, 106), (190, 124, 88, 116), (210, 168, 110, 116), (228, 222, 146, 116), (245, 248, 184, 134), (255, 255, 208, 160)], np.float32)
def dusk(a, up, dark):
    """`up`: 0 at the land's line, 1 at the top of the sky; `dark`: how much darker it lies"""
    l = a[..., :3].mean(-1); c = np.stack([np.interp(l, R[:, 0], R[:, i]) for i in (1, 2, 3)], -1); hot = ss((a[..., 0] - a[..., 2] - 70) / 40) * ss((a[..., 0] - 150) / 40) * (l < 205); top = np.array((44, 38, 78.)); k = ss(up * 1.05)[..., None]; c = c * (1 - .80 * k) + (top * (.55 + l[..., None] / 255 * .75)) * .80 * k; c = c * (1 - dark); h = nd.gaussian_filter(hot, 1.)[..., None]; return c * (1 - h) + (a[..., :3] * np.array((1., .74, .56)) * .96) * h
far, sky, mid = L_('w9field-far.webp'), L_('w9field-sky.webp'), L_('w9field-mid.webp'); FH, W = far.shape[:2]; H = sky.shape[0]; J = H - int(FH * .05); T = np.concatenate([sky[:J], far], 0); y = np.arange(T.shape[0], dtype=np.float32); LINE = 652 * W / 1400
up = np.clip((LINE - y) / LINE, 0, 1)[:, None] * np.ones((1, W), np.float32); low = ss((y - LINE + 10) / 420)[:, None] * np.ones((1, W), np.float32); P = dusk(T, up, (.20 + .30 * low) * (y[:, None] > LINE - 40)[..., None] if False else ((.10 + .34 * low) * ss((y - LINE + 60) / 80)[:, None])[..., None])
r = np.random.default_rng(3)
# (the first stars, few, high up)
for _ in range(46): a, b, q = r.uniform(0, W), r.uniform(4, 300) ** 1., r.uniform(.8, 1.9); x0, y0 = int(a), int(b); yy, xx = np.mgrid[max(0, y0 - 6):y0 + 7, x0 - 6:x0 + 7]; d = np.clip(q - np.hypot(xx - a, yy - b) + .5, 0, 1)[..., None] * (.75 - b / 520) * (T[max(0, y0 - 6):y0 + 7, xx[0] % W, :3].max(-1, keepdims=True) > 172); P[max(0, y0 - 6):y0 + 7, xx[0] % W] = P[max(0, y0 - 6):y0 + 7, xx[0] % W] * (1 - d) + np.array((255, 238, 214.)) * d
P = np.clip(P, 0, 255); Image.fromarray(P[J:].round().astype(np.uint8)).save(D + 'w9dusk-far.webp', quality=82, method=6); Image.fromarray(np.dstack([P[:H], sky[..., 3]]).round().astype(np.uint8)).save(D + 'w9dusk-sky.webp', quality=86, method=6)
q = np.clip(dusk(mid, np.zeros(mid.shape[:2], np.float32), np.full(mid.shape[:2] + (1,), .30, np.float32)), 0, 255); Image.fromarray(np.dstack([q, mid[..., 3]]).round().astype(np.uint8)).save(D + 'w9dusk-mid.webp', quality=88, method=6, exact=False)
near = np.array(Image.open(D + 'w9ash-near.webp').convert('RGBA')).astype(np.float32); hot = (ss((near[..., 0] - near[..., 2] - 70) / 40) * ss((near[..., 0] - 120) / 40))[..., None]; n = near[..., :3] * np.array((.46, .40, .56)); n = n * (1 - hot) + near[..., :3] * np.array((.92, .66, .5)) * hot; Image.fromarray(np.dstack([n, near[..., 3]]).clip(0, 255).round().astype(np.uint8)).save(D + 'w9dusk-near.webp', quality=84, method=6)
if len(sys.argv) > 1: Image.fromarray(P.round().astype(np.uint8)).resize((1300, round(P.shape[0] * 1300 / W))).save(sys.argv[1])
