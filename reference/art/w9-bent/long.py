"""9-7's LONG SLEEPERS (ART-W6, 12-30; the lead: they read as logs with a cat's face), $0, nothing generated: 9-6's hunter, asleep at full length, with 9-2's and 9-6's own tools (../w9-coat/cats.py): the haunch, one hind paw, a
back that dips, the belly, a round shoulder, the front paws under the chin; the coat of mud lies over his back and runs down over the fur, and where it has dried his spots show through. Each length is painted by itself, none is
stretched.   python3 long.py <repo> <out>   -> long-<w>.png (three dots a px), long.json (his 0, 0: the floor under his left end), _long.png. His head (cats.py head-hood) goes on in the code: it breathes"""
import sys, os, json, math; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../w9-coat'))
import cats as K_; from cats import *
BELLY = [0, 0]
FUR, PALE = np.float32((192, 143, 94)), np.float32((232, 212, 180))
def put_spot(C, s, x, y, k, turn, sq, clip):
    h, w = s.shape[:2]; c, n = math.cos(turn), math.sin(turn); u, v = (S.X - x) / k, (S.Y - y) / k / sq; q = cv2.remap(s, np.float32((u * c + v * n) * S.U + w / 2), np.float32((-u * n + v * c) * S.U + h / 2), cv2.INTER_LINEAR, borderValue=0); S.over(C, q[..., :3], q[..., 3] * clip)
def lit(C, d, e=0.):
    """light from above, dark where he turns to the floor"""
    k = S.K; g = np.gradient(cv2.GaussianBlur(np.clip(d, 0, 26).astype(np.float32), (0, 0), 3. * k)); up = np.clip(g[0] * k, -1, 1); ins = np.clip(d * 2 + .5, 0, 1); S.over(C, np.float32((255, 226, 178)), np.clip(up, 0, 1) * .22 * ins); S.over(C, np.float32((70, 40, 30)), np.clip(-up, 0, 1) * (.30 + e) * ins)
def body(C, pts, seed, big_, small, rows, clear=(), ink=None):
    """fur inside a line, his spots along it in rows; `ink`: where its line is drawn (else all round)"""
    m = S.shape(F.loop(pts)); d = S.dist(m); line = np.clip((d + 2.2) * 2 + .5, 0, 1); S.over(C, S.INK, line * (ink if ink is not None else 1)); ins = np.clip(d * 2 + .5, 0, 1); S.over(C, FUR, ins); low = np.clip((S.Y + 17 + 2.4 * np.sin(S.X / 9)) / 2.2, 0, 1) * np.clip((S.X - BELLY[0]) / 14, 0, 1) * np.clip((BELLY[1] - S.X) / 14, 0, 1); S.over(C, PALE, low * ins * .8); r = np.random.default_rng(seed); i = seed
    for n_, (y, x0, x1, k) in enumerate(rows):
        for x in np.arange(x0 + (11 if n_ % 2 else 0), x1, 25 * k):
            x_, y_ = x + r.uniform(-3, 3), y + r.uniform(-3, 3); i += 1
            if any(math.hypot(x_ - a, (y_ - b) * 1.2) < q for a, b, q in clear): continue
            put_spot(C, big_[i % len(big_)], x_, y_, 1.22 * k, r.uniform(-.35, .35), .92, np.clip((d - 2) / 2, 0, 1)); put_spot(C, small[i % len(small)], x_ + 12 * k, y_ + 9 * k, 1.1, r.uniform(-.6, .6), 1, np.clip((d - 2) / 2, 0, 1))
    lit(C, d); return d
