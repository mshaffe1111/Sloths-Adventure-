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
CPU, TW, BAND, SIDE = 2.5, 44, 16, 0.75   # BAND: world px shown under the floor line, fading out; SIDE: the hole rim and roots each side, x the trunk width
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
# (the full off-grey extent of rows fy-70..fy-30: above the roots, which spread near the floor; a crack in the bark at the middle column
# split a run-from-the-middle measure in two on topA)
sp = [(np.where(off[y] > 30)[0].min(), np.where(off[y] > 30)[0].max()) for y in range(fy - 70, fy - 30) if (off[y] > 30).any()]
x0 = int(np.median([s[0] for s in sp])); x1 = int(np.median([s[1] for s in sp]))
k = TW * CPU / (x1 - x0); print("floor row", fy, "trunk", x0, x1, "k", round(k, 3))
# alpha: above the floor, keyed from the grey (soft 18..42); under it, the trunk's columns widened 30% each side (its roots), feathered,
# fading to 0 over BAND world px (smoothstep)
a = np.clip((off - 18) / 24, 0, 1)
band = int(BAND * CPU / k); yb = min(H, fy + band)
w = x1 - x0; cx = (x0 + x1) / 2
# at and under the floor line the take paints a whole floor slab; the piece keeps only (1) the HOLE RIM: an oval round the trunk on the
# floor line (x radius (0.5 + SIDE) w, y radius 0.16 w, soft edge) and (2) the TRUNK going on down: its own columns, fading over BAND
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
e = np.sqrt(((xx - cx) / ((0.5 + SIDE) * w)) ** 2 + ((yy - fy) / (0.24 * w)) ** 2); oval = np.clip((1.0 - e) / 0.25, 0, 1)
col = np.clip((0.5 * w - np.abs(xx - cx)) / (0.08 * w) + 0.5, 0, 1)
t = np.clip((yy - fy) / max(1, yb - fy), 0, 1); fade = 1 - t * t * (3 - 2 * t)
keep = np.maximum(oval, col * fade)
z0 = fy - int(0.16 * w)   # from above the floor's lit top edge (a full-width line in the take) down: only the oval and the trunk
a[z0:] = a[z0:] * keep[z0:]
a[yb:] = 0
# the key's noise (webp grain on the grey) would stretch the box to the take's top: anything under 0.08, and any speck not joined to
# the piece, is cleared
from scipy import ndimage as nd
a[a < 0.08] = 0; lab, n = nd.label(a > 0); a[lab != 1 + int(np.argmax(nd.sum(a > 0, lab, range(1, n + 1))))] = 0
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
# the bark matched to World 3's kit trunk (the take painted it grey-green; the climb trunk beside it is brown): when KIT is set, the
# bark px (not the cyan rim glow, not the dark hollow) have their mean colour moved to the kit trunk's (per channel, MATCH of the way)
KIT = os.environ.get('KIT')
if KIT:
    kt = np.asarray(Image.open(KIT).convert('RGBA').crop((731, 0, 944, 420))).astype(np.float32); kt = kt[kt[:, :, 3] > 200][:, :3]
    p2 = np.asarray(Image.open(os.path.join(OUT, name + '.png')).convert('RGBA')).astype(np.float32)
    rgb = p2[:, :, :3]; lum = rgb @ np.array([0.3, 0.59, 0.11]); cyan = (rgb[:, :, 2] > rgb[:, :, 0] + 50) & (rgb[:, :, 1] > rgb[:, :, 0] + 50)
    bark = (p2[:, :, 3] > 200) & ~cyan & (lum > 35)
    m0, m1 = rgb[bark].mean(axis=0), kt.mean(axis=0); MATCH = 1.0
    gain = 1 + MATCH * (m1 / np.maximum(1, m0) - 1); rgb[bark] = (rgb[bark] * gain).clip(0, 255)
    Image.fromarray(np.dstack([rgb, p2[:, :, 3:]]).astype(np.uint8)).save(os.path.join(OUT, name + '.png'), optimize=True)
    print('bark matched to the kit trunk: mean', m0.round(), '->', (m0 * gain).round(), '(kit', m1.round(), ')')
