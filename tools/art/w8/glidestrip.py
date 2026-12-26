"""8-6's NIGHT BEHIND EVERYTHING, at the size every far strip has (ENG-SWIM, 12-25; the lead: "a rule that bends for one is no rule"): 2800 x 1302, native, out of ART-W6's plain strip of 12-24 (2931 x 976, night,
stars and sea; w8glide-far.webp and w8glide-sky.webp of ede38f063). Its colours row by row, its soft bands of cloud and the line of its horizon are that strip's; its small stars and the strokes of light on
the water are laid anew, each once, for the old ones came twice in a strip and stood side by side in a turned phone's picture. Nothing bought.

    python3 tools/art/w8/glidestrip.py <old far> <old sky> src/assets/backdrops     then: node tools/perf/stripink.mjs"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H, JOIN = 2800, 1302, 420
old = Image.open(sys.argv[1]).convert('RGB'); k = H / old.height
A = np.asarray(old.resize((round(old.width * k), H), Image.LANCZOS)).astype(np.float32)
rng = np.random.default_rng(86)
ease = lambda v: (lambda c: c * c * (3 - 2 * c))(np.clip(v, 0, 1))
HOR = 548 / 976 * H  # the foot of the haze: under it is only the sea
Y0 = round(760 / 976 * H)  # from here down the water has strokes of light


def soft(a, sx, sy):
    im = [Image.fromarray(a[..., c]) for c in range(3)]
    n = 3  # (three box blurs are as good as a soft one; wide across, narrow down)
    out = []
    for c in range(3):
        q = a[..., c].astype(np.float64)
        for _ in range(n):
            for ax, r in ((1, sx), (0, sy)):
                p = np.pad(q, [(r + 1, r) if d == ax else (0, 0) for d in range(2)], mode='edge').cumsum(ax); m = q.shape[ax]
                q = (np.take(p, range(2 * r + 1, 2 * r + 1 + m), ax) - np.take(p, range(m), ax)) / (2 * r + 1)
        out.append(q)
    return np.stack(out, 2).astype(np.float32)


# the paint without its stars and strokes: what stands out from the rows beside it goes, the bands of cloud stay
row = np.median(A, 1, keepdims=True)
off = A - row
calm = np.clip(off, -26, 9)  # (a star or a stroke is far lighter than its row; a band of cloud is not)
calm = calm * (0.15 + 0.85 * ease(np.arange(H, dtype=np.float32) / 260))[:, None, None]  # (a dark band that the old strip's top cut off: a line across the sky, upright)
far = row + soft(calm, 22, 5)
# one strip of it, its right end run into its left
a, b = far[:, :W].copy(), far[:, W:W + JOIN]
u = ease(np.arange(JOIN, dtype=np.float32) / JOIN)[None, :, None]
a[:, :JOIN] = b * (1 - u) + a[:, :JOIN] * u
far = a


far0 = far.copy()


def spots(n, x1, y1, least, lean):
    """n places, none nearer to another than `least`, across the join too; more of them high up"""
    out = []
    while len(out) < n:
        x, y = rng.uniform(0, x1), y1 * rng.random() ** lean
        if all(min(abs(x - p), x1 - abs(x - p)) ** 2 + (y - q) ** 2 > least ** 2 for p, q in out): out.append((x, y))
    return out


def star(img, x, y, s, al, col=(226, 236, 250)):
    r = 8; xi = np.arange(int(x) - r, int(x) + r + 1); yi = np.arange(max(0, int(y) - r), min(img.shape[0], int(y) + r + 1))
    g = (np.minimum(1, 1.7 * np.exp(-(((xi[None] - x) ** 2 + (yi[:, None] - y) ** 2) / s ** 2))) * al)[..., None]  # (a small whole spot, soft at its edge: a mere point is lost as the strip is drawn smaller)
    img[yi[:, None], xi[None] % img.shape[1]] = img[yi[:, None], xi[None] % img.shape[1]] * (1 - g) + np.array(col, np.float32) * g


for x, y in spots(165, W, 0.43 * H, 34, 1.1): star(far, x, y, rng.uniform(2, 3.1), rng.uniform(0.8, 1) * (1 - 0.2 * y / (0.43 * H)), (238, 245, 255))
# the strokes of light on the water, nearer ones longer
SS = 2; g = Image.new('L', (W * SS, H * SS), 0); d = ImageDraw.Draw(g)
for _ in range(620):
    v = rng.random() ** 1.15; y = Y0 + (H - Y0) * v; x = rng.uniform(0, W); l, h = rng.uniform(12, 40) * (1 + 1.5 * v), rng.uniform(1.1, 2.2) * (1 + 1.3 * v); al = int(rng.uniform(22, 78))
    for s in (-W, 0, W): d.ellipse([(x + s - l) * SS, (y - h) * SS, (x + s + l) * SS, (y + h) * SS], fill=al)
m = np.asarray(g.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32)[..., None] / 255
far = far * (1 - m) + np.array([140, 196, 224], np.float32) * m
far += rng.normal(0, 0.6, (H, W))[..., None]  # (no steps in so slow a change of blue)

# the night over it, upright: on up out of its top rows, darker, its own stars; its foot lies over the strip's top and fades into it (scenery.ts SKY_OVERLAP)
osky = Image.open(sys.argv[2]).convert('RGBA'); SH = round(osky.height * k); keep = round(H * 0.05); E = SH - keep
B = np.asarray(osky.resize((round(osky.width * k), SH), Image.LANCZOS)).astype(np.float32)[..., :3]
up = np.repeat(np.median(B[:E], 1, keepdims=True), W, 1)
top = far[:keep]
edge = soft(np.repeat(far0[:6].mean(0)[None], 3, 0), 40, 0)[:1]  # (the very colours the strip begins with, bands and all, or its first row is a line across the sky)
run = ease((np.arange(E, dtype=np.float32) - (E - 260)) / 260)[:, None, None]; up = up * (1 - run) + edge * run
for x, y in spots(200, W, E - 10, 30, 0.9): star(up, x, y, rng.uniform(1.1, 1.8) + 0.8 * y / E, rng.uniform(0.25, 0.6) + 0.35 * y / E, (238, 245, 255))
up += rng.normal(0, 0.6, (E, W))[..., None]
s = np.zeros((SH, W, 4), np.float32); s[:E, :, :3] = up; s[:E, :, 3] = 255; s[E:, :, :3] = top; f = np.linspace(0, 1, keep)[:, None]; s[E:, :, 3] = 255 * (1 - f * f * (3 - 2 * f))
out = Path(sys.argv[3])
Image.fromarray(far.clip(0, 255).round().astype(np.uint8)).save(out / 'w8glide-far.webp', 'WEBP', quality=88, method=6)
Image.fromarray(s.clip(0, 255).round().astype(np.uint8), 'RGBA').save(out / 'w8glide-sky.webp', 'WEBP', quality=88, method=6)
print('far', far.shape, (out / 'w8glide-far.webp').stat().st_size // 1024, 'KB; sky', s.shape, (out / 'w8glide-sky.webp').stat().st_size // 1024, 'KB')
