"""THE GENERAL'S IRON (the lead, 12-30: one General, one collar): one closed grey band with round studs, no spike, for every guardian who wears it. The cat's (reference/art/w3-cat/pack.py) and the Queen's (reference/art/w5-queen/coat.py) are the same band. The red stone in front is each level's own code, for it goes out and comes back. ART-W6, $0"""
import numpy as np
def line(p, n=700):
    from scipy.interpolate import CubicSpline as CS
    p = np.array(p, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; return CS(d, p)(np.linspace(0, d[-1], n))
def band(rgba, mid, wide, z=1., studs=(.14, .30, .70, .86), within=None, lie=.34):
    """rgba: a picture (h, w, 4; 0..255, not multiplied), z dots a unit; mid: the middle of the band from the nape to the throat, a little past both outlines (units); wide: how wide (units); within: 0..1, where it may be seen (she ends, and it goes round behind her)"""
    a = np.asarray(rgba).astype(np.float32).copy(); h, w = a.shape[:2]; M = line(mid) * z; yy, xx = np.mgrid[0:h, 0:w]; r0 = wide * z * 1.6; x0, y0 = np.maximum(M.min(0) - r0, 0).astype(int); x1, y1 = (M.max(0) + r0).astype(int); sl = (slice(y0, min(h, y1)), slice(x0, min(w, x1)))
    from scipy.spatial import cKDTree as KT
    X, Y = xx[sl], yy[sl]; sh = X.shape; P = np.c_[X.ravel(), Y.ravel()]; _, i = KT(M).query(P); T = np.gradient(M, axis=0); T /= np.hypot(*T.T)[:, None]; r = P - M[i]; v = ((r * np.c_[-T[i, 1], T[i, 0]]).sum(1) / (wide * z / 2)).reshape(sh); past = (np.abs((r * T[i]).sum(1)) > .8 * z).reshape(sh); u = (i / (len(M) - 1.)).reshape(sh)
    ins = np.clip((1 - np.abs(v)) * wide * z / 2 / 1.1 + .5, 0, 1) * (~past); dn = 1 - .42 * np.clip(np.abs(u - .5) * 2 - .35, 0, 1) ** 1.3 * 1.5
    l = (106 + 38 * np.exp(-((v + .12) / .42) ** 2) - 26 * np.clip(np.abs(v) - .55, 0, 1) / .45) * dn; ink = np.clip((np.abs(v) - .77) / .10, 0, 1); l = l * (1 - ink) + 15 * ink; l *= 1 - .22 * np.exp(-((np.abs(v) - .60) / .05) ** 2); c = np.stack([l * .90, l * .95, l * 1.05], -1)
    for q in studs:
        n = int(q * (len(M) - 1)); m, t = M[n], T[n]; fl = np.sqrt(max(.2, 1 - (abs(q - .5) * 2 * .9) ** 2)); R = wide * z * .225; px, py = X - m[0], Y - m[1]; e = np.hypot((px * t[0] + py * t[1]) / fl, -px * t[1] + py * t[0]) / R; k = np.clip((1.34 - e) * R / 1.2, 0, 1)[..., None]; c = c * (1 - k) + np.array([13, 14, 19]) * k
        k = np.clip((1 - e) * R / 1.2, 0, 1)[..., None]; s = np.clip(1 - np.hypot(px + R * .30, py + R * .38) / (R * 1.45), 0, 1); g = (96 + 134 * s ** .9) * fl ** .5; c = c * (1 - k) + np.stack([g * .92, g * .96, g * 1.03], -1) * k
    see = np.ones((h, w), np.float32) if within is None else np.asarray(within, np.float32); k = (ins * see[sl])[..., None]; dim = 1 - lie * np.exp(-np.maximum(np.abs(v) - 1, 0) * wide / 2 / 2.6) * (np.abs(v) > .9) * (~past)
    a[sl][..., :3] = a[sl][..., :3] * dim[..., None] * (1 - k) + c * k; a[sl][..., 3:] = np.maximum(a[sl][..., 3:], k * 255); return np.clip(a, 0, 255), tuple(M[len(M) // 2] / z)
