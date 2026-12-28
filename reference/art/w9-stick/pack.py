"""9-3's sheet: stick.py's, branch.py's, roof.py's and pot.py's pictures at two dots a px.   python3 pack.py <dir with o/ b/ r/ p/> <repo>   -> src/assets/w9/w9-canopy.webp, src/game/canopyPaintData.ts (each picture's place, and where its own point lies in it, px)"""
import sys, os, json, glob, numpy as np, cv2
from PIL import Image
src, repo = sys.argv[1:3]; ims = []; at = {}
WRAP = {'roof-mass': (3, 3), 'roof-low': (3, 0), 'roof-bough': (3, 0), 'roof-stick': (3, 0), 'roof-side': (0, 3), 'deep-0': (3, 0), 'deep-1': (3, 0), 'branch-trunk': (0, 3)}   # (what follows on itself has a rim of what comes next, so that no line stands where two meet)
for d, pre, js in (('o', '', 'parts'), ('b', 'branch-', 'branch'), ('r', '', 'roof'), ('p', '', 'pot')):
    J = json.load(open(f'{src}/{d}/{js}.json'))
    for n, p in J.items():
        i = Image.open(f'{src}/{d}/{pre}{n}.png').convert('RGBA'); k = 1. if n.startswith(('hold', 'deep')) else 2 / 3
        if n == 'roof-mass': k = 1 / 3
        a = np.asarray(i).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; h, w = a.shape[:2]; a = a if k == 1 else cv2.resize(a, (round(w * k), round(h * k)), interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:] / 255, 1e-3); px, py = WRAP.get(pre + n, (0, 0)); a = np.pad(a, ((py, py), (px, px), (0, 0)), 'wrap'); ims.append((pre + n if n in ('strip',) or d == 'b' else n, Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8), 'RGBA'))); at[ims[-1][0]] = p
W = 1524; x = y = row = 0; o = Image.new('RGBA', (W, 4096)); rows = []
for n, i in sorted(ims, key=lambda q: (-q[1].height, q[0])):
    if x + i.width > W: x, y, row = 0, y + row + 4, 0
    o.paste(i, (x, y)); u, v = WRAP.get(n, (0, 0)); rows.append(f"  '{n}': [{x + u}, {y + v}, {i.width - 2 * u}, {i.height - 2 * v}, {round(at[n][0], 2):g}, {round(at[n][1], 2):g}],"); x += i.width + 4; row = max(row, i.height)
assert y + row <= 4096, y + row
o = o.crop((0, 0, W, y + row)); p = repo + '/src/assets/w9/w9-canopy.webp'; o.save(p, quality=86, method=6); print(o.size, os.path.getsize(p))
open(repo + '/src/game/canopyPaintData.ts', 'w').write("/** made by reference/art/w9-stick/pack.py; never by hand: each picture's place in w9-canopy.webp (x, y, w, h; two dots a px, roof-mass and the deep ones one) and its own point in it (px): a joint, a middle, the line he stands on */\nexport const CANOPY_ART = {\n" + '\n'.join(rows) + "\n} as const satisfies Record<string, readonly [number, number, number, number, number, number]>;\n")
