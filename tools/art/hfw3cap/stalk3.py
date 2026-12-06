"""ART-W3CAP-c (the lead's stalk ruling 12-02): a cap's stalk grows to WHATEVER surface is below it (water, ground or a shelf), pale, lit at
the top where the cap's light falls, darkening down; one piece that tiles or stretches without a seam.
    python3 -I tools/art/hfw3cap/stalk3.py <cut dir> <cap name>
Reads <cap>-stalk.png (cutcap GROW: the take's stalk from the cap box's bottom to the painted waterline) and writes it back as a 3-SLICE
piece, same file, with picks.json <cap>.stalk.slices = [head_h, tile_h, foot_h] in cut px (2.5 a world px):
  head  (top HEAD of the stalk, fixed): the lit top under the gills, eased down to the shaft tone;
  tile  (middle, repeats or stretches): its rows' tone flattened to the shaft tone, its alpha one fixed column profile, and wrapped
        (the segment cross-faded with itself rolled half a tile), so tile + tile and head/tile/foot meet with no step;
  foot  (bottom FOOT, fixed): the base flaring a little and darkening into the surface it grows from.
The kit draws head, then the tile repeated (or stretched) to fill, then the foot, from the cap box's bottom down to the surface below.
A seam check prints the luminance and width step at each join (head|tile, tile|tile, tile|foot) and exits 1 if any is over LIM."""
import json, os, sys
import numpy as np
from PIL import Image
D, cap = sys.argv[1], sys.argv[2]
pj = os.path.join(D, 'picks.json'); picks = json.load(open(pj)); st = picks[cap]['stalk']
src = os.path.join(D, st.get('src', st['file']))
im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32)
LW = np.array([0.3, 0.59, 0.11])
SHAFT = 0.68   # the shaft's tone vs the take's middle (12-02 mock-up: at 1.0 a long stalk read as bright as the cap in the dark)
# 0. the raw stalk ends at the painted waterline (ripples, water tint): keep only rows whose solid run is under 1.3x the stalk's median width
wid0 = (im[:, :, 3] > 127).sum(axis=1); mw = np.median(wid0[wid0 > 0])
keep = np.where((wid0 > 0.5 * mw) & (wid0 < 1.3 * mw))[0]; im = im[keep.min(): keep.max() + 1]
c0 = np.where(im[0, :, 3] > 127)[0]; CX = int(st.get('dx_raw', st['dx']) + (c0.min() + c0.max()) // 2)   # the stalk's centre in the cap piece's x
# 1. straighten: each row shifted so its solid run's centre is the piece's centre (a leaning stalk would jog where head meets tile)
H, W0 = im.shape[:2]; W = int(mw * 1.6) // 2 * 2 + 8; st_ = np.zeros((H, W, 4), np.float32)
for y in range(H):
    c = np.where(im[y, :, 3] > 127)[0]
    if not len(c): continue
    cx = (c.min() + c.max()) // 2; x0 = W // 2 - cx
    lo, hi = max(0, -x0), min(W0, W - x0); st_[y, lo + x0: hi + x0] = im[y, lo:hi]
im = st_
def rowC(a):  # mean RGB of each row's solid px
    m = a[:, :, 3] > 200
    return np.array([a[i, m[i], :3].mean(axis=0) if m[i].any() else np.zeros(3) for i in range(a.shape[0])])
HEAD = round(0.38 * H); TL = round(0.40 * H); T0 = HEAD; T1 = T0 + TL; th = TL
C = rowC(im); Cmid = np.median(C[T0:T1], axis=0) * SHAFT; Lmid = float(Cmid @ LW)   # the shaft darker than the take: the light is the cap's
# 2. the tile: every row's colour matched to Cmid (hue AND tone), one alpha profile, wrapped
tile = im[T0:T1].copy()
prof = np.median(tile[:, :, 3], axis=0); tile[:, :, 3] = prof[None, :]
k = Cmid[None, :] / np.maximum(1, rowC(tile)); tile[:, :, :3] = (tile[:, :, :3] * k[:, None, :]).clip(0, 255)
rolled = np.roll(tile, th // 2, axis=0); w = (1 - np.abs(np.linspace(-1, 1, th)))[:, None, None]
tile = tile * w + rolled * (1 - w); tile[:, :, 3] = prof[None, :]
# 3. the head: the take's own lit top, eased over its whole height (a steady darkening from the lit top) to the tile's alpha and colour (smoothstep, colour per channel)
head = im[:HEAD].copy(); n = HEAD; t = np.linspace(0, 1, n) ** 1.3
seg = head[HEAD - n:]; seg[:, :, 3] = seg[:, :, 3] * (1 - t[:, None]) + prof[None, :] * t[:, None]
for _ in range(2):
    kk = 1 + t[:, None] * (Cmid[None, :] / np.maximum(1, rowC(seg)) - 1); seg[:, :, :3] = (seg[:, :, :3] * kk[:, None, :]).clip(0, 255)
# 4. the foot: the tile's own texture (two tiles' worth), darkening to Cfoot (deep blue-black) and flaring 1.0 -> 1.22 wide at its base
FOOT = round(0.55 * th); src2 = np.concatenate([tile, tile])[:FOOT]; Cfoot = np.array([10., 17., 26.])
foot = np.zeros_like(src2); t = np.linspace(0, 1, FOOT); te = t * t * (3 - 2 * t)
for y in range(FOOT):
    sx = 1 + 0.22 * t[y] ** 2; row = Image.fromarray(src2[y:y + 1].clip(0, 255).astype(np.uint8)).resize((round(W * sx), 1), Image.LANCZOS)
    r = np.asarray(row).astype(np.float32)[0]; x0 = (r.shape[0] - W) // 2; foot[y] = r[x0: x0 + W]
for _ in range(2):
    tgt = Cmid[None, :] * (1 - te[:, None]) + Cfoot[None, :] * te[:, None]
    kk = tgt / np.maximum(1, rowC(foot)); foot[:, :, :3] = (foot[:, :, :3] * kk[:, None, :]).clip(0, 255)
out = np.concatenate([head, tile, foot]).clip(0, 255); T1 = T0 + th; H = out.shape[0]
bb = Image.fromarray(out.astype(np.uint8)).getbbox(); out = out[:, bb[0]: bb[2]]
def rowL(a): return rowC(a) @ LW
# the seam check: luminance and solid-width step at each join, against the steps inside the piece
Lo = rowL(out); wid = (out[:, :, 3] > 127).sum(axis=1)
def step(r0, r1): return abs(Lo[r0] - Lo[r1]), abs(int(wid[r0]) - int(wid[r1]))
inner = np.percentile(np.abs(np.diff(Lo[5:-5])), 95)
LIM = max(3.0, 2 * inner)
bad = 0
for nm, (r0, r1) in (('head|tile', (T0 - 1, T0)), ('tile|tile', (T1 - 1, T0)), ('tile|foot', (T1 - 1, T1))):
    dl, dw = step(r0, r1); ok = dl <= LIM and dw <= 3; bad += not ok
    print(f'seam {nm}: dL {dl:.1f} (limit {LIM:.1f}), dwidth {dw} px', 'OK' if ok else 'FAIL')
if 'src' not in st:   # keep the raw stalk once, so a re-run starts from it
    raw = st['file'].replace('.png', '-raw.png'); Image.open(src).save(os.path.join(D, raw), optimize=True); st['src'] = raw
Image.fromarray(out.astype(np.uint8)).save(os.path.join(D, st['file']), optimize=True)
st['slices'] = [HEAD, th, FOOT]; st.setdefault('dx_raw', st['dx']); st['cx'] = CX; st['dx'] = int(round(CX - out.shape[1] / 2)); st['tile_world'] = round(th / 2.5, 1)
json.dump(picks, open(pj, 'w'), indent=1)
print(cap, 'stalk', out.shape[1::-1], 'slices', st['slices'], 'shaft L', round(Lmid), 'top L', round(float(Lo[:10].mean())), 'foot L', round(float(Lo[-10:].mean())))
sys.exit(1 if bad else 0)
