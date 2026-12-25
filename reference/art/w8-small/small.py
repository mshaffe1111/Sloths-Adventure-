"""8-2's two small ones (ART-W6, 12-25), $0. The last sleeper: the puzzle kit's beetle (props/puzzle-kit.webp b2, b15, b16), his shell a warm red so that the night does not swallow him, upright on the flower's stem.
The two big orange eyes by the door: painted here, round and curious, in the amber of World 3's cat eyes, with a night monkey's pale brows.   python3 small.py <repo> <out dir>"""
import sys, math
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; rng = np.random.default_rng(3); K = 3            # dots for one px of the world
def save(a, n): Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8)).save(f'{out}/{n}.webp', quality=93, method=6)
# ---- the beetle: 119 dots long in the kit, 62 px on the stem
KIT = Image.open(root + '/src/assets/props/puzzle-kit.webp').convert('RGBA')
def beetle(box, turn, n, H=(108, 84)):
    i = KIT.crop((box[0], box[1], box[0] + box[2], box[1] + box[3])); i = i.resize((i.width * 2, i.height * 2), Image.LANCZOS); a = np.asarray(i).astype(np.float32)
    # his shell only: what is teal and gold and lies in its oval; head, legs, bow and bubble stay
    m = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(np.array(SHELL[n.split('-')[1][:6]]) * 16)], 255, cv2.LINE_AA, 4); m = nd.gaussian_filter(m / 255., 1.6)
    lum = a[..., :3] @ np.array((.3, .55, .15)); xs = [0, 30, 60, 90, 120, 150, 180, 255]; red = np.stack([np.interp(lum, xs, q) for q in ((22, 74, 134, 178, 206, 226, 244, 255), (16, 24, 40, 62, 86, 124, 176, 236), (30, 34, 40, 46, 52, 70, 108, 200))], -1)
    c = a[..., :3] * (1 - m[..., None]) + red * m[..., None]; c = c + (255 - c) * .10 * (1 - m[..., None]) * (a[..., 3:] > 0); a = np.dstack([c, a[..., 3]])
    pad = 80; p = np.zeros((a.shape[0] + 2 * pad, a.shape[1] + 2 * pad, 4), np.float32); p[pad:-pad, pad:-pad] = a; p[..., :3] *= p[..., 3:] / 255; k = 66 * K / 238
    M = cv2.getRotationMatrix2D((p.shape[1] / 2, p.shape[0] / 2), turn, k); W_, H_ = H[1] * K, H[0] * K; M[0, 2] += W_ / 2 - p.shape[1] / 2; M[1, 2] += H_ / 2 - p.shape[0] / 2; q = np.clip(cv2.warpAffine(p, M, (W_, H_), flags=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC), 0, 255); q[..., :3] = np.clip(q[..., :3] / np.maximum(q[..., 3:] / 255, 1e-2), 0, 255); save(q, n); return q
# (his shell in the kit's drawing, two dots for one)
SHELL = {'asleep': [(-4, 98), (20, 111), (50, 121), (90, 125), (122, 119), (122, 98), (129, 78), (145, 63), (162, 57), (198, 62), (190, 32), (160, 6), (120, -6), (70, -6), (24, 22), (-2, 65)], 'awake': [(-4, 122), (12, 128), (40, 132), (70, 127), (100, 115), (130, 97), (125, 76), (132, 52), (148, 37), (182, 32), (170, 8), (130, -6), (80, -6), (36, 16), (4, 60)]}
# ---- the eyes
W, H = 270 * K, 156 * K; Y, X = np.mgrid[0:H, 0:W].astype(np.float32); FUR = np.array((26, 26, 46.)); INK = np.array((12, 11, 22.))
def strokes(pts, to, n, long, wide):
    m = np.zeros((H, W), np.uint8)
    for x, y in pts: t = math.atan2(*to(x, y)[::-1]) + rng.normal(0, .22); l = long * rng.uniform(.6, 1.2); p, q = np.array((x, y)), np.array((x + l * math.cos(t), y + l * math.sin(t))); b = np.array((-math.sin(t), math.cos(t))) * wide / 2; cv2.fillPoly(m, [np.int32(np.array([p - b, (p + q) / 2 - b * .7, q, (p + q) / 2 + b * .7, p + b]) * 16)], 255, cv2.LINE_AA, 4)
    return m / 255.
