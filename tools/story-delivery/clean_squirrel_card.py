"""The squirrels' end card (story/cards/squirrels.webp): the white left between and round the little ones when they were set into the painting, filled with the forest behind them (each row's own green, taken from
the painting beside, with its grain). Bellies, eyes and teeth are cream or shut in and are not touched. Run once, 12-24 (DIRECT-62); the card as it came is in git before that."""
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
p = 'src/assets/story/cards/squirrels.webp'
im = Image.open(p).convert('RGB'); A = np.asarray(im).astype(float).copy(); H, W, _ = A.shape
mn = A.min(2); sat = A.max(2) - mn
# (inside the pockets, in the card's own px)
SEEDS = [(1070, 830, 14, 176)] + [(x, y, 36, 150) for x, y in [(1177, 718), (1183, 722), (1130, 750), (1142, 762), (1145, 800), (1145, 815), (1143, 745), (937, 857), (925, 852), (945, 870), (825, 877), (977, 850), (965, 693), (1040, 736), (1036, 740), (1051, 714), (1078, 717), (1075, 752), (1090, 860), (1085, 758)]]
hole = np.zeros((H, W), bool)
for sx, sy, S, M in SEEDS:
    # the whitest px near the seed
    y0, x0 = max(0, sy - 8), max(0, sx - 8); win = np.where(sat[y0:sy + 9, x0:sx + 9] <= S, mn[y0:sy + 9, x0:sx + 9], 0); j = np.unravel_index(win.argmax(), win.shape)
    if win.max() < M + 24: continue
    q = deque([(y0 + j[0], x0 + j[1])]); seen = set(q); n = []
    while q:
        y, x = q.popleft(); n.append((y, x))
        for d, e in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            m = (y + d, x + e)
            if m not in seen and mn[m] >= M and sat[m] <= S + 8: seen.add(m); q.append(m)
    if len(n) < (9000 if M > 170 else 900):
        for y, x in n: hole[y, x] = True
    print((sx, sy), len(n))
grown = np.asarray(Image.fromarray((hole * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0
# only pale px of the grown rim: never an outline
hole |= grown & (mn > 96) & (sat < 40)
fill = np.zeros_like(A); rows = np.nonzero(hole.any(1))[0]
clean = A[705:735, 1010:1032].reshape(-1, 3).mean(0); low = A[870:886, 1062:1084].reshape(-1, 3).mean(0)
rng = np.random.default_rng(7)
for y in rows:
    k = np.clip((y - 690) / 190, 0, 1); fill[y] = clean + (low - clean) * k
grain = np.asarray(Image.fromarray((rng.random((H, W)) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(float) - 127
fill += grain[..., None] * 0.25
a = np.asarray(Image.fromarray((hole * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))).astype(float)[..., None] / 255
Image.fromarray((A * (1 - a) + fill * a).clip(0, 255).astype(np.uint8)).save(p, quality=86, method=6)
