#!/usr/bin/env python3
"""
Two mends in World 5's evening strips (ENG-LIGHT, 12-22; the lead, on 5-1's and 5-2's stills). Run on the ORIGINAL pictures only, before trunksup.py:

  w5dusk1-near   the great root mound's tip faded out into the hill like a trunk rubbed away: it ends now in a broken stump, splintered, with its inked edge
  w5dusk2-mid    the widest trunk: an orchid cut ragged down one side, and the lit bark ending in straight upright edges (two paintings met there). The bark
                 is carried across, one of the strip's own whole orchids stands where the torn one stood, and the trunk's left edge has its ink

  tools/art/w5/mend.py          (needs numpy, pillow, opencv)
"""
import os
import sys
import cv2
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from trunksup import D, noise, orchids, smooth  # noqa: E402

INK = np.array([44, 24, 48], float)


def load(n):
    return np.asarray(Image.open(f'{D}{n}.webp').convert('RGBA')).astype(float)


def save(n, a):
    Image.fromarray(np.clip(a, 0, 255).round().astype('uint8'), 'RGBA').save(f'{D}{n}.webp', quality=92, alpha_quality=95, method=6)


def shape(size, pts, z=4):
    """a polygon's cover of each pixel, its edge soft over one"""
    m = np.zeros((size[0] * z, size[1] * z), 'uint8')
    cv2.fillPoly(m, [np.round(np.array(pts) * z).astype('int32')], 255)
    return cv2.resize(m, (size[1], size[0]), interpolation=cv2.INTER_AREA) / 255.0


def line(size, pts, wide, z=4):
    m = np.zeros((size[0] * z, size[1] * z), 'uint8')
    cv2.polylines(m, [np.round(np.array(pts) * z).astype('int32')], False, 255, max(1, round(wide * z)), cv2.LINE_AA)
    return cv2.resize(m, (size[1], size[0]), interpolation=cv2.INTER_AREA) / 255.0


def stump():
    a = load('w5dusk1-near')
    X, Y, W, H = 150, 480, 410, 420
    c = a[Y:Y + H, X:X + W].copy()
    k = W / 1000
    p = lambda pts: [(x * k, y * k) for x, y in pts]
    # the broken rim, left to right: splinters, uneven, leaning as the trunk does
    rim = p([(258, 690), (250, 636), (266, 566), (289, 500), (306, 556), (327, 470), (352, 548), (371, 516), (392, 572), (424, 432), (447, 520), (470, 458), (500, 520), (522, 560)])
    body = p([(258, 690), (250, 636), (266, 566), (289, 500), (306, 556), (327, 470), (352, 548), (371, 516), (392, 572), (424, 432), (447, 520), (470, 458), (500, 520), (548, 604), (600, 760), (1000, 860), (1000, 1100), (-10, 1100), (-10, 1000), (100, 930)])
    keep = shape((H, W), body)
    rgb, al = c[..., :3], c[..., 3] / 255
    # the bark between the old tip's folds: the lit rose on the right, shade on the left, over the grey patch the fade left there
    yy, xx = np.mgrid[0:H, 0:W] / k
    u = np.clip((xx - 268) / 250, 0, 1)[..., None]
    rose = np.array([176, 88, 128.0]) * (1 - u) + np.array([226, 118, 152.0]) * u
    rose = rose * (1 - 0.10 * np.clip((yy - 440) / 240, 0, 1))[..., None]
    zone = np.clip((652 - yy + 0.42 * (xx - 330)) / 60, 0, 1) * shape((H, W), p([(240, 400), (560, 400), (536, 640), (430, 662), (380, 640), (300, 700), (250, 700)]))
    zone = cv2.GaussianBlur(zone, (0, 0), 2.2)[..., None]
    rgb = rgb * (1 - zone) + rose * zone
    # grain that runs down out of the splinters, and each one's lit side
    for pts, w, s in (([(306, 556), (300, 610), (288, 668)], 2.0, .8), ([(352, 548), (347, 606), (330, 660)], 2.2, .85), ([(392, 572), (398, 622), (420, 668)], 2.2, .85), ([(447, 520), (462, 590), (490, 656)], 2.0, .8), ([(424, 470), (424, 540), (436, 606)], 1.2, .45), ([(327, 512), (322, 570), (312, 620)], 1.2, .45), ([(478, 500), (504, 580), (530, 650)], 1.2, .45)):
        m = line((H, W), p(pts), w)[..., None] * s
        rgb = rgb * (1 - m) + INK * m
    for pts in ([(289, 512), (278, 570), (268, 624)], [(332, 486), (340, 545)], [(430, 452), (441, 520), (456, 575)], [(474, 474), (496, 528), (520, 580)]):
        m = cv2.GaussianBlur(line((H, W), p(pts), 3.4), (0, 0), .8)[..., None] * .6
        rgb = rgb * (1 - m) + np.array([250, 178, 176.0]) * m
    # (whole where the fade had thinned it)
    whole = np.clip((yy < 800) * keep + (yy >= 800) * al, 0, 1)
    al = np.where(yy < 800, np.maximum(al, shape((H, W), p([(258, 690), (250, 636), (240, 400), (520, 400), (548, 604), (600, 772), (600, 800), (190, 800)]))) * keep, al)
    edge = np.maximum(line((H, W), rim, 4.4), line((H, W), p([(522, 560), (548, 610), (575, 690), (598, 768)]), 5))
    edge = np.maximum(edge, line((H, W), p([(262, 712), (257, 680), (250, 636)]), 4.8))[..., None]
    rgb = rgb * (1 - edge) + INK * edge
    al = np.maximum(al, edge[..., 0])
    # (and the one leaf left hanging in the air beside it, half faded)
    al[:180, 325:] = 0
    a[Y:Y + H, X:X + W] = np.dstack([rgb, al * 255])
    save('w5dusk1-near', a)


