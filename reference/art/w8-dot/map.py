"""DOT'S LITTLE MAP (8-6's find; ART-W6, 12-25), $0, painted here: a pale leaf of paper, folded twice and open again, caught by one corner; on it hills, a path in dots, small trees, and one great tree circled over
and over. python3 map.py <out dir> -> dot-map.webp (252 x 252, 3 dots a px of its 84)"""
import sys, math
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
out = sys.argv[1]; N = 756; rng = np.random.default_rng(4); Y, X = np.mgrid[0:N, 0:N].astype(np.float32); u = N / 84
# its own flat sheet first (0..1 both ways), then bent and hung
M = 900; y, x = np.mgrid[0:M, 0:M].astype(np.float32) / M
def curve(p, n=20, shut=False):
    q = np.array(p, float); o = []; k = len(q)
    for i in range(k if shut else k - 1):
        a, b, c, d = (q[(i - 1) % k], q[i], q[(i + 1) % k], q[(i + 2) % k]) if shut else (q[max(0, i - 1)], q[i], q[i + 1], q[min(k - 1, i + 2)])
        for j in range(n): t = j / n; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o if shut else o + [q[-1]])
def pen(p, w, shut=False, soft=1.2, fade=.35): m = np.zeros((M, M), np.uint8); c = curve(p, 20, shut); [cv2.line(m, tuple(np.int32(c[i] * M * 16)), tuple(np.int32(c[(i + 1) % len(c)] * M * 16)), 255, max(1, round(w * (1 - fade + fade * math.sin(i * .21) ** 2))), cv2.LINE_AA, 4) for i in range(len(c) - (0 if shut else 1))]; return nd.gaussian_filter(m / 255., soft)
g = nd.gaussian_filter(rng.standard_normal((M, M)), 3) * 9 + nd.gaussian_filter(rng.standard_normal((M, M)), 40) * 120; c = np.array((247, 234, 200.)) * (1 + .022 * g)[..., None]; rim = np.minimum(np.minimum(x, 1 - x), np.minimum(y, 1 - y)); c = c - np.array((26, 40, 62)) * (np.exp(-rim / .05) * .9)[..., None]
def ink(m, col, k=.92): global c; c = c * (1 - k * m[..., None]) + np.array(col, float) * k * m[..., None]
BR = (112, 78, 56); GR = (86, 122, 92); PINK = (206, 44, 96)
for q in ([(.06, .40), (.18, .30), (.30, .38), (.40, .28), (.52, .36)], [(.50, .90), (.64, .82), (.78, .88), (.94, .80)]): ink(pen(q, 9), BR, .75)
for cx, cy, r in ((.17, .56, .055), (.27, .63, .045), (.12, .72, .05), (.40, .80, .05), (.84, .62, .05), (.76, .70, .042), (.30, .47, .038)): ink(nd.gaussian_filter((np.hypot(x - cx, (y - cy) * 1.1) < r).astype(float), 3), GR, .62); ink(pen([(cx + r * math.cos(t), cy + r * .9 * math.sin(t)) for t in np.linspace(0, 6.28, 9, endpoint=False)], 6, True), BR); ink(pen([(cx, cy + r * .8), (cx + .004, cy + r * 1.9)], 9), BR)
path = curve([(.10, .92), (.24, .84), (.22, .73), (.36, .66), (.46, .72), (.56, .62), (.52, .50), (.60, .44)], 30); s = np.r_[0, np.cumsum(np.hypot(*np.diff(path, axis=0).T))]
for d in np.arange(0, s[-1], .042): p = path[np.searchsorted(s, d)]; ink(np.clip((.0125 - np.hypot(x - p[0], y - p[1])) * M / 2 + .5, 0, 1), PINK, .85)
tx, ty = .67, .29
for a, b, r in ((-.07, -.02, .062), (.06, -.03, .066), (0, -.09, .066), (-.01, .0, .06), (.10, .03, .045), (-.11, .03, .042)): ink(nd.gaussian_filter((np.hypot(x - tx - a, y - ty - b) < r).astype(float), 3), (74, 118, 88), .82)
for a, b, r in ((-.07, -.02, .062), (.06, -.03, .066), (0, -.09, .066)): ink(pen([(tx + a + r * math.cos(t), ty + b + r * math.sin(t)) for t in np.linspace(2.6, 6.5, 9)], 7), (58, 60, 48))
ink(pen([(tx - .028, ty + .04), (tx - .032, ty + .13), (tx - .07, ty + .165)], 13), BR); ink(pen([(tx + .028, ty + .04), (tx + .03, ty + .13), (tx + .075, ty + .16)], 13), BR); ink(nd.gaussian_filter(((np.abs(x - tx) < .028) & (y > ty + .03) & (y < ty + .145)).astype(float), 3), (146, 104, 74), .85)
for k in range(5): e = rng.uniform(-.018, .018, 4); ink(pen([(tx + .012 + (.205 + e[0] + .010 * math.sin(3 * t + k)) * math.cos(t + k * .5) + e[1], ty + .025 + (.205 + e[2]) * math.sin(t + k * .5) + e[3]) for t in np.linspace(0, 6.6, 18)], 10, fade=.5), PINK, .86)
# the folds: one side of each lighter, the other in shade
for a, vert, k in ((.50, True, 1.), (.52, False, .8)): d = (x if vert else y) - a; c = c * (1 - .20 * k * np.exp(-np.clip(d, 0, 1) / .035) * (d >= 0) + .06 * k * np.exp(-np.clip(-d, 0, 1) / .03) * (d < 0))[..., None]
c = c * np.where(x > .5, .955, 1.)[..., None] * np.where(y > .52, .97, 1.)[..., None]
sheet = np.dstack([np.clip(c, 0, 255), np.full((M, M), 255.)]).astype(np.float32)
# four fields of it, each bent its own way, hung by the upper left corner
C = np.array([[(13, 11), (43, 13.5), (70, 9)], [(10, 40), (41, 43), (71, 39)], [(16, 71), (42, 74), (66, 66)]], float) * u; img = np.zeros((N, N, 4)); fx = (0, .50, 1); fy = (0, .52, 1)
for i in range(2):
    for j in range(2):
        src = np.float32([(fx[j], fy[i]), (fx[j + 1], fy[i]), (fx[j + 1], fy[i + 1]), (fx[j], fy[i + 1])]) * M; dst = np.float32([C[i, j], C[i, j + 1], C[i + 1, j + 1], C[i + 1, j]]); H = cv2.getPerspectiveTransform(src, dst); w = cv2.warpPerspective(sheet, H, (N, N), flags=cv2.INTER_AREA); m = np.zeros((N, N), np.uint8); cv2.fillConvexPoly(m, np.int32(dst * 16), 255, cv2.LINE_AA, 4); k = (m / 255.)[..., None]; img[..., :3] = img[..., :3] * (1 - k) + w[..., :3] * k; img[..., 3] = np.maximum(img[..., 3], m)
