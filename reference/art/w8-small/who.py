"""WHO LOOKS AT HIM AT THE END OF 8-2 (ART-W6, 12-25; the lead: two eyeballs in the open sky look stuck on, give them somebody), $0. An old tree stands behind the door, and in its fork sits somebody big and soft:
round head, two small ears, a shoulder. His eyes shut, he is one more crown of the tree. The tree: World 8's own trunk (kits/w8.webp) and 8-6's round leaves (w8/crowns.webp), dark; he: painted here.
python3 who.py <repo with both> <out dir> -> who.webp (2 dots a px), who-shut, who-sleepy, who-half, who-open.webp (3 dots a px)"""
import sys, math, json
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; rng = np.random.default_rng(5); K = 2; W, H = 700, 640; GROUND = 616; EY = GROUND - 338; CX = W // 2; w, h = W * K, H * K
Y, X = np.mgrid[0:h, 0:w].astype(np.float32); Y /= K; X /= K
LEAF = [(0, (8, 13, 34)), (40, (11, 20, 46)), (90, (18, 34, 66)), (140, (30, 54, 92)), (190, (48, 82, 126)), (255, (84, 126, 172))]; BARK = [(0, (7, 11, 28)), (60, (13, 22, 46)), (120, (24, 40, 70)), (180, (42, 68, 106)), (255, (78, 116, 160))]; HIM = np.array((13, 24, 50.)); RIM = np.array((126, 170, 214.))
def ramp(a, R): l = a[..., :3] @ np.array((.3, .55, .15)); return np.stack([np.interp(l, [r[0] for r in R], [r[1][i] for r in R]) for i in range(3)], -1)
def over(o, c, a): k = a[..., None]; A = o[..., 3:] * (1 - k) + k; o[..., :3] = np.where(A > 1e-4, (o[..., :3] * o[..., 3:] * (1 - k) + c * k) / np.maximum(A, 1e-4), 0); o[..., 3:] = A; return o
def lay(o, im, x, y, wide, R, flip=False, turn=0., shade=1., cut=None):
    """a piece, its middle at x, its top at y (px), so wide"""
    i = im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im; i = i.resize((round(wide * K), round(wide * K * im.height / im.width)), Image.LANCZOS)
    if turn: i = i.rotate(turn, Image.BICUBIC, expand=True)
    q = Image.new('RGBA', (w, h)); q.paste(i, (round(x * K - i.width / 2), round(y * K)), i); a = np.asarray(q).astype(np.float32); al = a[..., 3] / 255 * (1 if cut is None else cut); return over(o, ramp(a, R) * shade, al)
def fur(edge, n, long, wide):
    """tufts all along an outline (points, their way out)"""
    m = np.zeros((h, w), np.uint8); c = np.array(edge); t = np.roll(c, -1, 0) - np.roll(c, 1, 0); t = t / np.maximum(np.hypot(*t.T)[:, None], 1e-6); nrm = np.c_[t[:, 1], -t[:, 0]]
    for j in range(0, len(c), n): p = c[j]; d = nrm[j] + t[j] * (.55 * math.sin(j * .37) + rng.normal(.1, .3)); l = long * (.25 + .95 * rng.random() ** 2) * (.7 + .5 * math.sin(j * .21 + 1)); q = p + d * l; b = t[j] * wide / 2; cv2.fillPoly(m, [np.int32(np.array([p - b - nrm[j] * 4, (p + q) / 2 - b * .6, q, (p + q) / 2 + b * .6, p + b - nrm[j] * 4]) * K * 16)], 255, cv2.LINE_AA, 4)
    return m / 255.
