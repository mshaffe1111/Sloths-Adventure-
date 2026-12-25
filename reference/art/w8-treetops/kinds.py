"""8-6's OTHER THREE WOODS (ART-W6, 12-24; the lead: 90 seconds need a journey), out of our own painted trees, $0: broad FANS (the traveller's palm M-10-b, the royal palm M-09-b), a flat wide ROOF of boughs with
hanging moss (World 1's middle strip, w17-moss-drape-b), and dark NEEDLES (the frond canopy M-11-d, the firs of World 4's storm strip). Each crown is laid of whole leaves, back ones first, each with its own shade on
what lies under it; then turned to one night by one moon from above, as crowns.py does.   python3 kinds.py <repo> <crowns out dir> -> crowns.webp, crowns.json with all four woods, look-kinds.jpg"""
import sys, json, math, runpy
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
import crowns as C
root, out = sys.argv[1:3]; A = root + '/src/assets/'; M = A + 'w1-1109/'; B = A + 'backdrops/'
X, (N0) = C.RAMP
RAMPS = {'round': C.RAMP[1], 'fan': np.array([(6, 14, 24), (10, 32, 44), (20, 58, 74), (44, 94, 108), (118, 168, 176), (214, 238, 236.)]), 'roof': np.array([(8, 13, 27), (14, 27, 48), (28, 50, 82), (54, 84, 122), (122, 154, 190), (216, 232, 244.)]), 'needle': np.array([(5, 10, 18), (8, 20, 30), (14, 36, 48), (30, 60, 74), (92, 128, 142), (196, 216, 222.)])}
def cut(f, box=None, poly=None):
    i = Image.open(f).convert('RGBA'); i = i.crop(box) if box else i; a = np.asarray(i).astype(np.float32)
    if poly is not None: m = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(poly)], 255); a[..., 3] *= nd.gaussian_filter(m / 255., .8)
    return a
def leaf(a, far=26, strong=1.):
    """its own light and dark, 0 to 1 (the painter's sun taken out), and where it is"""
    al = a[..., 3] / 255; lum = a[..., :3] @ np.array((.3, .55, .15), np.float32); on = (al > .6).astype(np.float32); big = nd.gaussian_filter(lum * on, far) / np.maximum(nd.gaussian_filter(on, far), 1e-3); t = lum / np.maximum(big, 8); lo, hi = np.percentile(t[on > 0], [4, 97]); return np.clip((t - lo) / (hi - lo), 0, 1) * strong + .42 * (1 - strong), al
def lay(size, bits, soft=9, drop=9):
    """bits: (leaf, middle x, top y, wide, turn in degrees, tone, mirrored): one scalar picture of how light it is, and its alpha"""
    w, h = size; V = np.zeros((h, w), np.float32); P = np.zeros((h, w), np.float32)
    for (t, al), x, y, wide, turn, tone, flip in bits:
        k = wide / t.shape[1]; hh = t.shape[0]; f = -1 if flip else 1; c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn)); L = np.array([[k * f, 0, -k * f * t.shape[1] / 2], [0, k, 0]]); R = np.array([[c, -s, x], [s, c, y]]) @ np.vstack([L, [0, 0, 1]])
        q = lambda im: cv2.warpAffine(im, R.astype(np.float32), (w, h), flags=cv2.INTER_AREA if k < .7 else cv2.INTER_CUBIC, borderValue=0)
        if k < .6: im_ = nd.gaussian_filter(t * al, .35 / k); al_ = nd.gaussian_filter(al, .35 / k); a_ = np.clip(q(al_), 0, 1); v_ = q(im_) / np.maximum(a_, 1e-3)
        else: a_ = np.clip(q(al), 0, 1); v_ = q(t * al) / np.maximum(a_, 1e-3)
        yy = np.mgrid[0:h, 0:w][0]; edge = np.clip(1 - nd.distance_transform_edt(a_ > .5) / 7, 0, 1); up = np.clip(1 - (yy - y) / max(1., hh * k), 0, 1)
        v_ = tone + (np.clip(v_, 0, 1) - .42) * .42 + .10 * (up - .5) + .10 * edge * up
        shade = nd.shift(nd.gaussian_filter(a_, soft), (drop, 0), order=0); V = V * (1 - .62 * shade * (P > 0)); V = V * (1 - a_) + v_ * a_; P = P + a_ * (1 - P)
    return V, P
