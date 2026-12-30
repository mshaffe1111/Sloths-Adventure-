"""9-9's WALL (ART-W6, 12-29; PAINT.md 22), $0: the far strips w9hoard-far, -sky (and -mid, -near, empty): a hall cut into the mountain's black columns, and shelves over shelves of ordinary things somebody has kept: jars, boxes,
books, baskets, bottles, a chest, stacked chairs; a lamp here and there. Quiet and dim, so that three small things on the floor are found at once; and nothing in it is round like a lid, leans like a stick or bends like a sock, and
there is no cup, not one.   python3 wall.py <out of things.py, room.py> <repo or tree> [picture to look at]"""
import sys; F_ = sys.argv; sys.argv = [F_[0], F_[1]]; from things import *; repo = F_[2]
W, H, JOIN = 2159, 513, 513 - 65; T = JOIN + 1302; r = np.random.default_rng(17); yy, xx = np.mgrid[0:T, 0:W].astype(np.float32)
wrap = lambda a, q: (lambda b: cv2.GaussianBlur(b, (0, 0), q)[:, W:2 * W])(np.concatenate([a, a, a], 1))
# --- the wall: long columns, each a little before or behind the next, worn smooth where somebody passes
C = np.zeros((T, W, 3), np.float32); x = 0.; e = [0.]
while W - e[-1] > 150: e.append(e[-1] + r.uniform(52, 104))
e.append(float(W)); base = np.array((66, 52, 60.), np.float32)
for a, b in zip(e, e[1:]):
    m = (xx >= a) & (xx < b); u = (xx - a) / (b - a); g = r.uniform(.84, 1.12); f = np.where(u < .3, 1.20, np.where(u < .74, 1., .76)); k = f * g * (1 - .5 * np.exp(-((u * (b - a)) / 3.2) ** 2) - .5 * np.exp(-(((1 - u) * (b - a)) / 3.2) ** 2))
    for y in np.cumsum(r.uniform(130, 420, 9)): y -= 60; s = np.where(u < .3, u / .3, np.where(u < .74, 1, (1 - u) / .26)) * 13; k = k * (1 - .34 * np.exp(-((yy - y - s) / 2.6) ** 2)) + .05 * np.exp(-((yy - y - s - 6) / 4) ** 2)
    C = np.where(m[..., None], base * k[..., None], C)
n = wrap(r.normal(0, 1, (T, W)).astype(np.float32), 9); n /= n.std(); C *= (1 + .05 * n)[..., None]
O = Image.fromarray(np.clip(C, 0, 255).astype(np.uint8)).convert('RGBA'); L = Image.new('RGBA', (W, T), (0, 0, 0, 0)); LAMPS = []
def put(im, x, y, k=1.):
    """a picture, its foot's middle at x, y (the strip meets itself)"""
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS); x = round(x - im.width / 2); y = round(y - im.height)
    for d in (-W, 0, W):
        if x + d < W and x + d + im.width > 0: L.alpha_composite(im.crop((max(0, -(x + d)), max(0, -y), im.width, im.height)), (max(0, x + d), max(0, y)))
def pic(s): i = Image.fromarray(np.dstack([np.clip(s.c, 0, 255) * s.a[..., None], s.a * 255]).round().astype(np.uint8), 'RGBa').resize((s.w * 3, s.h * 3), Image.BOX).convert('RGBA'); return i.crop(i.getbbox())
TINT = [col(120, 142, 128), col(150, 104, 78), col(108, 118, 146), col(164, 138, 92), col(134, 92, 104), col(98, 126, 132)]
def jar(j):
    q = np.random.default_rng(100 + j); w, h = q.uniform(9, 14), q.uniform(26, 44); s = P(44, 64, 22, 58); c = TINT[j % 6]; d = s.fill(s.poly([(-w * .6, 0), (-w, -h * .2), (-w, -h * .66), (-w * .56, -h * .84), (-w * .56, -h * .94), (w * .56, -h * .94), (w * .56, -h * .84), (w, -h * .66), (w, -h * .2), (w * .6, 0)], 1), c, bevel=4); s.fill(s.box(-w * .72, -h * 1.04, w * .72, -h * .9, 2), WOOD if j % 2 else c * 1.2, bevel=2)
    if j % 3 == 0: s.fill(s.box(-w * .62, -h * .56, w * .62, -h * .3, 1), CREAM, ink=1., bevel=1); s.stroke([(-w * .36, -h * .43), (w * .36, -h * .43)], 1., a=.5)
    elif j % 3 == 1: s.lay(c * .6, np.clip(2.6 - np.abs(s.y + h * .5 + 1.5 * np.sin(s.x)), 0, 1) * np.clip(d, 0, 1))
    return pic(s)
