"""9-7's MOUNTAIN (ART-W6, 12-29), $0: the hole it breathes through (a hole in rock with broken columns round it: no nose, no mouth, nothing over it), the lump that jumps up inside, and the dim spurs its ledges stand on.
   python3 mount.py <repo> <out>   -> tr-hole, tr-lump, tr-spur, tr-spur-b .png (three dots a px), added to at.json, _mount.png"""
import sys, json; repo = sys.argv[1]; sys.argv = [sys.argv[0], sys.argv[2]]
from trees import *
AT.update(json.load(open(out + '/at.json'))); ROCK, RL, RD = np.array((66, 62, 70.)), np.array((118, 108, 112.)), np.array((34, 31, 40.)); F = np.asarray(Image.open(f'{repo}/src/assets/ground/w9.webp').convert('RGB').crop((0, 0, 1024, 1024))).astype(np.float32); U = 1024 / 600
T_ = lambda x, y: cv2.remap(F, np.float32(x * U % 1023), np.float32(y * U % 1023), cv2.INTER_LINEAR)
def hole():
    """116 x 160 inside, its middle at 0, 0: columns broken off over it, broken stumps under it, steps at its sides; one looks into a tunnel"""
    s = P(250, 290, 125, 145); rng = np.random.default_rng(8); X, Y = s.x, s.y; rock = T_(X + 300, Y + 210) * 1.12 + 10; out_ = np.hypot(X / 112, Y / 134); a = 1 - ss((out_ - .74) / .24); s.lay(rock, a)
    x = X[0]; top, low = np.full_like(x, 1e3), np.full_like(x, -1e3); q = -60.; col = np.zeros_like(x); seams = []; n = 0
    while q < 60:
        w = rng.uniform(13, 22); w = 60 - q if 60 - q - w < 10 else w; m = np.clip((q + w / 2) / 60, -.96, .96); h = 80 * math.sqrt(1 - m * m); k = (x >= q) & (x < q + w); e = np.minimum(x[k] - q, q + w - x[k]); top[k] = -h + rng.uniform(-9, 7) - 4.5 * np.clip(1 - e / 4, 0, 1); f = (x[k] - q) / w; low[k] = h + rng.uniform(-10, 7) + 5 * np.abs(f - rng.uniform(.35, .65)); col[k] = n; seams.append(q); q += w; n += 1
    d = np.minimum(Y - top[None], low[None] - Y); d = np.minimum(d, np.minimum(X + 60, 60 - X)).astype(np.float32); M = d > 0; d = ((nd.distance_transform_edt(M) - nd.distance_transform_edt(~M)) / K).astype(np.float32); s.lay(INK, d * K * .8 + 2.4 * K * .8 + .5)
    # (the tunnel: its walls, a shade deeper in, and then dark; a pale breath of dust where its lower lip is worn)
    I = np.clip(d * K * .8 + .5, 0, 1); W = nd.shift(M.astype(np.float32), (13 * K, 11 * K), order=1) * nd.shift(M.astype(np.float32), (-11 * K, -8 * K), order=1); W = cv2.GaussianBlur(W, (0, 0), 1.2 * K) * I; wall = T_(X * 1.25 + 520, Y * 1.25 + 700) * .62 + np.array((10, 6, 12.)); s.lay(wall, I, False); s.lay((15, 12, 19), W); s.lay((15, 12, 19), I * np.clip(1 - d / 26, 0, 1) * 0 + I * ss(d / 40) * .8)
    # (the tops of the stumps under it catch the light, and the feet of those over it are dark)
    for q_, sd in [(q, 1) for q in seams[1:]]: s.lay(INK, np.clip(1.6 - np.abs(X - q_), 0, 1) * ((Y > low[None] - 1) & (Y < low[None] + 34) | (Y < top[None] + 1) & (Y > top[None] - 30)) * .85, True)
    t = np.clip((Y - low[None]) / 8.5, 0, 1); s.lay(np.array((150, 138, 136.)), (Y > low[None] + 2) * (1 - ss((t - .72) / .28)) * (np.abs(X) < 58) * .62, True); s.lay(INK, np.clip(1.3 - np.abs(Y - low[None] - 8.5), 0, 1) * (np.abs(X) < 58) * .7, True); s.lay((20, 17, 24), np.clip(1 - (top[None] - Y) / 26, 0, 1) * (Y < top[None]) * (np.abs(X) < 60) * .55, True); return s.save('hole')
