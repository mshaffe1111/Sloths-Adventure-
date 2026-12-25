"""WORLD 9's fossils in place of its bones and skull, on the newly laid levels (the lead, 12-25; ART-W6), $0: the same piece of ground (props/faces810.webp, its sixth), the bones taken out, a snail shell and a fern's print in it.
   python3 fossil.py <repo> <out>     -> w9-fossil.webp, 384 x 384, drawn 190 wide (w810FaceArt.ts)"""
import sys, math
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; K = 4; A = np.asarray(Image.open(root + '/src/assets/props/faces810.webp').convert('RGBA').crop((0, 386, 384, 770))).astype(np.float32); al = A[..., 3].copy(); c = A[..., :3].copy()
def patch(x0, y0, x1, y1, dx, dy, soft=11):  # (the ground from dx, dy beside it lies over what is in the box)
    m = np.zeros(al.shape, np.float32); m[y0:y1, x0:x1] = 1; m = nd.gaussian_filter(m, soft); m = np.clip(m * 2.1 - .30, 0, 1)[..., None]; s = np.roll(c, (-dy, -dx), (0, 1)); c[:] = c * (1 - m) + s * m
patch(66, 20, 146, 118, 82, 14); patch(80, 192, 136, 284, 70, 46); patch(290, 182, 372, 264, -92, 34)
sm = np.dstack([c, al]); big = cv2.resize(sm, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC); o = big[..., :3]; y, x = np.mgrid[0:384 * K, 0:384 * K].astype(np.float32) / K
def on(col, a): global o; o = o * (1 - a[..., None]) + np.broadcast_to(np.asarray(col, np.float32), o.shape) * a[..., None]
def step(d, soft=.6): return np.clip(d / soft + .5, 0, 1)
def bed(cx, cy, r, dark=.55):  # (it lies in the stone, not on it: a dark hollow round it, light on the hollow's lower edge)
    d = np.hypot(x - cx, (y - cy) * 1.04) - r; on((24, 21, 24), np.exp(-(np.maximum(d, 0) / 6.5) ** 2) * dark); on((128, 118, 108), np.exp(-((d - 6) / 2.2) ** 2) * np.clip((y - cy) / r, 0, 1) * .40)
# THE SHELL: a coil that grows as it goes round, ribbed
cx, cy, R, B = 254., 222., 43., .155; X, Y = x - cx, (y - cy) * 1.04; rho = np.hypot(X, Y) + 1e-3; th = np.arctan2(Y, X); bed(cx, cy, R)
turn = np.log(rho / R) / B; w = (turn - th) / (2 * math.pi); u = w - np.floor(w); n = np.floor(w); tt = th + 2 * math.pi * n  # (u: across the coil, 0 its inner side; tt: how far along it)
shape = nd.gaussian_filter(((n < 0) & (rho > 1.2)).astype(np.float32), .5 * K); h = np.maximum(np.sin(np.clip(u, 0, 1) * math.pi), 0) ** .7; ribs = np.sin(tt * 11 + 1.6 * u); lum = .62 + .46 * h + .16 * ribs * h; lx = (-X * .6 - Y * .8) / np.maximum(rho, 6); lum = lum + .26 * lx * (u - .35); col = np.array((132, 121, 108)) * lum[..., None]
o = o * (1 - shape[..., None]) + col * shape[..., None]; on((26, 21, 22), shape * np.clip(1 - np.minimum(u, 1 - u) * rho * .62, 0, 1) * .9); on((26, 21, 22), shape * np.clip((-ribs - .86) * 6, 0, 1) * h * .45); e = nd.gaussian_gradient_magnitude(shape, .7 * K); on((22, 17, 19), np.clip(e / e.max() * 1.7, 0, 1) * .95)
# A FERN'S PRINT: pressed in, dark, its lower edges catch the light
def frond(x0, y0, deg, L, k, shift=(0, 0), wide=1.):
    m = np.zeros(x.shape, np.float32); a = math.radians(deg)
    def seg(px, py, qx, qy, w0, w1): dx, dy = qx - px, qy - py; t = np.clip(((x - px - shift[0]) * dx + (y - py - shift[1]) * dy) / (dx * dx + dy * dy), 0, 1); d = np.hypot(x - px - shift[0] - t * dx, y - py - shift[1] - t * dy); return step((w0 + (w1 - w0) * t) * (np.maximum(np.sin(math.pi * np.clip(t * .86 + .14, 0, 1)), 0) ** .6 if w0 > 1.3 else 1) - d, .7)
    P = lambda t: (x0 + math.cos(a + .35 * t) * L * t, y0 + math.sin(a + .35 * t) * L * t)
    for i in range(12): p, q = P(i / 12), P((i + 1) / 12); m = np.maximum(m, seg(*p, *q, 1.2 - .07 * i, 1.1 - .07 * i))
    for i in range(1, 12):
        p = P(i / 12); l = 23 * math.sin(math.pi * (i / 12 * .80 + .18)) * k
        for s in (-1, 1): g = a + .35 * i / 12 + s * 1.02; m = np.maximum(m, seg(*p, p[0] + math.cos(g) * l, p[1] + math.sin(g) * l, 2.9 * wide, 1.0))
    return m
lit = frond(92, 262, -62, 104, 1., (.9, 1.5)); hol = frond(92, 262, -62, 104, 1.); on((146, 134, 120), lit * .62); on((30, 25, 27), hol * .88); on((58, 50, 48), nd.gaussian_filter(hol, 1.2 * K) * hol * .35)
q = cv2.resize(np.dstack([o, big[..., 3]]), (384, 384), interpolation=cv2.INTER_AREA); q[..., 3] = al; Image.fromarray(q.clip(0, 255).round().astype(np.uint8)).save(out + '/w9-fossil.webp', quality=88, method=6)
b = Image.new('RGB', (384, 384), (40, 40, 46)); i = Image.open(out + '/w9-fossil.webp').convert('RGBA'); b.paste(i, (0, 0), i); L = Image.new('RGB', (1100, 900), (40, 40, 46)); L.paste(b.resize((900, 900), 3), (0, 0)); L.paste(b.resize((190, 190), 1), (905, 10)); L.save(out + '/fossil-look.png'); import os; print(os.path.getsize(out + '/w9-fossil.webp'))
