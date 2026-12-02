"""ART-W3CAP-c (R-165.663): cut a trunk-top take into a ship piece at Pokey's scale.
    python3 -I tools/art/hfw3trunk/cuttop.py <take.png> <name> <out dir>
The take: a trunk standing up through a dark floor slab on flat grey (starts.py). The piece = the trunk above the floor (grey keyed out)
+ a BAND under the floor line where only the trunk (and the roots at its lip) carry on, fading down: drawn over the engine's floor it
says 'this goes on DOWN'. Scaled so the trunk at the floor line is TW world px wide (World 3's climb trunk is drawn ~40 wide: w3#trunk
on_screen_px 40x72; TW 44 covers it), CPU 2.5 cut px a world px. Writes <out>/<name>.png and <out>/picks.json (floor_y = the floor line
in cut px from the top: lay it ON the floor top at the trunk's x; cx = the trunk's centre)."""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
take, name, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
CPU, TW, BAND = 2.5, 44, 34   # BAND: world px of trunk shown under the floor line, fading out
T = np.asarray(Image.open(take).convert('RGB')).astype(np.float32); H, W = T.shape[:2]
g = np.median(np.concatenate([T[:40].reshape(-1, 3), T[:, :20].reshape(-1, 3)]), axis=0)
off = np.abs(T - g).max(axis=2)
frac = (off > 30).mean(axis=1)
fy = int(next(y for y in range(H // 4, H) if frac[y] > 0.85 and frac[min(H - 1, y + 8)] > 0.85))
# the trunk span just above the floor (the widest off-grey run through the middle column, rows fy-30..fy-10)
def span(y):
    m = off[y] > 30; c = W // 2
    if not m[c]: c = int(np.argmin(np.abs(np.where(m)[0] - c))) if m.any() else c
    l = c
    while l > 0 and m[l - 1]: l -= 1
    r = c
    while r < W - 1 and m[r + 1]: r += 1
    return l, r
sp = [span(y) for y in range(fy - 40, fy - 8)]; x0 = int(np.median([s[0] for s in sp])); x1 = int(np.median([s[1] for s in sp]))
k = TW * CPU / (x1 - x0)
# alpha: above the floor, keyed from the grey (soft 18..42); under it, the trunk's columns widened 30% each side (its roots), feathered,
# fading to 0 over BAND world px (smoothstep)
a = np.clip((off - 18) / 24, 0, 1)
band = int(BAND * CPU / k); yb = min(H, fy + band)
w = x1 - x0; L, R = int(x0 - 0.3 * w), int(x1 + 0.3 * w)
cols = np.zeros(W, np.float32); cols[max(0, L):min(W, R)] = 1
cols = np.asarray(Image.fromarray((cols * 255).astype(np.uint8)[None, :].repeat(4, 0)).filter(ImageFilter.GaussianBlur(0.12 * w)))[0] / 255
t = np.linspace(0, 1, yb - fy); fade = 1 - t * t * (3 - 2 * t)
a[fy:yb] = cols[None, :] * fade[:, None]
a[yb:] = 0
# the roots' moss lip a touch above the floor line belongs to the floor strip (a full-width green band): keep only near the trunk there
lip = int(0.06 * band); a[fy - lip: fy] *= np.maximum(cols, (off[fy - lip: fy] > 30) * (np.arange(W)[None, :] >= L) * (np.arange(W)[None, :] <= R))
rgba = np.dstack([T, a * 255]).clip(0, 255).astype(np.uint8)
im = Image.fromarray(rgba).resize((round(W * k), round(H * k)), Image.LANCZOS)
bb = im.getbbox(); im = im.crop(bb)
os.makedirs(OUT, exist_ok=True); im.save(os.path.join(OUT, name + '.png'), optimize=True)
floor_y = round(fy * k) - bb[1]; cx = round((x0 + x1) / 2 * k) - bb[0]
pj = os.path.join(OUT, 'picks.json'); picks = json.load(open(pj)) if os.path.exists(pj) else {}
picks[name] = dict(file=name + '.png', cpu=CPU, floor_y=floor_y, cx=cx, take=os.path.basename(take), trunk_w=TW,
                   rise_world=round(floor_y / CPU, 1), w_world=round(im.width / CPU, 1), h_world=round(im.height / CPU, 1))
json.dump(picks, open(pj, 'w'), indent=1)
print(name, im.size, f'floor line {floor_y} cut px from the top: rises {floor_y / CPU:.0f} world px = {floor_y / CPU / 89.1:.2f} Pokey; '
      f'{im.width / CPU:.0f} wide; trunk {TW} at the floor')