def lump():
    """the rock itself heaves: its columns, swollen, in a round of 124 x 108 that cracks free of the rest"""
    s = P(170, 156, 85, 78); X, Y = s.x, s.y; q = np.hypot(X / 62, Y / 54); g = np.arctan2(Y, X); edge = 1 + .035 * np.sin(g * 9 + 1) + .03 * np.sin(g * 5); d = ((edge - q) * 56).astype(np.float32); k = .52 + .48 * np.clip(q, 0, 1) ** 2; r = T_(X * k + 420, Y * k + 330) * 1.45 + 16; l = np.clip(-Y / 54 * .75 - X / 62 * .45, -1, 1)[..., None]; r = r * (1 + .30 * l) * (1 - .35 * ss((q - .7) / .3))[..., None]
    s.lay(INK, d * K * .7 + 2.8 * K * .8 + .5); s.lay(r, d * K * .7 + .5)
    for a0, a1, R in ((2.5, 3.8, 1.17), (-.6, .6, 1.17), (1.15, 1.95, 1.2), (4.3, 5.1, 1.2)): p = [(math.cos(a) * 62 * R + 2.5 * math.sin(a * 23), math.sin(a) * 54 * R + 2.5 * math.cos(a * 19)) for a in np.linspace(a0, a1, 7)]; s.lay(INK, s.line(p, 1.7, .5) * K * .7 + .5)
    return s.save('lump')
def spur(n, seed, cut):
    """a stack of the world's own columns, 240 wide at its top (0, 0: the middle of it), going down into the haze: laid dim behind a ledge"""
    s = P(280, 470, 140, 6); rng = np.random.default_rng(seed); u = cv2.remap(F, np.float32((s.x + 400 + cut) * U % 1023), np.float32((s.y + 30 + cut / 3) * U % 1023), cv2.INTER_LINEAR); y = s.y[:, 0]; L_, R_ = np.zeros_like(y), np.zeros_like(y)
    for E in (L_, R_):
        q, w = -10, 116.
        while q < 480: l = rng.uniform(38, 92); w = np.clip(w + rng.uniform(-15, 13), 76, 128); E[(y >= q) & (y < q + l)] = w; q += l
    d = np.minimum(s.x + L_[:, None], R_[:, None] - s.x); d = np.minimum(d, s.y + 1).astype(np.float32); fade = 1 - ss((s.y - 150) / 300); haze = np.array((104, 68, 98.)) + (np.array((122, 80, 100.)) - np.array((104, 68, 98.))) * ss(s.y / 300)[..., None]; s.lay(INK * .35 + haze * .5, (d * K * .8 + 1.6 * K * .8 + .5) * fade); s.lay((u * 1.1 + 6) * .34 + haze * .66, (d * K * .8 + .5) * fade); s.lay(haze * 1.35, np.clip(1 - np.abs(d - 1.6) / 1.2, 0, 1) * (s.x < 0) * .6 * fade, True); return s.save(n)
def step(n, w, h, seed, cut):
    """a step on a terrace: broken columns, `w` wide, `h` high, their tops plates that lie level: there he stands (0, 0: the middle of its foot)"""
    s = P(w + 24, h + 16, w // 2 + 12, h + 8); rng = np.random.default_rng(seed); X, Y = s.x, s.y; q = -w / 2.; E = np.full(X.shape, -99., np.float32); i = 0; tops = []
    while q < w / 2: l = rng.uniform(30, 48); l = w / 2 - q if w / 2 - q - l < 20 else l; tops.append((q, q + l)); q += l
    s.lay(INK, np.clip(np.minimum(np.minimum(X + w / 2 + 2.4, w / 2 + 2.4 - X), np.minimum(Y + h + 2.2, 2.5 - Y)) * K * .8, 0, 1)); d = np.minimum(np.minimum(X + w / 2, w / 2 - X), np.minimum(Y + h, .6 - Y)).astype(np.float32); r = T_(X + 500 + cut, (Y + h) * 1.0 + 60 + cut) * .96 + 6; s.lay(r * (1 - .30 * np.clip((Y + h * .5) / h, 0, 1))[..., None], d * K * .8 + .5)
    for a, b in tops:
        m, t = (a + b) / 2, rng.uniform(9, 13); u = np.abs(X - m) / ((b - a) / 2); low = -h + t + 4.5 * (1 - u) - 2.5 * u; k = (u < 1) & (Y < low); s.lay(RL * (.98 + rng.uniform(-.06, .06)), k * np.clip((low - Y) * K * .7, 0, 1), True); s.lay(INK, np.clip(1.5 - np.abs(Y - low), 0, 1) * (u < 1) * .9, True)
        for x in (a, b): s.lay(INK, np.clip(1.5 - np.abs(X - x - 1.2 * np.sin(Y / 17 + a)), 0, 1) * (Y > -h) * np.clip(.95 - .5 * (Y + h) / h, .3, 1), True)
        s.lay(RL * 1.1, np.clip(1.2 - np.abs(X - a - 3.4), 0, 1) * (Y > low) * .5 * np.clip(1 - (Y + h) / h, 0, 1), True)
    return s.save(n)
if __name__ == '__main__':
    I = [hole(), lump(), spur('spur', 5, 0), spur('spur-b', 9, 230)]; step('step', 208, 84, 3, 0); step('step-high', 192, 168, 6, 150); json.dump(AT, open(out + '/at.json', 'w')); L = Image.new('RGB', (2200, 1430), (120, 96, 124)); x = 10
    for i in I[:2]: L.paste(i, (x, 10), i); x += i.width + 20
    x = 1300
    for i in I[2:]: i = i.resize((i.width // 2, i.height // 2)); L.paste(i, (x, 10), i); x += i.width + 10
    L.resize((1100, 715)).save(out + '/_mount.png')
