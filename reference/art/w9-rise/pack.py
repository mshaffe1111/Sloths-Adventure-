"""9-2's sheets: every picture at two dots a px, each cut to what is painted, with its own point; and the three walls, one and a half dots a px.
   python3 pack.py <dir with the pngs> <repo>   -> src/assets/w9/w9-rise.webp, w9-rise-wall.webp, src/game/risePaintData.ts
In <dir>: cat-*.png of stuck.py, face-*.png of face.py, crust-*.png of crust.py, air.py and more.py, wall-*.png and seam-*.png of wall.py"""
import sys, os, glob, numpy as np, cv2
from PIL import Image
src, repo = sys.argv[1:3]; ims = []; LATER = ('cat-all', 'all-crust', 'air-all', 'prints', 'ring', 'square', 'egg', 'sausage', 'plume', 'treetops', 'balcony', 'step-low', 'step-high', 'pillar', 'ledge', 'nest-back')   # (not wanted in the sheet)
POINT = {'cat': (124, 134), 'face': (58, 66)}   # (px, in the uncut picture; all the others: their left upper corner)
for f in sorted(glob.glob(src + '/cat-*.png') + glob.glob(src + '/face-*.png') + glob.glob(src + '/crust-*.png') + glob.glob(src + '/smoke-*.png')):
    n = os.path.basename(f)[:-4].replace('crust-', '')
    if n in LATER: continue
    a = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; h, w = a.shape[:2]; a = cv2.resize(a, (round(w * 2 / 3), round(h * 2 / 3)), interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:] / 255, 1e-3); px, py = (66, 206) if n == 'smoke-plume' else (a.shape[1] / 4, a.shape[0] / 4) if n[:5] == 'smoke' else POINT.get(n.split('-')[0], (0, 0))
    if n.split('-')[0] in POINT: ys, xs = np.where(a[..., 3] > 3); y0, x0 = max(0, ys.min() - 1), max(0, xs.min() - 1); a = a[y0:ys.max() + 2, x0:xs.max() + 2]; px, py = px - x0 / 2, py - y0 / 2
    ims.append((n, Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8), 'RGBA'), px, py))
W = 1500; x = y = row = 0; o = Image.new('RGBA', (W, 4096)); rows = []
for n, i, px, py in sorted(ims, key=lambda q: (-q[1].height, q[0])):
    if x + i.width > W: x, y, row = 0, y + row + 4, 0
    o.paste(i, (x, y)); rows.append(f"  '{n}': [{x}, {y}, {i.width}, {i.height}, {px:g}, {py:g}],"); x += i.width + 4; row = max(row, i.height)
assert y + row <= 4096, y + row
o = o.crop((0, 0, W, y + row)); p = repo + '/src/assets/w9/w9-rise.webp'; o.save(p, quality=88, method=6); print(o.size, os.path.getsize(p))
V = Image.new('RGBA', (1890, 1536 + 105)); [V.paste(Image.open(f'{src}/wall-{n}.png').convert('RGBA'), (k * 630, 0)) for k, n in enumerate(('low', 'mid', 'top'))]; [V.paste(Image.open(f'{src}/seam-{n}.png').convert('RGBA'), (k * 630, 1536)) for k, n in enumerate(('mid', 'top'))]; p = repo + '/src/assets/w9/w9-rise-wall.webp'; V.save(p, quality=84, method=6); print(V.size, os.path.getsize(p))
open(repo + '/src/game/risePaintData.ts', 'w').write("/** made by reference/art/w9-rise/pack.py; never by hand: each picture's place in w9-rise.webp (x, y, w, h), two dots a px, and its own point in it (px): the hole's middle at the floor's top, the floor under him, the middle of a face; else its left upper corner */\nexport const RISE_ART = {\n" + '\n'.join(rows) + "\n} as const satisfies Record<string, readonly [number, number, number, number, number, number]>;\n")