def books(j):
    q = np.random.default_rng(200 + j); s = P(90, 54, 4, 48); x = 0
    for _ in range(int(q.integers(5, 10))): w, h = q.uniform(5, 10), q.uniform(24, 38); s.fill(s.box(x, -h, x + w, 0, 1.2), TINT[int(q.integers(6))] * q.uniform(.8, 1.1), bevel=2, ink=1.5); s.lay(col(216, 190, 130), np.clip(1 - np.abs(s.y + h * .76), 0, 1) * (s.x > x + 1.4) * (s.x < x + w - 1.4) * .8); x += w + 1.4
    return pic(s)
def box(j): q = np.random.default_rng(300 + j); w, h = q.uniform(26, 48), q.uniform(18, 32); s = P(62, 46, 31, 40); g = .9 * np.sin(s.y * 1.2 + 1.2 * np.sin(s.x * .1 + j)) + .4 * s.noise(.7, qx=5); d = s.fill(s.box(-w / 2, -h, w / 2, 0, 1.6), WOOD * q.uniform(.7, 1.05), bevel=3, grain=g); [s.stroke([(-w / 2, y), (w / 2, y)], 1., a=.6, inside=d) for y in (-h * .34, -h * .67)]; [s.fill(s.box(x - 2.4, -h - .6, x + 2.4, .4, 1), IRON * .7, bevel=1.4, ink=1.1) for x in (-w * .36, w * .36)] if j % 2 else s.stroke([(-w / 2, -h * .67), (w / 2, -h * .34)], 1., a=.4, inside=d); return pic(s)
def basket(j):
    s = P(60, 50, 30, 44); d = s.fill(s.poly([(-16, 0), (-21, -22), (21, -22), (16, 0)]), col(176, 134, 84), bevel=4); t = (np.sin(s.x * 1.5 + math.pi * np.floor(s.y / 3.4)) > 0); s.lay(col(110, 74, 46), np.clip(d - .6, 0, 1) * t * .4); s.fill(s.box(-23, -26, 23, -20, 2.6), col(196, 152, 98), bevel=2.4); [s.fill(s.disc(x, -29, 6.4), c, bevel=3, ink=1.5) for x, c in ((-10, TINT[4]), (2, TINT[3]), (12, TINT[0]))]; s.fill(s.box(-23, -26, 23, -20, 2.6), col(196, 152, 98), bevel=2.4); return pic(s)
