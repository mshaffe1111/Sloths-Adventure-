"""Dot in flour (story21-dot-flour.webp) cleaned of what the cutting out had left round her: dotted rings, lilac scraps, the lilac edge of her feathers. Her own puffs of flour stay.
Run once, 12-24 (DIRECT-62); the sheet as it came is in git before that."""
from collections import deque
import numpy as np
from PIL import Image
p = 'src/assets/w6to10/gemini/story21-dot-flour.webp'
A = np.array(Image.open(p).convert('RGBA')).astype(int); a = A[..., 3]; H, W = a.shape
on = a > 24; seen = np.zeros_like(on); kept = 0
for y, x in zip(*np.nonzero(on)):
    if seen[y, x]: continue
    q = deque([(y, x)]); seen[y, x] = True; c = []
    while q:
        v, u = q.popleft(); c.append((v, u))
        for d in (-1, 0, 1):
            for e in (-1, 0, 1):
                n, m = v + d, u + e
                if 0 <= n < H and 0 <= m < W and on[n, m] and not seen[n, m]: seen[n, m] = True; q.append((n, m))
    c = np.array(c); ys, xs = c[:, 0], c[:, 1]; px = A[ys, xs]
    box = (np.ptp(ys) + 1) * (np.ptp(xs) + 1); mean = px[:, :3].mean(0); lilac = mean[2] - mean[1]
    if len(c) > 20000 or (len(c) > 40 and len(c) / box > .38 and mean.min() > 205 and lilac < 14): kept += 1
    else: A[ys, xs, 3] = 0
clear = A[..., 3] < 24; near = clear.copy()
for _ in range(7):
    n = near.copy()
    for d, e in ((1, 0), (-1, 0), (0, 1), (0, -1)): n |= np.roll(near, (d, e), (0, 1))
    near = n
r, g, b = A[..., 0], A[..., 1], A[..., 2]; tint = near & ~clear & (b > g + 6) & (r > g + 2) & (b > r - 30)
A[..., 0][tint] = g[tint] + 3; A[..., 2][tint] = g[tint] + 2
Image.fromarray(A.clip(0, 255).astype(np.uint8)).save(p, quality=90, method=6); print('kept', kept)
