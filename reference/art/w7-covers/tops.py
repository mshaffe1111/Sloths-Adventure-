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
