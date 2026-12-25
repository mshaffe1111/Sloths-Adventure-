"""8-9's OLD ONE (ART-W6, 12-25), $0, nothing generated: a slow, kind, very old beetle. He is the game's own painted beetle (w6to10/creatures/beetle, his walk), his colours gone to dusty slate, moss with two small
flowers grown on his shell, heavy lids, white brows; his face from the front (for the small door and for the edge of the picture); his wing; and the warm wooden room behind the small door.
   python3 elder.py <repo> <out>      3 dots a px of the world. Sheet, table and look in <out>"""
import sys, os, json, math; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w9-pepper'))
from wood import *
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w8-moth')); from nightwood import Sub
B = repo + '/src/assets/w6to10/creatures/beetle'; J = json.load(open(B + '.json')); SH = [np.asarray(Image.open(f'{B}-anim-{i}.webp').convert('RGBA')).astype(np.float32) for i in (0, 1)]
W, H, GX, GY = 134, 84, 54, 76; U = .305   # (a cell of the world's px; where his middle stands on the road; world px for one of the sheet's)
WALK = [f'walk_{i:02d}' for i in range(1, 25, 2)]; WHITE = np.array((226, 230, 236.)); INK8 = np.array((22, 24, 38.)); done = {}
def cell(n):
    f = J['frames'][n]; a = SH[f['s']][f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']].copy(); al = a[..., 3] > 128; hole = nd.binary_fill_holes(al) & ~al; hole[int(f['h'] * .52):] = False; hole = nd.binary_dilation(hole, iterations=3) & nd.binary_fill_holes(al); hole[int(f['h'] * .52):] = False
    if hole.any(): a[..., :3] = np.where(hole[..., None], cv2.inpaint(a[..., :3].astype(np.uint8), hole.astype(np.uint8), 7, cv2.INPAINT_TELEA), a[..., :3]); a[..., 3] = np.where(hole, 255, a[..., 3])   # (his old sheet has a hole in the shine on his head)
    a[..., :3] *= a[..., 3:] / 255; Z = K * 3; M = np.float32([[U * Z, 0, (GX - f['ax'] * U) * Z], [0, U * Z, (GY - f['ay'] * U) * Z]]); q = cv2.warpAffine(a, M, (W * Z, H * Z), flags=cv2.INTER_CUBIC); q[..., :3] = np.clip(q[..., :3] / np.maximum(q[..., 3:] / 255, .02), 0, 255); return np.clip(q, 0, 255)
def near(P, x, y, r): Z = P.Z; return Sub(P, max(0, int((x - r) * Z)), max(0, int((y - r) * Z)), min(P.x.shape[1], int((x + r) * Z)), min(P.x.shape[0], int((y + r) * Z)))   # (a small window: a blade costs a blade)
def tuft(P, x, y, n, long, seed, wide=6.):
    P = near(P, x, y, long + wide * 2 + 3)
    rng = np.random.default_rng(seed)
    for i in range(n):
        l = long * rng.uniform(.5, 1.1); t = rng.normal(0, .5); bx = x + rng.normal(0, wide * .5); by = y + rng.uniform(-.4, 1.4); tone = rng.uniform(.62, 1.12) * (.7 + .4 * i / n); q = [(bx - .75, by), (bx + math.sin(t) * l * .5 - .5, by - l * .55), (bx + math.sin(t) * l, by - l), (bx + math.sin(t) * l * .5 + .6, by - l * .5), (bx + .75, by)]; P.lay(INK8, P.line(q, .8) * .8); P.lay(np.array((124, 146, 112)) * tone, P.poly(q))
def flower(P, x, y, r):
    P = near(P, x, y, r * 2)
    for a in np.linspace(.3, 6.58, 6)[:-1]: h = np.hypot((P.x - x - r * .62 * math.cos(a)) / (r * .52), (P.y - y - r * .62 * math.sin(a)) / (r * .52)); P.lay(INK8, np.clip((1.25 - h) * 5, 0, 1)); P.lay((236, 236, 244), np.clip((1 - h) * 6, 0, 1))
    P.lay((226, 190, 110), np.clip((1 - np.hypot(P.x - x, P.y - y) / (r * .34)) * 6, 0, 1))
def brow(P, x, y, l, turn, seed):
    P = near(P, x, y, l * 1.6)
    rng = np.random.default_rng(seed)
    for i in range(9): u = i / 8; bx, by = x + (u - .5) * l * math.cos(turn), y + (u - .5) * l * math.sin(turn); a = turn - .55 - .9 * u + rng.normal(0, .15); m = l * .42 * rng.uniform(.8, 1.15); q = [(bx - .7, by + .5), (bx + m * math.cos(a), by + m * math.sin(a)), (bx + 1.1, by + .4)]; P.lay(INK8, P.line(q, .9) * .7); P.lay(WHITE * rng.uniform(.86, 1.02), P.poly(q))
def eye(P, x, y, r, open_, tilt=-.12):
    P = near(P, x, y, r * 2)
    h = np.hypot(P.x - x, P.y - y); P.lay(INK8, np.clip((r + .8 - h) * 3, 0, 1)); P.on((238, 226, 190), np.clip((r - h) * 3, 0, 1)); lid = y - r + 2 * r * (1 - open_); P.on((40, 30, 32), np.clip((r * .40 - np.hypot(P.x - x - r * .18, P.y - y - r * .42)) * 3, 0, 1) * (h < r)); P.on((255, 255, 250), np.exp(-(((P.x - x - r * .02) ** 2 + (P.y - y - r * .30) ** 2) / (r * .13) ** 2)) * (open_ > .3))
    up = (P.y < lid + tilt * (P.x - x)) * 1.; P.on(np.array((104, 114, 136.)) * np.clip(1.15 - (P.y - y + r)[..., None] / (r * 4), .8, 1.15), np.clip((r - h) * 3, 0, 1) * nd.gaussian_filter(up, 1.)); P.lay(INK8, P.line([(x + t, lid + tilt * t) for t in np.linspace(-math.sqrt(max(0, r * r - (lid - y) ** 2)), math.sqrt(max(0, r * r - (lid - y) ** 2)), 9)], 1.25) if open_ > 0 else 0 * h)
    P.lay(INK8, P.line([(x + r * 1.02 * math.cos(t), y + r * 1.32 * math.sin(t)) for t in np.linspace(.5, 2.4, 10)], .7) * .6)   # (the fold under it)
def old(q):
    """his colours: the amber shell to dusty slate with a rest of brown in it, his black head to gray"""
    c = q[..., :3]; amber = np.clip((c[..., 0] - c[..., 2] - 30) / 50, 0, 1); amber = nd.gaussian_filter(amber, 2)[..., None]; v = c @ np.array((.35, .5, .15)); shell = np.interp(v, (0, 40, 110, 190, 255), (14, 46, 104, 158, 204))[..., None] * np.array((.92, .93, 1.0)); shell = shell * .86 + c * .14; head = np.interp(v, (0, 20, 60, 130, 255), (22, 60, 116, 168, 222))[..., None] * np.array((.90, .97, 1.10)); return np.clip(shell * amber + head * (1 - amber), 0, 255), amber[..., 0] > .5
if __name__ == '__main__':
    for i, n in enumerate(WALK):
        q = cell(n); P = Pic(W, H); raw = q[..., :3].copy(); c, shell = old(q); P.lay(c, q[..., 3] / 255); shell &= q[..., 3] > 128; ys, xs = np.where(shell); x0, x1 = np.percentile(xs, [1, 99]) / P.Z; col = lambda x: (np.where(shell[:, int(min(max(x, x0 + 1), x1 - 1) * P.Z)])[0].min()) / P.Z
        # scratches of age along the shell, moss on its back, thick in the middle
        for a, b, l in ((.22, 11, 9), (.44, 15, 12), (.63, 9, 8), (.35, 22, 7)): x = x0 + (x1 - x0) * a; P.on(np.array((196, 204, 220.)), P.line([(x + t, col(x) + b + t * .18) for t in np.linspace(0, l, 6)], .55) * .55 * shell)
        cap = [(x0 + (x1 - x0) * u, col(x0 + (x1 - x0) * u)) for u in np.linspace(.17, .80, 20)]; under = [(x, y + 5.5 + 2.6 * math.sin(k * 1.9) + 4.5 * math.sin(math.pi * k / 19)) for k, (x, y) in enumerate(cap)]; m = P.poly(cap + under[::-1], 1.5); P.lay(INK8, P.line(under, 1.6) * .75); P.lay(np.array((92, 112, 90)) * (1 + .12 * np.sin(P.x * 2.1) * np.sin(P.y * 2.7))[..., None], m)
        for k, (x, y) in enumerate(cap): tuft(P, x, y + 3.2 + 3.5 * math.sin(math.pi * k / 19), 9, 2.9, 50 + k); 
        for k, (x, y) in enumerate(cap[1:-1]): tuft(P, x, y + 1.2, 9, 3.0 + .5 * (k % 3), 90 + k)
        flower(P, cap[6][0], cap[6][1] - 1.6, 3.4); flower(P, cap[12][0], cap[12][1] - .4, 2.7)
        # his eye: found by its pale ring, painted new with a heavy lid
        X = P.x; pale = (raw.min(-1) > 135) & (raw[..., 0] - raw[..., 2] > 8) & (raw[..., 0] - raw[..., 2] < 95) & (X > x1 - 2) & (q[..., 3] > 128); pale = nd.binary_opening(pale, iterations=2); lb, nn = nd.label(nd.binary_dilation(pale, iterations=6))
        if nn: s_ = nd.sum(pale, lb, range(1, nn + 1)); k = 1 + int(np.argmax(s_)); yy, xx = np.where((lb == k)); ex, ey = xx.mean() / P.Z, yy.mean() / P.Z
        done[f'walk{i}'] = (P, (ex, ey))
    # (where the head goes, the eye goes: smoothed round the walk, for a blink hides it in some)
    E_ = np.array([e for _, e in done.values()]); med = np.median(E_, 0); E_ = np.where(np.hypot(*(E_ - med).T)[:, None] > 5, med, E_); E_ = nd.gaussian_filter1d(E_, .8, axis=0, mode='wrap'); names = list(done)
    for n, (ex, ey) in zip(names, E_): P = done[n][0]; eye(P, ex, ey, 4.6, .42); brow(P, ex + .4, ey - 5.6, 11, -.12, 7); P.lay(INK8, P.line([(ex + 1.5 + t, ey + 9.6 + 1.6 * math.sin(math.pi * t / 7)) for t in np.linspace(0, 7, 8)], 1.0) * .9); done[n] = P
    # his face from the front, 96 x 84, its middle at 48, 48: THE SAME HEAD as on the road (a round blue ball with a mouth was somebody else: the lead, 12-25): behind it his brown shell with the moss and the two
    # flowers, before it the dark shining plate, under that the small head with the blunt horn, the lids and the white brows. No mouth
    P = Pic(96, 84); X, Y = P.x - 48, P.y - 48; dome = lambda rx, up, cy, low: [(48 + rx * math.cos(t), cy - (up if math.sin(t) > 0 else low) * abs(math.sin(t)) ** .92 * (1 if math.sin(t) > 0 else -1)) for t in np.linspace(0, 2 * math.pi, 60)]
    sh = dome(37, 31, 44, 14); m = P.poly(sh); r = np.hypot((X + 12) / 40, (Y + 22) / 30); P.lay(INK8, P.line(sh, 2.6)); P.lay(np.array((122, 108, 104.)) * (1.22 - .62 * np.clip(r - .15, 0, 1.2))[..., None], m); P.on(INK8, P.line([(48, 12), (48, 34)], 1.) * m * .8)
    for x0_, y0_, x1_, y1_ in ((22, 30, 30, 20), (68, 19, 76, 31), (33, 24, 38, 17)): P.on((196, 190, 192), P.line([(x0_, y0_), ((x0_ + x1_) / 2 + 1, (y0_ + y1_) / 2), (x1_, y1_)], .8) * .5 * m)
    for k, x in enumerate(np.linspace(23, 73, 17)): y = 44 - 31 * math.sqrt(max(0, 1 - ((x - 48) / 37) ** 2)) ** .92; tuft(P, x, y + 5.5 + 1.5 * math.sin(k * 1.7), 9, 3.4, 300 + k, 5); tuft(P, x, y + 2.6, 9, 3.8, 200 + k, 5)
    flower(P, 38, 15.6, 4.0); flower(P, 60, 16.2, 3.3)
    # the plate: dark and shining, wide, its lower edge a bow over his eyes, a pale rim along it as on the road
    pl = [(48 + 34 * math.cos(t), 50 - 25 * math.sin(t) ** .85) for t in np.linspace(.0001, math.pi - .0001, 40)] + [(48 + 34 * math.cos(t), 50 + 9 * math.sin(math.pi * (1 + math.cos(t)) / 2) ** 1. * -.35 + 6 * abs(math.cos(t)) ** 2) for t in np.linspace(math.pi, 0, 40)]; m = P.poly(pl); P.lay(INK8, P.line(pl + pl[:1], 2.4)); P.lay(np.array((58, 64, 78.)) * (1.30 - .55 * np.clip((Y + 24) / 34, 0, 1) - .22 * np.clip(X / 34, -.5, 1))[..., None], m); P.on((150, 166, 192), np.exp(-(((X + 11) / 9.5) ** 2 + ((Y + 14) / 4.2) ** 2)) * .62 * m); P.on((116, 130, 154), np.exp(-(((X - 15) / 5) ** 2 + ((Y + 12) / 2.6) ** 2)) * .4 * m); P.on((136, 148, 170), P.line([(x, y - 1.8) for x, y in pl[41:79]], 1.0) * .75 * m)
    # the head under it, and its horn
    hd = [(48 + 25 * math.cos(t) * (1 - .10 * max(0, math.sin(t))), 54 + 20 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 50)]; m = P.poly(hd) * (P.y > 48); plate = P.o.copy(); P.lay(INK8, P.line(hd, 2.4) * (P.y > 47)); P.lay(np.array((66, 72, 88.)) * (1.16 - .40 * np.clip((Y - 2) / 26, 0, 1))[..., None], m)
    a_ = P.poly(pl)[..., None]; P.o[..., :3] = P.o[..., :3] * (1 - a_) + plate[..., :3] * a_
    for s in (-1, 1): eye(P, 48 + s * 14.5, 59, 7.4, .44, s * .16); brow(P, 48 + s * 15.5, 50.2, 15, s * .30, 5 + s)
    hn = [(43.4, 74), (44.6, 64), (45.6, 56.5), (48, 52.4), (50.4, 56.5), (51.4, 64), (52.6, 74), (48, 76.5)]; hn = [tuple(q) for q in smooth(hn, 40)]; P.lay(INK8, P.line(hn + hn[:1], 2.2)); P.lay(np.array((84, 92, 112.)) * (1.22 - .5 * np.clip((X + 3) / 7, 0, 1))[..., None], P.poly(hn)); P.on((176, 188, 208), P.line([(46.4, 70), (47, 60), (48, 55.4)], 1.1) * .7)
    done['face'] = P
    # a wing, 76 x 34, its root at 4, 28
    P = Pic(76, 34); t = np.linspace(0, 1, 30); a_ = [(4 + 68 * u, 28 - 25 * math.sin(math.pi * u ** .72) ** .8) for u in t]; b_ = [(4 + 68 * u, 28 - 7 * math.sin(math.pi * u)) for u in t]; m = P.poly(a_ + b_[::-1]); P.lay((206, 218, 240), m * .50); P.on((250, 252, 255), P.poly(a_ + [(x, y + 3) for x, y in a_[::-1]]) * m * .7)
    for v_ in (.25, .5, .75): P.lay((96, 108, 140), P.line([(x0_ + (x1_ - x0_) * v_, y0_ + (y1_ - y0_) * v_) for (x0_, y0_), (x1_, y1_) in zip(a_, b_)][2:-2], .7) * .8)
    P.lay(INK8, P.line(a_ + b_[::-1] + a_[:1], 1.2) * .85); done['wing'] = P
    # the room behind the small door, 56 x 74 (its sill at y 74, the arch's middle at 28, 28): boards round a warm little room, a lamp, a shelf with cups, a rug: somebody lives here
    P = Pic(56, 74); X, Y = P.x, P.y; arch = np.clip((27.6 - np.where(Y < 28, np.hypot(X - 28, Y - 28), np.abs(X - 28))) * 3, 0, 1); lamp = np.exp(-(np.hypot(X - 28, (Y - 19) * .9) / 27) ** 2); wall = np.array((166, 104, 58.)) * (.58 + .75 * lamp)[..., None]; P.lay(wall, arch)
    for i, x in enumerate((6, 14.5, 22.5, 33.5, 41.5, 50)): P.on((92, 50, 30), P.line([(x + (x - 28) * .05, 0), (x, 30), (x + (x - 28) * .10, 60)], .9) * arch * .75); P.on((232, 170, 104), P.line([(x + 1.2, 6), (x + 1.2, 56)], .6) * arch * .45 * lamp)
    for x, y, r_ in ((10.5, 33, 1.7), (45.5, 21, 1.5), (18, 48, 1.3)): h = np.hypot((X - x) / 1., (Y - y) / 1.5); P.on((96, 54, 32), np.clip((r_ - h) * 3, 0, 1) * arch * .8)
    fl = P.poly([(-2, 76), (-2, 66), (8, 57.5), (48, 57.5), (58, 66), (58, 76)]); P.lay(np.array((150, 88, 48.)) * (1.25 - (Y - 56)[..., None] / 40), fl * arch); [P.on((90, 48, 28), P.line([(28 + d * .52, 57.5), (28 + d * 1.25, 76)], .8) * fl * arch * .7) for d in (-34, -20, -7, 7, 20, 34)]; P.on((78, 42, 28), P.line([(8, 57.5), (48, 57.5)], 1.1) * arch)
    h = np.hypot((X - 28) / 17, (Y - 66) / 4.6); P.lay((86, 40, 44), np.clip((1.08 - h) * 14, 0, 1) * arch); P.lay((188, 84, 72), np.clip((1 - h) * 14, 0, 1) * arch); P.on((240, 196, 132), np.clip(1 - np.abs(h - .70) * 9, 0, 1) * arch)
    P.lay((84, 46, 28), P.poly([(35, 40), (54, 40), (54, 42.6), (35, 42.6)]) * arch); [(P.lay((70, 40, 32), np.clip((1.22 - np.maximum(np.abs(X - x) / 2.7, np.abs(Y - 37.4) / 2.7)) * 6, 0, 1) * arch), P.lay(c, np.clip((1 - np.maximum(np.abs(X - x) / 2.7, np.abs(Y - 37.4) / 2.7)) * 6, 0, 1) * arch)) for x, c in ((39.5, (222, 206, 176)), (46.5, (156, 178, 172)))]
    P.lay((62, 36, 26), P.line([(28, 0), (28, 12)], 1.2) * arch); glow = np.hypot(X - 28, (Y - 18.6) * .9); P.on((255, 226, 150), np.exp(-(glow / 13) ** 2) * .85 * arch); P.lay((74, 42, 28), P.poly([(23, 13.5), (28, 10), (33, 13.5), (32.4, 24), (23.6, 24)]) * arch); P.lay((255, 232, 158), P.poly([(24.6, 14.6), (31.4, 14.6), (31, 22.6), (25, 22.6)]) * arch); P.on((255, 252, 230), np.exp(-(((X - 28) / 1.8) ** 2 + ((Y - 19) / 2.6) ** 2)))
    P.on((60, 28, 24), arch * np.clip((np.where(Y < 28, np.hypot(X - 28, Y - 28), np.abs(X - 28)) - 20) / 8, 0, 1) * .42); done['room'] = P
    x = y = row = 0; WD = 1420; o = Image.new('RGBA', (WD, 1600)); box = {}
    for n, P in done.items():
        i = P.small(); 
        if x + i.width > WD: x, y, row = 0, y + row + 4, 0
        o.paste(i, (x, y)); box[n] = [x, y, i.width, i.height]; x += i.width + 4; row = max(row, i.height)
    o = o.crop((0, 0, WD, y + row)); o.save(out + '/elder.webp', quality=88, method=6); print(o.size, os.path.getsize(out + '/elder.webp')); json.dump(box, open(out + '/box.json', 'w')); b = Image.new('RGB', o.size, (84, 94, 136)); b.paste(o, (0, 0), o); b.save(out + '/_look.png')
