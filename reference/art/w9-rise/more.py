"""9-2's SECOND LIST (ART-W6, 12-27; ENG-W92/WISHES.md of 12-27, A to D, then 6, 7, 8, 10, 11), $0, nothing generated.   python3 more.py <repo> <out> [names]   -> crust-<name>.png, more.png; three dots a px
Breathing crust: scales that lie over one another like the plates of a fish, thin, warm between them, their free edges curled and bright: they slide out of the rim and back into it, so it is alive. Fire: pointed tongues, red to yellow, inked, none of the steam's streaks"""
import sys, os, math; here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(here, '../w9-pepper'))
_a = sys.argv; exec(open(here + '/crust.py').read().split("done['thin-a']")[0]); exec(open(here + '/cat.py').read().split('def hairs')[0].split('import wood; from wood import *')[1]); done = {}; ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1))
FIRE = (((116, 18, 20), 1.0), ((206, 44, 24), .90), ((244, 104, 30), .70), ((255, 176, 58), .47), ((255, 236, 150), .24))
def tongue(P, x, y, w, h, lean, hue=0, wrap=0):
    """one flame, its foot at x, y, w wide and h high, its point leaning; a dark rim, red, orange, yellow, each inside the other"""
    for c, k in FIRE[hue:]:
        t = np.linspace(0, 1, 26); half = w * k / 2 * np.sin(np.pi * (t * .86 + .14)) ** .72 * (1 - t) ** .30 * 1.12; mid = x + lean * t ** 1.7 * h * .16 + 3.2 * np.sin(t * 5 + x) * t; top = y - h * (.10 * (1 - k) + t * (.42 + .58 * k)); pts = list(zip(mid - half, top)) + list(zip((mid + half)[::-1], top[::-1]))
        for s in ((-wrap, 0, wrap) if wrap else (0,)): P.lay(c, P.poly([(a, b + s) for a, b in pts], 1.3))
def breathe():
    """one half, its root in the rim at x 0, its lip at x 70; its top at y 6. Drawn back it slides into the rim, and its lip is what is left to see"""
    P = Pic(80, 34); nn = noise(P, 1.2, 31)
    for i, (a, b, y0, h) in enumerate(((44, 71, 1.4, 12.5), (27, 55, .6, 15), (10, 38, .2, 17), (-8, 21, 0, 19))):
        q = curve([(a, T + y0 + 1), (a + 8, T + y0 - .3), (b - 6, T + y0 - .2), (b, T + y0 + 3.2), (b - 1.6, T + y0 + h * .55), (b - 7, T + y0 + h * .86), (a + 6, T + y0 + h), (a - 2, T + y0 + h * .8), (a - 2, T + y0 + 3)], 46); m = P.poly(q); d = (nd.distance_transform_edt(m > .5) - nd.distance_transform_edt(m <= .5)) / P.Z; P.lay(INKB, A(d + 1.5)); f = np.clip((P.y - T) / 20, 0, 1); P.lay(np.clip(np.array((168, 134, 122.))[None, None] * (1.12 - .42 * f + .06 * nn)[..., None], 0, 255), A(d)); P.on((250, 232, 214), np.exp(-((P.y - T - y0 - 1.6) / 1.) ** 2) * A(d) * .8)
        r = np.clip((P.x - (b - 15)) / 14, 0, 1) * A(d); P.on((255, 150, 70), np.exp(-((d - .4) / 2.4) ** 2) * r * .95); P.on((255, 228, 160), np.exp(-((d - .5) / .8) ** 2) * r); c = P.line([(a + 9, T + y0 + 5), (a + 15, T + y0 + 9), (a + 22, T + y0 + 6.4)], 1.5) * A(d - 1); P.on((122, 52, 30), c); P.on((255, 164, 84), P.line([(a + 9, T + y0 + 5), (a + 15, T + y0 + 9), (a + 22, T + y0 + 6.4)], .7) * A(d - 1))
    return P
