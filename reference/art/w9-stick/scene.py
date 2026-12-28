"""9-3's test picture (ART-W6, 12-27): the walking stick with four faces beside the real Pokey, morning deep under the leaves, at the size of a phone.   python3 scene.py <repo> <dir of stick.py's pictures, with ground9.webp> <out.webp>
Everything in it is ours: the dawn backdrop in a morning's green and gold, World 9's ground and lava, the hero's own pictures. Three dots a px of the world; its back is y 0, its tail end x 0"""
import sys, math, numpy as np, cv2
from PIL import Image, ImageFilter
from scipy import ndimage as nd
sys.path.insert(0, __file__.rsplit('/', 1)[0] + '/../w9-pepper'); repo, src, dest = sys.argv[1:4]; sys.argv[2] = src; from wood import *
import json; K3 = 3; AT = json.load(open(src + '/parts.json')); N = {n: Image.open(f'{src}/{n}.png').convert('RGBA') for n in AT}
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
HIPS = (84, 196, 322); L = 380; SHORT, LONG = (78, 82), (128, 144)   # (stick.py)
# near side and far side: hip, where its foot holds the bough from there (px), and the way its knee looks
LEGS = ((1, 84, -24, -1), (1, 200, 34, 1), (1, 320, 36, 1), (0, 104, -2, -1), (0, 188, -20, -1), (0, 304, 8, 1))
def at(S_, n, x, y, **kw): put(S_, N[n], x, y, at=(AT[n][0] * K3, AT[n][1] * K3), **kw)
def part(S_, n, x, y, turn, down):
    """a thigh or a shin laid from its joint along `turn` (degrees); its lit side always up"""
    im, (ox, oy) = N[n], AT[n]
    if down: im = im.transpose(Image.FLIP_TOP_BOTTOM); oy = im.height / K3 - oy
    put(S_, im, x, y, turn=turn, at=(ox * K3, oy * K3))
def legs(S_, far, y, bough, hips=0., bend=0.):
    """each foot holds the bough where it is; the knee is where two lengths meet"""
    for near, hx, fx, way in LEGS:
        if near == far: continue
        n = 's' if bough < 160 else 'l'; a, b = SHORT if n == 's' else LONG; f = 0 if near else 0; X0, Y0 = hx + hips, y + (15 if not far else 10); X1, Y1 = hx + fx, -bough + 22; dx, dy = X1 - X0, Y1 - Y0; d = min(math.hypot(dx, dy), a + b - .5); u = (dx / d, dy / d); al = (d * d + a * a - b * b) / 2 / d; o = math.sqrt(max(0, a * a - al * al)); nx, ny = -u[1], u[0]
        if nx * way < 0: nx, ny = -nx, -ny
        kx, ky = X0 + u[0] * al + nx * o, Y0 + u[1] * al + ny * o; q = 1 if far else 0; at(S_, f'foot-{q}', X1, Y1); t2 = math.degrees(math.atan2(Y1 - ky, X1 - kx)); t1 = math.degrees(math.atan2(ky - Y0, kx - X0)); part(S_, f'shin-{n}{q}', kx, ky, t2, way < 0); part(S_, f'thigh-{n}{q}', X0, Y0, t1, way < 0)
# a face: whites, pupils, how far they look (px, right and down), lids, mouth, its leaf, its feelers; its head: forward, down (px), turned (degrees)
FACES = {'shut': (0, 0, 0, 0, 'shut', 'wavy', 'hat', 'flat', -13, 7, 9), 'wide': ('eyes-wide', 'pupil-small', -3.4, -2.6, 'wide', 'o', 'flies', 'up', 3, -5, -9), 'hide': (0, 'pupil', -2.6, 1.2, 'peep', 'wavy', 'hood', 'flat', -25, 11, 13), 'hides': (0, 'pupil', -2.6, 1.2, 'peep', 'wavy', '', 'flat', -25, 11, 13), 'wince': (0, 0, 0, 0, 'wince', 'grit', 'hat', 'up', -7, 3, 5),
         'brave1': (0, 'pupil', -1.5, 1.2, 'open1', 'wavy', 'hat', 'up', -4, 2, 4), 'brave2': (0, 'pupil', -1, .5, 'open2', 'wavy', 'hat', 'up', -2, 1, 2), 'brave3': (0, 'pupil', 1.5, 0, 'open3', 'smile', 'hat', 'up', 0, 0, 0), 'open': (0, 'pupil', 2.6, 0, 'open4', 'smile', 'hat', 'up', 0, 0, -2), 'glad': (0, 'pupil-glad', -2.6, -1.4, 'glad', 'glad', 'hat', 'up', 1, -1, -7)}
