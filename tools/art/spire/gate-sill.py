# ENG-SPIREFOOT 2: World 4's gate, its sill's two ends. The painting (reference/art/spire49/gate-w4-as-painted.webp) is cut off square through the
# sill's stones at both sides, in both its frames: in the turning wall it stood like a box. Each end is now a worn end stone: its corner off,
# its side uneven, the painting's own dark line round it and its side in shade. Nothing above the sill changes.
#   python3 tools/art/spire/gate-sill.py      -> src/assets/props/gates/w4.webp
from PIL import Image, ImageDraw
import numpy as np
im = Image.open('reference/art/spire49/gate-w4-as-painted.webp').convert('RGBA'); W, H = im.size; S = 4
a = np.asarray(im).astype(float)
TOP = 540                                                          # over the sill's top line: nothing above it is touched
EDGE = [(26, 543), (15, 549), (7, 560), (3, 578), (6, 598), (4, 618), (10, 638)]   # px in from the sill's painted end, and the row
def runs():
    solid = np.where(a[600, :, 3] > 128)[0]; cut = np.where(np.diff(solid) > 1)[0]
    return [(r[0], r[-1]) for r in np.split(solid, cut + 1) if len(r) > 100]
for x0, x1 in runs():
    for end, way in ((x0, 1), (x1, -1)):
        line = [((end + way * dx) * S, y * S) for dx, y in EDGE]
        off = Image.new('L', (W * S, H * S)); ImageDraw.Draw(off).polygon([((end - way * 3) * S, TOP * S), ((end + way * 26) * S, TOP * S), *line, ((end + way * 10) * S, H * S), ((end - way * 3) * S, H * S)], fill=255)
        ink = Image.new('L', (W * S, H * S)); ImageDraw.Draw(ink).line(line + [((end + way * 10) * S, H * S)], fill=255, width=int(3.2 * S), joint='curve')
        off, ink = (np.asarray(m.resize((W, H), Image.LANCZOS)).astype(float)[..., None] / 255 for m in (off, ink))
        d = np.abs(np.arange(W) - end)[None, :, None]; rows = (np.arange(H) >= 552)[:, None, None]
        side = np.clip(1 - d / 24, 0, 1) * rows * (np.arange(W)[None, :, None] * way >= end * way)
        a[..., :3] *= 1 - 0.38 * side
        a[..., 3:] *= 1 - off
        a[..., :3] = a[..., :3] * (1 - ink) + np.array([18, 28, 38]) * ink; a[..., 3:] = np.maximum(a[..., 3:], 255 * ink * (np.arange(H) >= 541)[:, None, None])
Image.fromarray(a.clip(0, 255).round().astype('uint8')).save('src/assets/props/gates/w4.webp', quality=92, method=6); print(runs(), (W, H))
