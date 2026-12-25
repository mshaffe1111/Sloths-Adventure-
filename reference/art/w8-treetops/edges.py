"""THE CHECK (the lead, 12-24): no clump's edge is straight for more than about 12 px of the world, and none goes out in a smear. Every crown of crowns.webp, its whole outline.
    python3 edges.py <dir with crowns.webp and crowns.json>      exit 1 on a breach"""
import json, sys
import cv2, numpy as np
from PIL import Image
d = sys.argv[1]; J = json.load(open(d + '/crowns.json')); I = np.asarray(Image.open(d + '/crowns.webp').convert('RGBA'))[..., 3]; hi = J['hi']; bad = 0
for n, q in J['crowns'].items():
    x, y, w, h = q['box']; a = np.pad(I[y:y + h, x:x + w], 3); m = (a > 127).astype(np.uint8); worst = 0
    for c in cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]:
        c = c[:, 0].astype(float); N = len(c)
        if N < 40: continue
        # the longest stretch of the outline that lies within half a pixel of the straight line between its ends (every slant)
        for i in range(0, N, 3):
            L = 8
            while L < N // 2:
                p, r = c[i], c[(i + L) % N]; v = r - p; l = np.hypot(*v); t = c[np.arange(i, i + L) % N] - p
                if l < L * .7 or np.abs(t[:, 0] * v[1] - t[:, 1] * v[0]).max() / max(l, 1) > .75: break
                worst = max(worst, l / hi); L += 2
    # a smear: half-clear pixels further than 4 px of the world from any clear one and any full one
    part = (a > 25) & (a < 230); far = cv2.distanceTransform(part.astype(np.uint8), cv2.DIST_L2, 5).max() / hi
    ok = worst <= 12.5 and far <= 3; bad += not ok; print(f"{n:10s} straightest {worst:4.1f} px, widest smear {far:3.1f} px  {'ok' if ok else 'BREACH'}")
sys.exit(1 if bad else 0)