def shape(fn, n=360): return [fn(t) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)]
def mask(pts): m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.int32(np.array(pts) * K * 16)], 255, cv2.LINE_AA, 4); return m / 255.
def body(o, parts, rim=.95, long=13):
    """soft dark fur: the parts as one, light only on its upper left edge"""
    m = np.zeros((h, w))
    for p in parts: m = np.maximum(m, np.maximum(mask(p), nd.gaussian_filter(fur(p, 2, long if len(p) > 100 else 6, 6), .8)))
    d = nd.distance_transform_edt(m > .5) / K; z = np.sqrt(np.clip(d / 70, 0, 1)); gy, gx = np.gradient(nd.gaussian_filter(m, 2.2)); lit = np.clip((gx * .45 + gy * .90) * 9, 0, 1) * np.exp(-d / 3.2); lit = nd.gaussian_filter(lit, .6)
    grain = nd.gaussian_filter(rng.standard_normal((h, w)), (5, 1.6)) * 9; c = HIM * (1 + .20 * (1 - z) + .03 * grain)[..., None]; soft = np.exp(-d / 17) * np.clip(gradual(m), 0, 1); c = c + (np.array((44, 70, 116)) - c) * (.42 * soft)[..., None]; c = c + (RIM - c) * (rim * lit)[..., None]; return over(o, c, m)
def gradual(m): b = nd.gaussian_filter(m, 26); gy, gx = np.gradient(b); return np.clip((gx * .5 + gy * .87) * 60 + .1, 0, 1)
def tree():
    J = json.load(open(root + '/src/assets/w8/crowns.json')); A = Image.open(root + '/src/assets/w8/crowns.webp').convert('RGBA'); leaf = {k: A.crop((v['box'][0], v['box'][1], v['box'][0] + v['box'][2], v['box'][1] + v['box'][3])) for k, v in J['crowns'].items() if v['of'] == 'round'}; N = ['ceiba', 'bush', 'mangrove', 'fig']; o = np.zeros((h, w, 4))
    trunk = Image.open(root + '/src/assets/kits/w8.webp').convert('RGBA').crop((130, 0, 484, 567))
    # the crown behind him, thick to both sides; over his head only the sky: ears and brow are its top
    for x, y, wd, k, f in ((CX - 214, EY - 2, 220, 0, 0), (CX + 218, EY - 14, 230, 0, 1), (CX - 128, EY - 62, 200, 3, 0), (CX + 138, EY - 74, 210, 3, 1), (CX - 236, EY + 44, 200, 2, 1), (CX + 246, EY + 34, 200, 2, 0), (CX - 150, EY - 8, 190, 2, 0), (CX + 156, EY - 20, 190, 2, 1), (CX - 150, EY + 40, 200, 3, 1), (CX + 156, EY + 36, 210, 3, 0)): o = lay(o, leaf[N[k % len(N)]], x, y, wd, LEAF, bool(f), shade=.82)
    top = EY + 60; tr = trunk.resize((330 * K, (GROUND - top) * K), Image.LANCZOS); o = lay(o, tr, CX + 6, top, 330, BARK, shade=.80, cut=np.clip((167 - np.abs(X - CX - 6)) / 5, 0, 1))
    head = shape(lambda t: (CX + 112 * math.cos(t), EY + 2 + (102 if math.sin(t) < 0 else 88) * math.sin(t))); ear = lambda s: shape(lambda t: (CX + s * 60 + 23 * math.cos(t), EY - 98 + 25 * math.sin(t)), 90); back = shape(lambda t: (CX + 26 + 158 * math.cos(t), EY + 118 + 96 * math.sin(t))); arm = shape(lambda t: (CX - 112 + 52 * math.cos(t), EY + 122 + 72 * math.sin(t)))
    o = body(o, [back, arm], .42); o = body(o, [ear(-1), ear(1), head])
    # the leaves he sits in, before him: only head, ears and one shoulder look out
    for x, y, wd, k, f in ((CX + 178, EY + 34, 200, 2, 0), (CX - 206, EY + 52, 210, 0, 1), (CX + 96, EY + 100, 230, 1, 0), (CX - 96, EY + 118, 230, 2, 1), (CX + 6, EY + 138, 250, 3, 0), (CX + 110, EY + 150, 190, 2, 1), (CX + 232, EY + 88, 170, 1, 1), (CX - 246, EY + 104, 150, 2, 0)): o = lay(o, leaf[N[k % len(N)]], x, y, wd, LEAF, bool(f), shade=.90)
    foot = np.clip((GROUND + 6 - Y) / 14, 0, 1); o[..., 3] *= foot; return np.dstack([o[..., :3], o[..., 3] * 255])
