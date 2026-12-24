"""sculpt.py (ART-W6): stone that looks like World 7's own painted wall, made from it. $0, no painter.
A shape is a height (domes, bumps, hollows, cut lines); it is lit from the upper left in a few soft tones, as the wall is; its skin is the wall's own paint (temple-walls.webp), its moss is cut
from the wall, its line is broken where the light falls. Units: the game's pixels; everything is worked at 4 to 1 and handed over at 2 to 1."""
import re, os, math, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..'); WALL = np.asarray(Image.open(ROOT + '/src/assets/w7/temple-walls.webp').convert('RGB')).astype(np.float32)
S = 4; TAU = math.tau
def lerp(a, b, u): return a + (b - a) * u
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
# ---------------- shapes: the same path strings as in the drawings
def points(d, n=14):
    """an svg path (M L Q C Z, and small q l) as one list of points for every M"""
    tok = re.findall(r'[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?', d); out = []; cur = []; p = (0., 0.); i = 0; c = 'M'
    def num(): nonlocal i; v = float(tok[i]); i += 1; return v
    while i < len(tok):
        if tok[i].isalpha(): c = tok[i]; i += 1
        if c in 'Zz': continue
        o = p if c.islower() else (0., 0.); k = c.upper()
        if k == 'M':
            p = (num() + o[0], num() + o[1]); cur = [p]; out.append(cur); c = 'l' if c == 'm' else 'L'; continue
        q = [(num() + o[0], num() + o[1]) for _ in range({'L': 1, 'Q': 2, 'C': 3}[k])]
        for t in (np.arange(1, n + 1) / n if k != 'L' else [1.]):
            u = 1 - t; cur.append((q[0] if k == 'L' else (u*u*p[0] + 2*u*t*q[0][0] + t*t*q[1][0], u*u*p[1] + 2*u*t*q[0][1] + t*t*q[1][1]) if k == 'Q' else tuple(u**3*p[j] + 3*u*u*t*q[0][j] + 3*u*t*t*q[1][j] + t**3*q[2][j] for j in (0, 1))))
        p = q[-1]
    return out