def fire():
    """108 wide of 120, 240 high, follows on itself upward"""
    P = Pic(120, 240); per = 2 * math.pi / 240; e = np.minimum(P.x - 9 - 3 * np.sin(P.y * per * 3) - 2 * np.sin(P.y * per * 7 + 1), 111 - P.x - 3 * np.sin(P.y * per * 4 + 2) - 2 * np.sin(P.y * per * 6)); P.lay((176, 34, 24), A(e, 1.6) * .96); r = np.random.default_rng(3); L = []
    for row in range(10): L += [(16 + 22 * i + (11 if row % 2 else 0) + r.uniform(-4, 4), row * 24 + r.uniform(-5, 5), r.uniform(26, 38), r.uniform(62, 104), r.choice((-1, 1)) * r.uniform(.4, 1.1), row) for i in range(4 if row % 2 else 5)]
    for x, y, w, h, l, _ in sorted(L, key=lambda q: q[1]): tongue(P, x, y, w, h, l, wrap=240)
    P.o[..., 3] *= np.clip(np.minimum(P.x - 1, 119 - P.x) / 3, 0, 1); return P
def foot():
    P = Pic(120, 100)
    for x, w, h, l in ((24, 30, 62, -.7), (96, 30, 66, .7), (44, 32, 82, .5), (78, 34, 88, -.4), (12, 22, 40, -.6), (108, 22, 42, .6), (60, 36, 70, .3), (32, 26, 46, .4), (88, 26, 48, -.3)): tongue(P, x, 96, w, h, l)
    P.o[..., 3] *= np.clip((97 - P.y) / 3, 0, 1); return P
def ledge():
    """134 wide: at its right it lies in the wall, its left end, out over the landing, is broken off; flat on top"""
    P = solid(17, 134, light=1.12); y = P.y; x = P.x; e = 5 + 3.2 * np.interp(((y - T + 60) / 9.) % 1, (0, .5, 1), (-1, 1, -1)) + 1.4 * np.sin(y * .9) + .34 * np.maximum(0, y - T - 6) * (y < 60); d = x - e; P.o[..., 3] *= np.clip(d * 3 + .5, 0, 1); P.on(INKB, np.exp(-((d - .7) / .8) ** 2) * (P.o[..., 3] > .1)); P.on((158, 152, 166), np.exp(-((d - 2.6) / .8) ** 2) * (P.o[..., 3] > .1) * .5); return P
def prints():
    """round paws have gone along the roof, in soot: four prints, 140 x 14, on the light edge of its top (its line at y 6)"""
    P = Pic(140, 14)
    for i, x in enumerate((20, 48, 84, 112)): y = 8.4 + (.8 if i % 2 else -.4); P.lay((26, 22, 28), A(ell(P, x, y + .6, 6.2, 1.7)) * .85); [P.lay((26, 22, 28), A(ell(P, x + dx, y - 1.7 + abs(dx) * .12, 1.7, .9)) * .85) for dx in (-5, 0, 5)]
    return P
def plume():
    """steam out of the last hole, 108 wide at its foot, 190 high, leaning to the right: soft heaps that grow; pale, and no danger in it"""
    P = Pic(210, 204); r = np.random.default_rng(8); f = np.zeros(P.x.shape); L = []
    for i in range(30): u = i / 29; y = 198 - 176 * u; cx = 66 + 62 * u ** 1.5; w = 40 + 14 * u; [L.append((cx + r.uniform(-w, w) * .86, y + r.uniform(-7, 7), r.uniform(13, 19) + 9 * u)) for _ in range(4)]
    D = np.max(np.stack([q - np.hypot(P.x - x, P.y - y) for x, y, q in L]), 0); near = np.argmax(np.stack([q - np.hypot(P.x - x, P.y - y) for x, y, q in L]), 0); cx, cy, cr = [np.array([l[k] for l in L])[near] for k in range(3)]; l = nd.gaussian_filter(np.clip((-.5 * (P.x - cx) - .85 * (P.y - cy)) / cr, -1, 1), 7); u = np.clip((198 - P.y) / 188, 0, 1); al = np.clip(D / 5, 0, 1) * (.86 * (1 - ss((u - .30) / .70))); P.o[..., :3] = np.array((224, 214, 206.)) + np.array((31, 36, 34.)) * np.clip(l + .2, 0, 1)[..., None] - np.array((40, 40, 34.)) * np.clip(-l - .15, 0, 1)[..., None]; P.o[..., 3] = nd.gaussian_filter(al, 5) * np.clip((203 - P.y) / 5, 0, 1); return P
