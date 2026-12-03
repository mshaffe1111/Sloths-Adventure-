"""ART-W3CAP-c: polish a cut cap whose take painted square dabs on its face and left a frayed halo edge (capW growW-s11, seen at 2x).
    python3 -I tools/art/hfw3cap/polish.py <cut dir> <cap>
1. The cap's face (solid px, alpha > 0.97, from the top down to FACE cut px under the walk line, i.e. above the gill line): blended
   MIX with its own Gaussian blur (radius R), so the square dabs melt into the paint; the ink line and the gills below are untouched.
2. The halo (every px off the cap's solid body, which starts 2 px above its ink top line): alpha = its blur (radius HB), so the
   frayed edge (the glow key's tolerance line) becomes a smooth falloff. Run once per cut (it is not idempotent)."""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
D, cap = sys.argv[1], sys.argv[2]
p = json.load(open(os.path.join(D, 'picks.json')))[cap]; f = os.path.join(D, p['file'])
im = Image.open(f).convert('RGBA'); px = np.asarray(im).astype(np.float32)
wy = p['walk'][0]; FACE, R, MIX, HB = 34, 5, 0.7, 7
bl = np.asarray(im.filter(ImageFilter.GaussianBlur(R))).astype(np.float32)
m = (px[:, :, 3] > 0.97 * 255); m[wy + FACE:] = False
# keep the ink: no blur on dark px (the outline) or right next to it
lum = px[:, :, :3] @ np.array([0.3, 0.59, 0.11]); ink = np.asarray(Image.fromarray((lum < 60).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(5))) > 0
m &= ~ink
px[m, :3] = px[m, :3] * (1 - MIX) + bl[m, :3] * MIX
a = Image.fromarray(px[:, :, 3].clip(0, 255).astype(np.uint8)); ab = np.asarray(a.filter(ImageFilter.GaussianBlur(HB))).astype(np.float32)
# the cap itself: solid px darker than the halo's cyan (lum < 170), its holes (the bright spots, the lit rim inside the ink) filled
from scipy import ndimage as nd
body = nd.binary_fill_holes((px[:, :, 3] > 0.97 * 255) & (lum < 170)); body[: max(0, wy - 3)] = False
lab, n = nd.label(body); body = lab == (1 + int(np.argmax(nd.sum(body, lab, range(1, n + 1))))) if n else body   # the one big piece
body = np.asarray(Image.fromarray(body.astype(np.uint8) * 255).filter(ImageFilter.MinFilter(5))) > 0
# the halo's colour: its own alpha-weighted blur (the key leaves dark grey residue in the fringe; premultiplied, the fringe takes the cyan)
pm = Image.fromarray(np.dstack([px[:, :, :3] * px[:, :, 3:] / 255, px[:, :, 3:]]).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(HB))
pm = np.asarray(pm).astype(np.float32); hc = pm[:, :, :3] * 255 / np.maximum(1, pm[:, :, 3:])
px[:, :, :3] = np.where(body[:, :, None], px[:, :, :3], hc)
px[:, :, 3] = np.where(body, px[:, :, 3], ab)   # the halo (everything off the body): its blurred alpha, a smooth edge
Image.fromarray(px.clip(0, 255).astype(np.uint8)).save(f, optimize=True); print(cap, 'polished: face', int(m.sum()), 'px smoothed')
