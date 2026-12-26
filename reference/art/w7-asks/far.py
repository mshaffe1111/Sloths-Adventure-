"""7-1's TWO FAR SIGHTS, out of paint the game owns (SCOUT-W6, 12-24): PARTS=<dir> python3 far.py
`sleeper` the smiling face asleep in an old tree, cut from the gray court's far strip (w7-far.webp), brought into 7-1's dawn, its trunk going up into the morning mist: (0, 0) the middle of its foot. `chairs` a window
in an old wall and, far below in it, the ring of ten stone chairs (chairs-ring.webp), one on its back: (0, 0) the middle of its sill"""
import hall as H
from hall import *
F.FN.clear(); part = F.part
A = ROOT + '/src/assets/'
def paste(o, rgba, x, y, w, h, alpha=None):
    """a painted picture (rgb 0..255, a 0..1) laid into the box x, y, w, h of the game's px"""
    W, Hh = int(w * S), int(h * S); q = cv2.resize(rgba, (W, Hh), interpolation=cv2.INTER_AREA if rgba.shape[1] > W else cv2.INTER_CUBIC); X, Y = int((x - o.x) * S), int((y - o.y) * S); rgb = np.zeros_like(o.rgb); a = np.zeros_like(o.a)
    y0, x0 = max(0, Y), max(0, X); y1, x1 = min(o.H, Y + Hh), min(o.W, X + W); rgb[y0:y1, x0:x1] = q[y0 - Y:y1 - Y, x0 - X:x1 - X, :3]; a[y0:y1, x0:x1] = q[y0 - Y:y1 - Y, x0 - X:x1 - X, 3]; o.over(rgb, a if alpha is None else a * alpha)
def ramp(L, stops): xs = [s[0] for s in stops]; cs = np.array([s[1] for s in stops], float); return np.stack([np.interp(L, xs, cs[:, i]) for i in range(3)], -1)
# (the tree's outline, in a crop of the strip: 190 to 440 of 948 across, its top 490 down, drawn 383 by 750. It broke off over his brow long ago: splinters)
TREE = [(92, 30), (74, 62), (44, 100), (50, 140), (68, 168), (108, 208), (150, 262), (176, 318), (150, 345), (132, 372), (116, 412), (106, 446), (102, 556), (70, 612), (44, 650), (18, 716), (4, 750), (383, 750), (372, 690), (358, 610), (340, 556), (292, 520), (286, 440), (276, 402), (292, 388), (318, 300), (342, 262), (352, 200), (354, 100), (326, 56), (306, 42), (288, 6), (268, 40), (252, 14), (232, 44), (206, 2), (186, 40), (164, 16), (146, 46), (120, 10), (110, 44)]
@part('sleeper', -100, -262, 200, 270)
def _(o):
    f = np.asarray(Image.open(A + 'backdrops/w7-far.webp').convert('RGB')).astype(np.float32); s = f.shape[1] / 948; c = f[0:int(490 * s), int(190 * s):int(440 * s)]; h, w = c.shape[:2]; m = np.zeros((h, w), np.uint8)
    cv2.fillPoly(m, [np.round(np.array(TREE, float) * (w / 383, h / 750) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); m = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1.2)
    # (the leaf clump that hung before the trunk is taken for its bark; light between the roots goes dark)
    L = np.clip((c.mean(-1) / 255 - .03) / .37, 0, 1); L = np.where(L > .8, .2, L); rgb = ramp(L, [(0, (38, 28, 31)), (.3, (80, 60, 58)), (.62, (128, 101, 88)), (1, (190, 154, 124))]) * .9 + c * .1; wide, tall = 176, 258
    q = np.dstack([rgb, m]).astype(np.float32); paste(o, q, -wide / 2, -tall + 4, wide, tall); a = o.a.copy(); line = np.clip(cv2.GaussianBlur(a, (0, 0), .9 * S) * 1.9, 0, 1) - a; under = o.rgb.copy(); k = np.clip(line, 0, 1)[..., None]; o.rgb = under * (1 - k) + np.array((26, 18, 26.)) * k; o.a = np.maximum(a, np.clip(line, 0, 1) * (o.gy < 2))
    hang(o, [(-58, -222), (-44, -232), (-30, -240)], 985, .5, .9, 2.); hang(o, [(-18, -246), (0, -244), (14, -246)], 987, .42, .8, 2.)
@part('chairs', -112, -168, 224, 186)
def _(o):
    half, Hh = 88, 138; hole = o.mask(box(-half, -Hh, half, 0, 26)); ring = o.mask(box(-half - 15, -Hh - 15, half + 15, 2, 34), .5); paint(o, np.clip(cv2.GaussianBlur(ring, (0, 0), 1. * S) * 1.7, 0, 1), LINE); a = np.arctan2(o.gy + 66, o.gx); r = np.hypot(o.gx, o.gy + 66)
    cuts = [(smooth(1.7, .6, np.abs(np.angle(np.exp(1j * (a - t)))) * r), 3.4) for t in np.linspace(-math.pi * 1.17, math.pi * .17, 19)]; q = ring * (1 - hole); carve(o, q, dome(o, q, 6, 8, 1.), H.WALL75, 971, cuts=cuts, planes=.6, line=1.3, grain=1.2, edge=3., soft=.8, **WARM)
    # (what lies far down behind it: morning haze, the court's round floor, the chairs)
    o.over(ramp(smooth(-Hh, -10, o.gy), [(0, (252, 206, 150)), (.4, (236, 160, 132)), (.75, (170, 112, 122)), (1, (116, 80, 98))]), hole); e = np.hypot(o.gx / 84, (o.gy + 36) / 27); paint(o, smooth(1.04, .94, e + o.noise(12) * .02) * hole, (150, 106, 108), .95)
    c = np.asarray(Image.open(A + 'w7/chairs-ring.webp').convert('RGBA').crop((0, 0, 1440, 405))).astype(np.float32); L = np.clip(c[..., :3].mean(-1) / 200, 0, 1); rgb = ramp(L, [(0, (54, 36, 52)), (.5, (138, 98, 102)), (1, (236, 188, 152))]) * .8 + c[..., :3] * .2; al = c[..., 3] / 255; al = al * (1 - smooth(.88, .98, np.linspace(0, 1, 405))[:, None]); paste(o, np.dstack([rgb, al]).astype(np.float32), -76, -72, 152, 43, hole)
    paint(o, hole * np.clip(cv2.GaussianBlur(1 - hole, (0, 0), 3 * S) * 1.4, 0, 1), (44, 26, 34), .4); s = o.mask(box(-109, 0, 109, 16, 4), .4); shadow(o, s, 0, 2.6, 2., .5); carve(o, s, dome(o, s, 5, 6, .8), (160, 152, 133), 973, planes=.4, line=1.4, grain=1., edge=2.6, soft=.7, **WARM); top(o, s, 4.8, .6, 109, 975)
    hang(o, [(-100, 2), (-84, 1), (-66, 1)], 977, .5, .9, 2.); hang(o, [(-101, -120), (-92, -146), (-72, -153)], 979, .5, 1., 2.); hang(o, [(70, -153), (90, -147), (100, -128)], 981, .45, .8, 2.)
if __name__ == '__main__': F.run()