DOWN = np.array((252, 226, 140.)); BEAK = np.array((240, 142, 52.))
def fluff(P, cx, cy, r_, base, seed=0, sq=1.):
    a = np.arctan2(P.y - cy, P.x - cx); d = r_ - np.hypot(P.x - cx, (P.y - cy) / sq) + .55 * np.sin(a * 17 + seed) + .4 * np.sin(a * 29 + 2); P.lay(INKC, A(d + 1.7)); l = (-.45 * (P.x - cx) - .85 * (P.y - cy)) / r_; P.lay(np.clip(base * (1.02 + .14 * np.clip(l, 0, 1) - .20 * np.clip(-l - .1, 0, 1))[..., None], 0, 255), A(d)); g = np.random.default_rng(seed); [P.on((255, 248, 212) if i % 2 else (206, 160, 78), P.line([(x := cx + r_ * .8 * math.sqrt(k) * math.cos(t), y := cy + r_ * .8 * sq * math.sqrt(k) * math.sin(t)), (x + 2.2 * math.cos(t), y + 2.6 * math.sin(t) + .8)], .7) * A(d - 1) * .5) for i, (k, t) in enumerate(zip(g.uniform(0, 1, 46), g.uniform(0, 6.28, 46)))]; return d
def beak(P, x, y, s, open_, k=1., up=0.):
    c, n = math.cos(up), math.sin(up); f = lambda a, b: (x + s * (a * c + b * n) * k, y + (-a * n + b * c) * k)
    if open_: P.lay(INKC, P.line([f(0, -4), f(12, -6), f(4, 0), f(11, 6), f(0, 5), f(0, -4)], 2.6 * k)); P.lay((150, 54, 54), P.poly([f(0, -4), f(9, -4), f(4, 0), f(9, 5), f(0, 5)])); P.lay(BEAK, P.poly([f(0, -5), f(12, -6.4), f(4.4, -.6), f(0, -.4)])); P.lay(BEAK * .86, P.poly([f(0, .8), f(4.4, .6), f(10.6, 6), f(0, 5.4)]))
    else: P.lay(INKC, P.line([f(0, -4.4), f(12, .4), f(0, 4.4), f(0, -4.4)], 2.6 * k)); P.lay(BEAK, P.poly([f(0, -4.4), f(12, .4), f(0, 4.4)])); P.lay(INKC, P.line([f(.6, .6), f(9.6, .6)], 1.1 * k))
def eye(P, x, y, r_, look=(0, 0), glad=False):
    if glad: P.lay(INKC, P.line(curve([(x - r_, y + 1.4), (x, y - 1.8), (x + r_, y + 1.4)], 14), 2.)); return
    e = ell(P, x, y, r_, r_ * 1.08); P.lay(INKC, A(e + 1.1)); P.lay((255, 252, 240), A(e)); p = ell(P, x + look[0] * r_ * .3, y + look[1] * r_ * .3, r_ * .68, r_ * .74); P.lay(INKC, A(p) * A(e)); P.lay((255, 255, 255), A(ell(P, x + look[0] * r_ * .3 - r_ * .22, y + look[1] * r_ * .3 - r_ * .3, r_ * .26, r_ * .24)))
