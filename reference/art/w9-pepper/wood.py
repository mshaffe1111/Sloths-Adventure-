"""9-1's WOOD (ART-W6, 12-25), $0, nothing generated: the stick he bounces on, its burnt end, its peg, its leaves, and the tree it becomes. All of it is ONE tree: the tall brown one of World 9's dawn
backdrop (w9dawn-far.webp, at its left edge): its bark is unrolled off its trunk and laid round every limb here, its crown is the crown.
   python3 wood.py <repo> <out dir>       3 dots for one px of the world"""
import sys, math, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
K = 3; INK = np.array((44, 27, 27.)); repo, out = sys.argv[1:3]
FAR = np.asarray(Image.open(repo + '/src/assets/backdrops/w9dawn-far.webp').convert('RGB')).astype(np.float32)
# its bark, unrolled: across the trunk 0..1, down it 1 to 1
ys = np.array((300, 400, 500, 600, 700, 800, 950)) / 2.15 + 640; L = np.array((592, 607, 608, 588, 548, 516, 506)) / 2.15 - 420 / 2.15 + 90; R = np.array((682, 682, 680, 672, 655, 636, 630)) / 2.15 - 420 / 2.15 + 90
v = np.arange(ys[0], ys[-1], .25); u = np.linspace(.05, .95, 160); l, r = np.interp(v, ys, L), np.interp(v, ys, R); BARK = cv2.remap(FAR, (l[:, None] + (r - l)[:, None] * u).astype(np.float32), np.repeat(v[:, None], 160, 1).astype(np.float32), cv2.INTER_CUBIC)
BARK = BARK - nd.gaussian_filter(BARK, (60, 26, 0)); BARK = np.r_[BARK, BARK[::-1]]; BV = 4.   # (only its lines and patches; the light is laid on here. 4 rows for one px of the backdrop)
class Pic:
    def __init__(s, w, h): s.w, s.h = w, h; s.Z = Z = K * 3; s.y, s.x = np.mgrid[0:h * Z, 0:w * Z].astype(np.float32) / Z; s.o = np.zeros((h * Z, w * Z, 4))
    def lay(s, c, k): k = np.clip(k, 0, 1)[..., None]; A = s.o[..., 3:] * (1 - k) + k; s.o[..., :3] = np.where(A > 1e-4, (s.o[..., :3] * s.o[..., 3:] * (1 - k) + np.asarray(c, float) * k) / np.maximum(A, 1e-4), 0); s.o[..., 3:] = A
    def on(s, c, k): k = np.clip(k, 0, 1)[..., None]; s.o[..., :3] = s.o[..., :3] * (1 - k) + np.asarray(c, float) * k
    def poly(s, p, soft=.8): m = np.zeros(s.x.shape, np.uint8); cv2.fillPoly(m, [np.int32(np.array(p, float) * s.Z * 16)], 255, cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., soft)
    def line(s, p, wide, soft=.8): m = np.zeros(s.x.shape, np.uint8); cv2.polylines(m, [np.int32(np.array(p, float) * s.Z * 16)], False, 255, max(1, round(wide * s.Z)), cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., soft)
    def small(s): p = s.o.astype(np.float32).copy(); p[..., :3] *= p[..., 3:]; p = cv2.resize(p, (s.w * K, s.h * K), interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:], 1e-3); p[..., 3] *= 255; return Image.fromarray(np.clip(p, 0, 255).round().astype(np.uint8), 'RGBA')
def smooth(p, n=60):
    from scipy.interpolate import CubicSpline
    p = np.array(p, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(p[:, :2], axis=0).T))]; return CubicSpline(t, p)(np.linspace(0, t[-1], n))