def bottle(j): q = np.random.default_rng(500 + j); h = q.uniform(36, 50); w = q.uniform(5.6, 8); s = P(30, 62, 15, 56); s.fill(s.poly([(-w, 0), (-w, -h * .56), (-2.6, -h * .74), (-2.6, -h), (2.6, -h), (2.6, -h * .74), (w, -h * .56), (w, 0)]), TINT[(j * 2 + 1) % 6] * .95, bevel=3); s.fill(s.box(-3.4, -h - 4, 3.4, -h + 1, 1), col(190, 150, 100), bevel=1, ink=1.2); s.lay(col(255, 255, 255), np.clip(1 - np.abs(s.x + w * .5) / 1.2, 0, 1) * (s.y < -4) * (s.y > -h * .5) * .4); return pic(s)
def frame(j): q = np.random.default_rng(600 + j); w, h = q.uniform(30, 44), q.uniform(36, 50); s = P(56, 62, 28, 57); d = s.fill(s.box(-w / 2, -h, w / 2, 0, 1.4), WOOD * 1.1, bevel=3); i = s.box(-w / 2 + 5, -h + 5, w / 2 - 5, -5, 1); s.lay(INK, np.clip(i + 1, 0, 1)); s.lay(col(196, 150, 116) if j % 2 else col(120, 140, 150), np.clip(i, 0, 1)); hill = s.y + h * .42 + 4 * np.sin(s.x * .2 + j); s.lay(col(110, 84, 92), np.clip(i, 0, 1) * np.clip(hill, 0, 1)); return pic(s)
def crop910(x0, y0, x1, y1): k = 2048 / 1900; return Image.open(repo + '/src/assets/bosses/boss-910.webp').convert('RGBA').crop([round(v * k) for v in (x0, y0, x1, y1)])
def bracket(x, y): s = P(20, 30, 10, 2); s.fill(s.poly([(-4, 0), (4, 0), (4, 5), (-1, 24), (-4, 24)]), WOOD * .7, bevel=2); put(pic(s), x, y + 72, .9)
CHEST = crop910(1072, 0, 1262, 122); CHEST = CHEST.crop(CHEST.getbbox()); CHAIR, BIG = Image.open(out + '/ho-chair.png'), Image.open(out + '/ho-big.png'); LAMP = Image.open(out + '/ho-lamp.png')
def shelf(x0, x1, y):
    w = x1 - x0; s = P(round(w / 3) + 8, 20, 4, 6); g = .9 * np.sin(s.y * 1.3 + 1.4 * np.sin(s.x * .04 + y)) + .4 * s.noise(.7, qx=9); s.fill(s.box(0, 0, w / 3, 8, 1.4), WOOD * .92, bevel=2.4, grain=g); put(pic(s), (x0 + x1) / 2, y + 26)
    for x in (x0 + 34, x1 - 34): bracket(x, y + 14)
    x = x0 + 26
    while x < x1 - 40:
        k = int(r.integers(0, 9)); j = int(r.integers(0, 60)); im = (jar, jar, jar, books, box, bottle, basket, frame, books)[k](j); q = r.uniform(.72, .96); w_ = im.width * q
        if x + w_ > x1 - 14: x += 24; continue
        put(im, x + w_ / 2, y + 2, q); x += w_ + r.uniform(6, 26) + (r.random() < .16) * r.uniform(40, 90)
# (three bays of shelves, between them bare wall with a lamp; what is too large for a shelf stands on the lowest)
for bay, (a, b) in enumerate(((60, 640), (820, 1290), (1470, 2050))):
    for i, y in enumerate((250, 440, 640, 850, 1070, 1300)):
        d = r.uniform(-14, 14); shelf(a + r.uniform(-30, 40), b + r.uniform(-40, 30), y + d)
for x, y, i, k in ((730, 1560, BIG, .72), (1378, 1545, CHAIR, 1.1), (1372, 1440, CHAIR, 1.05), (2108, 1560, BIG, .66), (250, 1570, CHEST, 1.5), (1020, 1570, CHEST, 1.25)): put(i.transpose(Image.FLIP_LEFT_RIGHT) if x in (1372, 2108) else i, x, y, k)
for j, x in enumerate((400, 500, 580, 1180, 1250, 1560, 1690, 1800, 1930)): put((box, jar, basket)[j % 3](j + 7), x, 1572, 1.25)
def arm():
    """what a lamp hangs from: a plate nailed to the wall, an iron arm with its stay, three links (its end, where the lamp's hook goes in, is 26 right of the plate and 24 under it)"""
    s = P(60, 56, 14, 16); I_ = IRON * .92; s.fill(s.line([(2, 15), (12, 11), (21, 2)], 2.8), I_, bevel=1.2, ink=1.6); s.fill(s.box(0, -2.4, 29, 2.2, 1.6), I_, bevel=1.6, ink=1.7); s.fill(s.disc(29, -.2, 3.4), I_, bevel=1.4, ink=1.6); s.fill(s.box(-6, -12, 4, 20, 2.4), I_, bevel=2, ink=1.7); [s.lay(col(214, 222, 228), s.disc(-1, y, 1.6) * 2) for y in (-7, 15)]
    for k, y in enumerate((7, 14, 21)): (lambda d: s.fill(1.5 - np.abs(d - 1.5), I_, bevel=1, ink=1.3))(s.disc(26, y, 2.6 if k % 2 else 3.6, 5.)); 
    return s
