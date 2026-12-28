"""9-3's test picture (ART-W6, 12-27): the walking stick with four faces beside the real Pokey, morning deep under the leaves, at the size of a phone.   python3 scene.py <repo> <dir of stick.py's pictures, with ground9.webp> <out.webp>
Everything in it is ours: the dawn backdrop in a morning's green and gold, World 9's ground and lava, the hero's own pictures. Three dots a px of the world; its back is y 0, its tail end x 0"""
import sys, math, numpy as np, cv2
from PIL import Image, ImageFilter
from scipy import ndimage as nd
sys.path.insert(0, __file__.rsplit('/', 1)[0] + '/../w9-pepper'); repo, src, dest = sys.argv[1:4]; sys.argv[2] = src; from wood import *
K3 = 3; I = lambda n: Image.open(f'{src}/{n}.png').convert('RGBA'); N = {n: I(n) for n in 'body head-peep head-wide head-hide head-glad hat down claw0l claw0r claw1l claw1r'.split() + [f'leg-{a}{b}{t}' for a in ('hind', 'mid', 'fore') for b in (0, 1) for t in ('', 't')]}
def lum(n): a = np.asarray(Image.open(f'{repo}/src/assets/backdrops/{n}.webp').convert('RGBA')).astype(np.float32); return a
RAMP = ((0, 70, 120, 165, 205, 255), ((14, 24, 24), (30, 48, 40), (62, 88, 58), (124, 146, 82), (206, 204, 128), (252, 240, 184))); ramp = lambda l: np.stack([np.interp(l, RAMP[0], [c[k] for c in RAMP[1]]) for k in range(3)], -1)
def back(w, h, y0):
    """the wood behind: the dawn's own trees, in the light that comes down through leaves; far off light, near dark"""
    o = np.zeros((h, w, 3), np.float32); far = lum('w9dawn-far')[..., :3].mean(-1); k = h / 900.; f = cv2.resize(far[250:1150, 0:2100], (round(2100 * k), h), interpolation=cv2.INTER_CUBIC); x0 = (f.shape[1] - w) // 3 if f.shape[1] > w else 0; f = f[:, x0:x0 + w]; f = np.pad(f, ((0, 0), (0, w - f.shape[1])), 'reflect'); yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); l = nd.gaussian_filter(f, 2.4) * .72 + 26; gold = np.exp(-(((xx / w - .60) / .34) ** 2 + ((yy / h - .56) / .26) ** 2)); l = l + 78 * gold - 46 * np.clip(.42 - yy / h, 0, 1) * 2; o = ramp(l)
    m = lum('w9dawn-mid'); q = cv2.resize(m[150:1302], (round(3200 * h / 1152 * .66), h), interpolation=cv2.INTER_CUBIC); q = np.concatenate([q, q], 1)[:, 260:260 + w]; a = np.clip(q[..., 3:] / 255, 0, 1); near = ramp(q[..., :3].mean(-1) * .56 + 12 + 26 * gold); o = o * (1 - a * .93) + near * a * .93
    for c, wd, al in ((.40, .05, .30), (.53, .032, .24), (.71, .06, .28)): u = (xx / w - c + (yy / h - .3) * .16) / wd; o += np.array((255, 240, 176.)) * (np.exp(-u ** 2) * al * np.clip((yy / h - .16) * 5, 0, 1) * np.clip((1.05 - yy / h) * 1.5, 0, 1))[..., None] * .42
    r = np.random.default_rng(4)
    for _ in range(26): cx, cy, rr = r.uniform(0, w), r.uniform(.25, .9) * h, r.uniform(2.5, 6); o += np.array((255, 236, 170.)) * (np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / rr ** 2) * r.uniform(.25, .6))[..., None]
    return Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).convert('RGBA')
def leaves():
    out = []
    for i, (l, w, d) in enumerate(((44, 9, .62), (38, 8, .50), (50, 10, .40), (34, 7.5, .80))): P = Pic(60, 34); leafy(P, 5, 17, l, w, 0, light=1.); a = np.asarray(P.small()).astype(np.float32); a[..., :3] = a[..., :3] * d * np.array((.86, .92, .74)); out.append(Image.fromarray(a.astype(np.uint8), 'RGBA'))
    return out
