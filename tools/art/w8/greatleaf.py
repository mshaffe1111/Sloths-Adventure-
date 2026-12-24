"""8-1's GREAT LEAF, carved from our own paint (ENG-W5T): one flat leaf painted from the side becomes a sheet of nine cells,
   the leaf lit through by the sun, then open, and five steps down to shut: hanging about its stalk like a closed umbrella;
   the last two are its stalk in the shade and in the sun, which runs on into itself from foot to top. No picture is bought.
   python3 tools/art/w8/greatleaf.py <out dir> [name ...]
   A cell is 256 x 200 px for 128 x 100 world px; the stalk's top is at (128, 44), and he stands on that line."""
import sys, numpy as np
from PIL import Image, ImageFilter
CW, CH, CX, CY, K = 256, 200, 128, 44, 3
FROM = {'lily': 'src/assets/w4-43/pad.webp', 'crimson': 'src/assets/w1-1109/M-03-a.png', 'lotus': 'src/assets/w1-1109/M-03-b.png'}
TALL = {'lily': 0.24, 'crimson': 0.27, 'lotus': 0.27}   # of its width: how flat it lies

def flat(name):
    im = Image.open(FROM[name]).convert('RGBA'); a = np.array(im).astype(float)
    if name == 'lily':      # (the stub of its old stalk, and the paint cut off at the picture's foot)
        yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; a[yy > 63 - 5 * ((xx - 150) / 95.0) ** 2 * (np.abs(xx - 150) < 95), 3] = 0
    if name == 'lotus':     # (its left half carries a bud: the right half, turned over)
        r = a[:, 412:]; a = np.concatenate([r[:, ::-1], r], axis=1)
    im = Image.fromarray(a.astype('uint8')); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    w = 226 * K; return np.array(im.resize((w, int(w * TALL[name])), Image.LANCZOS)).astype(float)

def tone(rgb, name, lit):
    l = (rgb @ [0.3, 0.55, 0.15]) / 255; lo, hi = np.percentile(l[l > 0.12], [4, 97]); t = np.clip((l - lo) / (hi - lo), 0, 1)[..., None]
    if lit:                 # (the sun comes through it: its veins and folds stay, its green turns to gold)
        ks, cs = [0, 0.35, 0.7, 1], np.array([[150, 74, 22], [240, 158, 40], [255, 212, 88], [255, 247, 200]], float)
        g = np.stack([np.interp(t[..., 0], ks, cs[:, i]) for i in range(3)], -1); return g * 0.86 + rgb * 0.14
    if name == 'crimson': return rgb * 0.92 + 6      # (its rim is its beauty)
    ks, cs = [0, 0.4, 1], np.array([[28, 58, 62], [66, 122, 84], [168, 196, 104]], float)
    g = np.stack([np.interp(t[..., 0], ks, cs[:, i]) for i in range(3)], -1); return g * 0.55 + rgb * 0.45

def cell(src, name, k, lit=False):
    """k 0 open .. 1 shut: each half turns down about the stalk, and the near edge falls over it"""
    H, W = src.shape[:2]; w, h = CW * K, CH * K; half = W / 2
    s = np.linspace(0, 1, 2000); th = k * 1.44 * np.clip(s / 0.4, 0, 1) ** 0.8; ds = half / 1999
    X = np.concatenate([[0], np.cumsum(np.cos(th[1:]) * ds)]); Yd = np.concatenate([[0], np.cumsum(np.sin(th[1:]) * ds)]) * 0.9
    xs = np.arange(w) - CX * K; at = np.interp(np.abs(xs), X, s, right=2); drop = np.interp(at, s, Yd)
    u = half + np.sign(xs) * at * (half - 1); tall = H * (1 + 0.9 * k * (1 - np.clip(at, 0, 1)) + 0.0 * k)
    top = CY * K - H * 0.42 * (1 - 0.5 * k) + drop
    yy = np.arange(h)[:, None]; v = (yy - top) / tall * H; ok = (at <= 1) & (v >= 0) & (v < H - 1)
    ui, vi = np.clip(u, 0, W - 1).astype(int), np.clip(v, 0, H - 1).astype(int); o = src[vi, np.broadcast_to(ui, vi.shape)] * ok[..., None]
    rgb, al = tone(o[..., :3], name, lit), np.array(Image.fromarray(o[..., 3].astype('uint8')).filter(ImageFilter.GaussianBlur(5))).astype(float) / 255; al = np.clip((al - 0.5) * 6 + 0.5, 0, 1)
    rgb = rgb * (1 - 0.34 * k * np.clip(at, 0, 1) ** 2)[None, :, None]            # (what hangs turns away from the light)
    # its ink, one weight whatever it was cut from
    m = Image.fromarray(((al > 0.5) * 255).astype('uint8')); big = np.array(m.filter(ImageFilter.MaxFilter(4 * K + 1)).filter(ImageFilter.GaussianBlur(1.2))) / 255.0; big = np.clip(big * 1.6 - 0.3, 0, 1)
    ink = np.array([92, 44, 20] if lit else [22, 26, 40], float); c = al[..., None]
    out = np.dstack([rgb * c + ink * (1 - c), big * 255]); im = Image.fromarray(np.clip(out, 0, 255).astype('uint8'))
    p = im.convert('RGBa').resize((CW, CH), Image.LANCZOS).convert('RGBA'); return p

def stalk(lit=False):
    """World 4's bud stalk, stood straight, so its foot runs on into its top"""
    a = np.array(Image.open('src/assets/w4-43/bud-stalk.webp').convert('RGBA')).astype(float); a = np.pad(a, ((0, 0), (24, 24), (0, 0))); H, W = a.shape[:2]; out = np.zeros_like(a)
    def mid(y):
        on = np.where(a[y, :, 3] > 128)[0]; return on.mean()
    m0, m1 = mid(2), mid(H - 3)
    for y in range(H): out[y] = np.roll(a[y], int(round(W / 2 - (m0 + (m1 - m0) * y / (H - 1)))), axis=0)
    n = 24                  # (the last rows fade into what the first ones are)
    for i in range(n): k = (i + 1) / n; out[H - n + i] = out[H - n + i] * (1 - k) + out[i] * k
    out = out[n:]; out[..., :3] = np.clip(out[..., :3] * [1.55, 0.95, 0.6] + [26, 2, 0], 0, 255) if lit else out[..., :3] * [0.72, 0.8, 0.86]
    c = Image.new('RGBA', (CW, CH)); w = 68; c.paste(Image.fromarray(np.clip(out, 0, 255).astype('uint8')).convert('RGBa').resize((w, CH), Image.LANCZOS).convert('RGBA'), (CX - w // 2, 0)); return c

if __name__ == '__main__':
    for n in sys.argv[2:] or FROM:
        src = flat(n); sheet = Image.new('RGBA', (CW * 9, CH)); sheet.paste(cell(src, n, 0, True), (0, 0))
        for i, k in enumerate([0, 0.14, 0.3, 0.55, 0.8, 1]): sheet.paste(cell(src, n, k), (CW * (i + 1), 0))
        sheet.paste(stalk(), (CW * 7, 0)); sheet.paste(stalk(True), (CW * 8, 0)); sheet.save(f'{sys.argv[1]}/greatleaf-{n}.webp', quality=90, method=6); print(n, sheet.size)
