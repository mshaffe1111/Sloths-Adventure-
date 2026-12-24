# ENG-SPIREFOOT 2: the fern bridge for the turning spire (src/assets/props/w4-props.webp frondBridge, 408 x 130, ours). On 4-3 it is drawn
# once, stretched to its gap; 4-9's gaps are 480 to 700 world px, so it stood twice Pokey's height and blurred. Here it is made into a deck of
# any length at the painting's own px (2 px a world px): bent so its stem lies flat (w4Play.ts FROND_DECK), its key fringe (red outlines, pink and
# white in the gaps) taken out, and cut as ROOT | a TILE that repeats | TIP, side by side in one picture (spire/spireFern.ts has the columns).
#   python3 tools/art/spire/fern-deck.py      -> src/assets/w4-49/fern-deck.webp, and prints the columns
from PIL import Image
import numpy as np
X, Y, W, H = 417, 1186, 408, 130
a = np.array(Image.open('src/assets/props/w4-props.webp').convert('RGBA').crop((X, Y, X + W, Y + H))).astype(float)
r, g, b, al = [a[..., i] for i in range(4)]
# the fringe: dark red outline -> the leaf's own dark green; pink and white caught in the gaps -> clear
lum = (r + g + b) / 3; red = (r > g + 4) & (al > 0) & ((lum < 62) | (b > g))
bright = (al > 0) & (((r > 150) & (b > 110) & (abs(r - g) < 60) & (b > g * 0.8)) | ((r > g + 25) & (b > g - 5) & (lum > 60)))
al[bright] = 0
dark = red & ~bright
a[dark, 0], a[dark, 1], a[dark, 2] = 24, 34, 18
al[al < 90] = 0
# bend: every column lowered so the stem's top lies on one row
top = lambda c: 135.1 - 0.4456 * c + 0.0010804 * c * c
tops = np.array([top(c + .5) for c in range(W)]); hi = tops.max(); lo = tops.min()
out = np.zeros((int(np.ceil(hi - lo + H)) + 1, W, 4))
pm = a.copy(); pm[..., :3] *= (al / 255)[..., None]; pm[..., 3] = al
for c in range(W):
    d = hi - tops[c]; i = int(d); f = d - i
    out[i:i + H, c] += pm[:, c] * (1 - f); out[i + 1:i + 1 + H, c] += pm[:, c] * f
# the parts, cut where no leaf is cut: down the painting's one clear gap (column B), and along the slope between two leaves that lean left
# (from OVER px left of column A at the top to column A at the stem's foot), so a tile's first leaf lies over the last one of the part before it
A, B, OVER, STEM = 178, 298, 40, 64
off = lo_row = np.where(out[..., 3].max(1) > 8)[0][0]
out = out[off:np.where(out[..., 3].max(1) > 8)[0][-1] + 1]; hh = out.shape[0]
line = lambda y: A - OVER * max(0, 1 - y / STEM)
right = np.array([[c + .5 >= line(y) for c in range(W)] for y in range(hh)])
root = out[:, :A].copy(); root[right[:, :A]] = 0
tile = out[:, A - OVER:B].copy(); tile[~right[:, A - OVER:B]] = 0
tip = out[:, B:]
# (the stem and the bark run on: the tile's last 10 columns under the leaves go over into the painting just before its first)
for i in range(10):
    k = (i + 1) / 11; y = STEM - 4
    tile[y:, -10 + i] = tile[y:, -10 + i] * (1 - k) + out[y:, A - 10 + i] * k
pad = np.zeros((hh, 4, 4)); sheet = np.concatenate([root, pad, tile, pad, tip], 1)
rgb = np.where(sheet[..., 3:] > 1, sheet[..., :3] * 255 / np.maximum(sheet[..., 3:], 1), 0)
im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(sheet[..., 3], 0, 255)]).astype('uint8'), 'RGBA')
im.save('src/assets/w4-49/fern-deck.webp', quality=94, method=6)
print(f'{im.size}: deck row {hi - off:.1f}; root 0..{A}; tile {A + 4}..{A + 4 + OVER + B - A}, its first {OVER} over the part before; tip {A + 8 + OVER + B - A}..{im.width}')
