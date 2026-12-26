"""2-10's FERRY, A TRIAL FOR DIRECT-64 (ART-W6, 12-26), $0: can Crocus Rex's back be 430 long out of our own paint? Above: his painted back's middle, laid side by side, as large as it must be. Below: the back painted new here, scale by scale, in his
own colors, and his own head, a third larger than it is.   python3 trial.py <repo> <out>   -> ferry-trial.webp. 2 dots a px of the world"""
import sys, re, json, math, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
repo, out = sys.argv[1:3]; F = json.loads(re.search(r'CROC_ANIM_FRAMES[^=]*= (\{.*?\});', open(repo + '/src/game/crocAnimData.ts').read(), re.S).group(1)); A = Image.open(repo + '/src/assets/enemies/croc-anim.webp').convert('RGBA')
cut = lambda n: A.crop((F[n]['x'], F[n]['y'], F[n]['x'] + F[n]['w'], F[n]['y'] + F[n]['h']))
Z, W, H = 4, 660, 170; y, x = np.mgrid[0:H * Z, 0:W * Z].astype(np.float32) / Z; INK = np.array((15, 14, 12.)); r = np.random.default_rng(3)
def noise(s, seed, sx=None): n = nd.gaussian_filter(np.random.default_rng(seed).normal(0, 1, (H * 2, W * 2)), (s * 2, (sx or s) * 2)); return cv2.resize((n / n.std()).astype(np.float32), (W * Z, H * Z), interpolation=cv2.INTER_CUBIC)
X0, X1 = 206, 640; o = np.zeros((H * Z, W * Z, 4))
def lay(c, k): k = np.clip(k, 0, 1)[..., None]; a = o[..., 3:] * (1 - k) + k; o[..., :3] = np.where(a > 1e-4, (o[..., :3] * o[..., 3:] * (1 - k) + np.asarray(c, float) * k) / np.maximum(a, 1e-4), 0); o[..., 3:] = a
# his outline: the tail (0 to 206) goes out flat; the back (to 640) is level
u = np.clip(x / X0, 0, 1); top = np.where(x < X0, 46 + 34 * (1 - u) ** 1.25, 46 + 2.5 * np.sin((x - X0) / 434 * math.pi)); low = np.where(x < X0, 88 + 46 * u ** 1.1, 134 + 12 * np.sin(np.clip((x - X0) / 434, 0, 1) * math.pi)); low = low - 6 * (1 - u); wob = noise(3, 1)
v = (y - top) / (low - top); ins = np.minimum(np.minimum(y - top, low - y), np.minimum(x - 4, X1 - x + 40)); e = np.clip(ins * 2 + .5, 0, 1); size = np.where(x < X0, .52 + .48 * u, 1.)
# the scales: rows round his side, each in bands that bend with him; none like the next
row_e = np.array((0, .145, .29, .43, .56, .68, .80, 1.0)); k = np.clip(np.searchsorted(row_e, np.clip(v + .008 * wob, 0, .999)) - 1, 0, 6); fv = (np.clip(v + .008 * wob, 0, .999) - row_e[k]) / (row_e[k + 1] - row_e[k]); band = cumw = None
s = np.where(x < X0, X0 - (X0 - x) / (.62 + .38 * u), x) + 9 * np.sin(np.clip(v, 0, 1) * 1.7) + .8 * wob; wide = 27.; jit = r.uniform(-.16, .16, (9, 60)); q = s / wide + .5 * (k % 2) * (k < 3); c = np.floor(q).astype(int); fu = q - c
L_ = jit[k, c % 60]; R_ = 1 + jit[k, (c + 1) % 60]; fu = (fu - L_) / (R_ - L_); c = np.where(fu < 0, c - 1, np.where(fu > 1, c + 1, c)); fu = np.where(fu < 0, fu + 1, np.where(fu > 1, fu - 1, fu)); rh = (row_e[k + 1] - row_e[k]) * (low - top)
d = np.minimum(np.minimum(fu, 1 - fu) * wide * .96, np.minimum(fv, 1 - fv) * rh); corner = np.hypot(np.maximum(0, 4 - np.minimum(fu, 1 - fu) * wide), np.maximum(0, 4 - np.minimum(fv, 1 - fv) * rh)); d = np.minimum(d, 4 - corner)
tone = r.uniform(.86, 1.14, (9, 97))[k, c % 97]; round_ = np.interp(np.clip(v, 0, 1), (0, .08, .22, .5, .78, 1), (1.18, 1.34, 1.22, .92, .62, .42)); bump = 1 + .30 * np.clip(1 - np.hypot((fu - .36) * 1.5, (fv - .30) * 1.4), 0, 1) - .22 * np.clip(fu - .6, 0, 1) - .24 * np.clip(fv - .62, 0, 1)
base = np.stack([np.interp(np.clip(v, 0, 1), (0, .3, .62, .8, 1), q_) for q_ in ((74, 70, 70, 104, 122), (77, 70, 64, 94, 110), (66, 48, 42, 60, 72))], -1); col = base * (tone * round_ * bump * (1 + .07 * noise(1.1, 5) + .05 * noise(5, 6)))[..., None]; lay(INK, np.clip(ins * 2 + 3.6, 0, 1) * (x > 3)); lay(col, e)
line = np.exp(-(np.maximum(d, 0) / np.where(k < 4, 1.05, .8)) ** 2); lay(INK, line * e * np.where(k < 4, .95, .62)); lay((150, 150, 118), np.exp(-((d - 2.) / .8) ** 2) * e * (fv < .5) * (fu < .75) * .42 * np.clip(1.15 - v * 1.6, 0, 1))
scr = noise(.5, 9, 3.); lay(INK, np.clip(scr - 1.75, 0, 1) * e * .8)
# the low plates on his back: blunt, no higher than his toes, so that he can stand
for i, px in enumerate(np.arange(14, 640, 21.5)):
    f = min(1, px / X0); w, h = (12.5 * (.6 + .4 * f), (6.4 if px > X0 else 8.5) * (.6 + .4 * f) * r.uniform(.85, 1.12)); ty = float(np.interp(px, x[0], top[0])); P = np.array([(px - w, ty + 3.6), (px - w * .82, ty - h * .35), (px - w * .1, ty - h), (px + w * .55, ty - h * .72), (px + w * .98, ty + 3.4)]); m = np.zeros(x.shape, np.uint8); cv2.fillPoly(m, [np.int32(P * Z * 16)], 255, cv2.LINE_AA, 4); m = nd.gaussian_filter(m / 255., .7); d2 = nd.distance_transform_edt(m > .5) / Z; lay(INK, nd.gaussian_filter(nd.grey_dilation(m, size=(7, 7)), .8)); g = 1.2 - .5 * np.clip((x - px) / w, -.4, 1); lay(np.array((92, 96, 90.)) * (g * (1 + .08 * noise(1, 30)))[..., None], m); lay((168, 170, 158), np.exp(-((d2 - 1.1) / .6) ** 2) * m * (x < px + w * .3) * .6)