def limb(P, pts, base=(150, 104, 80), ink=1.5, grain=1.5, scale=1.0, dv=0., wob=.35, open_=False, seed=0):
    """a limb through pts (x, y, half its width), its bark along it; lit from the left"""
    q = smooth(pts); d = np.gradient(q[:, :2], axis=0); d /= np.hypot(*d.T)[:, None]; n = np.c_[-d[:, 1], d[:, 0]]; s = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]; rng = np.random.default_rng(seed)
    wl, wr = [nd.gaussian_filter1d(rng.normal(0, 1, len(q)), 2.2) * wob * 1.8 for _ in '12']; A, B = q[:, :2] - n * (q[:, 2] + wl)[:, None], q[:, :2] + n * (q[:, 2] + wr)[:, None]; m = P.poly(np.r_[A, B[::-1]])
    Z = P.Z; bx0, by0 = np.maximum(0, np.floor((np.r_[A, B].min(0) - 2) * Z)).astype(int); bx1, by1 = np.ceil((np.r_[A, B].max(0) + 2) * Z).astype(int); X, Y = P.x[by0:by1, bx0:bx1], P.y[by0:by1, bx0:bx1]
    D = (X[..., None] - q[:, 0]) ** 2 + (Y[..., None] - q[:, 1]) ** 2; i = D.argmin(-1); dx, dy = X - q[i, 0], Y - q[i, 1]; across = (dx * n[i, 0] + dy * n[i, 1]) / np.maximum(q[i, 2], .5); along = s[i] + dx * d[i, 0] + dy * d[i, 1]
    side = np.where(n[i, 0] >= 0, across, -across); g = cv2.remap(BARK, ((np.clip(across, -1, 1) * .5 + .5) * 158).astype(np.float32), np.mod(along * BV * scale + dv, len(BARK) - 1).astype(np.float32), cv2.INTER_LINEAR)
    lit = 1.14 - .30 * np.clip(side + .25, 0, 1.3) + .10 * np.exp(-((side + .45) / .3) ** 2) - .16 * np.clip(-side - .75, 0, .3) / .3; c = np.zeros(P.x.shape + (3,)); c[by0:by1, bx0:bx1] = np.array(base) * lit[..., None] + g * grain
    P.lay(c, m); [P.lay(INK, P.line(e, ink)) for e in (A, B)]; (P.lay(INK, P.line([A[0], B[0]], ink)), P.lay(INK, P.line([A[-1], B[-1]], ink))) if not open_ else None; return q
def leafy(P, x, y, l, w, turn, light=1., vein=True):
    t = np.linspace(0, 1, 26); h = w * np.sin(math.pi * t ** .75) ** .9; bend = .22 * l * t ** 2; c, s = math.cos(turn), math.sin(turn); f = lambda a, b: (x + a * c - b * s, y + a * s + b * c); up = [f(l * q, -k + b) for q, k, b in zip(t, h, bend)]; dn = [f(l * q, k + b) for q, k, b in zip(t, h, bend)]; m = P.poly(up + dn[::-1]); mid = [f(l * q, b) for q, b in zip(t, bend)]; hi = P.poly(up + mid[::-1])
    P.lay(np.array((104, 164, 70.)) * light, m); P.on(np.array((150, 200, 96.)) * light, hi * m * .75); P.lay((38, 62, 34), P.line(up + dn[::-1] + up[:1], 1.25)); P.on((58, 104, 48), .8 * P.line(mid[2:-3], .7)) if vein else None
CLUMPS = {'a': ((52, 46, 21, 3.0, 6.0), (96, 40, 24, 3.3, 6.2), (146, 45, 26, 3.2, 6.1), (196, 42, 22, 3.3, 6.5), (74, 62, 19, 3.4, 5.9), (122, 63, 20, 3.4, 6.0), (174, 62, 20, 3.3, 5.9), (216, 58, 14, 3.4, 5.9)),
          'b': ((44, 40, 25, 3.2, 6.2), (112, 38, 30, 3.25, 6.1), (178, 44, 24, 3.2, 6.2), (218, 42, 17, 3.4, 6.5), (74, 60, 23, 3.4, 5.9), (146, 62, 25, 3.4, 5.9), (200, 62, 18, 3.3, 5.8), (30, 58, 14, 3.4, 5.9))}
