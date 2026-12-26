"""python3 reference/art/flora-mend/carve.py <the sheets as they were cut, a folder with plants-atlas.webp and flowers-atlas.webp>: writes src/assets/flora/ (both). Mends a flora sheet that was cut too tight (ENG-W6MUD, the lead, 12-24). Cells keep their place and size. A neighbour's scrap goes; a leaf or a petal cut
straight at the top is carved to a point INSIDE the paint that is there, a little off both shoulders, with its own dark outline round the new edge; a cut stem tapers. Nothing is added above the cut."""
import json, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
# by eye, px of the cell: the neighbours' scraps (x0, y0, x1, y1)
SCRAPS = dict(p18=[(108, 0, 120, 14)], p19=[(14, 0, 21, 13), (110, 0, 120, 11)], p23=[(110, 0, 120, 9), (111, 9, 120, 13)], p29=[(14, 0, 20, 14)],
    p32=[(0, 14, 12, 21)], p49=[(109, 0, 120, 13)], p58=[(14, 0, 20, 15)],
    p60=[(109, 0, 120, 13)], f67=[(0, 0, 7, 10), (0, 10, 6, 18)], f69=[(17, 0, 50, 15)], f70=[(109, 0, 120, 12)], f72=[(13, 0, 19, 14)], f76=[(14, 0, 20, 7)], f80=[(108, 0, 120, 11)],
    f82=[(13, 0, 19, 15)], f90=[(1, 0, 8, 17)], f92=[(4, 0, 11, 16)], f94=[(0, 0, 6, 20)], f96=[(9, 0, 15, 14)])
# by eye: where it was cut (x0, x1), where its point goes, how far down the left and the right shoulder go (px of the cell), how round (under 1: a leaf's belly, 1: straight)
CARVE = dict(p18=[(16, 35, 24, 11, 13, .74), (79, 108, 98, 17, 11, .74)])
# where several petals or a stem were cut at once: the new edge itself, drawn by eye from left to right (x, y px of the cell); what is over it goes
EDGE = dict(p53=[[(0, 21), (6.6, 20.5), (8.4, 15), (11, 9.6), (15, 5.4), (20, 3.4)]], p17=[[(0, 27), (9, 26.5), (13, 20.4), (18, 15.4), (24, 11.8), (31, 10.4)]], p23=[[(0, 24), (5.6, 23.5), (8, 19.8), (12, 18), (15, 19), (17.5, 12), (19.5, 6.2), (22, 3.8), (25, 5)]], f96=[[(100, 8.4), (106, 8.8), (111, 10.4), (114.5, 13.6), (120, 16)]],
    p51=[[(0, 24), (6.5, 24), (8.5, 21.6), (10.5, 19), (13, 16.2), (16, 13.4), (20.5, 10), (26, 7.3), (31, 5.8)]], p52=[[(0, 26), (7, 26.5), (8.6, 26), (10, 24.6), (12, 21), (14, 17.8), (16.5, 14.6), (21, 10.6), (26, 7.7)]],
    p56=[[(0, 24), (7.2, 24), (9, 20.6), (12.5, 18), (16, 14.8), (19, 11.6), (23, 8.9), (27, 7.7)]], p61=[[(0, 24), (9.5, 24), (11.5, 20.4), (15, 17), (18, 12.8), (22, 9.4), (27, 7.6)], [(98, 4.4), (104, 5), (108.6, 7.6), (110.4, 11), (120, 13)]],
    p20=[[(46, 12), (49.5, 5), (54, 1), (57.5, 5), (61, 13)]], p21=[[(44.5, 8.5), (49, 4), (56.5, .8), (64, 4), (69, 8.5)]], p32=[[(44, 10.5), (47.5, 6.4), (52.5, 2.8), (58.5, .8), (64.5, 2.8), (69.5, 6.6), (73, 11)]],
    f67=[[(32, 11), (37, 4), (44, 1.2), (50, 3), (54, 8), (57, 5), (60, 1), (63, 3), (66, 7), (70, 3), (75, 1.2), (81, 4), (86, 8.5)], [(88, 8), (92, 3), (95, .9), (97.5, 4)]], f68=[[(83, 4.5), (88, 2.6), (94, .8), (96.5, 4)]],
    f69=[[(51, 9), (53.5, 3), (56, .9), (58.5, 3), (60.5, 9)], [(81, 9), (84.5, 4.5), (90, 1.6), (97, .9), (103, 2), (108.5, 6), (112, 9.5)]], f70=[[(89, 7), (93, 2.8), (98.5, .8), (103.5, 2.5), (107, 8)]],
    f73=[[(41.5, 8), (44.5, 9), (46.5, 4.5), (51.5, 1.2), (56, 4), (59, 9.5), (61.5, 5), (67.5, 1.2), (71.5, 4), (73.5, 8.5), (77, 9.5)]], f75=[[(51, 9), (55.5, 3.5), (61.5, .8), (67.5, 3.5), (72, 9)]],
    f76=[[(16.5, 10), (19, 6.6), (23, 4.8), (28, 5)], [(40.5, 8), (45.5, 2.8), (50.5, .9), (52.5, 3), (53.8, 8)]], f80=[[(31, 3.5), (47, 3.5), (67, 3.5)], [(70, 8), (74, 4), (80, 1.5), (86, .9), (91, 3), (95, 6)]],
    f82=[[(27, 3.4), (38, 1.2), (48, .9), (56, 3.5), (59.5, 8), (62, 2), (64.5, 7), (68, 3), (72, 5.5), (76, 1.2), (80, 5), (84, 3), (94, 1), (103, 1.6), (109, 5)]], f85=[[(41.5, 13), (44.5, 9.5), (48.5, 3.8), (55.5, .8), (62, 3.8), (66.5, 9.5), (69.5, 13)]],
    f86=[[(53, 6), (57, 2.2), (60.5, .9), (63.5, 2.5), (66.5, 8)], [(70, 7), (73.5, 2.5), (76.5, .9), (79.5, 4)]], f88=[[(45, 6), (52, 3.5), (58.5, .8), (65, 3.5), (71, 6.4), (76, 8.8)]],
    f90=[[(3, 11), (7, 9.8), (13, 6.6), (22, 3.4), (32, 1.8), (42, 2.4), (49, 4.6), (53, 7), (55, 3), (57.5, 1.2), (60, 4), (61.5, 9)]], f92=[[(32.5, 9), (37, 3.5), (44, 1), (50, 2.5), (55, 7.5), (58, 2.5), (61, .9), (64, 2.5), (69.5, 8)]],
    f94=[[(4, 5), (8.5, 1.4), (12, 1.2), (15.5, 4.5), (20, 1.3), (24.5, 1.3), (28.5, 8)], [(39.5, 6), (43.5, 1.5), (47, .9), (51, 3), (55, 8), (57, 8), (60.5, 2.5), (63.5, .9), (66, 2.5), (70, 9)], [(76, 4.5), (80, 1.6), (83, .8), (86.5, 4)]],
    f95=[[(44.5, 10), (48, 10.5), (51.5, 8.5), (53.5, 2), (55.5, 1), (58, 3.5), (60, 8), (64, 4), (71, 1.4), (78, .9), (87, 1)]])