def headof(face, look=None):
    """its head as the engine lays it: whites, pupils, lids, mouth, leaf, each in the head's own picture"""
    w, p, lx, ly, lid, mo, lf, fe, *_ = FACES[face]; lx, ly = look or (lx, ly); C = Image.new('RGBA', (200 * K3, 160 * K3)); S2 = Scene(); S2.im, S2.x0, S2.y0 = C, -100, -90; f = lambda n, x=0, y=0, **k: at(S2, n, x, y, **k)
    if fe == 'up': f('feeler-up', 6, -18, turn=-12); f('feeler-up', 16, -14, turn=14)
    f('head'); f(w) if w else None; [f(p, x + lx, y + ly) for x, y in ((-6.5, -3.5), (15, -3.8))] if p else None; f('lids-' + lid); f('mouth-' + mo)
    if fe == 'flat':
        for x, y, t in ((-2, -23, 10), (8, -24, 3)): im = N['feeler-flat'].transpose(Image.FLIP_LEFT_RIGHT); put(S2, im, x, y, turn=t, at=(im.width - AT['feeler-flat'][0] * K3, AT['feeler-flat'][1] * K3))
    if lf == 'hood': f('hood')
    if lf in ('hat', 'flies'): f('hat', 1 if lf == 'hat' else 6, -24 if lf == 'hat' else -46, turn=-9 if lf == 'hat' else -24)
    return C
def insect(S_, face, sink=0., mark=False, bough=118, shift=0.):
    """`sink`: so far down it lies for fear (px)"""
    y = sink; legs(S_, 1, y, bough); put(S_, N['body'], 0, y, at=(AT['body'][0] * K3, AT['body'][1] * K3)); [at(S_, f'sprig-{k}', x, y + 2.5, turn=t) for k, x, t in ((0, 152, 0), (1, 288, 4), (1, 62, -10))]
    if mark: burnt(S_, 214, y)
    legs(S_, 0, y, bough); q = FACES[face]; put(S_, headof(face), L + 21 + q[8], y + 20 + q[9], turn=q[10], at=(100 * K3, 90 * K3))
def burnt(S_, x, y):
    P = Pic(60, 70); X, Y = P.x - 30, P.y - 56; at(S_, 'mark', x, y + 5); at(S_, 'mark-hot', x, y + 5)
    for q in range(3): v = q / 3 + .16; P.lay((206, 206, 210), np.clip(1 - np.hypot((X - 5 * math.sin(v * 6)) / (3 + 6 * v), (Y + 6 + 40 * v) / (3 + 7 * v)), 0, 1) ** .7 * .5 * (1 - v))
    put(S_, P.small(), x, y, at=(90, 168))
