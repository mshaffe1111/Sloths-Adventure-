"""9-2's FIRE IN THE LAST CHIMNEY (ART-W6, 12-28; ENG-W5G's wish B), $0: the one thing here that costs a heart, so it has a shape of its own: pointed tongues in an inked line, red to yellow, and never a streak.
   python3 fire.py <out>   -> crust-fire.png 108 x 240, it runs upward without a seam; crust-fire-foot.png 120 x 100, a row of tongues, its foot at y 96. Three dots a px"""
import sys, math, numpy as np, cv2; from PIL import Image
out = sys.argv[1]; K, Q = 3, 2; Z = K * Q; COL = ((None, (58, 14, 16)), (1., (200, 38, 24)), (.76, (240, 96, 28)), (.50, (255, 172, 54)), (.27, (255, 238, 156)))
def shape(x, y, w, h, lean, k):
    """one flame, its foot at x, y: full below, drawn out to one point that licks to a side; `k` how much of it"""
    t = np.linspace(0, 1, 40); half = w * k / 2 * np.sin(math.pi * (t * .80 + .20)) ** .8 * (1 - t) ** .42 * 1.18; mid = x + lean * h * .20 * t ** 1.8 + w * .13 * np.sin(t * 4.6 + x) * t; top = y - h * (.06 * (1 - k) + t * (.40 + .60 * k)); return np.r_[np.c_[mid - half, top], np.c_[mid + half, top][::-1]]
def lay(C, p, c, grow=0):
    q = np.int32(p * Z * 16); m = np.zeros(C.shape[:2], np.uint8); cv2.fillPoly(m, [q], 255, cv2.LINE_AA, 4); grow and cv2.polylines(m, [q], True, 255, round(grow * 2 * Z), cv2.LINE_AA, 4); a = (m / 255.)[..., None]; C[..., :3] = np.array(c) * a + C[..., :3] * (1 - a); C[..., 3:] = np.maximum(C[..., 3:], 255 * a)
def flame(C, x, y, w, h, lean):
    for k, c in COL: lay(C, shape(x, y, w, h, lean, k or 1.), c, 0 if k else 1.5)
def save(C, n): Image.fromarray(np.clip(cv2.resize(np.dstack([C[..., :3] * C[..., 3:] / 255, C[..., 3:]]).astype(np.float32), None, fx=1 / Q, fy=1 / Q, interpolation=cv2.INTER_AREA), 0, 255).round().astype(np.uint8), 'RGBa').convert('RGBA').save(f'{out}/crust-{n}.png')
r = np.random.default_rng(11); C = np.zeros((240 * Z, 108 * Z, 4)); yy, xx = np.mgrid[0:240 * Z, 0:108 * Z] / Z
core = np.clip((36 + 4 * np.sin(yy / 240 * 4 * math.pi) - np.abs(xx - 54)) / 2, 0, 1)[..., None]; C[..., :3] = np.array((232, 84, 26)); C[..., 3:] = core * 255   # (no hole in it: the wall behind is not seen through the fire)
L_ = []
for row in range(8):
    y = 240 - row * 30
    for x, w, h, l in ((22, 25, 70, -.7), (86, 25, 70, .7), (36, 31, 84, -.4), (73, 31, 84, .4), (54, 38, 98, .2 * (-1) ** row)): L_.append((y + r.uniform(-6, 6), x + r.uniform(-4, 4) + (5 if row % 2 else -5) * (abs(x - 54) < 30), w * r.uniform(.86, 1.1), h * r.uniform(.8, 1.12), l))
[flame(C, x, y, w, h, l) for y, x, w, h, l in sorted((q[0] + d,) + q[1:] for q in L_ for d in (-240, 0, 240, 480)) if y > -10 and y - h < 250]   # (the lower ones stand before the upper)
save(C, 'fire'); C = np.zeros((100 * Z, 120 * Z, 4))
for x, w, h, l in ((12, 22, 46, -1), (108, 22, 44, 1), (28, 28, 66, -.6), (92, 28, 64, .6), (46, 32, 84, -.3), (75, 32, 80, .4), (60, 34, 92, .1), (20, 22, 34, -.4), (100, 22, 34, .3), (40, 24, 42, .2), (80, 24, 40, -.2), (60, 26, 46, 0)): flame(C, x, 96, w, h, l)
save(C, 'fire-foot'); L = Image.new('RGB', (760, 740), (72, 56, 84)); [L.paste(i, p, i) for i, p in ((Image.open(out + '/crust-fire.png'), (10, 10)), (Image.open(out + '/crust-fire-foot.png'), (360, 10)))]; L.save(out + '/_fire.png')
