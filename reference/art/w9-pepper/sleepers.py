"""9-1's sleepers BREATHE (ART-W6, 12-26), $0: the same jaguar on his back as belly.py's, his belly full to bursting and all out; the full one throws him far, the flat one hardly. His eye as it opens, his
smile in the shade, and his shadow by itself (painted under him it turned with him as he rolled).   python3 sleepers.py <repo> <out>   -> src/assets/w9/w9-sleeper.webp and the rows for w9PaintData.ts; sleepers-look.png"""
import os, sys, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from belly import *
Z = K * 3; EYE = (239.2, 78.2)
def belly(line, top_, lo, big):
    # between his halves, down at the ground: his back goes on there
    B = Pic(W, H); X, Y = B.x - MX, B.y; RX, TOP = 60, GR - 60
    # its outline: up out of the haunch, over, and down into the chest; fuller to his hind legs
    xs = np.linspace(-76, 76, 120); h_ = line; topl = [(MX + x, GR - h_(x)) for x in xs]; m = B.poly(topl + [(MX + 78, GR), (MX - 78, GR)]) * (Y < GR)
    hh = np.interp(B.x[0], [p[0] for p in topl], [GR - p[1] for p in topl]); u = np.clip((GR - Y) / np.maximum(hh[None], 1), 0, 1)   # (0 on the ground, 1 at its top line)
    cream = ss_ = np.clip((u - lo + .10 * (X / 60) ** 2 * -1) / .34, 0, 1); cream = cream * cream * (3 - 2 * cream) * np.clip(1.25 - (np.abs(X) / 62) ** 3, 0, 1)
    amber = np.array((204, 138, 66.)); pale = np.array((247, 234, 208.)); base = amber * (1 - cream[..., None]) + pale * cream[..., None]; light = 1.10 - .20 * np.clip((X + 12) / 60, -1, 1) - .46 * np.clip((.42 - u) / .42, 0, 1) ** 1.3 - .10 * np.clip((u - .90) / .1, 0, 1); B.lay(base * light[..., None], m)
    B.on((255, 251, 240), np.exp(-(((X + 17) / (21 + 6 * big)) ** 2 + ((Y - (GR - top_ + 9)) / (6.5 + 3 * big)) ** 2)) * (.75 if big >= 0 else .3) * m)
    rng = np.random.default_rng(17 + big)   # (his fur: short hairs, from the ground up and over)
    dark, lit = np.zeros(m.shape, np.uint8), np.zeros(m.shape, np.uint8)
    for i in range(2600): x, y = rng.uniform(-74, 74), rng.uniform(1, top_ - 1); a = -math.pi / 2 + x / 95 + rng.normal(0, .3); l = rng.uniform(1.6, 3.8); p = np.int32(np.array([(MX + x, GR - y), (MX + x + l * math.cos(a), GR - y + l * math.sin(a))]) * Z * 16); cv2.polylines(dark if i % 2 else lit, [p], False, 255, 2, cv2.LINE_AA, 4)
    B.on(np.array((122, 72, 34)) * 1., dark / 255. * m * (.30 - .16 * cream)); B.on((255, 232, 184), lit / 255. * m * .34)
    # his rosettes: broken rings round a darker middle, large on the flank, small and single toward the middle of the belly, then none
    def blob(x, y, a, b, turn, k=1., col=(60, 36, 24)):
        q = [(x + a * math.cos(t) * rng.uniform(.82, 1.16) * math.cos(turn) - b * math.sin(t) * math.sin(turn), y + a * math.cos(t) * math.sin(turn) + b * math.sin(t) * rng.uniform(.82, 1.16) * math.cos(turn)) for t in np.linspace(0, 6.28, 12)[:-1]]; B.on(col, B.poly(q, 2.4) * m * k)
    for row, (v, n_, r) in enumerate(((.09, 7, 7.6), (.335, 7, 7.3), (.56, 7, 5.9), (.735, 9, 3.3), (.87, 9, 2.1))):
        for k_ in range(n_):
            x = -70 + 140 * (k_ + (.5 if row % 2 else .12) + rng.uniform(-.15, .15)) / n_; hx = np.interp(MX + x, [p[0] for p in topl], [GR - p[1] for p in topl]); y = GR - hx * (v + rng.uniform(-.05, .05)); side = 1 - .42 * (abs(x) / 72) ** 2; rr = r * rng.uniform(.88, 1.12) * (1.1 if big > 0 else .8 if big < 0 else 1)
            if hx < 9 or (row >= 3 and abs(x) < 15) or (row == 4 and abs(x) < 30): continue
            if row < 3:
                blob(x + MX, y, rr * .74 * side, rr * .70, 0, .55, (156, 92, 40)); parts_ = rng.integers(3, 5); t0 = rng.uniform(0, 6.28)
                for j in range(parts_): t = t0 + j * 6.283 / parts_; w2 = 6.283 / parts_ * .36; o_, wd = rng.uniform(.80, .95), rr * rng.uniform(.17, .25); q_ = np.linspace(-w2 * rng.uniform(.8, 1.15), w2 * rng.uniform(.8, 1.15), 9); fat = wd * (.55 + .75 * np.sin(np.linspace(.25, 2.9, 9))) * rng.uniform(.8, 1.25, 9); rad = rr * o_ * (1 + .06 * rng.normal(0, 1, 9)); ex, ey = lambda r_, a_: MX + x + r_ * side * math.cos(t + a_), lambda r_, a_: y + r_ * .86 * math.sin(t + a_); B.on((60, 36, 24), B.poly([(ex(r_ + f_, a_), ey(r_ + f_, a_)) for r_, f_, a_ in zip(rad, fat, q_)] + [(ex(r_ - f_, a_), ey(r_ - f_, a_)) for r_, f_, a_ in list(zip(rad, fat, q_))[::-1]], 2.6) * m * .92)
                if rng.random() < .4: blob(x + MX, y, rr * .16, rr * .14, 0, .8)
            else: blob(x + MX, y, rr * 1.05 * side, rr * .62, x / 60 + rng.uniform(-.3, .3), .86 - .2 * (row - 3))
    if big > 0:  # (full to bursting: taut, his navel stands out, a light over the whole top)
        n_ = GR - top_ + 6.5; B.on((255, 252, 244), np.exp(-(((X + 6) / 34) ** 2 + ((Y - n_ - 1) / 7) ** 2)) * .5 * m); B.on((196, 152, 116), B.poly([(MX - 4 + a, n_ + 1 + b) for a, b in ((0, 0), (1.4, -2.2), (4, -3), (6.6, -2.2), (8, 0), (4, 1.6))], 2.) * m * .8); B.on((255, 244, 226), B.poly([(MX - 2 + a, n_ + b) for a, b in ((0, 0), (1.6, -1.5), (4, -1.2), (3, .4))], 2.) * m)
        for q in (-30, -20, 21, 31): B.on((222, 196, 160), B.line([(MX + q, GR - h_(q) + 5), (MX + q * 1.12, GR - h_(q) + 11), (MX + q * 1.2, GR - h_(q) + 18)], 1., 1.4) * m * .8)
    else:  # (all out: it hangs in folds, and the middle has sunk in)
        for q0, q1, d0, dip, k_ in ((-25, 24, 6.5, 2.2, .85), (-18, 20, 11.5, 1.8, .6)):
            f_ = [(MX + q, GR - h_(q) + d0 + dip * math.sin(math.pi * (q - q0) / (q1 - q0)) + .8 * math.sin(q / 5.)) for q in np.linspace(q0, q1, 26)]; B.on((128, 84, 58), B.line(f_, 1.5, 1.6) * m * k_); B.on((255, 246, 226), B.line([(a, b + 1.9) for a, b in f_], 1.4, 2.4) * m * k_ * .7); B.on((150, 104, 74), B.line([(a, b - 1.6) for a, b in f_], 2.4, 5.) * m * k_ * .35)
        B.on((120, 76, 54), B.line([(MX - 4, GR - h_(0) + 3.4), (MX, GR - h_(0) + 4.6), (MX + 4, GR - h_(0) + 3.2)], 1.6, 1.4) * m)
    # where it meets him there is no edge: it grows thin over haunch and chest, hair by hair; its line is only over the top, thin at both ends
    m = m * np.clip((68 + 14 * np.clip((GR - Y) / 30, 0, 1) - np.abs(X)) / 4, 0, 1); jag = 3.4 * np.sin(Y / 1.35) + 2.2 * np.sin(Y / .8 + 1.3); edge = np.clip((76 - np.abs(X) - 7 + jag) / 15, 0, 1); edge = edge * edge * (3 - 2 * edge); B.o[..., 3] *= edge
    for a, b in zip(range(24, 98), range(25, 99)): w_ = 1.55 * min(1, (min(a - 23, 98 - a)) / 9) + .1; B.lay((48, 28, 22), B.line([topl[a], topl[b]], w_, .8))
    for i in range(26): x = rng.uniform(-42, 42); hx = float(np.interp(MX + x, [p[0] for p in topl], [GR - p[1] for p in topl])); B.lay((48, 28, 22), B.line([(MX + x, GR - hx + .4), (MX + x + (1.5 if x > 0 else -1.5), GR - hx - 1.7)], .6, .8))   # (hairs that stand out of it)
    return B
