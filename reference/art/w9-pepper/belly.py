"""9-1's big ones on their backs (ART-W6, 12-25; the lead: "it must be HIS belly", not a half circle laid on him), $0.   python3 belly.py <repo> <out>      3 dots a px
The jaguar's own picture on his back (jaguar-atlas), drawn apart in the middle; between his halves a full belly grows out of the flank: his fur, his rosettes thinning out to cream, no line where it meets haunch
and chest, only over its top; his near legs lie before it. Three pictures, for the game squeezes only the belly:  jag-back, jag-belly, jag-legs; all 262 x 128, his back on the ground at y 122, the belly's middle at x 124"""
import sys, math; sys.argv = [sys.argv[0], sys.argv[1], sys.argv[2]]
from wood import *
G = repo + '/src/assets/'; J = np.asarray(Image.open(G + 'enemies/jaguar-atlas.webp').convert('RGBA').crop((238, 398, 470, 524))).copy()
lb, n = nd.label(J[..., 3] > 60); J[..., 3] = J[..., 3] * nd.binary_dilation(lb == 1 + np.argmax(nd.sum(np.ones(lb.shape), lb, range(1, n + 1)))); gone = np.zeros(J.shape[:2], bool)   # (white crumbs of its old sheet, at the far foot, the elbow, the lip)
for x0, x1, y0, y1 in ((85, 93, 9, 19), (125, 131, 56, 70), (186, 204, 36, 58)): gone[y0:y1, x0:x1] = J[y0:y1, x0:x1, :3].min(-1) > 196
J[..., 3] = np.where(nd.binary_dilation(gone), 0, J[..., 3])
W, H, GR, MX = 262, 128, 122, 124; s = .90; GAP = 21; CUT = 114   # (its scale; how far each half goes aside; where he is parted)
low = np.max(np.where(J[..., 3] > 128)[0]); left = MX - CUT * s
def up(a, w):
    """larger, its lines kept clean"""
    a = a.astype(np.float32); a[..., :3] *= a[..., 3:] / 255; h = a.shape[0] * w / a.shape[1]; Z = K * 3; b = cv2.resize(a, (round(w * Z), round(h * Z)), interpolation=cv2.INTER_CUBIC); g = cv2.GaussianBlur(b, (0, 0), 6); b = np.clip(b + .8 * (b - g), 0, 255); al = np.clip((b[..., 3:] - 128) * 2. + 128, 0, 255); b[..., :3] = np.clip(b[..., :3] / np.maximum(b[..., 3:] / 255, .05), 0, 255); b[..., 3:] = al; return b
