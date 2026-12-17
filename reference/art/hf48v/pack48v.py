"""Bring-back for paint-48v (the lead, 12-17). In the HF sandbox:
  python pack48v.py sheet                      -> b64/sheet.b64 (the contact sheet, jpg q80, 1400 px wide)
  python pack48v.py key <take> <w>             -> b64/<take>.b64 (keyed off magenta, webp q90 with alpha, <w> px wide) + check jpg
  python pack48v.py src <take> <q>             -> b64/<take>.b64 (the take as webp q<q>, for a later local re-cut)
Each .b64 is padded with '|' + 'X'*n to a multiple of 100000 bytes so every read of it is saved to a file, never printed inline."""
import base64, glob, io, os, sys
import numpy as np
from PIL import Image
OUT, B64 = 'out', 'b64'
os.makedirs(B64, exist_ok=True)

def key(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    border = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    alpha = np.clip((np.sqrt(((a - bg) ** 2).sum(-1)) - 38.0) / 82.0, 0, 1)
    c = np.clip((a - (1 - alpha[..., None]) * bg) / np.maximum(alpha, 1e-3)[..., None], 0, 255)
    spill = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]
    fix = np.clip(spill, 0, None)[..., None] * np.array([1.0, 0.0, 1.0])
    c = np.clip(c - fix * (alpha < 0.98)[..., None], 0, 255)
    from scipy import ndimage
    lab, n = ndimage.label(alpha > 0.5)
    if n > 1:
        sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1))
        keep = ndimage.binary_dilation(lab == 1 + int(np.argmax(sizes)), iterations=6)
        alpha = np.where(keep, alpha, 0)
    out = Image.fromarray(np.dstack([c, alpha * 255]).astype(np.uint8), 'RGBA')
    return out.crop(out.getbbox())

def emit(name, data):
    s = base64.b64encode(data).decode()
    pad = (-(len(s) + 1)) % 100000
    open(os.path.join(B64, name + '.b64'), 'w').write(s + '|' + 'X' * pad)
    print('B64', name, len(data), 'bytes', (len(s) + 1 + pad) // 100000, 'chunks')

mode = sys.argv[1]
if mode == 'sheet':
    f = sorted(glob.glob(os.path.join(OUT, '*sheet*.jpg')) + glob.glob(os.path.join(OUT, '*sheet*.png')))[0]
    im = Image.open(f).convert('RGB'); im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80); emit('sheet', b.getvalue())
elif mode == 'key':
    take, w = sys.argv[2], int(sys.argv[3])
    k = key(Image.open(os.path.join(OUT, take + '.png')))
    k = k.resize((w, round(k.height * w / k.width)), Image.LANCZOS)
    b = io.BytesIO(); k.save(b, 'WEBP', quality=90); emit(take, b.getvalue())
    chk = Image.new('RGB', k.size, (90, 110, 120)); chk.paste(k, (0, 0), k); chk.save(os.path.join(B64, take + '-check.jpg'), quality=85)
elif mode == 'src':
    take, q = sys.argv[2], int(sys.argv[3])
    b = io.BytesIO(); Image.open(os.path.join(OUT, take + '.png')).convert('RGB').save(b, 'WEBP', quality=q); emit(take, b.getvalue())