def tree(var, crown=True):
    # THE TREE, 256 x 196: its foot at 128, 184; the top of its crown (the step) at y 12, level over the middle 184
    P = Pic(256, 196); B_ = var == 'b'
    B = dict(scale=1.1, grain=2.1)
    limb(P, [(127, 137, 4.6), (134, 122, 5.4), (148, 103, 4.6), (176, 82, 3.4), (196, 60, 2.2)], dv=500, seed=5, **B); limb(P, [(129, 131, 4.6), (121, 118, 5), (105, 101, 4.2), (78, 84, 3.2), (56, 62, 2.2)], dv=900, seed=6, **B)
    for a in ([(150, 101, 3), (156, 84, 2.4), (150, 58, 1.7)], [(172, 85, 2.4), (172, 70, 1.9), (166, 54, 1.4)], [(103, 100, 2.9), (96, 82, 2.3), (102, 58, 1.6)], [(80, 85, 2.3), (78, 72, 1.8), (84, 56, 1.4)], [(184, 76, 2), (204, 72, 1.6), (216, 60, 1.2)], [(70, 78, 2), (50, 74, 1.6), (38, 60, 1.2)]): limb(P, a, seed=7, ink=1.2, **B)
    # (its roots, then the trunk over them; the peg he stood on is still there)
    for a in ([(126, 164, 5), (112, 180, 4.4), (92, 188, 1.6)], [(130, 164, 5), (145, 180, 4.2), (166, 188, 1.6)], [(128, 172, 6), (132, 183, 4), (138, 190, 2)]): limb(P, a, seed=9, open_=True, **B)
    limb(P, [(147, 150, 3.2), (138, 151, 3.6), (128, 152, 3.6)], dv=300, seed=4, **B); P.lay(INK, np.clip((1 - np.hypot((P.x - 147.4) / 2.6, (P.y - 150) / 4.2)) * 8, 0, 1)); P.lay((222, 178, 130), np.clip((1 - np.hypot((P.x - 147.4) / 1.6, (P.y - 150) / 3)) * 8, 0, 1))
    limb(P, [(128, 190, 13.5), (127, 176, 10), (125.6, 156, 8.2), (127.6, 136, 7.8), (128.6, 118, 6.6), (130, 96, 5), (125, 74, 3.8), (128, 52, 2.8)], dv=40, seed=1, open_=True, scale=.9, grain=2.1)
    P.o[..., 3] *= np.clip((189 + 1.2 * np.sin(P.x / 3) - P.y) / 1.5, 0, 1)
    if not crown: return P   # (since 12-28 its crown is trees.py's)
    # its crown, off the backdrop: cut out, level on top (it is a step), its outline drawn new at this size
    C = FAR[440:700, 20:372]; gm = (C[..., 1] > C[..., 0] * 1.02) & (C[..., 1] > C[..., 2] * 1.12); lb, n = nd.label(gm); s = np.bincount(lb.ravel()); s[0] = 0; gm = nd.binary_fill_holes(nd.binary_dilation(lb == s.argmax(), iterations=2)); gm = nd.binary_opening(gm, iterations=5); yy, xx = np.where(gm); C, gm = C[yy.min():yy.max() + 1, xx.min():xx.max() + 1], gm[yy.min():yy.max() + 1, xx.min():xx.max() + 1].astype(np.float32); ch, cw = gm.shape; sky = ~((C[..., 1] > C[..., 0] * 1.0) & (C[..., 1] > C[..., 2] * 1.05)) | (C.min(-1) > 150); sky = nd.binary_dilation(nd.binary_opening(sky, iterations=1), iterations=5); C = cv2.inpaint(C.astype(np.uint8), sky.astype(np.uint8), 9, cv2.INPAINT_TELEA).astype(np.float32)   # (no sky looks through it)
    t0 = nd.gaussian_filter1d(np.array([np.argmax(gm[:, i] > 0) if gm[:, i].any() else ch / 2 for i in range(cw)], float), 7); b0 = nd.gaussian_filter1d(np.array([ch - np.argmax(gm[::-1, i] > 0) if gm[:, i].any() else ch / 2 for i in range(cw)], float), 3)
    X, Y = P.x, P.y; u = (X - 128) / 118; ui = np.clip(((-u if B_ else u) * .5 + .5) * (cw - 1), 0, cw - 1); lobes = 2.8 * np.abs(np.sin(X / (13.5 + 4 * B_) + .9 * np.sin(X / 31 + 2 * B_))) ** .6; top = 12 + 2.4 - lobes + 0; bt = np.interp(ui, np.arange(cw), b0); tt = np.interp(ui, np.arange(cw), t0); low = 20 + (bt / ch) * 54 + (9 * np.sin(X / 33 + 1) + 5 * np.sin(X / 14) if B_ else 0); mid = 40 + 3 * u; e_ = np.sqrt(np.clip(1 - (np.clip(np.abs(u) - .86, 0, 1) / .14) ** 2, 0, 1)); low = mid + (low + (6 + 3 * B_) * np.abs(np.sin(X / (15 + 5 * B_) + 1)) ** .7 - 1.5 - mid) * e_; top = mid + (top - mid) * e_
    f = (Y - top) / np.maximum(low - top, 1); sy = tt + f * (bt - tt); ok = (np.abs(u) < 1) & (f > 0) & (f < 1); q = cv2.remap(cv2.GaussianBlur(C, (0, 0), .6), ui.astype(np.float32), sy.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); m = nd.gaussian_filter(nd.binary_opening(ok, iterations=int(P.Z)).astype(float), 1.2)
    q = np.clip((q - 80) * 1.18 + 92, 0, 255) * np.array((1.08, 1.02, .84)); q = q * .80 + q.mean(-1, keepdims=True) * np.array((1.04, 1., .86)) * .20; q = q * (1 + .20 * np.exp(-((Y - top) / 7) ** 2) - .24 * np.clip((f - .55) / .45, 0, 1))[..., None]
    sh = nd.gaussian_filter(m, 2.5 * P.Z); P.on((40, 26, 34), np.clip(nd.shift(sh, (7 * P.Z, 0), order=0), 0, 1) * .5 * (Y < 118)); P.lay(q, m); d = nd.distance_transform_edt(m > .5) / P.Z; P.on((26, 46, 30), np.exp(-(d / 1.35) ** 2) * (m > .3)); P.lay((26, 46, 30), np.clip(1.3 - nd.distance_transform_edt(m <= .5) / P.Z, 0, 1) * (m <= .5) * .9)
    rng = np.random.default_rng(8 + 5 * B_)   # (small arcs of leaves in it, as the backdrop has them)
    for x, y, r_, a0, a1 in CLUMPS[var]:   # (its clumps, one before the other, each light on its top)
        a = np.linspace(a0, a1, 40); rr = r_ * (1 + .05 * np.abs(np.sin(a * 5))); p = np.c_[x + rr * np.cos(a), y + rr * .74 * np.sin(a)]; ins = m > .95; body = P.poly(np.r_[p, [(x + r_ * .9, y + 8), (x - r_ * .9, y + 8)]]); g_ = np.clip((P.y - (y - r_ * .74)) / (r_ * 1.1), 0, 1); P.on((172, 190, 104), body * ins * np.clip(1 - g_ * 1.9, 0, 1) * .42); P.on((40, 74, 40), body * ins * np.clip(g_ - .5, 0, 1) * .5); P.on((30, 54, 34), P.line(p, 1.15) * ins * .85)
    for i in range(20):
        x, y = rng.uniform(24, 232), rng.uniform(20, 66); r_ = rng.uniform(4, 8); a = np.linspace(math.pi * 1.05, math.pi * 1.85, 10); ins = m[min(m.shape[0] - 1, int((y + 6) * P.Z)), int(x * P.Z)] > .9; e = P.line([(x + r_ * math.cos(b), y + r_ * .62 * math.sin(b)) for b in a], .8) if ins else 0; P.on((34, 62, 36), e * .55 * (m > .9)) if ins else None; P.on((166, 188, 104), nd.shift(e, (1.1 * P.Z, 0), order=0) * .45 * (m > .9)) if ins else None
    return P
