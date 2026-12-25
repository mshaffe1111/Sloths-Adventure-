"""8-6's TREETOPS SEEN FROM ABOVE, from our own paint (ENG-SWIM): the leafy crowns of `w5crown-near.webp` (World 5's wood seen from its roof), made into one long hem of leaves that swoopArt.ts lays along any
   hill, its leaves always pointing out of it. No picture is bought.
     the hem      the crowns' upper edge pulled level (its small bumps stay), stretches of it joined softly, so that it repeats; it fades out downwards into the dark of the wood
     the light    its purple turned to night by how light each stroke is; the moon runs along its upper edge
   python3 -I tools/art/w8/treetops.py <repo> <out.webp>"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
root, out = Path(sys.argv[1]), sys.argv[2]
A = np.asarray(Image.open(root / 'src/assets/backdrops/w5crown-near.webp').convert('RGBA')).astype(np.float32)
A[:905, :420, 3] = 0  # (a scrap that floats over it)
TURNED = {2}  # (the second time a stretch comes it is turned over)
DEEP, OVER, JOIN, SCALE = 330, 46, 70, 0.55  # source px under the level edge and over it; how long a join is; its size in the game's picture
STRETCHES = [(425, 735), (1800, 2605), (425, 735), (3120, 3490)]


def stretch(x0, x1):
    a = A[:, x0:x1]; on = a[..., 3] > 110; top = np.where(on.any(0), on.argmax(0), 0).astype(np.float32)
    k = np.exp(-0.5 * (np.arange(-150, 151) / 48.0) ** 2); k /= k.sum(); base = np.convolve(np.pad(top, 150, mode='reflect'), k, 'valid')
    o = np.zeros((OVER + DEEP, x1 - x0, 4), np.float32)
    for x in range(x1 - x0): y0 = int(round(base[x])) - OVER; o[:, x] = a[y0:y0 + OVER + DEEP, x]
    return o


def join(p, q):
    w = np.linspace(0, 1, JOIN)[None, :, None]; w = w * w * (3 - 2 * w)
    a, b = p[:, -JOIN:], q[:, :JOIN]; al = a[..., 3:] * (1 - w) + b[..., 3:] * w
    rgb = (a[..., :3] * a[..., 3:] * (1 - w) + b[..., :3] * b[..., 3:] * w) / np.maximum(al, 1)
    return np.concatenate([p[:, :-JOIN], np.dstack([rgb, np.where(al > 127, 255, al)]), q[:, JOIN:]], 1)


hem = stretch(*STRETCHES[0])
for i, s in enumerate(STRETCHES[1:], 1): q = stretch(*s); hem = join(hem, q[:, ::-1] if i in TURNED else q)
# (its end runs on into its beginning)
hem = join(hem, hem[:, :JOIN * 2]); hem = np.concatenate([hem[:, -2 * JOIN:-JOIN], hem[:, JOIN:-2 * JOIN]], 1)
H, W = hem.shape[:2]; al = hem[..., 3] / 255; lum = hem[..., :3] @ np.array([0.35, 0.45, 0.2], np.float32)
lo, hi = np.percentile(lum[al > 0.9], [2, 99]); t = np.clip((lum - lo) / (hi - lo), 0, 1)
yy = np.arange(H)[:, None]; first = np.where((al > 0.5).any(0), (al > 0.5).argmax(0), H)[None]; d = np.clip((yy - first) / DEEP, 0, 1)
# lighter towards the moon, darker inwards; the strokes keep their order
t = np.clip(t * (1.05 - 0.6 * d) + 0.06 * (1 - d) ** 3, 0, 1)
ks = [0, 0.3, 0.62, 1]; cs = np.array([[7, 14, 28], [17, 36, 60], [42, 78, 110], [122, 166, 194]], np.float32)
rgb = np.stack([np.interp(t, ks, cs[:, i]) for i in range(3)], -1)
e = np.clip(1 - np.abs((yy - first) - 7) / 6, 0, 1)[..., None] * 0.7; rgb = rgb * (1 - e) + np.array([196, 222, 238], np.float32) * e
fade = np.clip((H - 1 - yy) / (DEEP * 0.55), 0, 1); al = al * fade * fade * (3 - 2 * fade)
im = Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8), 'RGBA').convert('RGBa').resize((round(W * SCALE), round(H * SCALE)), Image.LANCZOS).convert('RGBA')
im.save(out, 'WEBP', quality=88, method=6); print('treetops', im.size, 'the level edge at', round(OVER * SCALE), 'px;', Path(out).stat().st_size // 1024, 'KB')