def trunk():
    a = load('w5dusk2-mid')
    h, w = a.shape[:2]
    rng = np.random.default_rng(4)
    kinds = orchids(a[..., :3].astype('uint8'), a[..., 3].astype('uint8'), 29)
    X, Y, W, H = -80, 90, 480, 720                      # the piece worked on: strip x -80.., y 90..
    cols = np.arange(X, X + W) % w
    c = a[Y:Y + H][:, cols].copy()
    rgb, al = c[..., :3], c[..., 3] / 255
    at = lambda x, y: (x - X, y - Y)
    # the bark carried across, row by row, from clear bark on the left to clear bark on the right of the seam
    x0, x1 = at(22, 0)[0], at(184, 0)[0]
    tone = lambda x: np.stack([smooth(np.median(rgb[:, x - 7:x + 8, q], axis=1), 60) for q in range(3)], 1)
    lo, hi = tone(x0 - 8), tone(at(196, 0)[0])
    u = np.clip((np.arange(W) - x0) / (x1 - x0), 0, 1)
    u = (u * u * (3 - 2 * u))[None, :, None]
    fill = lo[:, None] * (1 - u) + hi[:, None] * u
    # (a warm light still falls on its middle, soft on every side)
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    gx, gy = at(92, 330)
    g = np.exp(-(((xx - gx) / 44) ** 2 + ((yy - gy) / 120) ** 2))[..., None] * .5
    fill = fill * (1 - g) + np.array([214, 112, 112.0]) * g
    fill = fill * (1 + cv2.resize(rng.normal(0, 1, (H // 80 + 2, 8)), (W, H), interpolation=cv2.INTER_CUBIC) * .04)[..., None]
    for _ in range(11):
        gx, gy, n = rng.uniform(x0, x1), rng.uniform(-60, H - 200), rng.uniform(120, 330)
        ys = np.arange(max(0, gy), min(H, gy + n), 6)
        if len(ys) < 4:
            continue
        ph = rng.uniform(0, 6)
        pts = [(gx + 4 * np.sin(y / 57 + ph) + 1.6 * np.sin(y / 21 + ph), y) for y in ys]
        m = line((H, W), pts, rng.uniform(1.2, 2.3))
        m = m * np.clip(np.minimum(yy - ys[0], ys[-1] - yy) / 40, 0, 1) * rng.uniform(.4, .75)
        fill = fill * (1 - m[..., None]) + INK * m[..., None]
    zone = np.clip((xx - x0) / 14, 0, 1) * np.clip((x1 - xx) / 14, 0, 1) * np.clip((yy - 40) / 60, 0, 1)
    # (down to where the two flowers stand and the dark of the root begins; the grey orchid beside the torn one is left as it is)
    zone *= np.clip((at(0, 640)[1] - yy) / 24, 0, 1)
    grey = shape((H, W), [at(*q) for q in ((151, 560), (160, 548), (178, 540), (252, 560), (258, 660), (214, 672), (172, 650), (150, 680), (138, 660), (133, 606))])
    zone = (zone * (1 - cv2.GaussianBlur(grey, (0, 0), 1)))[..., None]
    rgb = rgb * (1 - zone) + fill * zone
    # one of the strip's own whole orchids where the torn one stood
    pic, m = max(kinds, key=lambda q: np.median(q[0][q[1] > .9][:, 1]))
    pic, m = pic[:, ::-1], m[:, ::-1]
    pic, m = cv2.copyMakeBorder(pic, 36, 36, 36, 36, cv2.BORDER_REPLICATE), cv2.copyMakeBorder(m, 36, 36, 36, 36, cv2.BORDER_CONSTANT, value=0)
    ph, pw = m.shape
    rot = cv2.getRotationMatrix2D((pw / 2, ph / 2), 9, .98)
    pic, m = cv2.warpAffine(pic, rot, (pw, ph), borderMode=cv2.BORDER_REPLICATE), cv2.warpAffine(m, rot, (pw, ph))
    ox, oy = at(98, 528)
    s = np.s_[oy - ph // 2:oy - ph // 2 + ph, ox - pw // 2:ox - pw // 2 + pw]
    rgb[s] = pic * m[..., None] + rgb[s] * (1 - m[..., None])
    # its left edge, inked as the other trunks' are, from over the join down to the flower at its foot
    first = np.array([np.argmax(r[:120] > .5) for r in al]).astype(float)
    y0, y1 = at(0, 250)[1], at(0, 600)[1]
    ex = smooth(first, 14)
    e = line((H, W), [(ex[y] + 2.2, y) for y in range(y0, y1, 5)], 5)
    e = e * np.clip((yy - y0) / 30, 0, 1) * np.clip((y1 - yy) / 50, 0, 1)
    rgb = rgb * (1 - e[..., None]) + INK * e[..., None]
    trim = (yy > y0 + 30) & (yy < y1 - 40) & (xx < ex[:, None] - 1) & (xx > ex[:, None] - 14)
    al = np.where(trim, 0, np.maximum(al, e * (yy > y0)))
    a[Y:Y + H, cols] = np.dstack([rgb, al * 255])
    print('left edge at the join', X + ex[at(0, 391)[1]])
    save('w5dusk2-mid', a)


if __name__ == '__main__':
    stump()
    trunk()