def spark(S_, x, y): glow(S_, x, y - 6, 44, (255, 158, 62), .85); P = Pic(60, 60); X, Y = P.x - 30, P.y - 46; t = np.clip((-Y) / 30, 0, 1); P.lay((255, 150, 50), np.exp(-((X - 1.5 * np.sin(Y / 5)) / (5.4 * (1 - t) + .3)) ** 2) * (Y < 1) * (Y > -30)); P.lay((255, 226, 130), np.clip((7.2 - np.hypot(X, Y)) * 2, 0, 1)); P.lay((255, 252, 226), np.clip((4.2 - np.hypot(X, Y + .6)) * 2, 0, 1)); [P.lay((255, 196, 90), P.line([(30 + a * 11, 46 - b * 11), (30 + a * 21, 46 - b * 19)], 2.2)) for a, b in ((-1, .35), (1, .4), (-.6, 1.), (.7, 1.))]; put(S_, P.small(), x, y - 4, at=(90, 138))
def pokey(S_, x, y, flip=False, turn=0.): k = 89 * K3 / 209; e = Image.new('RGBA', (150, 40)); q = np.zeros((40, 150, 4), np.uint8); yy, xx = np.mgrid[0:40, 0:150]; q[..., 3] = np.clip((1 - np.hypot((xx - 75) / 72, (yy - 20) / 15)) * 220, 0, 105); q[..., :3] = (18, 20, 26); paste(S_.im, Image.fromarray(q, 'RGBA'), round((x - S_.x0) * K3) - 75, round((y - S_.y0) * K3) - 18); put(S_, HERO, x, y + 1, k=k, turn=turn, flip=flip, at=(66, 209))
LAVA = Image.open(src + '/ground9.webp').convert('RGBA').crop((0, 0, 480, 260)).resize((720, 390), Image.LANCZOS)
def scene(x0, y0, w, h, face, him, seed, spark_=False, mark=False, sink=0., flip=False):
    S_ = Scene(); S_.x0, S_.y0 = x0, y0; S_.im = back(w * K3, h * K3, y0)
    if y0 + h > 316: glow(S_, x0 + w / 2, 350, w * .7, (255, 120, 44), .42); [paste(S_.im, LAVA, x, round((314 - y0) * K3)) for x in range(-200, w * K3, 720)]
    roof(S_, seed); bough(S_); rock(S_, -14); insect(S_, face, sink, mark=mark)
    if spark_: spark(S_, 128, 0)
    pokey(S_, *him, flip=flip)
    r = np.random.default_rng(seed + 9)   # (a few leaves hang before the bough: it is up among them, no hold for him)
    for x in np.arange(x0 - 20, x0 + w + 20, 31): x += r.uniform(-9, 9); (put(S_, LV[0], x, -137 + r.uniform(-4, 3), k=r.uniform(.5, .66), turn=r.uniform(50, 130), at=(15, 51)) if min(abs(x - a - b) for _, a, b, _ in LEGS) > 27 else None)   # (never at a foot: bare wood there)
    glow(S_, x0 + w * .62, 40, 300, (255, 232, 150), .10); return S_.im.convert('RGB')
if __name__ == '__main__':
    SHOW = (('wide', (-92, 0), dict(spark_=True)), ('hide', (-92, 0), dict(mark=True, sink=30)), ('brave1', (-64, 0), dict(mark=True)), ('glad', (236, 2), dict(mark=True)))
    if len(sys.argv) > 4:   # (one look, quick: its face, how far it lies down)
        Image.fromarray(np.concatenate([np.asarray(scene(-160, -230, 620, 400, f, (-92, 0) if f != 'glad' else (150, 2), 3 + i, mark=f != 'wide', sink=float(k)).resize((930, 600), Image.LANCZOS)) for i, (f, k) in enumerate(q.split(':') for q in sys.argv[4].split(','))], 0)).save(dest); sys.exit()
    up = [scene(-160, -330, 620, 800, f, him, 3 + i, **kw).resize((780, 1006), Image.LANCZOS) for i, (f, him, kw) in enumerate(SHOW)]
    sd = [scene(-420, -250, 1080, 499, f, him, 13 + i, **kw).resize((1688, 780), Image.LANCZOS) for i, (f, him, kw) in enumerate((SHOW[1], SHOW[3]))]
    for i, q in enumerate(up): q.save(f'{src}/up-{i}.png')
    for i, q in enumerate(sd): q.save(f'{src}/side-{i}.png')
    W = 1688; O = Image.new('RGB', (W, 503 + 8 + 390 + 8 + 620), (16, 18, 18))
    for i, q in enumerate(up): O.paste(q.resize((416, 537), Image.LANCZOS).crop((0, 17, 416, 520)), (i * 424, 0))
    for i, q in enumerate(sd): O.paste(q.resize((840, 388), Image.LANCZOS), (i * 848, 511))
    big = scene(-130, -150, 640, 235, 'glad', (214, 2), 21, mark=True); O.paste(big.resize((W, 620), Image.LANCZOS), (0, 909)); O.save(dest, quality=88); O.save(src + '/_sheet.png')
