"""9-2's sheet: the pictures of cat.py and crust.py at two dots a px, and the shaft's back wall out of World 9's own rock.   python3 pack.py <dir with the pngs> <repo>   -> src/assets/w9/w9-rise.webp, w9-rise-back.webp, src/game/risePaintData.ts"""
import sys, os, glob, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
src, repo = sys.argv[1:3]; ims = []
for f in sorted(glob.glob(src + '/cat-*.png') + glob.glob(src + '/crust-*.png')):
    n = os.path.basename(f)[:-4].replace('crust-', '')
    if n in ('cat-all', 'all-crust'): continue
    a = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; h, w = a.shape[:2]; a = cv2.resize(a, (round(w * 2 / 3), round(h * 2 / 3)), interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:] / 255, 1e-3); ims.append((n, Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8), 'RGBA')))
W = 1240; x = y = row = 0; o = Image.new('RGBA', (W, 2400)); rows = []
for n, i in sorted(ims, key=lambda q: (-q[1].height, q[0])):
    if x + i.width > W: x, y, row = 0, y + row + 4, 0
    o.paste(i, (x, y)); rows.append(f"  '{n}': [{x}, {y}, {i.width}, {i.height}],"); x += i.width + 4; row = max(row, i.height)
o = o.crop((0, 0, W, y + row)); p = repo + '/src/assets/w9/w9-rise.webp'; o.save(p, quality=88, method=6); print(o.size, os.path.getsize(p))
open(repo + '/src/game/risePaintData.ts', 'w').write("/** made by reference/art/w9-rise/pack.py; never by hand: each picture's place in w9-rise.webp (x, y, w, h), two dots a px */\nexport const RISE_ART = {\n" + '\n'.join(rows) + "\n} as const satisfies Record<string, readonly [number, number, number, number]>;\n")
# the back wall: 420 x 1200, one dot a px, two courses of the rock (each half a tile on from the other, as they meet), dark, colder and quieter than the ground, darker to its sides
T = np.asarray(Image.open(repo + '/src/assets/ground/w9.webp').convert('RGB').crop((0, 0, 1024, 1024)).resize((600, 600), Image.LANCZOS)).astype(np.float32); T = np.tile(T, (1, 3, 1)); b = np.concatenate([T[:, 90:510], T[:, 390:810]]); g = b.mean(-1, keepdims=True); b = b * .4 + g * np.array((.98, .96, 1.12)) * .6; b = (b - b.mean()) * .52 + np.array((52, 49, 62.)); u = np.abs(np.linspace(-1, 1, 420))[None, :, None]; b *= 1 - .38 * u ** 3; Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).save(repo + '/src/assets/w9/w9-rise-back.webp', quality=80, method=6); print(os.path.getsize(repo + '/src/assets/w9/w9-rise-back.webp'))
