"""ART-W3CAP (R-165.636): cut a cap take into a ship piece at Pokey's scale.
    python3 -I tools/art/hfw3cap/cutcap.py <take.png> <name> <footing width in world units> <out dir>
1. tools/art/hfnext/cut.py keys the flat grey (glow mode: the painted halo is un-mixed from the grey, not cut off).
2. Scale so the FOOTING is <units> world px (the lead 11-30: the w3-shelf-hops shelf it stands in for, 1:1), CPU 2.5 cut px a unit.
3. Crop the box to MAXH world px (0.90 Pokey: the platform cap 1.0, room for a 1.08x stretch) from the halo's top; the stalk's lower part fades to clear, so it
   reads as sinking into the dark water the engine draws (the water is the engine's, not painted here).
4. The footing: walk_y = the cap's top line (the first row whose alpha >= 0.6, the median across the middle 60% of the cap), x span =
   the columns whose top lies within TOPTOL 5 world px of it (the dome's shoulder: his feet hang no more than that at the ends). Writes <out>/<name>.png and updates <out>/picks.json.
"""
import json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
take, name, units, OUT = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
CPU, MAXH, FADE, TOPTOL = 2.5, 0.90 * 89.1, 0.40, 5
tmp = tempfile.mktemp(suffix='.png')
r = subprocess.run([sys.executable, '-I', 'tools/art/hfnext/cut.py', take, tmp, '1', 'glow'], capture_output=True, text=True); print(r.stdout.strip()); r.check_returncode()
im = Image.open(tmp).convert('RGBA'); os.remove(tmp)
# refill the stalk: cut.py's glow flood (40 px through px lighter than the grey) also reaches into the PALE STALK and un-mixes it (its
# colour tinted cyan and thinned), leaving a hard band where the flood stops. Below the cap (the first row past the widest where the solid
# run is under 45% of the cap), the stalk is each row's contiguous run of take px off the grey by > 45 through its middle column; its inside, 3 px in
# from each end, gets the TAKE's own colour back (cut.py prints its box in take px at K 1) and full alpha.
import re
box = [int(v) for v in re.findall(r'np.int64\((\d+)\)', r.stdout)[:4]] or [int(v) for v in re.search(r'box \((\d+), (\d+), (\d+), (\d+)\)', r.stdout).groups()]
T = np.asarray(Image.open(take).convert('RGB')).astype(np.float32)[box[1]:box[3], box[0]:box[2]]
q = np.asarray(im).astype(np.float32); al = q[:, :, 3]
wid = (al > 153).sum(axis=1); rmax = int(np.argmax(wid))
below = np.where(wid[rmax:] < 0.45 * wid[rmax])[0]
if len(below) and T.shape[:2] == q.shape[:2]:
    # the stalk's extent from the TAKE (px well off the flat grey: the glow cut's alpha there is the flood's, not the paint's)
    gbg = np.median(np.concatenate([T[0], T[:, 0], T[:, -1]]), axis=0); body = np.abs(T - gbg).max(axis=2) > 45
    y0 = rmax + int(below[0]); mid = int(np.median(np.where(al[y0] > 127)[0]))
    for y in range(y0, im.height):
        if not body[y, mid]: continue
        l = mid
        while l > 0 and body[y, l - 1]: l -= 1
        rr = mid
        while rr < im.width - 1 and body[y, rr + 1]: rr += 1
        if rr - l > 8:
            q[y, l + 3: rr - 2, :3] = T[y, l + 3: rr - 2]; al[y, l + 3: rr - 2] = 255
    q[:, :, 3] = al; im = Image.fromarray(q.astype(np.uint8))
else:
    print('stalk refill skipped (box', box, T.shape, q.shape, ')')