def eye():
    """open, and he is upside down: his chin is up, so the lid that lifts is the lower line. Its middle at 0, 0"""
    P = Pic(26, 24); X, Y = 13, 12; t = .98; u, v = (P.x - X) * math.cos(t) + (P.y - Y) * math.sin(t), -(P.x - X) * math.sin(t) + (P.y - Y) * math.cos(t); d = np.hypot(u / 6.8, np.maximum(np.abs(v) - .3, 0) / (4.1 * np.clip(1 - (u / 9.6) ** 2, .01, 1) ** .7))
    P.lay((44, 26, 20), np.clip((1.24 - d) * 9, 0, 1)); P.lay((250, 236, 196), np.clip((1.40 - d) * 9, 0, 1) * np.clip((d - 1.2) * 9, 0, 1) * (v < 0) * .8); P.on((255, 214, 92), np.clip((.98 - d) * 9, 0, 1)); P.on((222, 138, 34), np.clip((.98 - d) * 9, 0, 1) * np.clip((v + 2.4) / 5, 0, 1) * .7); P.on((26, 16, 16), np.clip((2.5 - np.hypot(u + .8, v * .92)) * 3, 0, 1) * np.clip((.98 - d) * 9, 0, 1)); P.on((255, 255, 250), np.clip((1. - np.hypot(u + 1.7, v + 1.2)) * 4, 0, 1))
    lid = -1.1 + .035 * u * u - .10 * u; P.on((196, 132, 66), np.clip((.98 - d) * 9, 0, 1) * np.clip((lid - v) * 4, 0, 1)); P.on((44, 26, 20), np.clip((1. - d) * 9, 0, 1) * np.clip((.62 - np.abs(v - lid)) * 4, 0, 1)); return P   # (half shut: who goes there?)