def chick(mood):
    """little, 34 across, looks to the right; its middle at 30, 30, its feet at y 47. calls: 'Mama!', its head up; rush: delighted in the hot wind; flap-0, flap-1"""
    P = Pic(60, 60); cx, cy = 30, 30; fly = mood.startswith('flap') or mood == 'rush'
    if not fly: [P.lay(c, P.line(q, w)) for s in (-5, 5) for q in ([(cx + s, cy + 14), (cx + s, cy + 18.6), (cx + s + 4, cy + 18.8)],) for c, w in ((INKC, 3.2), (BEAK, 1.5))]
    else: [P.lay(c, P.line([(cx - 6 + s, cy + 13), (cx - 11 + s, cy + 19)], w)) for s in (0, 8) for c, w in ((INKC, 3.2), (BEAK, 1.5))]
    if fly:
        t = {'rush': -.9, 'flap-0': -.75, 'flap-1': .55}[mood]; d = ell(P, cx - 16 * math.cos(t), cy - 1 + 16 * math.sin(t), 12, 5.4, -t if False else math.pi - t if False else t * -1.); P.lay(INKC, A(d + 1.6)); P.lay(DOWN * .92, A(d))
    [P.lay(c, P.line(curve([(cx - 1 + k, cy - 15), (cx - 3 + k * 1.5, cy - 20), (cx - 1 + k * 2.4, cy - 23)], 10), w)) for k in (-2, 1.4) for c, w in ((INKC, 3.2), (DOWN, 1.5))]; fluff(P, cx, cy, 16.6, DOWN, 3, .96); P.on((255, 246, 214), np.clip(ell(P, cx + 5, cy + 8, 9, 6.4) / 3, 0, 1) * .7)
    if fly: d = ell(P, cx - 3 - 10 * math.cos(t) * .5, cy + 2 + 13 * math.sin(t), 5.6, 10.6 if abs(t) > .6 else 9, .5 * np.sign(t)); P.lay(INKC, A(d + 1.5)); P.lay(DOWN * 1.02, A(d)); [P.on((206, 160, 78), P.line([(cx - 8 + k, cy + 2 + 17 * math.sin(t)), (cx - 6 + k, cy + 2 + 9 * math.sin(t))], 1.) * A(d) * .8) for k in (-1, 2, 5)]
    else: d = ell(P, cx - 8, cy + 4, 7.4, 5.4, .5); P.lay(INKC, A(d + 1.3)); P.lay(DOWN * .95, A(d))
    up = mood == 'calls'; eye(P, cx + 7, cy - 5 - 1.5 * up, 4.3, (.6, -.8 if up else 0), glad=mood == 'rush'); P.on((244, 146, 108), np.clip(ell(P, cx + 2.6, cy + 2.4, 4, 2.6) / 2.6, 0, 1) * .6); beak(P, cx + 13.6, cy - 1 - 2 * up, 1, mood != 'rush' and mood != 'flap-1' or mood == 'rush', .78, .35 if up else 0.); return P