# (and an end cut at the side: what lies under this line goes, down to so many px)
UNDER = dict(f90=[([(3, 9.5), (8, 11), (11, 13.8), (16, 17.2), (20, 19.6)], 24)])
SCRAPS['f76'] = [(14, 0, 18, 14)]; SCRAPS['f92'] = [(4, 0, 13, 11), (4, 11, 12, 17)]; SCRAPS['f94'].append((5, 5, 8, 11))
def tidy(c, out):
    for x0, y0, x1, y1 in out: c[y0:y1, x0:x1] = 0
    lab, k = nd.label(c[:, :, 3] > 8, np.ones((3, 3))); size = nd.sum(lab > 0, lab, range(1, k + 1))
    for i, q in enumerate(size, 1):
        ys, xs = np.where(lab == i)
        if q < 90 and any(xs.max() >= x0 - 6 and xs.min() <= x1 + 6 and ys.max() >= y0 - 6 and ys.min() <= y1 + 6 for x0, y0, x1, y1 in out): c[lab == i] = 0
def carve(c, x0, x1, m, DL, DR, g, S=6):
    H, W = c.shape[:2]; a = c[:, :, 3] > 110; D = max(DL, DR) + 1; L, R = [float(x0)], [float(x1)]
    for y in range(1, D + 8):   # the leaf's own two edges, followed down
        l = L[-1]; q = 0
        while q < 3 and l - 1 >= 0 and a[y, int(l) - 1]: l -= 1; q += 1
        while l < m and not a[y, int(l)]: l += 1
        r = R[-1]; q = 0
        while q < 3 and r + 1 <= W and a[y, int(r) if r < W else W - 1] and r < W: r += 1; q += 1
        while r > m and not a[y, int(r) - 1]: r -= 1
        L.append(l); R.append(r)
    # its own outline: the darkest colour along those edges under the cut
    px = [c[y, int(min(W - 1, max(0, e + d)))][:3] for y in range(3, D + 8) for e, s in ((L[y], 1), (R[y] - 1, -1)) for d in (0, s, 2 * s) if a[y, int(min(W - 1, max(0, e + d)))]]
    px = sorted(px, key=lambda p: p.sum()); ink = np.mean(px[:max(3, len(px) // 5)], 0)
    n = D * S; gone = np.zeros((n + 4 * S, W * S), bool); X = (np.arange(W * S) + .5) / S
    for j in range(n):
        y = (j + .5) / S; i = min(int(y), len(L) - 1)
        if y < 1: gone[j, int((min(L) - 1) * S if min(L) > 1 else 0):int((max(R) + 1) * S)] = True; continue
        t = (y - 1) / (DL - 1); u = (y - 1) / (DR - 1)
        if t < 1: gone[j] |= (X < m - (m - L[DL]) * t ** g) & (X >= L[i] - 1.5)
        if u < 1: gone[j] |= (X > m + (R[DR] - m) * u ** g) & (X <= R[i] + 1.5)
    far = nd.distance_transform_edt(~gone) / S; h = gone.shape[0] // S; mean = lambda q: q.reshape(h, S, W, S).mean((1, 3))
    keep = mean((~gone).astype(float)); line = mean((np.clip(2.5 - far, 0, 1) * ~gone)) / np.maximum(keep, 1e-6)
    for y in range(h):
        for x in range(int(max(0, min(L) - 2)), int(min(W, max(R) + 2))):
            if keep[y, x] < 1 or line[y, x] > 0:
                k = min(1, line[y, x]) * .92; c[y, x, :3] = c[y, x, :3] * (1 - k) + ink * k; c[y, x, 3] *= keep[y, x]
def edge(c, pts, down=0, S=6):
    from scipy.interpolate import PchipInterpolator as P
    H, W = c.shape[:2]; pts = np.array(pts, float); X = (np.arange(W * S) + .5) / S; y = P(pts[:, 0], pts[:, 1])(np.clip(X, pts[0, 0], pts[-1, 0])); on = (X >= pts[0, 0]) & (X <= pts[-1, 0]); h = down or int(pts[:, 1].max()) + 5
    Y = (np.arange(h * S) + .5)[:, None] / S; gone = ((Y > y[None]) if down else (Y < y[None])) & on[None]; far = nd.distance_transform_edt(~gone) / S; mean = lambda q: q.reshape(h, S, W, S).mean((1, 3))
    a = c[:, :, 3] > 200; box = c[:h + 6, int(pts[0, 0]):int(pts[-1, 0]) + 1]; ok = box[:, :, 3] > 200; px = sorted(box[ok][:, :3], key=lambda p: p.sum()); ink = np.mean(px[len(px) // 50:max(4, len(px) // 12)], 0)
    keep = mean((~gone).astype(float)); line = mean(np.clip(2.4 - far, 0, 1) * ~gone) / np.maximum(keep, 1e-6)
    x0, x1 = int(pts[0, 0]), min(W, int(np.ceil(pts[-1, 0]))); k = (np.minimum(1, line) * .92)[:, x0:x1, None]; q = c[:h, x0:x1]; q[:, :, :3] = q[:, :, :3] * (1 - k) + ink * k; q[:, :, 3] *= keep[:, x0:x1]
def crumbs(c):
    lab, k = nd.label(c[:, :, 3] > 8, np.ones((3, 3))); size = nd.sum(lab > 0, lab, range(1, k + 1))
    for i, q in enumerate(size, 1):
        if q < 60 and np.where(lab == i)[0].max() < 24: c[lab == i] = 0
if __name__ == '__main__':
    # (run once, on the sheets of 0c2980d6f: run on its own result it would carve the points a second time)
    for kind in ('plant', 'flower'):
        A = np.array(Image.open(f'{sys.argv[1]}/{kind}s-atlas.webp').convert('RGBA')).astype(np.float32); ts = open(f'src/game/{kind}AtlasData.ts').read(); F = json.loads(re.search(r'_FRAMES[^=]*= (\{.*\});', ts, re.S).group(1))
        for n, f in F.items():
            c = A[f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']]; tidy(c, SCRAPS.get(n, []))
            for q in CARVE.get(n, []): carve(c, *q)
            for q in EDGE.get(n, []): edge(c, q)
            for q, down in UNDER.get(n, []): edge(c, q, down)
            if n in SCRAPS or n in CARVE or n in EDGE: crumbs(c)
        Image.fromarray(np.clip(A, 0, 255).round().astype(np.uint8)).save(f'src/assets/flora/{kind}s-atlas.webp', quality=90, method=6)