parts, of = C.parts, {n: 'round' for n in C.parts}
def crown(name, kind, V, P, wide, deep=.75, gain=1., keep=True):
    h, w = V.shape; yy = np.mgrid[0:h, 0:w][0].astype(np.float32)
    if keep: l, n = nd.label(P > .35); P = P * nd.binary_dilation(l == 1 + int(np.argmax(nd.sum(P > .35, l, range(1, n + 1)))), iterations=1)
    ys, xs = np.where(P > .3); V, P, yy = (q[ys.min():ys.max() + 1, xs.min():xs.max() + 1] for q in (V, P, yy)); h, w = V.shape; yy = yy - yy.min()
    first = np.where((P > .4).any(0), (P > .4).argmax(0), h).astype(np.float32); first = nd.gaussian_filter1d(nd.median_filter(first, 31), 12); lit = 1 - np.clip((yy - first[None]) / (deep * h), 0, 1.3)
    v = V * (.42 + .72 * np.clip(lit, 0, 1)) + .05 * np.clip(lit, 0, 1); v = np.clip(v * gain, 0, 1); col = np.stack([np.interp(v, X, RAMPS[kind][:, i]) for i in range(3)], -1)
    p = np.dstack([col * P[..., None], P * 255]).astype(np.float32); k = wide * C.HI / w; p = cv2.resize(p, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3); parts[name] = np.clip(p, 0, 255).round().astype(np.uint8); of[name] = kind
# ---- FANS
fan = leaf(cut(M + 'M-10-b.png', (0, 0, 624, 455), [(0, 0), (624, 0), (624, 335), (430, 395), (330, 455), (290, 455), (190, 395), (0, 335)])); palm = leaf(cut(M + 'M-09-b.png', (0, 90, 785, 640), [(0, 0), (785, 0), (785, 550), (440, 550), (420, 440), (360, 440), (340, 550), (0, 550)]), 40); tips = lambda q, d, w=46: (q[0], q[1] * np.clip((nd.gaussian_filter(q[0], .8) - .62 * np.clip(1 - d / w, 0, 1) ** .7 + .04) / .10, 0, 1) * np.clip(d / 3, 0, 1))
yy_ = np.mgrid[0:550, 0:785][0]; palm = tips(palm, np.minimum(550 - yy_, 80).astype(np.float32), 70)
rng = np.random.default_rng(6)
def fans(name, wide, rows, size, end):
    w, h = size; bits = []
    for r, (n, y, spread, big, tone) in enumerate(rows):
        for i in range(n):
            u = 0 if n == 1 else (i / (n - 1) - .5) * 2; bits.append((fan, w / 2 + u * spread * w / 2, y * h + abs(u) ** 2 * .07 * h, big * w * rng.uniform(.93, 1.07), u * 34 + rng.uniform(-5, 5), tone + rng.uniform(-.03, .03), rng.random() < .5))
    for x, y, big, turn, tone in end: bits.append((palm, x * w, y * h, big * w, turn, tone, rng.random() < .5))
    V, P = lay(size, bits); crown(name, 'fan', V, P, wide)
fans('fanA', 330, [(1, .03, 0, .42, .60), (2, .12, .50, .38, .56), (3, .26, .74, .35, .49), (4, .40, .78, .30, .41)], (1200, 800), [(.26, .54, .42, 8, .26), (.74, .54, .42, -8, .26), (.5, .56, .5, 0, .22)])
fans('fanB', 235, [(2, .06, .30, .52, .59), (3, .26, .58, .40, .49), (2, .42, .4, .42, .42)], (900, 720), [(.32, .55, .5, 6, .25), (.68, .55, .5, -6, .23)])
fans('fanC', 170, [(1, .04, 0, .72, .58), (2, .30, .4, .5, .47)], (760, 640), [(.5, .46, .8, 0, .25)])
# (and the small one, for the edge: fans only; with the dark palm under it, it stood on the slopes as a mushroom)
fans('fanD', 150, [(1, .04, 0, .70, .56), (2, .22, .36, .56, .48), (1, .40, 0, .56, .38)], (760, 640), [])
# ---- THE ROOF: flat shelves of the ceiba's own leaves, one over the other, and moss hanging from under each
def flat(n, k): p = cv2.resize(parts[n].astype(np.float32), None, fx=1.6, fy=1.6 * k, interpolation=cv2.INTER_CUBIC); p = np.clip(p, 0, 255); t, al = leaf(p, 60); y = np.mgrid[0:p.shape[0], 0:p.shape[1]][0] / p.shape[0]; own = np.clip(p[..., :3].mean(-1) / 150, 0, 1); return np.clip(.5 * t + .75 * own - .1, 0, 1), al
cei, fig = flat('ceiba', .62), flat('fig', .7)
moss = leaf(cut(A + 'w1-678/w17-moss-drape-b.webp', (0, 14, 235, 420), [(38, 0), (150, 0), (150, 406), (38, 406)]), 30)
def roof(name, wide, size, pads, hangs, gain=1.):
    w, h = size; V, P = lay(size, [(moss, x * w, y * h, q * w, rng.uniform(-3, 3), tone, rng.random() < .5) for x, y, q, tone in hangs] + [(dict(cei=cei, fig=fig)[n], x * w, y * h, q * w, turn, tone, fl) for n, x, y, q, turn, tone, fl in pads], 9, 16); crown(name, 'roof', V, P, wide, 1.0, gain)