# its lower right corner curls up and shows its back
cu = np.array([(66, 66), (55.5, 70.3), (58, 60), (68.5, 55)], float) * u; m = np.zeros((N, N), np.uint8); cv2.fillConvexPoly(m, np.int32(cu[[0, 1, 3]] * 16), 255, cv2.LINE_AA, 4); img[..., 3] *= 1 - m / 255.; b = np.zeros((N, N), np.uint8); cv2.fillPoly(b, [np.int32(curve(cu[[1, 2, 3]] / N, 20) * N * 16)], 255, cv2.LINE_AA, 4); b = b / 255.; s_ = nd.shift(nd.gaussian_filter(b, 9), (-8, -8), order=0) * .4 * (1 - b); img[..., :3] *= (1 - s_)[..., None]; t = np.clip(((X / u - 58) * .7 + (Y / u - 60) * .7) / 9, 0, 1)[..., None]; img[..., :3] = img[..., :3] * (1 - b[..., None]) + (np.array((222, 204, 168.)) * (1 - t) + np.array((255, 247, 222.)) * t) * b[..., None]; img[..., 3] = np.maximum(img[..., 3], b * 255)
# an edge a little torn, a dark line, and the splinter that holds it
j = nd.gaussian_filter(rng.standard_normal((N, N)), 5) * 22; a = img[..., 3] / 255; d = nd.distance_transform_edt(a > .5); a = np.clip((d + j - 2.5) / 2 + .5, 0, 1) * (a > .02); d = nd.distance_transform_edt(a > .5); l = np.clip((9 - d) / 3, 0, 1) * (a > .02); img[..., :3] = img[..., :3] * (1 - .86 * l[..., None]) + np.array((74, 50, 44)) * .86 * l[..., None]; img[..., 3] = a * 255
sp = np.array([(3, 5), (6, 3), (19.5, 16.5), (17, 18)], float) * u; m = np.zeros((N, N), np.uint8); cv2.fillPoly(m, [np.int32(sp * 16)], 255, cv2.LINE_AA, 4); m = m / 255.; sh = nd.shift(nd.gaussian_filter(m, 6), (10, 8), order=0) * .4 * (img[..., 3] > 100) * (1 - m); img[..., :3] *= (1 - sh)[..., None]; dd = nd.distance_transform_edt(m > .5); cc = np.array((150, 138, 132.)) * (1.12 - .3 * np.clip((Y - X) / u / 6 + .5, 0, 1))[..., None]; cc = cc * (1 - np.clip((7 - dd) / 3, 0, 1)[..., None] * .75); img[..., :3] = img[..., :3] * (1 - m[..., None]) + cc * m[..., None]; img[..., 3] = np.maximum(img[..., 3], m * 255)
p = np.dstack([img[..., :3] * img[..., 3:] / 255, img[..., 3]]).astype(np.float32); p = cv2.resize(p, (252, 252), interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-2); o = Image.fromarray(np.clip(p, 0, 255).round().astype(np.uint8)); o.save(out + '/dot-map.webp', quality=92, method=6)
B = Image.new('RGBA', (900, 520), (24, 44, 92, 255)); B.alpha_composite(o.resize((504, 504), Image.LANCZOS), (8, 8)); [B.alpha_composite(o.resize((k, k), Image.LANCZOS), (560, yy)) for k, yy in ((168, 20), (90, 220), (45, 340))]; B.convert('RGB').save(out + '/_map.jpg', quality=92)