def nest(kind):
    """a bag of woven grass on a cord, 96 x 130 of 116 x 176, its cord at x 58 from the top; in its round door the mother: 'calls', with the little one 'home', and its other side, 'back', no door in it"""
    P = Pic(116, 176); cx = 58; H0 = 40; q = [(cx, H0 - 6), (cx + 13, H0 + 4), (cx + 26, H0 + 30), (cx + 42, H0 + 66), (cx + 46, H0 + 96), (cx + 30, H0 + 122), (cx, H0 + 129), (cx - 30, H0 + 122), (cx - 46, H0 + 96), (cx - 42, H0 + 66), (cx - 26, H0 + 30), (cx - 13, H0 + 4)]; r = np.random.default_rng(4 + (kind == 'back')); [P.lay(c, P.line([(cx + 1.4 * math.sin(y * .24), y) for y in np.linspace(-4, H0 + 6, 16)], w)) for c, w in ((INKC, 8.4), ((150, 116, 66), 5.4))]; [P.on((92, 66, 38), P.line([(cx - 3, y), (cx + 3, y - 4)], 1.1)) for y in range(2, H0 + 4, 6)]
    d = blob(P, q); jag = .7 * np.sin(np.arctan2(P.y - H0 - 74, P.x - cx) * 47) + .5 * np.sin(np.arctan2(P.y - H0 - 74, P.x - cx) * 83 + 1); d = d + jag; P.lay(INKC, A(d + 2.)); l = np.clip(-.5 * (P.x - cx) / 44 - .5 * (P.y - H0 - 70) / 60, -1, 1); P.lay(np.array((178, 140, 80.)) * (1.02 + .26 * l)[..., None], A(d)); m = A(d - .6)
    for i in range(150):   # (woven: strands that go round it, over and under)
        y = r.uniform(H0 + 2, H0 + 126); x = r.uniform(-42, 42); ln = r.uniform(14, 34); sg = 7 * (1 - (x / 46) ** 2) * (1 if i % 3 else -1); c = ((226, 190, 116), (126, 92, 50), (206, 166, 96), (104, 74, 42))[i % 4]; P.on(c, P.line(curve([(cx + x - ln / 2, y - sg * .3 + r.uniform(-4, 4)), (cx + x, y + sg * .5), (cx + x + ln / 2, y - sg * .3 + r.uniform(-4, 4))], 14), r.uniform(1.1, 2.)) * m * .72)
    for i in range(15): a = r.uniform(.2, 2.94); x, y = cx + 45 * math.cos(a), H0 + 82 + 46 * math.sin(a); P.lay((150, 114, 62), P.line(curve([(x, y), (x + 5 * math.cos(a) + r.uniform(-3, 3), y + 7), (x + r.uniform(-5, 5), y + r.uniform(11, 17))], 10), 1.3))
    if kind == 'back': return P
    hx, hy = cx, H0 + 78; o = ell(P, hx, hy, 28, 25); P.on((104, 74, 42), A(o + 5.6)); P.on((214, 174, 104), np.exp(-((o + 3.6) / 1.4) ** 2) * .9); [P.on((122, 88, 48), P.line([(hx + 28 * math.cos(a), hy + 25 * math.sin(a)), (hx + 33 * math.cos(a + .12), hy + 30 * math.sin(a + .12))], 1.6)) for a in np.linspace(0, 6.28, 26)]; P.on(INKC, A(o + .8)); P.on((38, 25, 24), A(o)); o_ = P.o.copy(); MA = np.array((96, 74, 66.))
    fluff(P, hx - 2, hy + 6, 21, MA, 9, .98); P.on(DOWN * .98, np.clip(ell(P, hx + 1, hy + 18, 13, 9) / 3, 0, 1)); s = 1; eye(P, hx + 5, hy - 1, 5., (.3, .8) if kind == 'calls' else (0, 0), glad=kind == 'home'); eye(P, hx - 9, hy - .4, 4.4, (.3, .8), glad=kind == 'home'); beak(P, hx - 1, hy + 8, 1, kind == 'calls', 1.05, -.5 if kind == 'calls' else -.2); [P.lay(INKC, P.line(curve([(hx + a - 4, hy - 8.6 + b), (hx + a, hy - 10.6), (hx + a + 4, hy - 8.6 - b)], 8), 1.7)) for a, b in ((5, -1.4), (-9, 1.4))] if kind == 'calls' else None
    if kind == 'home': fluff(P, hx + 15, hy + 14, 10.6, DOWN, 3); eye(P, hx + 12, hy + 12, 2.6, glad=True); eye(P, hx + 19, hy + 12, 2.6, glad=True); beak(P, hx + 14.6, hy + 16.4, 1, False, .5, -.3)
    inside = A(o)[..., None]; P.o = o_ * (1 - inside) + P.o * inside; P.on(INKC, np.exp(-((o + .2) / .8) ** 2)); return P
def lowwall():
    """20 wide, 135 high: one tall splinter of the black stone, from end to end without a line across it: nobody takes it for a ladder"""
    P = Pic(28, 142); x, y = P.x - 4, P.y - 5; n = noise(P, 5, 3); e = np.minimum(x + .5 * np.sin(y * .09), 20 - x + .5 * np.sin(y * .07 + 1)); top = 1.6 - .22 * np.abs(x - 11); d = np.minimum(np.minimum(e, y - top), 135.4 - y); P.lay(INKB, A(d + 1.7)); g = np.where(x < 12, 78., 54.); P.lay(np.array((1., .97, 1.08)) * (g * (1.12 - .003 * y + .05 * n))[..., None], A(d)); P.on((132, 126, 142), P.line([(16, 11), (16.4, 60), (15.6, 137)], 1.) * A(d) * .8); P.on((146, 140, 156), np.exp(-((y - top - 1.8) / 1.2) ** 2) * A(d) * .8); return P