im = lambda a: Image.fromarray(np.clip(cv2.resize(np.dstack([a[..., :3] * a[..., 3:], a[..., 3:] * 255]).astype(np.float32), (W * 2, H * 2), interpolation=cv2.INTER_AREA), 0, 255).astype(np.uint8), 'RGBa').convert('RGBA'); body = im(o)
hd = cut('idle_005'); hd = hd.crop((232, 0, 366, 104)); h2 = hd.resize((round(hd.width * 2.5), round(hd.height * 2.5)), Image.LANCZOS); ha = np.asarray(h2).astype(np.float32); bl = nd.gaussian_filter(ha[..., :3], (2.2, 2.2, 0)); ha[..., :3] = np.clip(ha[..., :3] + .9 * (ha[..., :3] - bl), 0, 255); ha[..., 3] *= np.clip((np.arange(ha.shape[1]) - 8) / 60, 0, 1)[None]; head = Image.fromarray(ha.astype(np.uint8), 'RGBA')
C = Image.new('RGB', (1640, 860), (150, 178, 184)); hero = Image.open(repo + '/src/assets/hero/idle.webp').convert('RGBA') if False else None
sl = cut('idle_005').crop((118, 28, 232, 104)); sl = sl.resize((round(sl.width * 2.5), round(sl.height * 2.5)), Image.LANCZOS)
for i in range(4): C.paste(sl, (150 + i * (sl.width - 40), 60), sl)
C.paste(head, (150 + 4 * (sl.width - 40) - 20, 20), head); C.paste(body, (0, 400), body); C.paste(head, (1220, 400), head); C.save(out + '/ferry-trial.webp', quality=88); C.save(out + '/ferry-trial.png')
