"""8-6: THE LEAF HE HANGS FROM (ART-W6, 12-24; Matt: "like a parachute"): one great broad leaf bowed over him, its rib along its back from the stalk to the tip, its lobes hanging down before and behind, and
one sees up under it. Built leaf by leaf over ENG-SWIM's own shape (swoopRig.ts LEAF: rib, top, out), in the greens of our own broad leaf (w4-43 leaf-open), eight steps from furled to open. Nothing bought.
    python3 leaf.py <game tree> <out dir>   -> canopy.webp, canopy.json, look.jpg"""
import json, sys
import cv2, numpy as np
import scipy.ndimage as nd
from PIL import Image
root, out = sys.argv[1], sys.argv[2]; SS, HI, N = 7, 2.6, 6
RIB, TOP, OUT = 80, (104, 70), (.085, 1.13); STEPS = [0, .08, .18, .3, .45, .62, .8, 1]
# the greens: our own broad leaf's, dark to light
L = np.asarray(Image.open(root + '/src/assets/w4-43/leaf-open.webp').convert('RGBA')).astype(np.float32); on = (L[..., 3] > 240) & (L[..., 1] > L[..., 0] * 1.42) & (L[..., 1] > L[..., 2] * 1.25); px = L[on][:, :3]; px = px[np.argsort(px @ np.array((.3, .59, .11)))]; G = np.array([px[int(q * (len(px) - 1))] for q in (.03, .2, .42, .62, .8, .93, .995)])
G = np.vstack([[14, 40, 34], G, [214, 240, 176]]); AT = np.linspace(0, 1, len(G)); ramp = lambda v: np.stack([np.interp(np.clip(v, 0, 1), AT, G[:, i]) for i in range(3)], -1)
INK = np.array((13, 32, 27.))
def geo(o): a = OUT[0] + (OUT[1] - OUT[0]) * o; w = RIB * np.sin(a); h = TOP[0] + (TOP[1] - TOP[0]) * o; r = h - RIB * np.cos(a); return w, h, r, h - r
def paint(o):
    w, h, r, d = geo(o); k = o; W, H = int((2 * max(w, 8) * 1.2 + 34) * SS), int((h - min(r, 0) + 46) * SS); cx, cy = (max(w, 8) * 1.1 + 16) * SS, (h + 12) * SS
    I = np.zeros((H, W, 3), np.float32); M = np.zeros((H, W), np.uint8)
    back = lambda u: -r - d * np.clip(1 - np.abs(u) ** (2.3 - .5 * (1 - k)), 0, 1) ** (.60 + .3 * (1 - k))   # the rib's line, seen from the side
    arc = lambda u: np.sqrt(np.clip(1 - u * u, 0, 1))
    def sheet(near):
        qs, ss = np.linspace(0, N, 6 * 40 + 1), np.linspace(0, 1, 41); q, s = np.meshgrid(qs, ss); u0 = -1 + 2 * q / N; f = q - np.floor(q); ph = .37 if not near else 0.; qq = q + ph * np.sin(np.pi * q / N); fr = qq - np.floor(qq); cut = np.exp(-(np.minimum(fr, 1 - fr) / (.10 + .05 * (1 - k))) ** 2); lobe = np.sin(np.pi * fr ** .74) ** .8
        ends = np.clip(np.minimum(q, N - q) / .8, 0, 1); lean = (.17 if near else .13) * (1 - u0 ** 2) * k * (1 - .25 * u0); u1 = np.clip(u0 * (1 + .02 * k) + lean, -1.02, 1.03); tip = 1 + .17 * k * np.clip((u0 - .55) / .45, 0, 1) ** 2
        rim = -r + (-10.5 if near else 11.5) * k * arc(u1) + ends * k * (9 * lobe - (10 if near else 7) * cut) + 7 * k * np.clip((u0 - .7) / .3, 0, 1) ** 2 + (1 - k) * 4 * np.sin(np.pi * q) ** 2
        y0 = back(u0); x = w * (u0 + (u1 - u0) * s ** 1.15) * tip; y = y0 + (rim - y0) * (s if near else s); X, Y = x * SS + cx, y * SS + cy
        pil = np.sin(np.pi * f); groove = np.exp(-(np.minimum(f, 1 - f) / .05) ** 2)
        if near:
            v = .74 - .46 * s ** .85 + .15 * (pil - .6) * (.4 + .6 * s) - .07 * (f - .5) + .05 * np.sin(q * 2.1 + s * 5) * s
            shine = np.exp(-((f - .30 - .16 * s) / .085) ** 2) * np.clip((s - .10) / .1, 0, 1) * np.clip((.52 - s) / .14, 0, 1); v = v + .20 * shine + .10 * np.exp(-(s / .07) ** 2); fine = np.exp(-((((s * 4.2 + np.abs(f - .5) * 1.7) % 1) - .5) / .09) ** 2) * (s > .12) * .035; v = v - fine
            c = ramp(v); vein = groove * np.clip(1.1 - s * .75, 0, 1); c = c * (1 - .85 * vein[..., None] * .55) + ramp(np.full(v.shape, .93)) * (.85 * vein[..., None] * .55); shade = np.exp(-((np.where(f < .5, f, 1) - .085) / .04) ** 2) * .18; c = c * (1 - shade[..., None])
        else:
            v = .16 + .17 * s ** 1.5 + .07 * (pil - .5); c = ramp(v) * np.array((1.02, 1.04, .84)) + (np.exp(-(np.minimum(fr, 1 - fr) / .045) ** 2) * .8)[..., None] * np.array((60, 84, 40)) + (np.clip(s * 1.3 - .5, 0, 1) ** 2)[..., None] * np.array((22, 34, 10))
        P = np.round(np.dstack([X, Y]) * 8).astype(np.int32)
        order = range(len(ss) - 1)
        for a in order:
            for b in range(len(qs) - 1): quad = np.array([P[a, b], P[a, b + 1], P[a + 1, b + 1], P[a + 1, b]]); cv2.fillConvexPoly(I, quad, tuple(float(z) for z in c[a, b]), cv2.LINE_8, 3); cv2.fillConvexPoly(M_, quad, 255, cv2.LINE_8, 3)
        return P
    def ink(P, m, wide):
        d_ = nd.distance_transform_edt(m > 0); e = np.clip((wide * SS - d_) / 1.5, 0, 1) * (m > 0); I[...] = I * (1 - e[..., None]) + INK * e[..., None]
    M_ = np.zeros((H, W), np.uint8); far = sheet(False); ink(far, M_, 1.5); M[:] = M_
    M_ = np.zeros((H, W), np.uint8); keep = I.copy(); near = sheet(True); m2 = nd.binary_closing(M_ > 0, iterations=2)
    # (the shade the near lobes throw on the hollow under them)
    sh = nd.gaussian_filter(m2.astype(np.float32), 5 * SS / 2) * (~m2) * .55; I[...] = I * (1 - sh[..., None]) + INK * sh[..., None]; ink(near, m2.astype(np.uint8), 1.75); M = np.maximum(M, m2.astype(np.uint8) * 255)
    # the rib along its back: a pale line under the outline, the stalk's end and the tip
    u = np.linspace(-1, 1, 90); line = np.stack([w * u * (1 + .17 * k * np.clip((u - .55) / .45, 0, 1) ** 2) * SS + cx, (back(u) + 3.1) * SS + cy], 1)
    for wd, col in ((3.2, INK), (2.0, ramp(.90))): t = np.zeros((H, W), np.uint8); cv2.polylines(t, [np.round(line * 8).astype(np.int32)], False, 255, round(wd * SS), cv2.LINE_AA, 3); t = t / 255. * (M > 0) * (.75 if wd < 3 else .35); I[...] = I * (1 - t[..., None]) + np.array(col) * t[..., None]
    st = np.zeros((H, W), np.uint8); x0, y0 = -w * SS + cx, back(-1.) * SS + cy; q = np.array([(x0 + 3 * SS, y0 - 1 * SS), (x0 - 4 * SS, y0 + 1.5 * SS), (x0 - 9 * SS, y0 + 6.5 * SS * (1 if k > .3 else .4))]); tt = np.linspace(0, 1, 20)[:, None]; cu = (1 - tt) ** 2 * q[0] + 2 * tt * (1 - tt) * q[1] + tt ** 2 * q[2]
    if k > .25:
        for wd, col in ((5.4, INK), (2.8, ramp(.62))): t = np.zeros((H, W), np.uint8); cv2.polylines(t, [np.round(cu * 8).astype(np.int32)], False, 255, round(wd * SS), cv2.LINE_AA, 3); M = np.maximum(M, t); t = t / 255.; I[...] = I * (1 - t[..., None]) + np.array(col) * t[..., None]
    else:  # furled: a turn of its own stalk round it
        for y_ in (.30, .36): t = np.zeros((H, W), np.uint8); ua = np.linspace(-1, 1, 15); wy = w * (1 - .10 * (y_ - .3)) * .93; p = np.stack([wy * ua, -r - d * y_ + 3.4 * (1 - ua ** 2) - 1.6 * ua], 1) * SS + (cx, cy); [cv2.polylines(t, [np.round(p * 8).astype(np.int32)], False, 255, 1, cv2.LINE_AA, 3)]; a_ = nd.gaussian_filter(t / 255., .1); t2 = nd.grey_dilation(a_, size=round(3.4 * SS)); t1 = nd.grey_dilation(a_, size=round(1.8 * SS)); I[...] = I * (1 - t2[..., None]) + INK * t2[..., None]; I[...] = I * (1 - t1[..., None]) + ramp(.8) * t1[..., None]; M = np.maximum(M, (t2 * 255).astype(np.uint8))
    al = np.clip(nd.gaussian_filter((M > 100).astype(np.float32), 1.2), 0, 1); p = np.dstack([I * al[..., None], al * 255]); z = HI / SS; p = cv2.resize(p.astype(np.float32), None, fx=z, fy=z, interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3); p = np.clip(p, 0, 255).round().astype(np.uint8)
    ys, xs = np.where(p[..., 3] > 4); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; return p[y0:y1, x0:x1], (cx * z - x0, cy * z - y0), (w, h, r)
S = [paint(o) for o in STEPS]; at = []; x = y = hh = 0; W_ = 980
for p, org, g in S:
    if x + p.shape[1] > W_: x, y, hh = 0, y + hh + 4, 0
    at.append({'box': [x, y, p.shape[1], p.shape[0]], 'org': [round(float(v), 1) for v in org], 'wh': [round(float(g[0]), 2), round(float(g[1]), 2)]}); x += p.shape[1] + 4; hh = max(hh, p.shape[0])
I = Image.new('RGBA', (W_, y + hh)); [I.paste(Image.fromarray(p), tuple(q['box'][:2])) for (p, _, _), q in zip(S, at)]; I.save(out + '/canopy.webp', quality=90, method=6); json.dump({'hi': HI, 'steps': [{'o': o, **q} for o, q in zip(STEPS, at)]}, open(out + '/canopy.json', 'w'))
Z = Image.new('RGB', I.size, (30, 74, 140)); Z.paste(I, (0, 0), I); Z = Z.resize((Z.width * 3 // 2, Z.height * 3 // 2)); Z.save(out + '/look-leaf.jpg', quality=92); print(I.size, len(at))