# ---- his eyes: two thirds of the first ones, kind: the under lid a little up, the pupils down at him; the lids are his own fur
Q = 3; EW, EH = 190 * Q, 100 * Q; R = 31.5 * Q; INK = np.array((9, 10, 22.))
def eyes(o_):
    y, x = np.mgrid[0:EH, 0:EW].astype(np.float32); c = np.zeros((EH, EW, 3)) + HIM; a = np.zeros((EH, EW)); cy = EH / 2
    for side, cx in ((-1, EW / 2 - 43 * Q), (1, EW / 2 + 43 * Q)):
        r = np.hypot(x - cx, y - cy); u = r / R; t = np.arctan2(y - cy, x - cx); rays = nd.map_coordinates(nd.gaussian_filter1d(rng.standard_normal(720), 2.4, mode='wrap') * 1.9, [(t + math.pi) / (2 * math.pi) * 719], order=1, mode='wrap'); low = np.clip((y - cy) / R, -1, 1)
        g = np.stack([np.interp(u, (.0, .5, .76, .92, 1.), q) for q in ((255, 255, 246, 200, 112), (212, 186, 142, 82, 36), (112, 78, 42, 22, 18))], -1) * (1 + .05 * rays * np.clip((u - .3) * 2, 0, 1) + .15 * low)[..., None]; px, py = cx - 4 * Q, cy + 8 * Q; rp = np.hypot(x - px, y - py); pu = np.clip((16.5 * Q - rp) / 2 + .5, 0, 1)[..., None]; so = (np.clip((21 * Q - rp) / (6 * Q), 0, 1) * .5)[..., None]; g = g * (1 - so) + np.array((88, 36, 18)) * so; g = g * (1 - pu) + INK * pu
        for dx, dy, q, al in ((-12, -4, 6.4, .97), (4, 15, 3., .65)): k = (np.clip((q * Q - np.hypot(x - cx - dx * Q, y - cy - dy * Q)) / 2 + .5, 0, 1) * al)[..., None]; g = g * (1 - k) + np.array((255, 250, 236)) * k
        d = (x - cx) / R; bow = np.sqrt(np.clip(1 - d * d, 0, 1)); droop = side * d * R * .30 * (1 - o_) * min(1, o_ * 6); up = cy + R * bow * (.50 - 1.36 * o_) + droop * bow ** .5; lo = cy + R * bow * (.50 + .30 * o_) + droop * .25; g = g * (1 - np.clip(1 - (y - up) / (13 * Q), 0, 1) * .5)[..., None]
        e = np.clip((R - r) / 1.6 + .5, 0, 1); seen = (np.clip((y - up) / 2 + .5, 0, 1) * np.clip((lo - y) / 2 + .5, 0, 1) * e * (o_ > .02))[..., None]; lid = HIM * (1.07 - .07 * low)[..., None]; eye = lid * (1 - seen) + g * seen
        wide = (1.5 + 1.4 * bow) * Q / 2; ln = np.maximum(np.clip(wide + .5 - np.abs(y - up), 0, 1), np.clip(wide * .62 + .5 - np.abs(y - lo), 0, 1)) * np.clip((1 - np.abs(d)) * 40, 0, 1); eye = eye * (1 - ln[..., None]) + INK * ln[..., None]; hi = np.clip(1.3 - np.abs(y - up + 3.4 * Q), 0, 1) * np.clip((.8 - np.abs(d)) * 4, 0, 1) * .34; eye = eye + (np.array((104, 134, 184)) - eye) * hi[..., None]
        k = np.clip((R * 1.10 - r) / (R * .10), 0, 1); c = c * (1 - k[..., None]) + eye * k[..., None]; a = np.maximum(a, k)
    return np.dstack([c, a * 255])
def save(a, n, q=92): Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8)).save(f'{out}/{n}.webp', quality=q, method=6)
if __name__ == '__main__':
    T = tree(); save(T, 'who', 90)
    for n, o_ in (('who-shut', 0.), ('who-sleepy', .30), ('who-half', .68), ('who-open', 1.)): save(eyes(o_), n)
