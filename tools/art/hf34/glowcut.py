"""Glow pieces painted on black -> RGBA keyed by their own light (alpha from the brightest channel), trimmed.
    python3 -I glowcut.py key <in.png> <out.png> [floor]          whole picture keyed, trimmed to the light + 8 px
    python3 -I glowcut.py strip <in.png> <out.png> <w> <y0> <h> <fade>  a vertical tile: w px wide round the brightest column, rows
                                                                        y0..y0+h, the last <fade> rows cross-faded into the first
"""
import sys
import numpy as np
from PIL import Image


def key(a, floor=10.0):
    rgb = a[..., :3].astype(np.float32)
    v = rgb.max(axis=2)
    al = np.clip((v - floor) / (255.0 - floor), 0, 1)
    col = np.where(al[..., None] > 1e-3, np.clip(rgb / np.maximum(al[..., None], 1e-3), 0, 255), 0)
    return np.dstack([col, al * 255]).astype(np.uint8)


def trim(k, pad=8):
    ys, xs = np.where(k[..., 3] > 6)
    y0, y1 = max(0, ys.min() - pad), min(k.shape[0], ys.max() + pad + 1)
    x0, x1 = max(0, xs.min() - pad), min(k.shape[1], xs.max() + pad + 1)
    return k[y0:y1, x0:x1]


if sys.argv[1] == 'key':
    a = np.asarray(Image.open(sys.argv[2]).convert('RGB'))
    fl = float(sys.argv[4]) if len(sys.argv) > 4 else 10.0
    k = trim(key(a, fl))
    Image.fromarray(k, 'RGBA').save(sys.argv[3])
    print(sys.argv[3], k.shape[1], 'x', k.shape[0])
elif sys.argv[1] == 'strip':
    a = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.float32)
    w, y0, h, fade = (int(x) for x in sys.argv[4:8])
    col = a.max(axis=2)[y0:y0 + h].mean(axis=0)
    cx = int(np.argmax(np.convolve(col, np.ones(9) / 9, 'same')))
    x0 = max(0, cx - w // 2)
    s = a[y0:y0 + h + fade, x0:x0 + w]
    body, tail = s[:h].copy(), s[h:h + fade]
    t = np.linspace(1, 0, fade)[:, None, None]
    body[:fade] = body[:fade] * (1 - t) + tail * t  # the rows after the tile's end fade into its start: it wraps
    fl = float(sys.argv[8]) if len(sys.argv) > 8 else 10.0
    k = key(np.clip(body, 0, 255).astype(np.uint8), fl).astype(np.float32)
    xx = np.abs(np.arange(w) - (cx - x0)) / (w / 2)          # 0 at the thread, 1 at the strip's sides
    win = np.clip((1 - xx) / 0.35, 0, 1) ** 1.5               # the outer 35% fades to nothing: no box edge
    k[..., 3] *= win[None, :]
    k = np.clip(k, 0, 255).astype(np.uint8)
    Image.fromarray(k, 'RGBA').save(sys.argv[3])
    print(sys.argv[3], 'centre x', cx, k.shape[1], 'x', k.shape[0])