def hang(xs, y, q=.045): return [(x, y + rng.uniform(-.03, .03), q * rng.uniform(1., 1.9), rng.uniform(.34, .46)) for x in xs]
roof('roofA', 390, (1300, 640), [('cei', .33, .30, .60, 3, .40, False), ('cei', .70, .26, .56, -3, .42, True), ('cei', .5, .03, .72, 0, .54, False)], hang((.12, .2, .27, .38, .46, .55, .63, .72, .82, .9), .42))
roof('roofB', 270, (900, 520), [('cei', .60, .30, .74, -4, .40, True), ('cei', .42, .04, .78, 2, .54, False)], hang((.18, .3, .4, .52, .66, .76, .86), .5, .06))
roof('roofC', 160, (560, 330), [('cei', .5, .04, .94, 0, .52, False)], hang((.2, .36, .52, .7, .84), .4, .09))
# (and round clumps of the same wood between the shelves, moss under them too: shelves alone, all of one size, stood on the slopes like the tiers of a cake)
def clump(name, of_, wide, hangs):
    p = np.clip(cv2.resize(parts[of_].astype(np.float32), None, fx=1.7, fy=1.7, interpolation=cv2.INTER_CUBIC), 0, 255); t, al = leaf(p, 60); own = np.clip(p[..., :3].mean(-1) / 150, 0, 1); q = (np.clip(.5 * t + .75 * own - .1, 0, 1), al); w, h = p.shape[1] + 40, int(p.shape[0] * 1.3); V, P = lay((w, h), [(moss, x * w, y * h, z * w, rng.uniform(-3, 3), tone, rng.random() < .5) for x, y, z, tone in hangs] + [(q, w / 2, 8, p.shape[1], 0, .52, False)], 9, 14); crown(name, 'roof', V, P, wide, 1.0)
clump('roofD', 'mangrove', 190, hang((.22, .42, .6, .8), .60, .06))
# ---- NEEDLES: one frond, its foot on top, laid round and round: tier under tier
frond = leaf(cut(M + 'M-11-d.png', (225, 170, 465, 500), [(150, 8), (178, 20), (205, 60), (222, 120), (215, 200), (170, 262), (120, 322), (75, 322), (30, 270), (20, 190), (40, 110), (90, 40)]), 30)
# (cut out along the tips of its own needles: toward its edge only what is light of it stays, the dark between them goes)
t_, a_ = frond; d_ = nd.distance_transform_edt(np.pad(a_ > .5, 1))[1:-1, 1:-1]; need = np.clip(1 - d_ / 46, 0, 1); tt = nd.gaussian_filter(t_, .8); frond = (t_, a_ * np.clip((tt - .62 * need ** .7 + .04) / .10, 0, 1) * np.clip(d_ / 3, 0, 1))
def star(cx, cy, n, long, tone, span=118):
    """a bunch of them from one point, the back ones (straight out) first"""
    out_ = []
    for i in sorted(range(n), key=lambda i: -abs(i - (n - 1) / 2)): u = 0 if n == 1 else (i / (n - 1) - .5) * 2; out_.append((frond, cx, cy, long * .72 * rng.uniform(.93, 1.07), -u * span + rng.uniform(-5, 5), tone + .05 * abs(u) + rng.uniform(-.03, .03), rng.random() < .5))
    return out_
def needles(name, wide, size, rows):
    w, h = size; bits = []
    for n, y, spread, long, tone, k in rows:
        for i in ([0] if n == 1 else sorted(range(n), key=lambda i: -abs(i / (n - 1) - .5))): u = 0 if n == 1 else (i / (n - 1) - .5) * 2; bits += star(w / 2 + u * spread * w / 2, y * h + abs(u) * .06 * h, k, long * h, tone)
    V, P = lay(size, bits, 6, 9); crown(name, 'needle', V, P, wide, 1.0, .86)