def stone(w, h, seed, lit=1.):
    """a block of World 9's columns, flat on top, w x h, its top at y 6"""
    P = Pic(w + 8, h + 14); r = np.random.default_rng(seed); n = max(2, round(w / 26)); cx = np.linspace(4, w + 4, n + 1); cx[1:-1] += r.uniform(-4, 4, n - 1); nn = noise(P, 4, seed)
    for a, b in zip(cx[:-1], cx[1:]):
        m = a + (b - a) * r.uniform(.45, .6); lo = h + 6 + r.uniform(-3, 5); f = 1 - .3 * np.clip((P.y - 10) / h, 0, 1); P.lay(np.array((1., .97, 1.08)) * (72 * lit * f * (1 + .05 * nn))[..., None], P.poly([(a, 8), (m, 10), (m, lo + 1), (a, lo - 2)])); P.lay(np.array((1., .97, 1.08)) * (50 * lit * f * (1 + .05 * nn))[..., None], P.poly([(m, 10), (b, 8), (b, lo - 2), (m, lo + 1)])); P.lay(INKB, P.line([(a, 8), (a, lo - 2), (m, lo + 1), (b, lo - 2), (b, 8)], 1.6)); P.on((124, 119, 134), P.line([(m, 12), (m, lo - 2)], .9) * .45)
        for y in np.arange(12 + r.uniform(20, 60), h - 10, r.uniform(54, 90)): q = [(a, y), (m, y + 3.2), (b, y - .4)]; P.lay(INKB, P.line(q, 1.3)); P.on((130, 125, 140), P.line([(u, v + 1.5) for u, v in q], .8) * .5)
        q = [(a, 8), (a + 3, 5.2), (b - 3, 5.2), (b, 8), (m, 11)]; P.lay(np.array((114, 110, 123.)) * lit, P.poly(q)); P.lay(INKB, P.line(q + q[:1], 1.5))
    P.lay(INKB, P.line([(4, 5.6), (w + 4, 5.6)], 1.5)); return P
def treetops():
    """far off, small, in the morning's haze: the crowns he has practiced over"""
    P = Pic(290, 100); r = np.random.default_rng(6)
    for cx, cy, q, k in ((46, 58, 38, .92), (104, 44, 44, 1.), (166, 58, 38, .95), (228, 46, 42, 1.02)):
        [P.lay(c, P.line([(cx, cy + 10), (cx + 2, 104)], w)) for c, w in (((74, 66, 66), 9), ((128, 104, 92), 6))]; L = [(cx + q * a, cy + q * b, q * s) for a, b, s in ((-.55, .12, .50), (.55, .12, .50), (-.24, -.22, .56), (.28, -.24, .54), (0, .18, .60))]; D = np.stack([rr - np.hypot(P.x - x, (P.y - y) * 1.12) + .7 * np.sin(np.arctan2(P.y - y, P.x - x) * 11 + x) for x, y, rr in L]); d = D.max(0); i = D.argmax(0); ly = np.array([l[1] for l in L])[i]; lr = np.array([l[2] for l in L])[i]; P.lay((66, 86, 78), A(d + 1.6)); P.lay(np.array((134, 164, 124.)) * k * (1.02 - .24 * np.clip((P.y - ly) / lr, -1, 1))[..., None], A(d)); s2 = np.sort(D, 0); P.on((92, 120, 98), np.exp(-((s2[-1] - s2[-2]) / 1.2) ** 2) * A(d) * .7 * (s2[-2] > -2))
    fade = np.clip((98 - P.y) / 22, 0, 1); P.o[..., 3] *= fade; P.on((214, 196, 190), np.ones(P.x.shape) * .22); return P
MAKE = {'breathe': breathe, 'fire': fire, 'fire-foot': foot, 'ledge': ledge, 'prints': prints, 'plume': plume, **{'chick-' + k: (lambda k=k: chick(k)) for k in ('calls', 'rush', 'flap-0', 'flap-1')}, **{'nest-' + k: (lambda k=k: nest(k)) for k in ('calls', 'home', 'back')}, 'lowwall': lowwall, 'balcony': lambda: stone(296, 60, 5), 'step-low': lambda: stone(60, 45, 7), 'step-high': lambda: stone(140, 90, 9), 'pillar': lambda: stone(60, 760, 11, .86), 'treetops': treetops}
if __name__ == '__main__':
    only = _a[3].split(',') if len(_a) > 3 else None; L = Image.new('RGB', (1900, 2400), (86, 80, 98)); x = y = row = 0
    for n, f in MAKE.items():
        if only and not any(n.startswith(q) for q in only): continue
        i = f().small(); i.save(f'{out}/crust-{n}.png')
        if i.height > 700 and n == 'pillar': i = i.crop((0, 0, i.width, 560))
        if x + i.width > 1900: x, y, row = 0, y + row + 14, 0
        L.paste(i, (x, y), i); x += i.width + 20; row = max(row, i.height)
    L.crop((0, 0, 1900, y + row)).save(out + '/more.png')