if __name__ == '__main__':
    done = {}
    # THE STICK, 30 x 128: its foot at 119, two leaves on top; a crooked young branch
    P = Pic(30, 128); limb(P, [(15, 121, 4.6), (13.6, 92, 4.9), (15.6, 62, 4.5), (13.9, 36, 4.2), (15, 12, 3.7)], scale=1.6, dv=60, grain=1.7, seed=2)
    for x, y, sd in ((11.2, 86, -1), (17.9, 47, 1)): P.lay(INK, np.clip(1.4 - np.hypot((P.x - x) / 2.6, (P.y - y) / 3.2) * 1.0, 0, 1) * 3); P.lay((196, 150, 108), np.clip((1 - np.hypot((P.x - x) / 1.9, (P.y - y) / 2.4)) * 6, 0, 1)); P.on((120, 78, 58), np.clip((1 - np.hypot((P.x - x) / .9, (P.y - y) / 1.2)) * 6, 0, 1))   # (where twigs were)
    leafy(P, 14.6, 13, 13.5, 3.9, -2.45); leafy(P, 15.4, 13, 13, 3.8, -.62); done['stick'] = P
    # its burnt end, 30 x 16: black, split, two coals still in it
    P = Pic(30, 16); q = [(9.4, 0), (20.4, 0), (20.9, 6), (19.6, 11), (18.2, 9), (16.6, 13.6), (14.6, 10.6), (12.2, 13), (10.8, 9.4), (9, 10.4)]; e = P.poly(q); fade = np.clip(P.y / 5, 0, 1); P.lay((38, 30, 32), e * fade); P.lay((20, 15, 18), P.line(q[1:], 1.3) * fade)
    for x, y, r_ in ((12.4, 8.2, 2.), (17.4, 6.6, 1.6), (15, 10.4, 1.1)): h = np.hypot(P.x - x, P.y - y); P.on((255, 110, 40), np.exp(-(h / r_) ** 2) * .95); P.on((255, 226, 140), np.exp(-(h / (r_ * .5)) ** 2))
    done['burnt'] = P
    # the peg he stands on, 30 x 12: a short side branch, cut clean at both ends
    P = Pic(30, 12); limb(P, [(4.5, 6.4, 3.3), (15, 6, 3.7), (25.5, 5.6, 3.3)], scale=1.6, dv=300, seed=4)
    for x, y in ((25.6, 5.6), (4.4, 6.4)): P.lay(INK, np.clip((1 - np.hypot((P.x - x) / 2.4, (P.y - y) / 4.3)) * 8, 0, 1)); P.lay((222, 178, 130), np.clip((1 - np.hypot((P.x - x) / 1.5, (P.y - y) / 3.1)) * 8, 0, 1)); P.on((170, 122, 88), np.clip((.5 - np.abs(np.hypot((P.x - x) / .8, (P.y - y) / 1.7) - 1)) * 2, 0, 1) * .8)
    done['peg'] = P
    # the leaves that open while it stands in soft earth, 52 x 36
    P = Pic(52, 36); leafy(P, 25.6, 34, 31, 8.6, -2.25); leafy(P, 26.4, 34, 31, 8.4, -.90); leafy(P, 26, 34, 24, 5.4, -1.62, 1.1); done['leaf'] = P

    done['tree'] = tree('a'); done['tree-b'] = tree('b')
    x = 10; look = Image.new('RGB', (2300, 640), (200, 160, 170))
    for n, P in done.items(): i = P.small(); i.save(f'{out}/{n}.png'); look.paste(i, (x, 10), i); x += i.width + 10; print(n, i.size)
    look.save(out + '/_wood.png')
