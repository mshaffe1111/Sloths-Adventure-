"""DOT ON HIS HEAD, ALL FLIGHT LONG (8-6; ART-W6, 12-25), $0: her own perching pictures (characters/dot-perch-atlas.webp), her beak drooped and both wings over it, she has said she won't speak.
python3 dot.py <repo> <out dir> -> dothead.webp + dothead.json (3 dots a px; ax, ay: where she sits on his head)"""
import sys, math, json
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; A = Image.open(root + '/src/assets/characters/dot-perch-atlas.webp').convert('RGBA'); CW, CH = 253, 196; U = 2; PAD = 60; INK = np.array((22, 20, 34.))
def cell(c, r): i = A.crop((c, r, c + CW, r + CH)).resize((CW * U, CH * U), Image.LANCZOS); return np.pad(np.asarray(i).astype(np.float32), ((PAD * U, PAD * U), (PAD * U, PAD * U), (0, 0)))
P = lambda x, y: ((x + PAD) * U, (y + PAD) * U); body, winged = cell(266, 208), cell(528, 208); H, W = body.shape[:2]; Y, X = np.mgrid[0:H, 0:W].astype(np.float32); X = X / U - PAD; Y = Y / U - PAD
def over(a, b, k=1.): t = b[..., 3:] / 255 * k; al = t * 255 + a[..., 3:] * (1 - t); return np.dstack([(b[..., :3] * t * 255 + a[..., :3] * a[..., 3:] * (1 - t)) / np.maximum(al, 1e-3), al])
def warp(a, M): p = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]).astype(np.float32); p = np.clip(cv2.warpAffine(p, M.astype(np.float32), (W, H), flags=cv2.INTER_CUBIC), 0, 255); p[..., :3] = np.clip(p[..., :3] / np.maximum(p[..., 3:] / 255, 1e-2), 0, 255); return p
def turn(a, about, to, deg, k=1., ky=None):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg)); M = np.array([[c, -s], [s, c]]) @ np.diag([k, ky or k]); b = np.array(P(*about)); return warp(a, np.hstack([M, (np.array(P(*to)) - M @ b)[:, None]]))
def poly(q, soft=1.): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.int32(np.array([P(*v) for v in q]) * 16)], 255, cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., soft)
def line(q, wide, soft=.8): m = np.zeros((H, W), np.uint8); cv2.polylines(m, [np.int32(np.array([P(*v) for v in q]) * 16)], False, 255, round(wide * U), cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., soft)
# her wing: what the winged picture has more than the plain one
df = np.abs(winged - body).max(-1); m = nd.binary_closing(df > 26, iterations=5); lab, n = nd.label(m); m = nd.binary_fill_holes(lab == 1 + int(np.argmax(nd.sum(np.ones(lab.shape), lab, range(1, n + 1))))); wing = winged.copy(); wing[..., 3] *= nd.gaussian_filter(m.astype(float), 1.2)
def she(eye='open', blown=0.):
    a = body.copy(); beak = a.copy(); k = np.clip((79 - X) / 4, 0, 1); beak[..., 3] *= k; a[..., 3] *= 1 - np.clip((75 - X) / 3, 0, 1) * (Y < 60)
    a[..., 3] *= np.clip(np.clip((157 - Y) / 6, 0, 1) + np.clip((X - 172) / 6, 0, 1), 0, 1); legs = poly([(116, 151), (160, 152), (182, 146), (182, 200), (112, 200)], 2.); a[..., 3] *= 1 - legs
    if eye == 'shut': e = np.clip((19 - np.hypot(X - 116, (Y - 40) * 1.05)) / 5, 0, 1); q = cv2.inpaint(np.clip(a[..., :3], 0, 255).astype(np.uint8), (np.hypot(X - 116, Y - 40) < 17).astype(np.uint8), 9, cv2.INPAINT_TELEA).astype(float); c = nd.gaussian_filter(q, (3, 3, 0)); a[..., :3] = a[..., :3] * (1 - e[..., None]) + c * e[..., None]; l = line([(105, 40), (109, 45), (115, 47), (121, 45), (126, 39)], 3.6); a[..., :3] = a[..., :3] * (1 - l[..., None]) + INK * l[..., None]
    if eye == 'side': e = poly([(116 + 13 * math.cos(t), 38 + 14 * math.sin(t)) for t in np.linspace(0, 6.28, 24)], 1.); r = np.hypot(X - 112, Y - 41); c = np.where((r < 8.2)[..., None], INK, np.array((246, 246, 250.))); g = np.clip((3 - np.hypot(X - 109, Y - 37.5)) * 2, 0, 1)[..., None]; c = c * (1 - g) + 255 * g; a[..., :3] = a[..., :3] * (1 - e[..., None]) + c * e[..., None]; l = np.clip(2.2 - np.abs(np.hypot((X - 116) / 13, (Y - 38) / 14) - 1) * 13, 0, 1); a[..., :3] = a[..., :3] * (1 - l[..., None]) + INK * l[..., None]
    beak = turn(beak, (80, 28), (82, 31), -34, .78); pale = wing.copy(); lw = pale[..., :3].min(-1); wk = np.clip((lw - 110) / 50, 0, 1)[..., None]; pale[..., :3] = pale[..., :3] * (1 - wk) + np.clip(pale[..., :3] * 1.18 + 14, 0, 255) * wk; far = pale.copy(); far[..., :3] = far[..., :3] * .86 + np.array((40, 52, 92)) * .10; o = over(np.zeros_like(a), beak); o = over(o, a); o = over(o, turn(far, (176, 112), (132, 100), 47, .70, .60)); near = turn(pale, (176, 112), (160, 106), 38, 1.04, .70); sh = near.copy(); sh[..., :3] = INK; sh[..., 3] = nd.shift(nd.gaussian_filter(near[..., 3], 5), (6, 1), order=0); o = over(o, sh, .30) if True else o; o[..., 3] = np.maximum(o[..., 3] * ((a[..., 3] > 40) | (near[..., 3] > 40) | (beak[..., 3] > 40) | (o[..., 3] > 200)), 0); o = over(o, near)
    if blown:                                            # head first: small and flat on him, all her feathers back
        for q in ([(140, 6), (158, -8), (150, 9)], [(149, 12), (172, 3), (157, 19)], [(130, 3), (143, -11), (141, 5)]): t = poly(q, .8); o = over(o, np.dstack([np.broadcast_to(np.array((46, 150, 128.)), (*t.shape, 3)), t * 255])); l = line([q[0], q[1], q[2]], 1.3); o = over(o, np.dstack([np.broadcast_to(INK, (*l.shape, 3)), l * 255]))
        b = np.array(P(136, 152)); M = np.array([[1.06, -.26 * blown], [0, .84]]); o = warp(o, np.hstack([M, (b - M @ b)[:, None]]))
    # brighter than by day, and the moon along her back: she has to be found at a phone's size, on a blue night under a green leaf
    o[..., :3] = np.clip(o[..., :3] * 1.10 + 10, 0, 255); al = np.clip(o[..., 3] / 255, 0, 1); g = nd.gaussian_filter(al, 5); gy, gx = np.gradient(g); d = nd.distance_transform_edt(al > .5); lit = np.clip((gx * -.4 + gy * .9) * 14, 0, 1) * np.exp(-np.maximum(d - 5, 0) / 4) * (al > .5); o[..., :3] += (np.array((206, 246, 255)) - o[..., :3]) * (nd.gaussian_filter(lit, 1) * .8)[..., None]
    return o[:, ::-1]                                    # she looks where he flies