def smile():
    """at his ease: the eye shut in a bow, the corner of his mouth drawn up. 0, 0 as the eye's"""
    P = Pic(40, 44); X, Y = 26, 26; t = .98; c, s = math.cos(t), math.sin(t); f = lambda a, b: (X + a * c - b * s, Y + a * s + b * c); P.lay((214, 160, 96), P.poly([f(q, w) for q, w in ((-7, 0), (-3, -4), (3, -4), (7, 0), (3, 4), (-3, 4))], 6.) * .95); P.lay((44, 26, 20), P.line([f(q, -2.4 + 4.6 * (1 - (q / 6.4) ** 2)) for q in np.linspace(-6.4, 6.4, 20)], 1.9, 1.2)); return P
if __name__ == '__main__':
    out_ = []; full = lambda x: 76 * np.clip(1 - np.abs(x / 72) ** 2.1, 0, 1) ** .6 + 1.6 * math.exp(-((x + 10) / 26) ** 2); flat = lambda x: 59 * np.clip(1 - np.abs(x / 71) ** 2.5, 0, 1) ** .62 - 24.5 * np.exp(-np.abs((x + 1) / 27.5) ** 3.4) + .8 * math.sin(x / 6)   # (sunk in between haunch and ribs)
    pics = {'jag-full': belly(full, 77.5, .40, 1), 'jag-flat': belly(flat, 37., .46, -1), 'jag-eye': eye(), 'jag-snug': smile()}
    A = Pic(W, H); put(A, half(-1), left - GAP, oy); put(A, half(1), left + GAP, oy); A.o[..., 3] *= 1 - np.clip(np.minimum(A.x - (87 + 9 * np.clip((68 - A.y) / 2, 0, 1)), 158.5 - A.x) * 2, 0, 1) * np.clip((GR - 26 - A.y) * 2, 0, 1); pics['jag-bare'] = A
    G_ = Pic(W, 14); G_.lay((44, 20, 20), .42 * np.clip(1.25 - np.hypot((G_.x - MX) / 104, (G_.y - 7) / 5.2), 0, .5) / .5); pics['jag-shade'] = G_
    ims = {n: P.small() for n, P in pics.items()}; w = 1600; x = y = row = 0; o = Image.new('RGBA', (w, 1200)); rows = []
    for n, i in sorted(ims.items(), key=lambda q: -q[1].height):
        if x + i.width > w: x, y, row = 0, y + row + 4, 0
        o.paste(i, (x, y)); rows.append(f"  '{n}': ['sleeper', {x}, {y}, {i.width}, {i.height}],"); x += i.width + 4; row = max(row, i.height)
    o = o.crop((0, 0, w, y + row)); o.save(f'{out}/w9-sleeper.webp', quality=88, method=6); open(f'{out}/sleeper-rows.txt', 'w').write(chr(10).join(rows)); print(o.size)
    L = Image.new('RGB', (1640, 1220), (200, 160, 170)); legs = Pic(W, H)
    c_ = (([(30, 100), (30, 30), (60, 2), (88, 3), (88, 11), (80, 22), (69, 34), (76, 35), (88.5, 45), (95.5, 58), (95.3, 68), (91.5, 79), (87, 88), (80, 98)], -1), ([(128.4, 52), (128.4, 60), (132.6, 64), (133.6, 76), (138.5, 87), (146, 98), (176, 98), (176, 58), (190, 40), (190, 6), (158, 6), (148, 26), (131, 47)], 1)); [put(legs, half(d_, cutout(q)), left + GAP * d_, oy) for q, d_ in c_]; legs.o[..., 3] *= np.clip((GR - 20 - legs.y + 4 * np.sin(legs.x / 2.1) + 3 * np.sin(legs.x / .9)) / 18, 0, 1); g_ = legs.small()
    for k, n in enumerate(('jag-full', 'jag-flat')):
        q = Image.new('RGBA', (W * K, H * K)); q.alpha_composite(ims['jag-shade'], (0, (GR - 7) * K)); q.alpha_composite(ims['jag-bare']); q.alpha_composite(ims[n]); q.alpha_composite(g_); e = ims['jag-eye'] if k else ims['jag-snug']; ex, ey = (13, 12) if k else (26, 26); q.alpha_composite(e, (round((EYE[0] - ex) * K), round((EYE[1] - ey) * K))); L.paste(q, (k * 800, 0), q); h_ = q.crop((190 * K, 50 * K, 262 * K, 128 * K)).resize((648, 702)); L.paste(h_, (k * 800 + 60, 450), h_)
    L.save(f'{out}/sleepers-look.png')
