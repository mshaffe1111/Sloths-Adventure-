"""9-6's OWN GROUND (ART-W6, 12-29), $0: World 9's rock, same shapes and places (sheetSkin.ts), but on it lies a firm crust of pale ash that breaks off in lumps, where a hazy strip was cut off with a ruler and melted into
the stone; the tops of the columns are dusted. Its flowers stay, dusty.   python3 ashground.py <repo or tree>   -> src/assets/w9/ground-ash.webp"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as nd
repo = sys.argv[1]; A = np.array(Image.open(f'{repo}/src/assets/ground/w9.webp').convert('RGBA')).astype(np.float32); rng = np.random.default_rng(12)
def noise(h, w, s, sx=None): n = nd.gaussian_filter(rng.normal(0, 1, (h, w)), (s, sx or s), mode='wrap'); return n / n.std()
# --- the rock: what faces up is lighter and warmer already in the paint; there ash lies
R = A[:2048, :, :3]; l = R.mean(-1); up = np.clip((nd.gaussian_filter(l, 1.6) - 62) / 26, 0, 1)[..., None]; A[:2048, :, :3] = R * (1 - .42 * up) + (np.array((150, 143, 138.)) * (.55 + l[..., None] / 150)) * .42 * up
# --- the three lips (1024 x 160, meeting themselves; the ground's line at 54): over the line what grew there, under it the crust
for x0, y0, seed in ((0, 2048, 1), (1024, 2048, 2), (0, 2208, 3)):
    L = A[y0:y0 + 160, x0:x0 + 1024].copy(); yy, xx = np.mgrid[0:160, 0:1024].astype(np.float32); t = np.arange(1024) / 1024 * 2 * np.pi; r = np.random.default_rng(seed); al = L[..., 3]
    # (its own upper line where it has one: the highest full pixel of the band)
    band = al[60:78].min(0) > 200; top = np.array([next((y for y in range(30, 70) if al[y:y + 9, x].min() > 200), 52) for x in range(1024)], np.float32); top = nd.median_filter(top, 61, mode='wrap'); top = nd.gaussian_filter1d(np.clip(top, 44, 56), 6, mode='wrap')
    # (lumps, each 40 to 90 long, hanging a little lower in its middle)
    cut = [0]; 
    while cut[-1] < 1024 - 60: cut.append(cut[-1] + r.integers(38, 88))
    cut[-1] = 1024; low = np.zeros(1024)
    for a, b in zip(cut, cut[1:]): u = np.linspace(-1, 1, b - a); low[a:b] = 84 + r.uniform(0, 13) + 9 * (1 - np.abs(u) ** 2.6) - 6
    low = nd.gaussian_filter1d(low, 1.6, mode='wrap') + .7 * noise(1, 1024, .1, 3)[0]
    d = np.minimum(yy - top[None], low[None] - yy); a = np.clip(d + .5, 0, 1); n1, n2 = noise(160, 1024, 7, 12), noise(160, 1024, 1.3); v = np.clip((yy - top) / np.maximum(low - top, 1), 0, 1); c = np.array((186, 177, 170.))[None, None] * (1.10 - .34 * v ** 1.5 + .035 * n1 + .03 * n2)[..., None]
    for _ in range(70): x, y, q = r.uniform(0, 1024), r.uniform(58, 92), r.uniform(1., 2.8); e = np.clip(q - np.hypot((xx - x + 512) % 1024 - 512, (yy - y) * 1.2) + .5, 0, 1)[..., None]; c = c * (1 - .7 * e) + (np.array((214, 206, 198.)) if r.random() < .5 else np.array((122, 113, 110.))) * .7 * e
    ink = np.exp(-((low[None] - yy - 1.) / 1.5) ** 2) * .85 + np.exp(-((yy - top[None] - .8) / 1.2) ** 2) * .55
    for a_, b in zip(cut, cut[1:]): ink = np.maximum(ink, np.exp(-((xx - a_ - 1.5 * np.sin(yy / 6 + a_)) / 1.2) ** 2) * np.clip((yy - 70) / 12, 0, 1) * .8)
    ink = np.clip(ink, 0, 1)[..., None]; c = c * (1 - ink) + np.array((58, 50, 50.)) * ink; under = np.clip(1 - np.abs(yy - low[None] - 3) / 7, 0, 1) * (yy > low[None]) * .55 * 255
    # (what grows: everything over the line, and of what lies in the band the flowers and leaves, by their color)
    rgb = L[..., :3]; sat = rgb.max(-1) - rgb.min(-1); grows = np.clip((sat - 26) / 14, 0, 1) * (al / 255) * np.clip((78 - yy) / 6, 0, 1); grows = nd.gaussian_filter(nd.grey_closing(grows, 5), .6); over = np.where(yy < top[None], al / 255, 0); g = np.maximum(grows, over)[..., None]; gl = nd.gaussian_filter(rgb.mean(-1), 1)[..., None]; dusty = rgb * .84 + np.array((170, 160, 152.)) * .16
    out = np.dstack([np.repeat(np.array((24, 20, 22.))[None, None], 160, 0).repeat(1024, 1), under]); k = a[..., None]; out[..., :3] = np.where(k > 0, c * k + out[..., :3] * (1 - k), out[..., :3]); out[..., 3:] = np.maximum(out[..., 3:], 255 * k); out[..., :3] = dusty * g + out[..., :3] * (1 - g); out[..., 3:] = np.maximum(out[..., 3:], 255 * g); A[y0:y0 + 160, x0:x0 + 1024] = out
# --- the painted end: its plates lie under the same ash
E = A[2208:2784, 1024:1408]; rgb = E[..., :3]; sat = rgb.max(-1) - rgb.min(-1); yy = np.arange(576)[:, None]; w = (np.clip((104 - yy) / 26, 0, 1) * np.clip((30 - sat) / 12, 0, 1) * np.clip((rgb.mean(-1) - 52) / 24, 0, 1))[..., None]; E[..., :3] = rgb * (1 - .72 * w) + np.array((178, 170, 163.)) * (.60 + rgb.mean(-1)[..., None] / 200) * .72 * w
Image.fromarray(np.clip(A, 0, 255).round().astype(np.uint8), 'RGBA').save(f'{repo}/src/assets/w9/ground-ash.webp', quality=86, method=6)
if len(sys.argv) > 2: q = Image.fromarray(np.clip(A, 0, 255).round().astype(np.uint8), 'RGBA').crop((0, 2048, 2048, 2784)); b = Image.new('RGBA', q.size, (235, 205, 190, 255)); b.alpha_composite(q); b.convert('RGB').save(sys.argv[2])