class Sheet:
    """one picture: its box in the game's px (x, y, w, h)"""
    def __init__(s, x, y, w, h, seed=1):
        s.x, s.y, s.w, s.h = x, y, w, h; s.W, s.H = int(w * S), int(h * S); s.r = np.random.default_rng(seed); s.rgb = np.zeros((s.H, s.W, 3), np.float32); s.a = np.zeros((s.H, s.W), np.float32)
        s.gy, s.gx = np.mgrid[0:s.H, 0:s.W].astype(np.float32); s.gx = s.gx / S + x; s.gy = s.gy / S + y
    def noise(s, size, seed=None):
        r = np.random.default_rng(seed) if seed is not None else s.r; k = max(2, size * S); g = r.standard_normal((int(s.H / k) + 4, int(s.W / k) + 4)).astype(np.float32)
        b = cv2.resize(g, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC); return b[:s.H, :s.W] / 0.75
    def mask(s, d, wobble=0., chips=()):
        m = np.zeros((s.H, s.W), np.uint8)
        for p in (points(d) if isinstance(d, str) else d): cv2.fillPoly(m, [np.round((np.array(p) - (s.x, s.y)) * S * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
        m = m.astype(np.float32) / 255
        if wobble:  # (a worn edge: never a ruled line)
            dx = s.noise(24) * wobble * S + s.noise(6) * wobble * .16 * S; dy = s.noise(24) * wobble * S + s.noise(6) * wobble * .16 * S
            m = cv2.remap(m, (s.gx - s.x) * S + dx, (s.gy - s.y) * S + dy, cv2.INTER_LINEAR)
        for x, y, q in chips:
            k = s.r.integers(5, 8); a = np.sort(s.r.random(k)) * 6.283; p = [(x + math.cos(t) * q * s.r.uniform(.55, 1.2), y + math.sin(t) * q * s.r.uniform(.4, .9)) for t in a]; c = np.zeros((s.H, s.W), np.uint8); cv2.fillPoly(c, [np.round((np.array(p) - (s.x, s.y)) * S * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); m = m * (1 - c / 255.)
        return m
    def bump(s, x, y, rx, ry, power=1.): q = ((s.gx - x) / rx) ** 2 + ((s.gy - y) / ry) ** 2; return np.exp(-q * 2.2 * power)
    def groove(s, d, w, jitter=0., taper=True):
        """a line as a mask, thick in the middle and running out at both ends"""
        m = np.zeros((s.H, s.W), np.float32)
        for p in points(d, 10):
            p = np.array(p); seg = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; L = seg[-1]; n = max(6, int(L / 1.2)); t = np.linspace(0, L, n); q = np.c_[np.interp(t, seg, p[:, 0]), np.interp(t, seg, p[:, 1])]
            if jitter: k = max(3, n // 5); q += np.c_[[np.interp(np.arange(n), np.linspace(0, n - 1, k), s.r.normal(0, jitter, k)) for _ in (0, 1)]].T
            wd = w * (np.sin(np.linspace(.12, 3.02, n)) ** .6 if taper else np.ones(n)) * (1 + .3 * np.interp(np.arange(n), np.linspace(0, n - 1, max(3, n // 4)), s.r.normal(0, 1, max(3, n // 4)))); c = np.zeros((s.H, s.W), np.uint8)
            for i in range(n - 1): cv2.line(c, tuple(int(v) for v in np.round((q[i] - (s.x, s.y)) * S * 16)), tuple(int(v) for v in np.round((q[i + 1] - (s.x, s.y)) * S * 16)), 255, max(1, int(round(abs(wd[i]) * S))), cv2.LINE_AA, 4)
            m = np.maximum(m, c / 255.)
        return m
    def over(s, rgb, a): a = np.clip(a, 0, 1)[..., None]; k = a[..., 0] + s.a * (1 - a[..., 0]); s.rgb = np.where(k[..., None] > 1e-4, (rgb * a + s.rgb * s.a[..., None] * (1 - a)) / np.maximum(k, 1e-4)[..., None], s.rgb); s.a = k
    def save(s, path, q=88):
        a = s.a; pre = np.dstack([s.rgb * a[..., None], a * 255]); small = cv2.resize(pre, (s.W * 2 // S, s.H * 2 // S), interpolation=cv2.INTER_AREA); k = small[..., 3:] / 255; rgb = np.where(k > .004, small[..., :3] / np.maximum(k, .004), 0); im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(small[..., 3:], 0, 255)]).round().astype(np.uint8), 'RGBA')
        im.save(path, quality=q, method=6) if path.endswith('.webp') else im.save(path); return im
# ---------------- the wall's own skin and moss
BLOCKS = [(78, 525, 140, 182), (978, 215, 90, 170), (910, 690, 200, 140), (680, 90, 205, 135), (300, 160, 135, 125), (232, 545, 120, 170), (6, 345, 208, 100)]
def skin(sheet, seed=3):
    """the wall's stone, laid patch over patch: what is left of a block when its own light is taken off (1 = as it is), and how its colour wanders"""
    r = np.random.default_rng(seed); W, H = sheet.W // 2 + 2, sheet.H // 2 + 2; acc = np.zeros((H, W, 3), np.float32); wt = np.full((H, W, 1), 1e-3, np.float32)
    for _ in range(int(W * H / 5200) + 14):
        x, y, w, h = BLOCKS[r.integers(len(BLOCKS))]; q = WALL[y + 7:y + h - 7, x + 7:x + w - 7]; q = q / cv2.GaussianBlur(q, (0, 0), 26); q = cv2.resize(q, None, fx=1.7, fy=1.7, interpolation=cv2.INTER_CUBIC)
        if r.random() < .5: q = q[:, ::-1]
        h, w = q.shape[:2]; f = np.outer(np.hanning(h), np.hanning(w))[..., None].astype(np.float32) ** 1.5; X, Y = int(r.integers(-w // 2, W - w // 2)), int(r.integers(-h // 2, H - h // 2)); x0, y0, x1, y1 = max(0, X), max(0, Y), min(W, X + w), min(H, Y + h)
        acc[y0:y1, x0:x1] += (q * f)[y0 - Y:y1 - Y, x0 - X:x1 - X]; wt[y0:y1, x0:x1] += f[y0 - Y:y1 - Y, x0 - X:x1 - X]
    return cv2.resize(np.where(wt > .01, acc / wt, 1.), (W * 2, H * 2), interpolation=cv2.INTER_CUBIC)[:sheet.H, :sheet.W]
MOSS = [(448, 212, 152, 52), (556, 612, 0, 0), (586, 607, 82, 56), (470, 609, 68, 46), (468, 668, 100, 58), (582, 668, 82, 58), (296, 343, 146, 38), (226, 822, 96, 58), (330, 822, 112, 72), (926, 388, 46, 80), (1012, 666, 60, 70), (800, 76, 48, 56), (686, 472, 30, 46), (130, 192, 86, 26)]
def mosses():
    out = []
    for x, y, w, h in MOSS:
        if not w: continue
        c = WALL[y:y + h, x:x + w]; g = c[..., 1] - (c[..., 0] * .5 + c[..., 2] * .5); a = smooth(9, 24, cv2.GaussianBlur(g, (0, 0), .6)); a[:, :2] *= .3; a[:, -2:] *= .3
        lab, n = nd.label(a > .4); keep = np.zeros_like(a)
        for i in range(1, n + 1):
            if (lab == i).sum() > 60: keep = np.maximum(keep, nd.binary_dilation(lab == i, iterations=2))
        out.append((cv2.resize(c, None, fx=S / 1.25, fy=S / 1.25, interpolation=cv2.INTER_CUBIC), cv2.resize(a * keep, None, fx=S / 1.25, fy=S / 1.25, interpolation=cv2.INTER_CUBIC)))
    return out
_M = None
def hang(sheet, along, seed, size=1., drop=1., lift=3., inside=None):
    """the wall's moss hung along a line (points, left to right), clump beside clump, each column let down from the line; its own shadow under it"""
    global _M; _M = _M or mosses(); r = np.random.default_rng(seed); p = np.array(along, float); seg = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; X0, X1 = p[0, 0], p[-1, 0]; rgb = np.zeros_like(sheet.rgb); al = np.zeros_like(sheet.a); x = X0
    while x < X1 - 3:
        c, a = _M[r.integers(len(_M))]; k = size * r.uniform(.62, 1.05); w = c.shape[1] / S * k; h = c.shape[0] / S * k * drop
        if x + w > X1 + 4: w = X1 - x + 3
        if r.random() < .5: c, a = c[:, ::-1], a[:, ::-1]
        cx = (sheet.gx - x) / w; top = np.interp(sheet.gx[0], p[:, 0], p[:, 1])[None, :] - lift + sheet.noise(5) * .8; cy = (sheet.gy - top) / h; mx, my = cx * c.shape[1], cy * c.shape[0]
        q = cv2.remap(c, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT); b = cv2.remap(a, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT); b = np.clip(b * 1.15, 0, 1) * smooth(0, .05, cx) * smooth(1, .95, cx)
        rgb = np.where((b > al)[..., None], q, rgb); al = np.maximum(al, b); x += w * r.uniform(.62, .9)
    if inside is not None: al = al * inside
    sh = cv2.GaussianBlur(nd.shift(al, (3.4 * S, 1.6 * S), order=1), (0, 0), 1.6 * S); body = sheet.a > .5; sheet.rgb = sheet.rgb * (1 - .5 * np.clip(sh - al, 0, 1) * body)[..., None]
    al = al.astype(np.float32); edge = np.clip(cv2.GaussianBlur(al, (0, 0), .5 * S) * 1.5, 0, 1); sheet.over(np.full_like(rgb, 1.) * (38, 44, 22), np.clip(edge - al, 0, 1) * .7)
    up = np.clip(al - nd.shift(al, (3.2 * S, 1 * S), order=1), 0, 1); sheet.over(rgb * (1.02 + .26 * cv2.GaussianBlur(up, (0, 0), .8 * S))[..., None], al)
def shadow(sheet, mask, dx, dy, blur, dark=.5):
    """what a piece throws on what is behind it"""
    a = cv2.GaussianBlur(nd.shift(mask.astype(np.float32), (dy * S, dx * S), order=1), (0, 0), blur * S); sheet.over(np.full_like(sheet.rgb, 1.) * (20, 18, 18), a * dark)
def paint(sheet, mask, rgb, alpha=1.): sheet.over(np.zeros_like(sheet.rgb) + np.asarray(rgb, np.float32), mask * alpha)
def dome(sheet, mask, tall, wide, blur=5): ins = nd.distance_transform_edt(mask > .5) / S; return cv2.GaussianBlur((tall * np.sqrt(np.clip(1 - (1 - np.clip(ins / wide, 0, 1)) ** 2, 0, 1))).astype(np.float32), (0, 0), blur * S)
# ---------------- light
def carve(sheet, mask, height, base, seed=3, line=1., grain=1., planes=1., cuts=(), light=(-.46, -.78, .52), dark=(58, 54, 51), lit=(1.27, 1.25, 1.17), bands=.45, edge=5.5, soft=1.2):
    """a stone: `height` in px, its colour, the lines cut into it. Lit in soft tones, as the wall is painted"""
    mask = mask.astype(np.float32); r = np.random.default_rng(seed); inside = nd.distance_transform_edt(mask > .5).astype(np.float32) / S; h = height + edge * np.sqrt(np.clip(1 - (1 - np.clip(inside / (edge * 1.5), 0, 1)) ** 2, 0, 1))
    if planes:  # (old stone is broken in planes, not blown up like a ball)
        n = int(sheet.w * sheet.h / 2600) + 5; P = np.c_[r.uniform(sheet.x, sheet.x + sheet.w, n), r.uniform(sheet.y, sheet.y + sheet.h, n)]; T = r.normal(0, .085 * planes, (n, 2)); wx, wy = sheet.gx + sheet.noise(26, seed + 5) * 7, sheet.gy + sheet.noise(26, seed + 6) * 7
        D = np.stack([(wx - a) ** 2 + (wy - b) ** 2 for a, b in P]); k = D.argmin(0); tx, ty = cv2.GaussianBlur(T[k, 0].astype(np.float32), (0, 0), .8 * S), cv2.GaussianBlur(T[k, 1].astype(np.float32), (0, 0), .8 * S)
    else: tx = ty = 0
    h = h + sheet.noise(22, seed + 1) * .5 * grain + sheet.noise(6, seed + 2) * .035 * grain
    for g, deep in cuts: h = h - deep * cv2.GaussianBlur(g, (0, 0), .35 * S)
    h = cv2.GaussianBlur(h.astype(np.float32), (0, 0), soft * S * .5); nx, ny = -np.gradient(h, axis=1) * S + tx, -np.gradient(h, axis=0) * S + ty; nz = 1 / np.sqrt(nx * nx + ny * ny + 1); L = np.array(light) / np.linalg.norm(light); d = (nx * L[0] + ny * L[1] + L[2]) * nz
    ao = np.clip((cv2.GaussianBlur(h, (0, 0), 7 * S) - h) / 9, 0, 1); d = d - .55 * ao + sheet.noise(30, seed + 3) * .03
    q = sum(smooth(t - .035, t + .035, d) for t in (.12, .3, .45, .58, .72, .86)) / 6; tone = lerp(np.clip(d * 1.05, 0, 1), q, bands); sk = skin(sheet, seed); base = np.array(base, np.float32); wander = 1 + sheet.noise(34, seed + 4)[..., None] * np.array((.022, .008, -.018))
    hi = np.clip(base * lit, 0, 246); col = np.where(tone[..., None] < .5, lerp(np.array(dark, np.float32), base, smooth(0, .5, tone)[..., None]), lerp(base, hi, smooth(.5, 1, tone)[..., None])) * lerp(1., sk, 1.25 * grain) * wander
    for _ in range(int(sheet.w * sheet.h / 1500 * grain)):  # (pits, as the wall has them; each worked out only where it is)
        x, y = r.uniform(sheet.x, sheet.x + sheet.w), r.uniform(sheet.y, sheet.y + sheet.h); a, b = r.uniform(.5, 1.2), r.uniform(.9, 2.2); X, Y = int((x - sheet.x) * S), int((y - sheet.y) * S); p = np.s_[max(0, Y - 5 * S):Y + 6 * S, max(0, X - 4 * S):X + 5 * S]; gx, gy = sheet.gx[p], sheet.gy[p]
        m = np.clip(1.4 - np.hypot((gx - x) / a, (gy - y) / b), 0, 1); col[p] = col[p] * (1 - .55 * m)[..., None] + 26 * np.clip(1.4 - np.hypot((gx - x - .9) / a, (gy - y - .8) / b), 0, 1)[..., None] * (1 - m)[..., None]
    for g, deep in cuts: ink = np.clip(g * min(1, .35 + deep * .22), 0, 1); lip = np.clip(nd.shift(g, (.9 * S, .55 * S), order=1) - g, 0, 1); col = lerp(col, np.array((25, 22, 21), np.float32), ink[..., None] * .92); col = lerp(col, hi, (lip * .42 * smooth(.1, .5, tone))[..., None])
    sheet.over(col, mask)
    if line:  # (the line: warm black, thick under it, thin and broken where the light falls)
        f = cv2.GaussianBlur(mask, (0, 0), 1.1 * S); ex, ey = cv2.Sobel(f, cv2.CV_32F, 1, 0), cv2.Sobel(f, cv2.CV_32F, 0, 1); g = np.hypot(ex, ey) + 1e-6; face = (ex * L[0] + ey * L[1]) / g * -1 / np.hypot(L[0], L[1]); w = line * (1.75 - .95 * smooth(-.5, .75, face)) * (1 + .22 * sheet.noise(8, seed + 8)); out = nd.distance_transform_edt(mask < .5) / S; rim = np.where(mask > .5, inside, -out); a = smooth(-1.05, -.35, rim) * smooth(w + .5, w - .4, rim); a = a * (1 - .8 * smooth(.25, .9, face) * smooth(.35, 1.0, sheet.noise(10, seed + 9)))
        sheet.over(np.full_like(col, 1.) * (27, 23, 22), a * .95)
    return tone