a = np.asarray(im)[:, :, 3] / 255.0
solid = a >= 0.6
# the footing at the take's own size: the cap's top line and the columns whose top lies within TOPTOL world px of it
def footing(px, upx):
    # the cap's top line is its dark ink outline under the painted halo (the halo is near-opaque cyan right down to the line, so
    # alpha cannot find it): per column the first row that is opaque (alpha > 0.85) and dark (luminance < 170), median-smoothed
    al = px[:, :, 3] / 255.0; lum = px[:, :, 0] * 0.3 + px[:, :, 1] * 0.59 + px[:, :, 2] * 0.11
    ink = (al > 0.85) & (lum < 170); solid = al >= 0.6
    tops = np.array([np.argmax(ink[:, c]) if ink[:, c].any() else 10**6 for c in range(ink.shape[1])], dtype=float)
    tops = np.array([np.median(tops[max(0, c - 3): c + 4]) for c in range(len(tops))])
    r = int(np.argmax(solid[: solid.shape[0] // 2].sum(axis=1))); span = np.where(solid[r])[0]
    if len(span) < 2: return 0, 0, 1
    c0, c1 = span.min(), span.max()
    wy = int(np.median(tops[c0 + (c1 - c0) // 5: c1 - (c1 - c0) // 5]))
    tol = max(2, TOPTOL * upx)
    on = np.where(np.abs(tops - wy) <= tol)[0]; on = on[(on >= c0) & (on <= c1)]
    if len(on) < 2: return wy, int(c0), int(c0) + 1
    return wy, int(on.min()), int(on.max())
# TOPTOL is in WORLD px (his feet may hang at most that far over the dome's shoulder at the footing's ends); the take's px a unit is
# not known until the footing is, so two passes
P0 = np.asarray(im).astype(np.float32)
wy, x0, x1 = footing(P0, 1.0)
for _ in range(3):
    upx = (x1 - x0) / units; wy, x0, x1 = footing(P0, upx)
# scale so the footing is <units> world px (the brick's shelf width it stands in for, 1:1) at CPU cut px a unit
k = units * CPU / (x1 - x0)
src = im
for _ in range(4):   # rescale until the footing measured on the CUT is the brick's width within 2%
    im = src.resize((round(src.width * k), round(src.height * k)), Image.LANCZOS)
    H = round(MAXH * CPU)
    top = max(0, int(np.argmax((np.asarray(im)[:, :, 3] > 8).any(axis=1))))
    im = im.crop((0, top, im.width, min(top + H, im.height)))
    px = np.asarray(im).astype(np.float32)
    wy, x0, x1 = footing(px, CPU)
    got = (x1 - x0) / CPU
    if abs(got - units) <= 0.02 * units: break
    k *= min(1.5, units / got)
print('footing', f'{got:.1f}', 'of', units, 'OK' if abs(got - units) <= 0.02 * units else 'FAIL (a dome: no flat top this wide)')
if abs(got - units) > 0.02 * units: sys.exit(1)
# fade the stalk's lower part: below the cap's underside, alpha ramps to 0 over the bottom FADE of the box
y_f0 = round(im.height * (1 - FADE))
t = np.linspace(0, 1, im.height - y_f0); ramp = np.ones(im.height, np.float32); ramp[y_f0:] = 1 - t * t * (3 - 2 * t)   # smoothstep: no kink where it starts (a (1-t)^1.4 ramp showed a band)
px[:, :, 3] *= ramp[:, None]
# feather the halo's outer edge (cut.py's glow keying leaves it ragged at the grey's tolerance): where the piece is not solid paint
# (alpha < 0.9), alpha = the lesser of itself and its blur, so the halo thins out smoothly instead of stopping at a frayed line
from PIL import ImageFilter
al = Image.fromarray(px[:, :, 3].clip(0, 255).astype(np.uint8)); bl = np.asarray(al.filter(ImageFilter.GaussianBlur(3 * CPU))).astype(np.float32)
soft = px[:, :, 3] < 0.9 * 255
px[:, :, 3] = np.where(soft, np.minimum(px[:, :, 3], bl), px[:, :, 3])
# trim clear columns
out = Image.fromarray(px.clip(0, 255).astype(np.uint8))
bb = out.getbbox(); out = out.crop((bb[0], 0, bb[2], out.height)); x0 -= bb[0]; x1 -= bb[0]
os.makedirs(OUT, exist_ok=True)
out.save(os.path.join(OUT, name + '.png'), optimize=True)
pj = os.path.join(OUT, 'picks.json')
picks = json.load(open(pj)) if os.path.exists(pj) else {}
picks[name] = dict(file=name + '.png', cpu=CPU, walk=[wy, x0, x1], take=os.path.basename(take), units=units)
json.dump(picks, open(pj, 'w'), indent=1)
print(name, out.size, 'walk', wy, x0, x1, f'= {(x1 - x0) / CPU:.0f} units wide, {out.height / CPU / 89.1:.2f} Pokey tall')
