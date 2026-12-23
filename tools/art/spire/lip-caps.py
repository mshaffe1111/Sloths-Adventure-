# ENG-SPIREFOOT 2: the ledge lip's two end caps, made to go on from the middle's own stone. As cut (reference/art/spire49/ledge-lip-cap*-as-cut.webp)
# neither matched the middle where it meets it: a straight cut through the end stone of every ledge on the spire. The middle repeats, so what
# follows its right end is its own left end and what comes before its left end is its own right end: each cap begins as that, and turns into
# the painted end over FADE px, inside the painted end's shape.
#   python3 tools/art/spire/lip-caps.py      -> src/assets/w4-49/ledge-lip-capL.webp, ledge-lip-capR.webp
import numpy as np
from PIL import Image
A = 'src/assets/w4-49/ledge-lip-'; K = 'reference/art/spire49/ledge-lip-cap%s-as-cut.webp'; FADE = 30
mid = np.asarray(Image.open(A + 'mid.webp').convert('RGBA')).astype(float)
for side in 'LR':
    cap = np.asarray(Image.open(K % side).convert('RGBA')).astype(float); w = cap.shape[1]
    on = mid[:, :w] if side == 'R' else mid[:, -w:]
    d = np.arange(w) if side == 'R' else np.arange(w)[::-1]                       # px from the middle
    t = np.clip((d - 2) / FADE, 0, 1); t = (t * t * (3 - 2 * t))[None, :, None]
    a = cap[..., 3:] * t + on[..., 3:] * (1 - t)
    rgb = (cap[..., :3] * cap[..., 3:] * t + on[..., :3] * on[..., 3:] * (1 - t)) / np.maximum(a, 1e-6)
    Image.fromarray(np.dstack([rgb, a]).clip(0, 255).round().astype('uint8')).save(A + 'cap%s.webp' % side, quality=95, method=6, exact=True)
