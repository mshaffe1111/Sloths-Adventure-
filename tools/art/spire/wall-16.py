# ENG-SPIREFOOT 2: the spire's wall, sixteen courses before it repeats. The painting is eight (reference/art/spire49/spire-wall-8-courses.webp), a
# ring apart is six, so every ring wore the same stones, moss, ferns and roots at the same places. The lower eight here are the painting's own
# courses in another order, each moved along by its own way, so its moss and ferns stand elsewhere. Two courses are joined along the mortar
# between them: the path across with the least to see (a row up or down a px at a time), never a straight cut.
#   python3 tools/art/spire/wall-16.py      -> src/assets/w4-49/spire-wall.webp (718 x 1440)
import numpy as np
from PIL import Image
a = np.asarray(Image.open('reference/art/spire49/spire-wall-8-courses.webp').convert('RGB')).astype(float); H, W = a.shape[:2]; N = 8; C = H // N; R = 26
ORDER = [(i, 0) for i in range(8)] + [(5, 250), (2, 430), (7, 120), (4, 560), (0, 300), (6, 480), (1, 200), (3, 640)]   # (course, moved along px)
course = lambda i, d: np.roll(np.roll(a, -(i * C - R), 0)[:C + 2 * R], d, 1)       # a course with R px of what is over and under it
def seam(cost):
    """the cheapest way across (rows x W), its two ends level"""
    h, w = cost.shape; best = None
    for s in range(0, h, 3):
        D = np.full((h, w), 1e12); D[s, 0] = cost[s, 0]
        for x in range(1, w):
            p = D[:, x - 1]; D[:, x] = cost[:, x] + np.minimum(p, np.minimum(np.r_[1e12, p[:-1]], np.r_[p[1:], 1e12]) + 3)
        if best is None or D[s, -1] < best[0]:
            y = s; path = [y]
            for x in range(w - 1, 0, -1):
                q = [(D[k, x - 1] + (0 if k == y else 3), k) for k in (y - 1, y, y + 1) if 0 <= k < h]; y = min(q)[1]; path.append(y)
            best = (D[s, -1], path[::-1])
    return best[1]
strips = [course(i, d) for i, d in ORDER]; n = len(strips); out = np.zeros((n * C, W, 3))
for k in range(n):                                                  # each course's own rows, then what the seam over it gives to which
    out[k * C:(k + 1) * C] = strips[k][R:R + C]
for k in range(n):
    up, dn = strips[k - 1], strips[k]; U, L = up[C:C + 2 * R], dn[:2 * R]
    if ORDER[k][0] == (ORDER[k - 1][0] + 1) % N and ORDER[k][1] == ORDER[k - 1][1]: continue
    green = lambda q: np.clip(q[..., 1] - q[..., 0] - 28, 0, 60)     # (a cut through moss or a fern shows most)
    dark = lambda q: q.sum(2) / 3
    cost = np.abs(U - L).sum(2) + 0.25 * (dark(U) + dark(L)) + 2 * (green(U) + green(L))
    path = seam(cost)
    for x, y in enumerate(path):
        for r in range(2 * R):
            t = np.clip((r - y) / 2 + 0.5, 0, 1); out[(k * C - R + r) % (n * C), x] = U[r, x] * (1 - t) + L[r, x] * t
Image.fromarray(out.clip(0, 255).round().astype('uint8')).save('src/assets/w4-49/spire-wall.webp', quality=90, method=6); print(out.shape)