needles('needleA', 300, (1300, 960), [(4, .56, .52, .36, .27, 6), (3, .40, .40, .34, .36, 7), (2, .27, .24, .30, .45, 7), (1, .17, 0, .27, .55, 9)])
needles('needleB', 230, (1060, 700), [(4, .52, .46, .40, .30, 6), (2, .34, .32, .42, .42, 7), (1, .25, 0, .36, .55, 9)])
needles('needleC', 150, (760, 520), [(2, .46, .34, .44, .36, 7), (1, .32, 0, .5, .54, 9)])
# ---- WHAT STANDS BEHIND THE HILLS and breaks their outline: whole trees and a bough, a little into the blue of the distance, so that nobody takes them for leaves to land on
FAR, extra = np.array((17, 48, 80.)), {}
def stand(name, kind, V, P, wide, away=.36, dim=1.):
    h, w = V.shape; ys, xs = np.where(P > .3); V, P = (q[ys.min():ys.max() + 1, xs.min():xs.max() + 1] for q in (V, P)); h, w = V.shape; yy = np.mgrid[0:h, 0:w][0] / h; v = np.clip(V * dim * (1.0 - .5 * yy), 0, 1); col = np.stack([np.interp(v, X, RAMPS[kind][:, i]) for i in range(3)], -1); col = col * (1 - away) + FAR * away; P = P * np.clip((1 - yy) / .12, 0, 1)
    p = np.dstack([col * P[..., None], P * 255]).astype(np.float32); k = wide * C.HI * .8 / w; p = cv2.resize(p, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3); extra[name] = np.clip(p, 0, 255).round().astype(np.uint8)
def whole(a, tone=.5, far=40): t, al = leaf(a, far); return tone + (t - .42) * .42, al
stand('palm0', 'fan', *whole(cut(M + 'M-09-b.png', (0, 0, 785, 1500), [(0, 60), (330, 60), (345, 75), (440, 75), (455, 20), (785, 60), (785, 1500), (0, 1500)])), 190, .4, .62); stand('palm1', 'fan', *whole(cut(M + 'M-10-b.png')), 200, .4, .62)
stand('tree0', 'round', *whole(cut(M + 'M-09-a.png', (0, 0, 1156, 1300))), 300)
bt, ba = whole(cut(B + 'w1-mid.webp', (384, 626, 850, 905), [(150, 96), (240, 92), (250, 110), (360, 90), (466, 180), (466, 279), (380, 279), (300, 200), (150, 279), (100, 279), (60, 120)]), .5)
stand('bough0', 'roof', *lay((760, 460), [((bt, ba), 440, 110, 560, 0, .42, False), (cei, 255, 132, 330, 4, .34, True), (cei, 300, 72, 420, -3, .5, False)] ), 250)
fw, fh = 900, 1500; bits = []
for r in range(12): y = .86 - r * .069; bits += star(fw / 2 + rng.uniform(-8, 8), y * fh, 7 if r < 10 else 5, (.27 - r * .0185) * fh, .28 + r * .024, 92 if r < 10 else 60)
stand('fir0', 'needle', *lay((fw, fh), bits, 6, 9), 200, .36)
# ---- the great trunks one sees in the gaps: World 1's own tree, with its forks and its roots, and the strangler fig on its many legs
def whole2(a, tone=.4, far=70): t, al = leaf(a, far); al = nd.gaussian_filter(nd.binary_fill_holes(al > .5).astype(np.float32), .6) * 0 + al; return tone + (t - .42) * .5, al
stand('stem0', 'roof', *whole2(cut(B + 'w1-mid.webp', (480, 430, 1580, 1268))), 330, .22); stand('stem1', 'roof', *whole2(cut(M + 'M-10-a.png', (60, 150, 925, 745))), 300, .22)
C.MORE = extra; C.OF = of
if __name__ == '__main__':
    C.out = out; C.pack(); J = json.load(open(out + '/crowns.json'))
    for n in J['crowns']: J['crowns'][n]['of'] = of[n]
    json.dump(J, open(out + '/crowns.json', 'w'), separators=(',', ':'))
    S_ = Image.new('RGB', (1900, 1500), (34, 72, 132)); x = y = 10; hh = 0
    for n, p in parts.items():
        i = Image.fromarray(p); print(n, of[n], i.size)
        if x + i.width > 1890: x, y, hh = 10, y + hh + 14, 0
        S_.paste(i, (x, y), i); x += i.width + 16; hh = max(hh, i.height)
    S_.crop((0, 0, 1900, y + hh + 10)).save(out + '/look-kinds.jpg', quality=92)
