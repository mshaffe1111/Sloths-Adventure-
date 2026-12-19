"""The rock's second take (gorge-face-b2.webp), cut so it meets the first (gorge-face.webp) at both its edges (the lead, 12-19).

4-7's moss rock lays its takes tile by tile across a run, first, second, first... (mossPiece.ts ROCK_TAKES). The parked second take
(gorge-face-b.webp, take b-face2-s11) never met the first: a checker of the two showed a straight seam at every join (ENG-41A, 12-12).
Here the second take is laid INTO a copy of the first: the first tile's own left and right edges are kept (it already wraps onto
itself, so whatever meets its edges meets this one's), and the second take's painting fills the middle between two cuts. Each cut is
the cheapest top-to-bottom path where the two paintings agree (the dark crack columns both have), never a fade; moss costs extra, so
the path goes round it. Each path ends on the column it starts on, so the tile also wraps top to bottom. The second take's own faded
strip (its first ~125 columns, a cross-fade of its two ends that shows ghost moss) is never used. The second take may be shifted
sideways (`d`) so its cracks line up with the first's; the shift with the cheapest pair of cuts is taken.

  python3 reference/art/hf41/cutb2.py   (reads hf41/cut/gorge-face.webp and gorge-face-b.webp; writes hf41/cut/gorge-face-b2.webp and
                                         the look sheets hf41/cut/look-b2-*.jpg)
"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
CUT = os.path.join(HERE, 'cut')
GHOST = 125  # the second take's faded strip (its cross-faded left end), never used
LEFT, RIGHT = (60, 180), (530, 656)  # where each cut may run (columns of the tile): near the edges, so the second take fills most of it


def feature(a):
    """1 where the painting has moss (green), 0 on grey rock and cracks"""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return np.clip((g - np.maximum(r, b) - 8) / 24, 0, 1)


def min_path(cost, start=None):
    """the cheapest top-to-bottom path through `cost` (rows x cols), at most one column a row; with `start`, it starts AND ends there"""
    h, w = cost.shape
    acc = cost.copy()
    if start is not None:
        acc[0] = np.inf
        acc[0, start] = cost[0, start]
    back = np.zeros((h, w), np.int64)
    for y in range(1, h):
        prev = acc[y - 1]
        cand = np.stack([np.r_[np.inf, prev[:-1]], prev, np.r_[prev[1:], np.inf]])
        k = cand.argmin(0)
        back[y] = k - 1
        acc[y] += cand[k, np.arange(w)]
    end = start if start is not None else int(acc[-1].argmin())
    path = np.zeros(h, np.int64)
    path[-1] = end
    for y in range(h - 1, 0, -1):
        path[y - 1] = path[y] + back[y, path[y]]
    return path, float(acc[-1, end])


def closed_path(cost):
    """the cheapest path that ends on the column it starts on (so the cut wraps top to bottom): tried from the best few starts"""
    free, _ = min_path(cost)
    starts = set(int(c) for c in np.argsort(cost[0])[:8]) | {int(free[0]), int(free[-1])}
    best = None
    for c in starts:
        p, s = min_path(cost, c)
        if np.isfinite(s) and (best is None or s < best[1]):
            best = (p, s)
    return best


def cut_cost(A, Bs, lo, hi, ghost_ok):
    """the cost of a cut through columns [lo, hi): colour difference, moss, the window's own edges, and (left of `ghost_ok`) the
    second take's faded strip"""
    a, b = A[:, lo:hi], Bs[:, lo:hi]
    c = np.sqrt(((a - b) ** 2).sum(-1)) + 120 * np.maximum(feature(a), feature(b))
    c += 0.3 * (a.mean(-1) + b.mean(-1)) / 2  # a cut down a dark crack hides best
    n = hi - lo
    c += np.r_[np.linspace(80, 0, 10), np.zeros(n - 20), np.linspace(0, 80, 10)][None, :]
    return c + ghost_ok[None, lo:hi]


def make(A, B, d):
    """the second take shifted `d` columns (tile column x shows B's column x + d), laid into the first between two closed cuts"""
    h, w, _ = A.shape
    xs = np.arange(w)
    src = xs + d
    ok = (src >= GHOST) & (src < w)  # columns where the shifted second take is its own painting
    Bs = B[:, np.clip(src, 0, w - 1)]
    pen = np.where(ok, 0.0, 1e6)
    cl = cut_cost(A, Bs, *LEFT, pen)
    cr = cut_cost(A, Bs, *RIGHT, pen)
    pl, sl = closed_path(cl)
    pr, sr = closed_path(cr)
    pl, pr = pl + LEFT[0], pr + RIGHT[0]
    # 0 = the first take, 1 = the second; a 3 px step at each cut
    t = np.clip((xs[None, :] - pl[:, None] + 1.5) / 3.0, 0, 1) * np.clip((pr[:, None] - xs[None, :] + 1.5) / 3.0, 0, 1)
    out = A * (1 - t[..., None]) + Bs * t[..., None]
    return out, pl, pr, (sl + sr) / h


def main():
    A = np.asarray(Image.open(os.path.join(CUT, 'gorge-face.webp')).convert('RGB')).astype(np.float32)
    B = np.asarray(Image.open(os.path.join(CUT, 'gorge-face-b.webp')).convert('RGB')).astype(np.float32)
    # the second take's tone brought to the first's (a gain per channel on the median rock)
    B = B * (np.median(A.reshape(-1, 3), 0) / np.median(B.reshape(-1, 3), 0))[None, None, :]
    best = None
    for d in range(-60, 61, 4):
        out, pl, pr, s = make(A, B, d)
        share = float(np.mean(pr - pl)) / A.shape[1]
        print(f'd {d:4d}  cost/row {s:7.1f}  second take {share:.0%} of the tile')
        # the second take must fill most of the tile, or it does not break the repeat
        if share >= 0.6 and (best is None or s < best[3]):
            best = (out, pl, pr, s, d, share)
    out, pl, pr, s, d, share = best
    print(f'taken: d {d}, cost/row {s:.1f}, second take {share:.0%}')
    im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    im.save(os.path.join(CUT, 'gorge-face-b2.webp'), quality=92, method=6)
    a = Image.fromarray(A.astype(np.uint8))
    w, h = im.size
    # the run as the game lays it: first, second, first, second; two tiles high
    run = Image.new('RGB', (w * 4, h * 2))
    for i in range(4):
        for j in range(2):
            run.paste(a if i % 2 == 0 else im, (i * w, j * h))
    run.resize((w * 2, h)).save(os.path.join(CUT, 'look-b2-run.jpg'), quality=86)
    # the cuts drawn red on the second take, for the lead to see where they run
    mark = im.copy()
    px = mark.load()
    for y in range(h):
        for x in (int(pl[y]), int(pr[y])):
            px[x, y] = (255, 0, 0)
    mark.save(os.path.join(CUT, 'look-b2-cuts.jpg'), quality=88)
    # each join at full size: first|second and second|first, the top-bottom wrap included (rows h-200..h, then 0..200)
    rows = np.r_[np.arange(h - 200, h), np.arange(0, 200)]
    o = np.asarray(im)
    j1 = np.concatenate([np.asarray(a)[rows, w - 160:], o[rows, :320]], 1)
    j2 = np.concatenate([o[rows, w - 320:], np.asarray(a)[rows, :160]], 1)
    Image.fromarray(np.concatenate([j1, np.full((400, 12, 3), 255, np.uint8), j2], 1)).save(os.path.join(CUT, 'look-b2-joins.jpg'), quality=90)
    return d, share


if __name__ == '__main__':
    main()
