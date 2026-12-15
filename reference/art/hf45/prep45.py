"""Key 4-5's net takes (spec-45a) off cobalt and bring them down to working sizes, for the lead to compose the net set at home.
Runs in the HF sandbox: python prep45.py <stills dir> <out dir>. Keying = hf44/cut44.py's key_cobalt (median border colour, de-spilled,
largest blobs kept). Writes <take>.webp (RGBA, working size) and sheet45.jpg (every take on dark and light)."""
import sys, os, glob
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
WORK = {'net-cord': (900, 220), 'net-knot': (200, 200), 'net-whole': (640, 640), 'net-slack': (700, 300)}
def key_cobalt(im, keep_all=False):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    border = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    d = np.sqrt(((a - bg) ** 2).sum(-1))
    alpha = np.clip((d - 38.0) / (120.0 - 38.0), 0, 1)
    al = np.maximum(alpha, 1e-3)[..., None]
    c = np.clip((a - (1 - alpha[..., None]) * bg) / al, 0, 255)
    edge = (alpha > 0) & (alpha < 0.95)
    rg = (c[..., 0] + c[..., 1]) / 2
    c[..., 2] = np.where(edge & (c[..., 2] > rg + 20), rg + 20, c[..., 2])
    if not keep_all:
        try:
            from scipy import ndimage
            lab, n = ndimage.label(alpha > 0.5)
            if n > 1:
                sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1))
                keep = [i + 1 for i, s in enumerate(sizes) if s >= max(sizes) * 0.04]
                alpha = alpha * ndimage.binary_dilation(np.isin(lab, keep), iterations=4)
        except Exception as e:
            print('no scipy', e)
    return Image.fromarray(np.dstack([c, alpha * 255]).astype(np.uint8), 'RGBA')
def crop(im, pad=2):
    bb = im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
    return im.crop((max(0, bb[0] - pad), max(0, bb[1] - pad), min(im.width, bb[2] + pad), min(im.height, bb[3] + pad))) if bb else im
cuts = []
for f in sorted(glob.glob(os.path.join(SRC, '*.png'))):
    name = os.path.basename(f)[:-4]
    base = next((k for k in WORK if name.startswith(k)), None)
    if not base:
        continue
    im = key_cobalt(Image.open(f), keep_all=(base == 'net-whole'))
    im = crop(im)
    bw, bh = WORK[base]
    s = min(bw / im.width, bh / im.height, 1.0)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.webp'), quality=92)
    cuts.append((name, im)); print(name, im.size)
W = 1400; x = y = 0; rowh = 0; pos = []
for n, im in cuts:
    if x + im.width + 20 > W: x = 0; y += rowh + 30; rowh = 0
    pos.append((x, y)); x += im.width + 20; rowh = max(rowh, im.height)
H = y + rowh + 10
sheet = Image.new('RGB', (W, H * 2 + 20), (240, 236, 226))
sheet.paste((34, 38, 44), (0, 0, W, H))
for (n, im), (px, py) in zip(cuts, pos):
    sheet.paste(im, (px, py), im); sheet.paste(im, (px, py + H + 20), im)
sheet.save(os.path.join(OUT, 'sheet45.jpg'), quality=80)
