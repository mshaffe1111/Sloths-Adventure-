"""9-3's MORNING, DEEP UNDER THE LEAVES (ART-W6, 12-27; the lead: "the green morning is the look I want for 9-3"), $0: the dawn hour's four strips in the light that comes down through leaves: far off pale gold and green, near dark; the smoke, the pink and the fire are gone out of it.
   python3 green.py <repo> <out>     -> w9leaf-{sky,far,mid,near}.webp, the dawn strips' own sizes"""
import sys, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; X = (0, 70, 120, 165, 205, 255); C = ((14, 24, 24), (30, 48, 40), (62, 88, 58), (124, 146, 82), (206, 204, 128), (252, 240, 184)); ramp = lambda l: np.stack([np.interp(l, X, [c[k] for c in C]) for k in range(3)], -1)
load = lambda n: np.asarray(Image.open(f'{root}/src/assets/backdrops/w9dawn-{n}.webp').convert('RGBA')).astype(np.float32)
def wide(d, w): return np.minimum(np.abs(d) % w, w - np.abs(d) % w)   # (the strips follow on themselves)
f = load('far'); h, w = f.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); 
# (the stones that fly out of the mountain, black spots in this light: gone)
m = np.zeros((h, w), np.uint8); [cv2.ellipse(m, (x, y), (a, b), 0, 0, 360, 255, -1) for x, y, a, b in ((1098, 436, 64, 34), (1754, 472, 40, 18), (1366, 646, 22, 14), (985, 612, 30, 12), (2042, 384, 34, 84), (2292, 398, 90, 66))]; f[..., :3] = cv2.inpaint(f[..., :3].astype(np.uint8), m, 7, cv2.INPAINT_TELEA); c = f[..., :3]; l = c.mean(-1); fire = np.clip((c[..., 0] - c[..., 2] - 60) / 90, 0, 1) * (yy > 380); l = l * (1 - fire) + 118 * fire
# (its clouds and its smoke: only a breath of them; the sky under a wood is one light)
sky = np.clip((np.minimum(c[..., 0], c[..., 2]) - 128) / 30, 0, 1) * (yy < 820); l = l * (1 - sky * .8) + (196 + .04 * (l - 190)) * sky * .8; 
smoke = np.zeros((h, w), np.uint8); cv2.fillPoly(smoke, [np.array([(2000, -10), (2700, -10), (2700, 330), (2470, 372), (2330, 462), (2096, 462), (2000, 300)])], 255); cv2.fillPoly(smoke, [np.array([(-10, -10), (60, -10), (60, 300), (-10, 330)])], 255); smoke = np.clip(cv2.GaussianBlur(smoke, (0, 0), 9) / 255. * 1.4 - .2, 0, 1); row = nd.gaussian_filter1d(np.median(l[:, 1000:1900], 1), 8)[:, None]; l = l * (1 - smoke) + row * smoke   # (no plume over the mountain: it sleeps)
l = nd.gaussian_filter(l, (2.2, 2.2), mode=('nearest', 'wrap')); gold = sum(np.exp(-((wide(xx - x, w) / 430) ** 2 + ((yy - 720) / 250) ** 2)) * a for x, a in ((700, 1.), (1500, .8), (2300, .9)))
o = ramp(np.clip(l * .74 + 20 + 58 * gold - 62 * np.clip((430 - yy) / 430, 0, 1), 0, 255))
for x, wd, a in ((520, 60, .30), (640, 34, .22), (1240, 78, .26), (1420, 40, .2), (2060, 66, .3), (2240, 36, .2)): u = wide(xx - x + (yy - 500) * .22, w) / wd; o += np.array((255, 240, 176.)) * (np.exp(-u ** 2) * a * np.clip((yy - 120) / 260, 0, 1) * np.clip((1120 - yy) / 420, 0, 1))[..., None] * .5
top = o[:3].mean((0, 1)); s = load('sky'); sl = nd.gaussian_filter(s[..., :3].mean(-1), (30, 60), mode=('nearest', 'wrap')); sh = s.shape[0]; k = np.clip(np.arange(sh) / (sh - 1), 0, 1)[:, None, None]; so = np.array((34, 52, 42.)) * (1 - k) + top * k + (sl - sl.mean())[..., None] * .10; res = {'far': np.dstack([o, f[..., 3]]), 'sky': np.dstack([so, s[..., 3]])}
for n, a, b in (('mid', .52, 24), ('near', .34, 10)):
    q = load(n); c = q[..., :3]; l = c.mean(-1); fire = np.clip((c[..., 0] - c[..., 2] - 60) / 90, 0, 1); l = l * (1 - fire) + 60 * fire; o_ = ramp(np.clip(l * a + b, 0, 255)); al = q[..., 3] / 255
    if n == 'mid': y0 = int(np.argmax((al > .5).sum(1) > 40)); u_ = np.clip((np.arange(q.shape[0]) - y0 + 6) / 230., 0, 1)[:, None]; u_ = u_ * u_ * (3 - 2 * u_); al = al * u_; o_ = o_ * (.45 + .55 * u_[..., None]) + np.array((150, 162, 96)) * (.55 - .55 * u_[..., None])   # (this strip was cut level above: its rocks and trees now go up into the light, as into mist, none of them with a ruled top)
    if n == 'mid': o_[-14:] = nd.gaussian_filter1d(o_[-15], 30, axis=0, mode='wrap'); al[-14:] = 1.
    else: k_ = round(q.shape[0] * .30); o_ = np.roll(o_, k_, 0); al = np.roll(al, k_, 0); al[:k_] = 0   # (the near bank lies low: under the branches it is open, down to the fire)
    res[n] = np.dstack([o_, al * 255])
# (World 9 lays a red glow over all its strips, scenery.ts grade '#ff4a10' at 0.1: it is taken off here beforehand, so that what is seen is this)
for n in res: res[n][..., :3] = (res[n][..., :3] - .1 * np.array((255, 74, 16.))) / .9
for n, p in res.items(): Image.fromarray(np.clip(p, 0, 255).round().astype(np.uint8)).convert('RGB' if n == 'far' else 'RGBA').save(f'{out}/w9leaf-{n}.webp', quality=80, method=5)
V = Image.new('RGB', (1500, 1300), (34, 52, 42)); y = 0
for n in ('far', 'mid', 'near'): i = Image.open(f'{out}/w9leaf-{n}.webp').convert('RGBA'); i = i.resize((i.width * 420 // i.height, 420)); V.paste(i, (0, y), i); y += 430
V.save(out + '/_green.png')