LV = leaves(); D = [Image.merge('RGBA', [c.point(lambda v, k=k: int(v * .30 + k)) for c, k in zip(q.split()[:3], (12, 20, 17))] + [q.split()[3]]) for q in LV]
def put(S_, im, x, y, k=1., turn=0., flip=False, at=(0, 0)):
    """`at`: the place in the picture, in its dots, that lies on x, y (px of the world)"""
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); at = (im.width - at[0], at[1])
    if k != 1.: im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS); at = (at[0] * k, at[1] * k)
    if turn: c = (im.width / 2, im.height / 2); n = im.rotate(-turn, Image.BICUBIC, expand=True); a = math.radians(turn); dx, dy = at[0] - c[0], at[1] - c[1]; at = (n.width / 2 + dx * math.cos(a) - dy * math.sin(a), n.height / 2 + dx * math.sin(a) + dy * math.cos(a)); im = n
    S_.im.alpha_composite(im, (0, 0)) if False else paste(S_.im, im, round((x - S_.x0) * K3 - at[0]), round((y - S_.y0) * K3 - at[1]))
def paste(B, im, x, y):
    a, b = max(0, x), max(0, y); c, d = min(B.width, x + im.width), min(B.height, y + im.height)
    if c > a and d > b: B.alpha_composite(im.crop((a - x, b - y, c - x, d - y)), (a, b))
