"""8-6: SHE WHO WALKS IN THE WINDOW (ART-W6, 12-24): only a shape, drawn by hand in soft curves: two points on her head, her wings folded round her like a cloak, a little of the candle caught on its edges and
folds. No face, ever. Two pictures, walking and looking out; far.py lays them into far.webp. The points are 160 high with her middle at (0, 0), as ENG-SWIM's own outline of the second shadow (swoopArt.ts BAT)."""
import cv2, numpy as np
import scipy.ndimage as nd
UP = 6  # px of the drawing a point
def spline(P, closed=True, n=14):
    P = np.array(P, float); N = len(P); out = []
    for i in range(N if closed else N - 1):
        a, b, c, d = (P[(i + k) % N] if closed else P[min(max(i + k, 0), N - 1)] for k in (-1, 0, 1, 2))
        for t in np.linspace(0, 1, n, endpoint=False): out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out)
# right half of her from the front, from the crown of her small round head down to the middle of the hem; the left is its mirror, a breath different. A fruit bat's build: wide leaf-shaped ears that stand off to
# the sides, a collar of fur, the wrists of her folded wings standing up beside her neck, and the wings wound round her to a narrow foot (with upright ears and a broad cape she was a famous man in a mask)
HALF = [(0, -64), (3.4, -63.6), (6.4, -62.6), (9.4, -67), (13.4, -72), (16.6, -74), (17, -70.4), (15.8, -63.4), (15, -57.4), (14.4, -51), (12.6, -45), (12.4, -40.4), (14.4, -37.4), (17.6, -39.4), (20.6, -45), (22.8, -47.6), (24.4, -44.6), (26, -36), (27.2, -23), (26.6, -7), (24, 11), (20.4, 29), (17, 46), (14.8, 60), (14.6, 69), (12, 72.6), (9.4, 70), (7, 74.6), (4, 79.5), (1.6, 77), (0, 76)]
FRONT = HALF + [(-x * (.97 + .02 * np.sin(y / 9)), y + .8 * np.sin(y / 13)) for x, y in HALF[-2:0:-1]]
# from the side, going to the right: a short muzzle, one ear before the other, she leans into it, the wings hang back and trail
SIDE = [(4.6, -64.6), (7, -68.6), (9.6, -73.4), (11.8, -75.4), (12.8, -73), (12.6, -67), (13.6, -61.6), (17, -58), (20.4, -55), (21, -52), (18, -49.6), (14.8, -46.4), (13.4, -41.6), (14.4, -37.4), (17, -36.4), (19.4, -39.4), (21, -39), (22.2, -32), (22, -19), (20, -3), (17, 14), (13.4, 32), (10.6, 48), (9.8, 60), (8.2, 68.6), (4.6, 67.6), (1.4, 73), (-3, 71), (-8, 77), (-12.6, 74), (-18, 79), (-22, 76.4), (-21.2, 66), (-17.6, 50), (-14.6, 30), (-12.8, 10), (-12, -8), (-10.6, -22), (-7.4, -32), (-4.6, -39), (-3.8, -46), (-4.6, -53), (-5.6, -60), (-7.4, -66.4), (-7.6, -71.4), (-5, -71.4), (-1.6, -68), (1.6, -65)]
FOLDS = {'look': [[(23.4, -44), (20, -16), (13, 14), (9, 44), (9.4, 69)], [(-23, -44), (-19.6, -16), (-12.6, 14), (-8.8, 44), (-9.2, 69)], [(22.6, -28), (10, -8), (-2, 18), (-6, 48), (-3.6, 77)], [(21, 6), (10, 26), (3, 50), (4, 77)]],
         'walk': [[(20.6, -36), (16, -8), (8, 18), (3.6, 44), (1.4, 71)], [(18, -20), (8, 2), (-1, 28), (-6.4, 54), (-8, 75)], [(4, -32), (-3, -4), (-8, 26), (-12.4, 54), (-17, 77)]]}
def draw(name):
    H, W = 172 * UP, 72 * UP; at = lambda P: np.round((np.array(P, float) + (36, 86)) * UP * 16).astype(np.int32); m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [at(spline(FRONT if name == 'look' else SIDE))], 255, cv2.LINE_AA, 4); m = m / 255.
    yy = np.mgrid[0:H, 0:W][0] / H; col = np.zeros((H, W, 3)) + np.array((20, 16, 25)); col += (np.clip(yy - .3, 0, 1) * 16)[..., None] * np.array((1., .8, .7))
    d = nd.distance_transform_edt(m > .5) / UP; f = np.zeros((H, W), np.uint8)
    for F in FOLDS[name]: q = spline(F, False, 20); [cv2.line(f, tuple(int(v) for v in at([a])[0]), tuple(int(v) for v in at([b])[0]), 255, max(1, round(UP * (.35 + .55 * np.sin(np.pi * (i + 1) / (len(q) + 1))))), cv2.LINE_AA, 4) for i, (a, b) in enumerate(zip(q[:-1], q[1:]))]
    f = nd.gaussian_filter(f / 255., UP * .22); side = nd.shift(f, (0, UP * .9), order=1); col = col * (1 - .55 * f[..., None]) + side[..., None] * np.array((34, 26, 24)) * np.clip(d / 5, 0, 1)[..., None]
    # (the candle behind her: a warm thread along her edge, thin, broken by the folds of the hem)
    edge = np.clip(1 - np.abs(d - .5) / 1.1, 0, 1) * (m > .5) * (.55 + .45 * np.sin(yy * 23 + 1)) * np.clip(1.15 - yy * .5, 0, 1); col += edge[..., None] * np.array((150, 108, 62)) * .8; col += (np.exp(-d / 3.2) * (m > .5))[..., None] * np.array((30, 20, 12))
    p = np.dstack([np.clip(col, 0, 255) * m[..., None], m * 255]).astype(np.float32); k = 1.9 / UP; p = cv2.resize(p, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3); return np.clip(p, 0, 255).round().astype(np.uint8)