def eyes(open_):
    c = np.zeros((H, W, 3)); a = np.zeros((H, W)); CX = (W / 2 - 62 * K, W / 2 + 62 * K); CY = 90 * K; R = 47 * K
    # what they sit in: dark fur, gone into the night at its edge
    d = np.minimum(np.hypot((X - CX[0]) / 1.12, (Y - CY + 6) / 1.05), np.hypot((X - CX[1]) / 1.12, (Y - CY + 6) / 1.05)); base = np.clip((R * 1.40 - d) / (R * .34), 0, 1) ** 1.3; base = np.maximum(base, np.clip(1 - np.abs(X - W / 2) / (40 * K), 0, 1) * np.clip(1 - np.abs(Y - CY) / (52 * K), 0, 1) ** .6); a = base * .94; c[:] = FUR
    rim = [(cx + r * math.cos(t), CY - 4 + r * math.sin(t)) for cx in CX for r in (R * 1.02, R * 1.14, R * 1.24) for t in np.linspace(0, 2 * math.pi, 90, endpoint=False)]; near = lambda x, y: (x - min(CX, key=lambda q: abs(q - x)), y - CY); f = strokes(rim, near, 0, 13 * K, 2.6 * K); c = c * (1 - .5 * f[..., None]) + np.array((44, 46, 78)) * .5 * f[..., None]; a = np.maximum(a, f * .6 * np.clip((R * 1.5 - d) / (R * .3), 0, 1))
    # the pale brows of a night monkey
    for cx in CX:
        t = np.linspace(-2.35, -.79, 44); pts = [(cx + R * rr * math.cos(q), CY + R * rr * math.sin(q)) for rr in (1.09, 1.18, 1.28) for q in t]; b = strokes(pts, lambda x, y: (x - cx, (y - CY) * 1.5), 0, 12 * K, 2.2 * K); b = nd.gaussian_filter(b, 1.6) * np.clip(1.35 - np.abs(X - cx) / (R * .80), 0, 1); c = c * (1 - .66 * b[..., None]) + np.array((150, 156, 190)) * .66 * b[..., None]; a = np.maximum(a, b * .75)
    for cx in CX:
        r = np.hypot(X - cx, Y - CY); t = np.arctan2(Y - CY, X - cx); u = r / R; e = np.clip((R - r) / 1.6 + .5, 0, 1)
        rays = nd.map_coordinates(nd.gaussian_filter1d(rng.standard_normal(720), 2, mode='wrap') * 1.9, [(t + math.pi) / (2 * math.pi) * 719], order=1, mode='wrap'); g = np.stack([np.interp(u, (.0, .5, .74, .90, 1.0), q) for q in ((255, 255, 250, 214, 120), (214, 190, 146, 84, 36), (110, 74, 38, 18, 16))], -1); g = g * (1 + .055 * rays * np.clip((u - .3) * 2, 0, 1))[..., None]; low = np.clip((Y - CY) / R, -1, 1); g = g * (1 + .16 * low)[..., None]
        px, py = cx - 9 * K, CY + 5 * K; rp = np.hypot(X - px, (Y - py) * .97); pu = np.clip((21 * K - rp) / 2.2 + .5, 0, 1); soft = np.clip((27 * K - rp) / (7 * K), 0, 1) * .5; g = g * (1 - soft[..., None]) + np.array((90, 36, 16)) * soft[..., None]; g = g * (1 - pu[..., None]) + (INK + 6 * np.clip(low, 0, 1)[..., None]) * pu[..., None]
        for dx, dy, q, al in ((-19, -13, 8.2, .97), (3, 17, 3.8, .7)): h = np.clip((q * K - np.hypot(X - cx - dx * K, (Y - CY - dy * K) * 1.1)) / 2 + .5, 0, 1) * al; g = g * (1 - h[..., None]) + np.array((255, 250, 236)) * h[..., None]
        shade = np.clip(1 - (Y - (CY - R)) / (26 * K), 0, 1) * .45; g = g * (1 - shade[..., None])
        # the lids: fur of his own, with one line of light on their edge
        dx = (X - cx) / R; bow = np.sqrt(np.clip(1 - dx * dx, 0, 1)); up = CY + R * bow * (.42 - 1.42 * open_) + (1 - open_) * 2 * K; lo = CY + R * bow * (.42 + .58 * open_) + (1 - open_) * 2 * K; seen = np.clip((Y - up) / 2 + .5, 0, 1) * np.clip((lo - Y) / 2 + .5, 0, 1) * e; lid = np.array((40, 40, 66)) * (1 + .22 * np.clip(-(Y - CY) / R, -1, 1))[..., None]; lid = lid * (1 + .03 * (rays * np.clip(u - .25, 0, 1))[..., None])
        eye = lid * (1 - seen[..., None]) + g * seen[..., None]; edge = np.maximum(np.clip(3.4 * K / 2 - np.abs(Y - up), 0, 2) / 2, np.clip(2.2 * K / 2 - np.abs(Y - lo), 0, 2) / 2) * (np.abs(dx) < .985); ring = np.clip(2.4 * K - np.abs(r - R), 0, 2) / 2 * (.45 + .55 * open_); ln = np.maximum(edge, ring * (open_ > .02) + 0); hi = np.clip(1.6 * K / 2 - np.abs(Y - up + 3.6 * K), 0, 2) / 2 * (np.abs(dx) < .8) * (.55 if open_ < .95 else .3)
        eye = eye * (1 - hi[..., None]) + np.array((112, 116, 160)) * hi[..., None]; eye = eye * (1 - ln[..., None]) + INK * ln[..., None]; k = np.clip((R * 1.02 - r) / 2 + .5, 0, 1); c = c * (1 - k[..., None]) + eye * k[..., None]; a = np.maximum(a, k)
    return np.dstack([c, a * 255])
if __name__ == '__main__':
    B = {n: beetle(b, t, n) for n, b, t in (('beetle-asleep', (1014, 789, 119, 77), 74), ('beetle-asleep2', (1137, 789, 124, 77), 74), ('beetle-awake', (222, 693, 107, 90), 66))}; E_ = {}
    for n, o in (('eyes-shut', 0.), ('eyes-half', .52), ('eyes-open', 1.)): E_[n] = eyes(o); save(E_[n], n)
    S = Image.new('RGB', (2460, 860), (24, 44, 92))
    for k, a in enumerate(E_.values()): i = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); S.paste(i, (k * 820, 0), i)
    for k, a in enumerate(B.values()): i = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); S.paste(i, (100 + k * 300, 500), i)
    S.save(out + '/_look.jpg', quality=90)