def put(P, a, x, y): x, y = round(x * P.Z), round(y * P.Z); f = np.zeros(P.o.shape); sx, sy = max(0, -x), max(0, -y); q = a[sy:, sx:][:f.shape[0] - max(0, y), :f.shape[1] - max(0, x)]; f[max(0, y):max(0, y) + q.shape[0], max(0, x):max(0, x) + q.shape[1]] = q; P.lay(f[..., :3], f[..., 3] / 255)
BIG = up(J, J.shape[1] * s); Z = K * 3; bx = np.arange(BIG.shape[1]) / Z / s; by = np.arange(BIG.shape[0])[:, None] / Z / s; oy = GR - (low + 1) * s
def half(side, extra=None): q = BIG.copy(); m = np.clip(((CUT - bx) if side < 0 else (bx - CUT)) * 4 + .5, 0, 1)[None]; q[..., 3] = q[..., 3] * m * (1 if extra is None else extra); return q
def cutout(pts): m = np.zeros(BIG.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(np.array(pts, float) * Z * s * 16)], 255, cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., 2.)
if __name__ == '__main__':
    A = Pic(W, H); A.lay((44, 20, 20), .42 * np.clip(1.25 - np.hypot((A.x - MX) / 104, (A.y - GR) / 5.2), 0, .5) / .5); put(A, half(-1), left - GAP, oy); put(A, half(1), left + GAP, oy)
    A.o[..., 3] *= 1 - np.clip(np.minimum(A.x - (87 + 9 * np.clip((68 - A.y) / 2, 0, 1)), 158.5 - A.x) * 2, 0, 1) * np.clip((GR - 26 - A.y) * 2, 0, 1)   # (his old flat belly between the legs: it looked out over the new one when that gives)
    # between his halves, down at the ground: his back goes on there
    B = Pic(W, H); X, Y = B.x - MX, B.y; RX, TOP = 60, GR - 60
    # its outline: up out of the haunch, over, and down into the chest; fuller to his hind legs
    xs = np.linspace(-76, 76, 120); h_ = lambda x: 58 * np.clip(1 - np.abs(x / 71) ** 2.5, 0, 1) ** .62 + 2.4 * math.exp(-((x + 18) / 20) ** 2); topl = [(MX + x, GR - h_(x)) for x in xs]; m = B.poly(topl + [(MX + 78, GR), (MX - 78, GR)]) * (Y < GR)
    hh = np.interp(B.x[0], [p[0] for p in topl], [GR - p[1] for p in topl]); u = np.clip((GR - Y) / np.maximum(hh[None], 1), 0, 1)   # (0 on the ground, 1 at its top line)
    cream = ss_ = np.clip((u - .52 + .10 * (X / 60) ** 2 * -1) / .34, 0, 1); cream = cream * cream * (3 - 2 * cream) * np.clip(1.25 - (np.abs(X) / 62) ** 3, 0, 1)
    amber = np.array((204, 138, 66.)); pale = np.array((247, 234, 208.)); base = amber * (1 - cream[..., None]) + pale * cream[..., None]; light = 1.10 - .20 * np.clip((X + 12) / 60, -1, 1) - .46 * np.clip((.42 - u) / .42, 0, 1) ** 1.3 - .10 * np.clip((u - .90) / .1, 0, 1); B.lay(base * light[..., None], m)
    B.on((255, 251, 240), np.exp(-(((X + 17) / 21) ** 2 + ((Y - (GR - 49)) / 6.5) ** 2)) * .75 * m)
    rng = np.random.default_rng(17)   # (his fur: short hairs, from the ground up and over)
    dark, lit = np.zeros(m.shape, np.uint8), np.zeros(m.shape, np.uint8)
    for i in range(2600): x, y = rng.uniform(-74, 74), rng.uniform(1, 57); a = -math.pi / 2 + x / 95 + rng.normal(0, .3); l = rng.uniform(1.6, 3.8); p = np.int32(np.array([(MX + x, GR - y), (MX + x + l * math.cos(a), GR - y + l * math.sin(a))]) * Z * 16); cv2.polylines(dark if i % 2 else lit, [p], False, 255, 2, cv2.LINE_AA, 4)
    B.on(np.array((122, 72, 34)) * 1., dark / 255. * m * (.30 - .16 * cream)); B.on((255, 232, 184), lit / 255. * m * .34)
    # his rosettes: broken rings round a darker middle, large on the flank, small and single toward the middle of the belly, then none
    def blob(x, y, a, b, turn, k=1., col=(60, 36, 24)):
        q = [(x + a * math.cos(t) * rng.uniform(.82, 1.16) * math.cos(turn) - b * math.sin(t) * math.sin(turn), y + a * math.cos(t) * math.sin(turn) + b * math.sin(t) * rng.uniform(.82, 1.16) * math.cos(turn)) for t in np.linspace(0, 6.28, 12)[:-1]]; B.on(col, B.poly(q, 2.4) * m * k)
    for row, (v, n_, r) in enumerate(((.09, 7, 7.6), (.335, 7, 7.3), (.56, 7, 5.9), (.735, 9, 3.3), (.87, 9, 2.1))):
        for k_ in range(n_):
            x = -70 + 140 * (k_ + (.5 if row % 2 else .12) + rng.uniform(-.15, .15)) / n_; hx = np.interp(MX + x, [p[0] for p in topl], [GR - p[1] for p in topl]); y = GR - hx * (v + rng.uniform(-.05, .05)); side = 1 - .42 * (abs(x) / 72) ** 2; rr = r * rng.uniform(.88, 1.12)
            if hx < 14 or (row >= 3 and abs(x) < 15) or (row == 4 and abs(x) < 30): continue
            if row < 3:
                blob(x + MX, y, rr * .74 * side, rr * .70, 0, .55, (156, 92, 40)); parts_ = rng.integers(3, 5); t0 = rng.uniform(0, 6.28)
                for j in range(parts_): t = t0 + j * 6.283 / parts_; w2 = 6.283 / parts_ * .36; o_, wd = rng.uniform(.80, .95), rr * rng.uniform(.17, .25); q_ = np.linspace(-w2 * rng.uniform(.8, 1.15), w2 * rng.uniform(.8, 1.15), 9); fat = wd * (.55 + .75 * np.sin(np.linspace(.25, 2.9, 9))) * rng.uniform(.8, 1.25, 9); rad = rr * o_ * (1 + .06 * rng.normal(0, 1, 9)); ex, ey = lambda r_, a_: MX + x + r_ * side * math.cos(t + a_), lambda r_, a_: y + r_ * .86 * math.sin(t + a_); B.on((60, 36, 24), B.poly([(ex(r_ + f_, a_), ey(r_ + f_, a_)) for r_, f_, a_ in zip(rad, fat, q_)] + [(ex(r_ - f_, a_), ey(r_ - f_, a_)) for r_, f_, a_ in list(zip(rad, fat, q_))[::-1]], 2.6) * m * .92)
                if rng.random() < .4: blob(x + MX, y, rr * .16, rr * .14, 0, .8)
            else: blob(x + MX, y, rr * 1.05 * side, rr * .62, x / 60 + rng.uniform(-.3, .3), .86 - .2 * (row - 3))
    B.on((150, 100, 74), B.line([(MX - 3.2, GR - 50.6), (MX - .6, GR - 48.4), (MX + 2.4, GR - 50.4)], 1.5, 1.2) * m * .9); B.on((222, 198, 164), B.line([(MX - 4, GR - 46.2), (MX, GR - 44.6), (MX + 4, GR - 46.2)], 1., 1.2) * m)
    # where it meets him there is no edge: it grows thin over haunch and chest, hair by hair; its line is only over the top, thin at both ends
    m = m * np.clip((68 + 14 * np.clip((GR - Y) / 30, 0, 1) - np.abs(X)) / 4, 0, 1); jag = 3.4 * np.sin(Y / 1.35) + 2.2 * np.sin(Y / .8 + 1.3); edge = np.clip((76 - np.abs(X) - 7 + jag) / 15, 0, 1); edge = edge * edge * (3 - 2 * edge); B.o[..., 3] *= edge
    for a, b in zip(range(24, 98), range(25, 99)): w_ = 1.55 * min(1, (min(a - 23, 98 - a)) / 9) + .1; B.lay((48, 28, 22), B.line([topl[a], topl[b]], w_, .8))
    for i in range(26): x = rng.uniform(-42, 42); hx = float(np.interp(MX + x, [p[0] for p in topl], [GR - p[1] for p in topl])); B.lay((48, 28, 22), B.line([(MX + x, GR - hx + .4), (MX + x + (1.5 if x > 0 else -1.5), GR - hx - 1.7)], .6, .8))   # (hairs that stand out of it)
    # his near legs, before it
    C = Pic(W, H); put(C, half(-1, cutout([(30, 100), (30, 30), (60, 2), (88, 3), (88, 11), (80, 22), (69, 34), (76, 35), (88.5, 45), (95.5, 58), (95.3, 68), (91.5, 79), (87, 88), (80, 98)])), left - GAP, oy); put(C, half(1, cutout([(128.4, 52), (128.4, 60), (132.6, 64), (133.6, 76), (138.5, 87), (146, 98), (176, 98), (176, 58), (190, 40), (190, 6), (158, 6), (148, 26), (131, 47)])), left + GAP, oy)
    fade = np.clip((GR - 20 - Y + 4 * np.sin(C.x / 2.1) + 3 * np.sin(C.x / .9)) / 18, 0, 1); C.o[..., 3] *= fade
    look = Image.new('RGB', (1640, 800), (200, 160, 170)); o = Image.new('RGBA', (W * K, H * K))
    for n_, P in (('jag-back', A), ('jag-belly', B), ('jag-legs', C)): i = P.small(); i.save(f'{out}/{n_}.png'); o.alpha_composite(i)
    look.paste(o, (0, 0), o); i = C.small(); look.paste(i, (800, 0), i); i = B.small(); look.paste(i, (0, 400), i); i = A.small(); look.paste(i, (800, 400), i); look.save(out + '/_belly.png')