class Scene: pass
HERO = Image.open(repo + '/src/assets/hero/hero-standard.webp').convert('RGBA').crop((674, 478, 801, 687))
def glow(S_, x, y, r, c, a): R = round(r * K3); yy, xx = np.mgrid[-R:R, -R:R]; q = np.exp(-(xx ** 2 + yy ** 2) / (R * .42) ** 2) * a; g = np.zeros((2 * R, 2 * R, 4), np.uint8); g[..., :3] = c; g[..., 3] = np.clip(q * 255, 0, 255); paste(S_.im, Image.fromarray(g, 'RGBA'), round((x - S_.x0) * K3) - R, round((y - S_.y0) * K3) - R)
def rock(S_, x1):
    """World 9's own ground, its end torn"""
    g = Image.open(repo + '/src/assets/ground/w9.webp').convert('RGBA'); w = round((x1 - S_.x0) * K3); h = S_.im.height
    if w <= 0: return
    k = 600 * K3 / 1024; t = g.crop((0, 0, 1024, 1024)).resize((round(1024 * k), round(1024 * k)), Image.LANCZOS); top = round((0 - S_.y0) * K3); o = Image.new('RGBA', (w, h - top)); [o.paste(t, (w - t.width * (i + 1), 0)) for i in range(w // t.width + 1)]; a = np.asarray(o).astype(np.float32).copy(); yy, xx = np.mgrid[0:a.shape[0], 0:w]; e = w - 8 - (9 * np.sin(yy / 41.) + 6 * np.sin(yy / 17. + 1) + 16 + .05 * yy) - xx; a[..., :3] *= (.98 - .34 * np.clip(yy / 700, 0, 1))[..., None] * np.array((1.0, 1.04, .94)); a[..., :3] = np.where((e < 6)[..., None], np.array((24, 18, 20)), a[..., :3]); a[..., :3] += (np.exp(-((e - 12) / 5) ** 2) * 34)[..., None]; a[..., 3] = np.clip(e, 0, 1) * 255; paste(S_.im, Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'), 0, top)
    lip = g.crop((0, 2050, 1024, 2210)); lk = 700 * K3 / 1024; lip = lip.resize((round(1024 * lk), round(160 * lk)), Image.LANCZOS); la = np.asarray(lip)[..., 3]; r0 = np.where((la > 128).mean(1) > .92)[0][0]; strip_ = Image.new('RGBA', (w, lip.height)); [strip_.paste(lip, (w - lip.width * (i + 1) + 120, 0)) for i in range(w // lip.width + 2)]; q = np.asarray(strip_).copy(); q[..., 3] = (q[..., 3] * np.clip(w - 26 + 7 * np.sin(np.arange(q.shape[0]) / 9.)[:, None] - np.arange(w)[None], 0, 1)).astype(np.uint8); paste(S_.im, Image.fromarray(q, 'RGBA'), 0, top - r0)
def roof(S_, seed):
    """the leaves over them, one dark mass; along its underside a thin bough, and every claw is closed round it"""
    r = np.random.default_rng(seed); x0, x1 = S_.x0 - 30, S_.x0 + S_.im.width / K3 + 30; y1 = -128; h = round((y1 - S_.y0) * K3)
    if h > 0: a = np.zeros((h, S_.im.width, 4), np.uint8); a[..., :3] = (19, 32, 26); a[..., 3] = 255; paste(S_.im, Image.fromarray(a, 'RGBA'), 0, 0); [put(S_, D[r.integers(0, 4)], r.uniform(x0, x1), S_.y0 + r.random() * max(0, y1 - 40 - S_.y0), k=r.uniform(.8, 1.4), turn=r.uniform(30, 150), at=(15, 51)) for _ in range(int((y1 - S_.y0) * (x1 - x0) / 420))]
    for lay, (n, up, tone) in enumerate(((8.5, 40, 2), (7., 22, 1), (8., 6, 0))):
        x = x0
        while x < x1: put(S_, LV[tone if r.random() > .12 or lay < 2 else 3], x, y1 - up + r.uniform(-9, 9), k=r.uniform(.8, 1.25), turn=r.uniform(38, 142), at=(15, 51)); x += n * r.uniform(.6, 1.4)
def bough(S_):
    w = S_.im.width / K3; P = Pic(round(w) + 20, 40); x = np.linspace(-4, w + 24, 14); limb(P, [(a, 20 + 2.6 * math.sin(a / 63.) + 1.2 * math.sin(a / 23.), 8.4 + 1.1 * math.sin(a / 37.)) for a in x], base=(74, 62, 50), ink=1.9, grain=1.0, open_=True, seed=2) if False else None
    X, Y = P.x, P.y; m = 20 + 2.6 * np.sin((X + S_.x0) / 63.) + 1.2 * np.sin((X + S_.x0) / 23.); u = (Y - m) / (8.6 + 1. * np.sin((X + S_.x0) / 37.)); g = cv2.remap(BARK, ((np.clip(u, -1, 1) * .5 + .5) * 158).astype(np.float32), np.mod((X + S_.x0 + 5000) * 3.4, len(BARK) - 1).astype(np.float32), cv2.INTER_LINEAR); d = (1 - np.abs(u)) * 8.6; P.lay((20, 17, 16), np.clip(d * 3 + 5.2, 0, 1)); P.lay(np.clip(np.array((84, 70, 56.)) * (1.0 - .34 * u)[..., None] + g * .9, 0, 255), np.clip(d * 3 + .5, 0, 1)); put(S_, P.small(), S_.x0, -118, at=(0, 60))
LEGS = {'hind0': -40, 'hind1': -12, 'mid0': -34, 'mid1': 36, 'fore0': 12, 'fore1': 42, 'hind0t': -22, 'hind1t': -4, 'mid0t': -20, 'mid1t': 22, 'fore0t': 8, 'fore1t': 34}   # (hip to foot, px: stick.py LEGS)
HIPS = {'hind': 84, 'mid': 196, 'fore': 322}
def insect(S_, face, leafy_, tuck=0., dy=0., mark=False):
    t = 't' if tuck else ''
    def side(b):
        for n, x in HIPS.items(): k = f'{n}{b}{t}'; x += 15 if b else 0; put(S_, N['leg-' + k], x, 14 + dy, at=(85 * 3, 168 * 3)); put(S_, N[f"claw{b}{'l' if LEGS[k] < 0 else 'r'}"], x + LEGS[k], -108 + dy, at=(90, 118))
    side(1); put(S_, N['body'], 0, dy, at=(30, 70))
    if mark: burnt(S_, 262, dy)
    side(0); a = {'peep': 8, 'hide': 12, 'wide': -7, 'glad': -6}[face]; hx, hy = 398 - 8 * tuck, 15 + 8 * tuck + dy; put(S_, N['head-' + face], hx, hy, k=1.12, turn=a, at=(46 * 3, 58 * 3))
    if leafy_ == 'hat': put(S_, N['hat'], hx + 1, hy - 25, k=.98, turn=-10 + a, at=(46 * 3, 32 * 3))
    elif leafy_ == 'flies': put(S_, N['hat'], hx + 4, hy - 50, k=.98, turn=-26, at=(46 * 3, 32 * 3))
    elif leafy_ == 'down': put(S_, N['down'], hx + 6, hy - 9, k=.86, turn=-7, at=(41 * 3, 40 * 3))
def burnt(S_, x, y):
    P = Pic(60, 70); X, Y = P.x - 30, P.y - 56; n = nd.gaussian_filter(np.random.default_rng(3).normal(0, 1, X.shape), 9); n /= n.std(); e = (1 - np.hypot(X / 12.5, (Y - 4) / 7)) * 7 + n * .9; P.lay((26, 18, 17), np.clip(e * 2 + .5, 0, 1)); P.on((196, 74, 30), np.exp(-(np.abs(n + X / 9) / .28) ** 2) * np.clip(e - 1.6, 0, 1) * .9)
    for q in range(3): v = q / 3 + .16; P.lay((206, 206, 210), np.clip(1 - np.hypot((X - 5 * math.sin(v * 6)) / (3 + 6 * v), (Y + 6 + 40 * v) / (3 + 7 * v)), 0, 1) ** .7 * .5 * (1 - v))
    put(S_, P.small(), x, y, at=(90, 168))
def spark(S_, x, y): glow(S_, x, y - 6, 44, (255, 158, 62), .85); P = Pic(60, 60); X, Y = P.x - 30, P.y - 46; t = np.clip((-Y) / 30, 0, 1); P.lay((255, 150, 50), np.exp(-((X - 1.5 * np.sin(Y / 5)) / (5.4 * (1 - t) + .3)) ** 2) * (Y < 1) * (Y > -30)); P.lay((255, 226, 130), np.clip((7.2 - np.hypot(X, Y)) * 2, 0, 1)); P.lay((255, 252, 226), np.clip((4.2 - np.hypot(X, Y + .6)) * 2, 0, 1)); [P.lay((255, 196, 90), P.line([(30 + a * 11, 46 - b * 11), (30 + a * 21, 46 - b * 19)], 2.2)) for a, b in ((-1, .35), (1, .4), (-.6, 1.), (.7, 1.))]; put(S_, P.small(), x, y - 4, at=(90, 138))
def pokey(S_, x, y, flip=False, turn=0.): k = 89 * K3 / 209; e = Image.new('RGBA', (150, 40)); q = np.zeros((40, 150, 4), np.uint8); yy, xx = np.mgrid[0:40, 0:150]; q[..., 3] = np.clip((1 - np.hypot((xx - 75) / 72, (yy - 20) / 15)) * 220, 0, 105); q[..., :3] = (18, 20, 26); paste(S_.im, Image.fromarray(q, 'RGBA'), round((x - S_.x0) * K3) - 75, round((y - S_.y0) * K3) - 18); put(S_, HERO, x, y + 1, k=k, turn=turn, flip=flip, at=(66, 209))
LAVA = Image.open(src + '/ground9.webp').convert('RGBA').crop((0, 0, 480, 260)).resize((720, 390), Image.LANCZOS)
def scene(x0, y0, w, h, face, lf, him, seed, spark_=False, mark=False, tuck=0., flip=False):
    S_ = Scene(); S_.x0, S_.y0 = x0, y0; S_.im = back(w * K3, h * K3, y0)
    if y0 + h > 316: glow(S_, x0 + w / 2, 350, w * .7, (255, 120, 44), .42); [paste(S_.im, LAVA, x, round((314 - y0) * K3)) for x in range(-200, w * K3, 720)]
    roof(S_, seed); bough(S_); rock(S_, -14); insect(S_, face, lf, tuck, mark=mark)
    if spark_: spark(S_, 186, 0)
    pokey(S_, *him, flip=flip)
    r = np.random.default_rng(seed + 9)   # (a few leaves hang before the bough: it is up among them, no hold for him)
    for x in np.arange(x0 - 20, x0 + w + 20, 58): put(S_, LV[0], x + r.uniform(-16, 16), -134 + r.uniform(-6, 4), k=r.uniform(.7, .95), turn=r.uniform(60, 120), at=(15, 51))
    glow(S_, x0 + w * .62, 40, 300, (255, 232, 150), .10); return S_.im.convert('RGB')
if __name__ == '__main__':
    FACES = (('wide', 'flies', (-92, 0), dict(spark_=True)), ('hide', 'down', (-92, 0), dict(mark=True, tuck=1.)), ('peep', 'hat', (-64, 0), dict(mark=True, tuck=1.)), ('glad', 'hat', (236, 2), dict(mark=True)))
    up = [scene(-160, -330, 620, 800, f, l, him, 3 + i, **kw).resize((780, 1006), Image.LANCZOS) for i, (f, l, him, kw) in enumerate(FACES)]
    sd = [scene(-420, -250, 1080, 499, f, l, him, 13 + i, **kw).resize((1688, 780), Image.LANCZOS) for i, (f, l, him, kw) in enumerate((FACES[0], FACES[3]))]
    for i, q in enumerate(up): q.save(f'{src}/up-{i}.png')
    for i, q in enumerate(sd): q.save(f'{src}/side-{i}.png')
    W = 1688; O = Image.new('RGB', (W, 503 + 8 + 390 + 8 + 620), (16, 18, 18))
    for i, q in enumerate(up): O.paste(q.resize((416, 537), Image.LANCZOS).crop((0, 17, 416, 520)), (i * 424, 0))
    for i, q in enumerate(sd): O.paste(q.resize((840, 388), Image.LANCZOS), (i * 848, 511))
    big = scene(-130, -150, 640, 235, 'glad', 'hat', (214, 2), 21, mark=True); O.paste(big.resize((W, 620), Image.LANCZOS), (0, 909)); O.save(dest, quality=88); O.save(src + '/sheet.png')