def long(w, h):
    K_.room(w + 100, h + 40, (62, h + 30)); C = blank(); big_, small = S.spots_(); K_.s_ = small; q = h / 88 * min(1, .72 + (w - 170) / 200); H_ = 47 * q; sh = w - 90 * min(1, h / 88) * (.93 if w < 210 else 1); u1, u2 = 56 * q + (sh - 82 * q) * .36, 56 * q + (sh - 82 * q) * .64; dip = min(5.2, 2.2 + w / 90)   # (the haunch's middle; the shoulder's)
    S.tail(C, (6, -15), 1.1, 2)
    S.limb(C, [(sh + 24, -26, 12 * q), (w - 34, -11, 10.6), (w - 2, -8.6, 9.6)], small, True, toes=0.)      # (the far front paw)
    back = [(12, .6), (0, -8), (-5, -26 * q), (-1, -h * .58), (11 * q, -h + 13 * q), (30 * q, -h + 2.6), (52 * q, -h + .2), (u1, -h + dip), (u2, -h + dip * .9), (sh - 14 * q, -h + .6), (sh + 6, -h), (sh + 26 * q, -h + 5), (sh + 46 * q, -h * .72), (w - 24, -h * .4), (w - 22, -10), (w - 40, 0), (sh, 1), (w * .5, -2.5), (H_ + 30, 0), (H_, 1)]
    rows = [(-h * .80, 34, w - 70, 1.05), (-h * .58, 14, w - 60, 1.1), (-h * .36, 8, w - 66, 1.1), (-h * .18, 14, 44 * q, .8)]; BELLY[:] = [H_ + 34 * q, sh + 6]; d = body(C, back, 3, big_, small, rows)
    # the belly's crease, and the hollow before the haunch and behind the elbow
    S.over(C, np.float32((92, 56, 40)), np.exp(-(((S.X - H_ - 56 * q) / 13) ** 2 + ((S.Y + 6) / 24) ** 2)) * .5 * np.clip(d * 2, 0, 1)); S.over(C, np.float32((92, 56, 40)), np.exp(-(((S.X - sh + 40 * q) / 13) ** 2 + ((S.Y + 6) / 22) ** 2)) * .5 * np.clip(d * 2, 0, 1))
    # the coat: over his back and down his side in tongues, lower on the haunch and the shoulder, high over the belly
    fur = C.copy(); r = np.random.default_rng(w); n = max(6, round(w / 27)); xs = np.linspace(w - 60 * q, -1, n); low = []
    for j, x in enumerate(xs): on = math.exp(-((x - H_) / 34) ** 2) * .20 + math.exp(-((x - sh) / 30) ** 2) * .16; low.append((x, -h * (.52 - on) + (6.5 if j % 2 else -6.5) * q + r.uniform(-2.5, 2.5)))
    coat = [(-8, -h * .30), (-8.6, -h * .52), (-3, -h * .72), (10 * q, -h + 10 * q), (30 * q, -h - .4), (52 * q, -h - 2.4), (u1, -h + dip - 2.6), (u2, -h + dip * .9 - 2.6), (sh - 14 * q, -h - 1.8), (sh + 6, -h - 2.4), (sh + 26 * q, -h + 3), (sh + 44 * q, -h * .74)] + low
    dr = [(x, y + 4, r.uniform(9, 19) * q, r.uniform(3.2, 4.6)) for j, (x, y) in enumerate(low[1:-1]) if j % 2 == 0]; dm = mud(C, coat, 11 + w, dr)
    # (dry, it is pale and thin, and his spots come through)
    dry = np.clip((noise(dm.shape, 7.5 * S.K, w + 2) - .25) * 6, 0, 1) * np.clip((dm - 4.5) / 2.5, 0, 1) * np.clip((S.Y + h - 13) / 8, 0, 1); S.over(C, np.float32((190, 146, 100)), dry * .55); under = np.clip((132 - fur[..., :3].mean(-1)) / 60, 0, 1) * (fur[..., 3] > 200); S.over(C, np.float32((74, 44, 32)), under * dry * .8)
    e = dry * (1 - dry) * 4; S.over(C, np.float32((222, 182, 134)), np.clip(e - .3, 0, 1) * .5 * np.clip((dm - 4) / 3, 0, 1))
    runs(C, [(x, -h + 7 + r.uniform(0, 4), r.uniform(18, 30) * q, r.uniform(3.4, 4.8)) for x in np.arange(66 * q, sh - 24, 44)])
    # the haunch: a large round thigh, its line drawn only at the front and over it, mud half over it
    hx, hy, rx, ry = H_, -33 * q, 44 * q, 35 * q; t = np.linspace(-2.1, .86, 16); arc = [(hx + rx * math.cos(a), hy + ry * math.sin(a)) for a in t]; el = (1 - np.hypot((S.X - hx) / rx, (S.Y - hy) / ry)) * ry; hold = np.clip(d * 2 + .5, 0, 1); lift_ = np.clip(el * 1.2, 0, 1) * hold; S.over(C, np.float32((255, 226, 178)), lift_ * np.clip(1 - np.hypot((S.X - hx - 4) / (rx * .7), (S.Y - hy + 13 * q) / (ry * .45)), 0, 1) * .16); S.over(C, np.float32((60, 34, 26)), np.clip(1 - np.abs(el + 3.4) / 4.2, 0, 1) * (S.X > hx - 6) * hold * .34)
    S.ink(C, arc[3:], .35, 1.5); S.foot(C, H_ + 38 * q, -7.6, 25 * q, 9.6)
    # the shoulder: rounder and smaller, its line at the back; and the near front leg, folded under his chin
    sx, sy = sh + 4, -36 * q; t = np.linspace(math.pi * .86, math.pi * 1.40, 14); S.over(C, np.float32((60, 34, 26)), np.clip(1 - np.abs((1 - np.hypot((S.X - sx) / (33 * q), (S.Y - sy) / (36 * q))) * 33 * q + 3) / 4, 0, 1) * (S.X < sx - 4) * hold * .32); S.ink(C, [(sx + 33 * q * math.cos(a), sy + 36 * q * math.sin(a)) for a in t], 1.3, .35)
    S.limb(C, [(sh + 6, -20 * q, 12.6 * q), (sh + 26 * q, -11.6, 11.2), (w - 44, -9.8, 10.4), (w - 17, -9.6, 10.8)], small, root=.22, spots=((.42, .1, 3, 1.3), (.58, -.3, 1, 1.2), (.72, .25, 2, 1.1)), toes=0.); return np.clip(C, 0, 255)
if __name__ == '__main__':
    A_T, L = {}, []
    for w, h in ((190, 84), (225, 78), (326, 87)): i, b = trim(S.out(long(w, h))); i.save(f'{out}/long-{w}.png'); A_T[f'long-{w}'] = [62 - b[0] / S.K, h + 30 - b[1] / S.K, w, h]; L.append((i, b, w, h))
    json.dump(A_T, open(out + '/long.json', 'w')); hd = Image.open(out + '/head-hood.png'); Z = Image.new('RGB', (1300, 1080), (118, 80, 96)); y = 330
    for i, b, w, h in L: q = min(1.02, h / 80); hh = hd.resize((round(hd.width * q), round(hd.height * q)), Image.LANCZOS); x0 = 180; Z.paste(i, (x0 - 62 * 3 + b[0], y - (h + 30) * 3 + b[1]), i); hx, hy = w - 31 * q, -41 * q; Z.paste(hh, (round(x0 + hx * 3 - 174 * q), round(y + hy * 3 - 198 * q)), hh); y += 350
    Z.save(out + '/_long.png')