if __name__ == '__main__':
    S = 36 / 157 * 3 / U; cells = []; box = [9999, 9999, 0, 0]; pics = {'sits': she(), 'shut': she('shut'), 'side': she('side'), 'dives': she('shut', 1.)}
    for a in pics.values(): ys, xs = np.where(a[..., 3] > 20); box = [min(box[0], xs.min()), min(box[1], ys.min()), max(box[2], xs.max()), max(box[3], ys.max())]
    x0, y0, x1, y1 = box; w, h = round((x1 - x0) * S), round((y1 - y0) * S); sheet = Image.new('RGBA', (len(pics) * (w + 4), h)); at = {}
    for k, (n, a) in enumerate(pics.items()): p = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]])[y0:y1, x0:x1].astype(np.float32); p = cv2.resize(p, (w, h), interpolation=cv2.INTER_AREA); p[..., :3] = np.clip(p[..., :3] / np.maximum(p[..., 3:] / 255, 1e-2), 0, 255); sheet.paste(Image.fromarray(p.round().astype(np.uint8)), (k * (w + 4), 0)); at[n] = [k * (w + 4), 0, w, h]
    sheet.save(out + '/dothead.webp', quality=92, method=6); ax = ((W - 1 - P(136, 0)[0]) - x0) * S; ay = (P(0, 152)[1] - y0) * S; json.dump({'k': 3, 'ax': round(ax, 1), 'ay': round(ay, 1), 'at': at}, open(out + '/dothead.json', 'w')); print(sheet.size, ax, ay)
    B = Image.new('RGB', (4 * 560, 560), (32, 66, 120))
    for k, a in enumerate(pics.values()): i = Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8)).resize((round(W * .72), round(H * .72))); B.paste(i, (k * 560, 0), i)
    for k, n in enumerate(at): i = sheet.crop((at[n][0], 0, at[n][0] + w, h)); B.paste(i, (k * 560 + 20, 440), i)
    B.save(out + '/_look.jpg', quality=90)
