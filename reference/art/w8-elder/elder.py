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
    # his face from the front, 96 x 84, its middle at 48, 48: round, two heavy lids, white brows, a small kind mouth, two feelers
    P = Pic(96, 84); X, Y = P.x - 48, P.y - 48
    for s in (-1, 1): q = [(48 + s * 12, 27), (48 + s * 21, 11), (48 + s * 34, 9), (48 + s * 38, 14)]; q = smooth(q, 30); P.lay(INK8, P.line(q, 4.2)); P.lay((92, 102, 124), P.line(q, 2.2)); P.lay(INK8, np.clip((3.4 - np.hypot(P.x - 48 - s * 38, P.y - 14.4)) * 3, 0, 1)); P.lay((132, 144, 166), np.clip((2.3 - np.hypot(P.x - 48 - s * 38, P.y - 14.4)) * 3, 0, 1))
    r = np.hypot(X / 34, Y / 27); P.lay(INK8, np.clip((1.045 - r) * 40, 0, 1)); P.lay(np.array((82, 92, 114.)) * (1.24 - .34 * np.clip((X * .5 + Y) / 34, -1, 1))[..., None], np.clip((1 - r) * 40, 0, 1)); P.on((198, 208, 226), np.exp(-(((X + 13) / 11) ** 2 + ((Y + 18) / 4.) ** 2)) * .55); P.on((84, 94, 118), np.clip((1 - np.hypot(X / 34, Y / 27)) * 9, 0, 1) * 0)
    for s in (-1, 1): eye(P, 48 + s * 13.5, 50, 8.8, .44, s * .16); brow(P, 48 + s * 15, 38.5, 17, s * .30, 5 + s); P.on((226, 150, 140), np.exp(-(((X - s * 23) / 5) ** 2 + ((Y - 13) / 3.2) ** 2)) * .35)
    P.lay(INK8, P.line([(48 + t, 63.5 + 2.6 * math.cos(t / 9 * math.pi / 2)) for t in np.linspace(-8, 8, 14)], 1.6)); 
    for k, x in enumerate(np.linspace(34, 62, 11)): tuft(P, x, 48 - 26.4 * math.sqrt(max(0, 1 - ((x - 48) / 34) ** 2)) + 2.6, 7, 6, 200 + k, 5)
    flower(P, 57, 21.5, 3.6); done['face'] = P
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
