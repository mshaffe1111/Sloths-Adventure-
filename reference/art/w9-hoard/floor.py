"""9-9's OWN GROUND (ART-W6, 12-29), $0: World 9's rock, same shapes and places (sheetSkin.ts), indoors: on it lie flagstones, swept and worn in the middle by somebody's feet, dust in the joints; nothing grows. The rock under them
is a little warmer, as lamplight has it.   python3 floor.py <repo or tree> [picture to look at]   -> src/assets/w9/ground-hoard.webp"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as nd
repo = sys.argv[1]; A = np.array(Image.open(f'{repo}/src/assets/ground/w9.webp').convert('RGBA')).astype(np.float32); rng = np.random.default_rng(31)
def noise(h, w, s, sx=None): n = nd.gaussian_filter(rng.normal(0, 1, (h, w)), (s, sx or s), mode='wrap'); return n / n.std()
R = A[:2048, :, :3]; l = R.mean(-1, keepdims=True); A[:2048, :, :3] = (R * .72 + l * .28) * np.array((1.10, .96, .98)) * .92
for x0, y0, seed in ((0, 2048, 1), (1024, 2048, 2), (0, 2208, 3)):
    yy, xx = np.mgrid[0:160, 0:1024].astype(np.float32); r = np.random.default_rng(seed + 40); cut = [0]
    while cut[-1] < 1024 - 90: cut.append(cut[-1] + int(r.integers(74, 150)))
    cut[-1] = 1024; out = np.zeros((160, 1024, 4), np.float32); n1, n2 = noise(160, 1024, 6, 14), noise(160, 1024, 1.2)
    for a, b in zip(cut, cut[1:]):
        t0 = 53 + r.uniform(-.8, .8); t1 = t0 + r.uniform(-1.2, 1.2); low = 88 + r.uniform(-4, 5); u = (xx - a) / (b - a); top = t0 + (t1 - t0) * u; dx = np.minimum(xx - a - 1.4, b - 1.4 - xx); d = np.minimum(np.minimum(yy - top, low + 1.6 * np.sin(xx / 13 + seed) - yy), dx); q = 5.; c_ = np.minimum(np.minimum(yy - top, low - yy), 9) ; corner = np.hypot(np.maximum(q - dx, 0), np.maximum(q - np.minimum(yy - top, low - yy), 0)); d = np.minimum(d, q - corner); m = np.clip(d + .5, 0, 1)
        g = r.uniform(.88, 1.10); v = np.clip((yy - top) / (low - top), 0, 1); c = np.array((138, 116, 112.)) * g * (1 + .05 * n1 + .045 * n2)[..., None]; plate = np.clip((top + 11.5 - yy) / 2, 0, 1)[..., None]; c = c * (.66 + .46 * plate) * (1 - .30 * v)[..., None]; c = c + (np.array((236, 206, 176.)) - c) * (np.exp(-((yy - top - 2.6) / 1.5) ** 2) * .42)[..., None]; e = np.exp(-((yy - top - 12) / 1.2) ** 2)[..., None] * .4; c = c * (1 - e)
        ink = np.clip(1 - (d - .4) / 2.2, 0, 1)[..., None] * .9; c = c * (1 - ink) + np.array((34, 26, 32.)) * ink
        if r.random() < .4: x1 = a + (b - a) * r.uniform(.3, .7); k = np.exp(-((xx - x1 - (yy - top) * .5 - 2 * np.sin(yy / 4)) / 1.) ** 2)[..., None] * .55 * (yy > top + 2)[..., None]; c = c * (1 - k) + np.array((40, 30, 34.)) * k
        out[..., :3] = np.where(m[..., None] > 0, c, out[..., :3]); out[..., 3] = np.maximum(out[..., 3], 255 * m)
    s = np.clip(1 - (yy - 88) / 12, 0, 1) * (yy > 84) * .6 * 255; w = out[..., 3:] / 255; out[..., :3] = out[..., :3] * w + np.array((20, 15, 20.)) * (1 - w); body = np.clip(yy - 56, 0, 1) * np.clip(86 - yy, 0, 1) * 255; out[..., 3] = np.maximum(np.maximum(out[..., 3], s), body); A[y0:y0 + 160, x0:x0 + 1024] = out
# (the painted end: what grew on it goes, and the last flagstone lies there, a little over the edge)
q = A[2208:2784, 1024:1408]; q[:98] = 0; lip = A[2048:2208, 60:60 + 338].copy(); lip[..., 3] *= np.clip(np.arange(338) / 60, 0, 1)[None]; lip[:, -4:] = lip[:, -4:] * np.array((.3, .3, .3, 1)); q[:98, :338] = lip[:98]
E_ = A[2208:2784, 1024:1408]; rgb = E_[..., :3]; sat = rgb.max(-1) - rgb.min(-1); k = np.clip((sat - 26) / 14, 0, 1)[..., None]; gray = rgb.mean(-1, keepdims=True); E_[..., :3] = (rgb * (1 - k) + gray * np.array((1.0, .84, .82)) * k) * np.array((1.08, .97, .97)) * .94
Image.fromarray(np.clip(A, 0, 255).round().astype(np.uint8), 'RGBA').save(f'{repo}/src/assets/w9/ground-hoard.webp', quality=84, method=6)
if len(sys.argv) > 2: q = Image.fromarray(np.clip(A, 0, 255).round().astype(np.uint8), 'RGBA').crop((0, 2048, 2048, 2784)); b = Image.new('RGBA', q.size, (120, 100, 110, 255)); b.alpha_composite(q); b.convert('RGB').save(sys.argv[2])
