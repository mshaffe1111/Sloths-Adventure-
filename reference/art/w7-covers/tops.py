"""World 7's strips finished (the lead, 12-24): what faded into nothing at its top gets a real top, the loose root goes, and the two masks on the dusk pillars become the Golem's sign. python3 tops.py <backdrops dir>, in place; then hours.py and stripink.mjs"""
import sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
D = sys.argv[1] + '/'
def load(f): im = Image.open(D + f + '.webp'); return im.mode, np.asarray(im.convert('RGBA')).astype(np.float64)
def save(f, mode, a): i = Image.fromarray(np.clip(a, 0, 255).round().astype('uint8')); (i.convert('RGB') if mode == 'RGB' else i).save(D + f + '.webp', quality=92, method=6)
def top(f, x0, x1, seed, step, jag):
    """the fade over x0..x1 taken back row by row, the edge broken off along an uneven line `step` px wide a stone, `jag` px deep, and inked"""
    mode, a = load(f); al = a[:, x0:x1, 3] / 255; row = np.array([np.percentile(r[r > .02], 97) if (r > .02).sum() > 12 else 0 for r in al]); y0 = int(np.argmax(row > .02)); y0 += int(np.argmin(np.where(row[y0:y0 + 24] > .02, row[y0:y0 + 24], 9))); y1 = y0 + int(np.argmax(row[y0:] > .985)); ramp = np.maximum.accumulate(row[y0:y1 + 1]); print(f, 'fades', y0, y1)
    keep = y0 + int(np.argmax(ramp > .3)); full = al.copy(); full[y0:y1 + 1] = np.clip(al[y0:y1 + 1] / np.maximum(ramp, .02)[:, None], 0, 1)
    r = np.random.default_rng(seed); X = np.arange(x1 - x0); k = np.arange(0, x1 - x0 + 2 * step, step) + r.uniform(-.3, .3, (x1 - x0 + 2 * step - 1) // step + 1) * step; lv = r.uniform(0, 1, len(k)) * jag; lv[1::2] += jag * .5; i = np.clip(np.searchsorted(k, X) - 1, 0, len(k) - 1)
    line = keep + (nd.gaussian_filter1d(lv[i], 2.2) if step > 20 else nd.gaussian_filter1d(lv[i], 6)); line += nd.gaussian_filter1d(r.normal(0, 1, len(X)), 3) * 1.6
    yy = np.arange(al.shape[0])[:, None]; full *= np.clip(yy - line[None] + .5, 0, 1)
    solid = full > .5; d = nd.distance_transform_edt(solid); ink = np.clip(3.4 - d, 0, 1) * solid; ink[y1 + 14:] = 0; ink *= np.clip((y1 + 14 - yy) / 12, 0, 1); lit = np.clip(1 - np.abs(d - 5.5) / 2.2, 0, 1) * np.clip((y1 + 6 - yy) / 12, 0, 1)
    p = a[:, x0:x1]; g = p[..., :3]; g += lit[..., None] * 16; p[..., :3] = g * (1 - ink[..., None]) + np.array((16, 15, 17.)) * ink[..., None]; p[..., 3] = full * 255
    l, n = nd.label(p[..., 3] > 8); s = nd.sum(np.ones_like(l), l, range(1, n + 1)); big = np.isin(l, 1 + np.where(s > 1500)[0]); p[..., 3][(~big) & (yy < y1 + 30)] = 0; save(f, mode, a)
def spiral(cx, cy, r, turn, lean, n=2.6):
    t = np.linspace(.3, 1, 160); an = turn + t * n * 2 * np.pi; q = np.stack([np.cos(an) * r * t, np.sin(an) * r * t * 1.12], 1); q[:, 0] += -q[:, 1] * lean; return (q + (cx, cy)).astype(np.float32)
def sign(a, poly, at, r, lean, ink):
    """a carved panel wiped to its own stone, and in it the spiral"""
    h, w = a.shape[:2]; m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.array(poly, np.int32)], 255); mm = nd.gaussian_filter(m / 255., 1.6)[..., None]; px = a[..., :3][m > 0]; L = px.sum(1); col = np.median(px[L > np.percentile(L, 55)], 0); g = nd.gaussian_filter(np.random.default_rng(5).normal(0, 1, (h // 6 + 1, w // 6 + 1)), 1.5); g = cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC)[..., None] * 9
    a[..., :3] = a[..., :3] * (1 - mm) + (col + g) * mm; S = 4; b = np.zeros((h // 1, w), np.float32); x0, y0 = int(at[0] - r * 1.8), int(at[1] - r * 1.8); z = int(r * 3.6); c = np.zeros((z * S, z * S), np.uint8); cv2.polylines(c, [((spiral(*at, r, .6, lean) - (x0, y0)) * S).astype(np.int32)], False, 255, int(4.6 * S), cv2.LINE_AA); c = cv2.resize(c, (z, z), interpolation=cv2.INTER_AREA) / 255.; b[y0:y0 + z, x0:x0 + z] = c[:max(0, h - y0), :max(0, w - x0)]
    lt = np.clip(nd.shift(b, (2, 2)) - b, 0, 1)[..., None]; a[..., :3] = a[..., :3] * (1 - lt * .5) + (col + 34) * lt * .5; b = b[..., None]; a[..., :3] = a[..., :3] * (1 - b) + np.array(ink, float) * b
top('w7-mid', 400, 800, 3, 46, 15)
top('w7court-mid', 1180, 1620, 5, 52, 12)
mode, a = load('w7dawn-mid'); m = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(m, [np.array([(540, 330), (960, 330), (900, 640), (895, 726), (735, 726), (726, 618), (700, 590), (664, 560), (657, 512), (647, 489), (625, 507), (540, 507)], np.int32)], 1)
near = np.clip(3.2 - nd.distance_transform_edt(m == 0), 0, 1) * (a[..., 3] > 90) * (m == 0); near[:480] = 0; near[640:] = 0; a[..., :3] = a[..., :3] * (1 - near[..., None]) + np.array((18, 14, 16.)) * near[..., None]; a[..., 3] *= 1 - nd.gaussian_filter(m.astype(float), .5) * (nd.binary_dilation(m, iterations=1)); a[..., 3][m > 0] = 0
al = a[..., 3]; l, n = nd.label(al > 6); s = nd.sum(np.ones_like(l), l, range(1, n + 1)); al[np.isin(l, 1 + np.where(s < 260)[0])] = 0; save('w7dawn-mid', mode, a)
mode, a = load('w7dusk-mid'); z = lambda *p: np.array([(x / 2, y / 2 + 150) for x, y in p], np.int32); m = np.zeros(a.shape[:2], np.uint8)
cv2.fillPoly(m, [z((-9, -200), (900, -200), (900, 300), (700, 700), (650, 1140), (654, 1250), (640, 1248), (590, 1238), (560, 1227), (536, 1213), (508, 1202), (480, 1193), (448, 1187), (435, 1186), (280, 1208), (205, 1232), (100, 1232), (-9, 1232))], 1); a[..., 3][m > 0] = 0
S = 4; c = np.zeros((40 * S, 60 * S), np.uint8); cv2.polylines(c, [(np.array(((-14, 4.6), (0, 8.6), (14, 13), (28, 18.4), (40, 25), (50, 29.6))) * S).astype(np.int32)], False, 255, int(1.7 * S), cv2.LINE_AA); c = cv2.resize(c, (60, 40), interpolation=cv2.INTER_AREA)[..., None] / 255.
q = a[740:780, 240:300]; q[..., :3] = q[..., :3] * (1 - c) + np.array((22, 21, 20.)) * c; q[..., 3] = np.maximum(q[..., 3], c[..., 0] * 255)
al = a[..., 3]; l, n = nd.label(al > 6); s = nd.sum(np.ones_like(l), l, range(1, n + 1)); al[np.isin(l, 1 + np.where(s < 260)[0])] = 0; save('w7dusk-mid', mode, a)
mode, a = load('w7dusk-far')
sign(a, [(108, 282), (118, 270), (200, 268), (214, 282), (232, 370), (250, 450), (246, 490), (212, 570), (160, 530), (134, 480), (112, 370)], (178, 372), 44, -.16, (6, 10, 14))
sign(a, [(640, 92), (656, 84), (752, 82), (764, 96), (758, 160), (738, 236), (716, 250), (706, 290), (652, 338), (622, 306), (614, 284), (616, 232), (628, 160)], (690, 168), 46, -.18, (6, 10, 14))
sign(a, [(806, 112), (826, 108), (858, 130), (850, 200), (862, 214), (846, 250), (812, 228), (796, 236), (794, 200)], (828, 168), 1, 0, (40, 44, 34))
save('w7dusk-far', mode, a)
# ---- the stone panel in the great tree (w7-far, and w7blue and w7long out of it): its right side was one ruled line from top to foot (SCOUT-W6's sweep): the old stones it is set in stand out of it there too, as on its left
mode, a = load('w7-far'); K = 4; h, w = a.shape[:2]; X0, Y0, X1, Y1 = 900, 130, 1020, 700; big = np.zeros(((Y1 - Y0) * K, (X1 - X0) * K, 4), np.float32); r = np.random.default_rng(17); P = lambda q: ((np.array(q, float) - (X0, Y0)) * K).astype(np.int32)
def round_(q, n=5):
    q = np.array(q, float); out = []
    for i in range(len(q)): p, c, e = q[i - 1], q[i], q[(i + 1) % len(q)]; f = min(.38, 7 / max(1, np.hypot(*(p - c)))), min(.38, 7 / max(1, np.hypot(*(e - c)))); s, t = c + (p - c) * f[0], c + (e - c) * f[1]; u = np.linspace(0, 1, n)[:, None]; out += list(s * (1 - u) ** 2 + 2 * c * u * (1 - u) + t * u ** 2)
    return np.array(out)
def fill(q, c, line=3.2):
    global big; q = P(round_(q)); m = np.zeros(big.shape[:2], np.uint8); cv2.fillPoly(m, [q], 255, cv2.LINE_AA); o = np.zeros_like(m); cv2.polylines(o, [q], True, 255, int(line * K), cv2.LINE_AA); m = m[..., None] / 255.; o = o[..., None] / 255.
    ys = np.linspace(0, 1, 9); box = q[:, 1].min() / K, q[:, 1].max() / K; yy = (np.mgrid[0:big.shape[0], 0:big.shape[1]][0] / K - box[0]) / max(1, box[1] - box[0]); xx = np.mgrid[0:big.shape[0], 0:big.shape[1]][1] / K; tone = np.where((yy < .2 + .05 * np.sin(xx / 5))[..., None], 1.22, np.where((yy > .74 + .06 * np.sin(xx / 7 + 1))[..., None], .8, 1.)); big[..., :3] = big[..., :3] * (1 - m) + np.array(c, float) * tone * m; big[..., 3:] = np.maximum(big[..., 3:], m); big[..., :3] = big[..., :3] * (1 - o) + np.array((17, 20, 21)) * o; big[..., 3:] = np.maximum(big[..., 3:], o)
ys = [206, 262, 300, 362, 398, 462, 503, 566]; outs = [968, 980, 966, 984, 971, 988, 974]
for i, (y0, y1) in enumerate(zip(ys, ys[1:])): j = lambda q=3: r.uniform(-q, q); fill([(938 + j(5), y0 + j(2)), (outs[i] - 3 + j(), y0 + 2 + j(2)), (outs[i] + j(2), (y0 + y1) / 2), (outs[i] - 4 + j(), y1 - 1 + j(2)), (936 + j(5), y1 + j(2))], np.array((63, 71, 73)) * r.uniform(.84, 1.1))
fill([(944, 570), (978, 571), (984, 590), (979, 632), (942, 634)], (60, 66, 70))
for q in ([(958, 226), (963, 240), (959, 250)], [(966, 378), (972, 388)], [(964, 480), (957, 494), (962, 502)], [(961, 590), (967, 604), (960, 616)]): o = np.zeros(big.shape[:2], np.uint8); cv2.polylines(o, [P(q)], False, 255, int(1.8 * K), cv2.LINE_AA); o = o[..., None] / 255.; big[..., :3] = big[..., :3] * (1 - o) + np.array((17, 20, 21)) * o
# (and a root of the tree down over them)
q = np.array([(948, 150), (962, 200), (957, 262), (972, 330), (962, 396), (975, 452), (968, 520), (978, 560)], float); t = np.linspace(0, len(q) - 1, 200); c = nd.gaussian_filter1d(np.stack([np.interp(t, range(len(q)), q[:, i]) for i in (0, 1)], 1), 8, axis=0, mode='nearest'); wd = np.linspace(9, 1.4, 200)
for extra, col, dx in ((3.2, (15, 18, 18), 0), (0, (40, 46, 40), 0), (-3.4, (58, 66, 54), -1.2)):
    o = np.zeros(big.shape[:2], np.uint8); [cv2.circle(o, tuple(int(v) for v in P((x + dx, y))), max(1, int((ww + extra) * K / 2)), 255, -1, cv2.LINE_AA) for (x, y), ww in zip(c, wd) if ww + extra > .6]; o = o[..., None] / 255.; big[..., :3] = big[..., :3] * (1 - o) + np.array(col) * o; big[..., 3:] = np.maximum(big[..., 3:], o)
s = cv2.resize(np.dstack([big[..., :3] * big[..., 3:], big[..., 3]]), (X1 - X0, Y1 - Y0), interpolation=cv2.INTER_AREA); m = s[..., 3:]; a[Y0:Y1, X0:X1, :3] = a[Y0:Y1, X0:X1, :3] * (1 - m) + s[..., :3]; save('w7-far', mode, a)