def hang(x, y):
    """a lamp on its arm, its hook at x, y: on bare wall, before no book and no chair (the lead, 12-30: nothing hangs in the air)"""
    i = Image.fromarray(np.dstack([np.clip(ARM.c, 0, 255) * ARM.a[..., None], ARM.a * 255]).round().astype(np.uint8), 'RGBa').resize((ARM.w * 3, ARM.h * 3), Image.BOX).convert('RGBA'); put(i, x - 26 * 3 + (ARM.w / 2 - ARM.ox) * 3, y - 24 * 3 + (ARM.h - ARM.oy) * 3); put(LAMP, x, y + LAMP.height * .95 - 26, .95); LAMPS.append((x, y + 104))
ARM = arm()
for x, y in ((744, 590), (1392, 330), (1392, 800), (2124, 640)): hang(x, y)
A_ = np.asarray(L).astype(np.float32); al = A_[..., 3:] / 255; sh = np.roll(np.roll(wrap(al[..., 0], 9), 12, 0), 10, 1)[..., None]; C = C * (1 - .55 * sh); things = A_[..., :3]
# --- dim: all of it goes back into the wall's own dusk; only round a lamp it has its colors
near = np.zeros((T, W), np.float32)
for x, y in LAMPS: dx = np.minimum(np.abs(xx - x), W - np.abs(xx - x)); near = np.maximum(near, np.clip(1 - np.hypot(dx, (yy - y) * .92) / 360, 0, 1) ** 1.5)
near = near[..., None]; gray = things.mean(-1, keepdims=True); mute = (things * .55 + gray * .45); mute = mute * np.array((.98, .86, .84)); k = .44 + .36 * near; P_ = C * (1 - al) + (C.mean() * np.array((1.08, .92, .98)) * (1 - k) + mute * k * .92) * al
P_ = P_ * (.74 + .62 * near) + np.array((255, 158, 74.)) * near * .09; lamp = np.zeros((T, W), np.float32)
for x, y in LAMPS: dx = np.minimum(np.abs(xx - x), W - np.abs(xx - x)); lamp = np.maximum(lamp, np.clip(1 - np.hypot(dx, yy - y) / 34, 0, 1))
P_ = P_ + np.array((255, 206, 120.)) * (lamp ** .9)[..., None] * .34; P_ = P_ * (1 - .34 * ss((yy - 1330) / 420))[..., None] * (1 - .22 * ss((240 - yy) / 260))[..., None]; P_ = P_ * .86 + np.array((70, 48, 56.)) * .14; P_ = np.clip(P_, 0, 255)
B = repo + '/src/assets/backdrops/w9hoard-'; Image.fromarray(P_[JOIN:].round().astype(np.uint8)).save(B + 'far.webp', quality=80, method=6); a = np.asarray(Image.open(repo + '/src/assets/backdrops/w9ash-sky.webp').convert('RGBA'))[..., 3]; Image.fromarray(np.dstack([P_[:H], a]).round().astype(np.uint8)).save(B + 'sky.webp', quality=84, method=6)
for n in ('mid', 'near'): i = Image.open(repo + f'/src/assets/backdrops/w9ash-{n}.webp'); Image.new('RGBA', i.size, (0, 0, 0, 0)).save(B + n + '.webp', quality=10, method=6)
if len(F_) > 3: Image.fromarray(P_.round().astype(np.uint8)).resize((1300, round(T * 1300 / W)), Image.LANCZOS).save(F_[3])
