"""The front page's pictures, out of our own paint ($0): python3 tools/art/front/bake.py [grounds] [sunrise] [heroes] [small]
  grounds  w<n>-up.webp / w<n>-side.webp: each world's far, middle and near strip laid together as ONE still, as the living title laid them
  sunrise  the same for who has finished, ART-W6's morning;  heroes  Pokey and Meeca, a frame of their own clips;  small  log and vine
  (the guardians and friends are ART-W6's: tools/art/group)
"""
import sys, json, os
from PIL import Image, ImageFilter, ImageDraw, ImageChops, ImageEnhance
import numpy as np
A = 'src/assets/'; O = A + 'front/'
# ---- the grounds: a field of UNITS, its ground line at GY, K px a unit
FIELD = {'up': (560, 1040, 640, 1.35), 'side': (1120, 560, 330, 1.25)}
# ---- a world's ground as ART-W6 laid it (tools/art/group/worlds.py, the lead 1-1: "a bright blue morning", the cave, the moon): one still, its mists in it. What grows stands no higher than the log's
#      top, and behind everybody: no blade before a face. (x, y, px wide, all in units of the group)
LAY = {'up': dict(dx=74, dy=126, sky=(1100, -320, 180), far=(1000, -250, 110), hill=(800, -210, 446), near=(1000, -330, 524), mist=(206, 330), bat=(322, 206), drake=(92, 250), log=506),
       'side': dict(dx=315, dy=17, sky=(1100, -320, 60), far=(1000, -250, 0), hill=(800, -210, 274), near=(1000, -330, 332), mist=(245, 215), bat=(350, 60), drake=(150, 105), log=310)}
def ground(n, way):
    W, H, GY, K = FIELD[way]; q = LAY[way]; Z = 2; w = json.load(open(O + 'worlds.json'))['worlds'][str(n)]; fog, glow, o = np.array(w['fog']), np.array(w['glow']), w['o']
    yy, xx = np.mgrid[0:H * Z, 0:W * Z].astype(np.float32) / Z; yy -= q['dy']; xx -= q['dx']; c = np.zeros((H * Z, W * Z, 3), np.float32)
    def st(p, wide): im = Image.open(f'{A}backdrops/w{n}-{p}.webp').convert('RGBA'); return np.asarray(im.resize((round(wide * Z), round(im.height * wide * Z / im.width)), Image.LANCZOS)).astype(np.float32) / 255
    def put(a, x, y):
        for k in range(-2, 3):
            X = round((x + q['dx']) * Z) + k * a.shape[1]; Y = round((y + q['dy']) * Z); x0, x1, y0, y1 = max(0, X), min(W * Z, X + a.shape[1]), max(0, Y), min(H * Z, Y + a.shape[0])
            if x1 > x0 and y1 > y0: p = a[y0 - Y:y1 - Y, x0 - X:x1 - X]; c[y0:y1, x0:x1] = c[y0:y1, x0:x1] * (1 - p[..., 3:]) + p[..., :3] * p[..., 3:]
    def mist(x, y, rx, ry, a, col, p=.9): m = (np.clip(1 - ((xx - x) / rx) ** 2 - ((yy - y) / ry) ** 2, 0, 1) ** p * a)[..., None]; c[:] = c * (1 - m) + col * m
    def top(a): r = (a[..., 3] > .5).mean(1); t = np.nonzero(r > .72)[0]; return (t[0] if len(t) else int(a.shape[0] * .6)) / Z
    sky, far, near, hill = st('sky', q['sky'][0]), st('far', q['far'][0]), st('near', q['near'][0]), st('near', q['hill'][0])[:, ::-1].copy()
    # (above the painted sky: its own top colour; the painting comes out of it softly)
    c[:] = sky[2, :, :3].mean(0); s = sky.copy(); s[..., 3] *= np.clip(np.arange(s.shape[0])[:, None] / Z / 46, 0, 1); put(s, q['sky'][1], q['sky'][2] - sky.shape[0] / Z)
    f = far.copy(); f[..., 3] *= np.clip(np.arange(f.shape[0])[:, None] / Z / 60, 0, 1); put(f, q['far'][1], q['far'][2])
    mist(*q['bat'], 120, 78, o * .85, glow); mist(*q['mist'], 300, 165, o * .95, glow, .8)
    if 'drake' in w: mist(*q['drake'], 110, 80, w['drake'], glow)
    hill[..., :3] = hill[..., :3] * .62 + fog * .38; put(hill, q['hill'][1], q['hill'][2] - top(hill)); m = (np.clip(1 - ((yy - q['hill'][2] - 6) / 34) ** 2, 0, 1) * .42)[..., None]; c[:] = c * (1 - m) + (glow * .6 + fog * .4) * m
    y0 = q['near'][2] - top(near); g = near.copy(); g[..., 3] *= np.clip((np.arange(g.shape[0])[:, None] / Z + y0 - q['log']) / 12, 0, 1); foot = max(0, round((y0 + near.shape[0] / Z - 60 + q['dy']) * Z)); end = near[-80:-8, :, :3].mean((0, 1)); g[..., 3] *= np.clip((near.shape[0] - 6 - np.arange(g.shape[0])[:, None]) / (56 * Z), 0, 1); c[foot:] = end; put(g, q['near'][1], y0)
    px = lambda a: [int(v * 255) for v in a]; sh = c[round((q['near'][2] + 40 + q['dy']) * Z):round((q['near'][2] + 90 + q['dy']) * Z)].mean((0, 1)) * .5
    im = Image.fromarray((c.clip(0, 1) * 255).round().astype('uint8')).resize((round(W * K), round(H * K)), Image.LANCZOS); p = f'{O}w{n}-{way}.webp'; im.save(p, quality=72, method=6)
    return n, way, os.path.getsize(p) // 1024, 'KB', px(c[: round((q['dy'] + 100) * Z)].mean((0, 1))), px(sh)
# ---- the finished game's sunrise, as ART-W6 laid it behind the group (tools/art/group/go2.py, side.py), in the page's own field: (strip, px wide, x, y, turned, toned) in units of the group
SUN = {'up': dict(dx=74, dy=126, hill=(30, 203), far=(1000, -95, 118), mid=(760, -250, 128), near=[(1000, -120, 300), (1000, -330, 135)], mist=[(330, 70, .5, (.86, .86, .68)), (440, 40, .35, (.66, .76, .62))], foot=575),
       'side': dict(dx=315, dy=17, hill=(62, 96), far=(1060, -96, 10), mid=(860, -6, -90), near=[(1000, -150, -60)], mist=[(190, 60, .5, (.90, .87, .70)), (262, 36, .40, (.70, .78, .63))], foot=360)}
def sunrise(way):
    W, H, GY, _ = FIELD[way]; q = SUN[way]; Z = 2; dx, dy = q['dx'], q['dy']; yy, xx = np.mgrid[0:H * Z, 0:W * Z].astype(np.float32) / Z; yy -= dy; xx -= dx
    def st(n, w): im = Image.open(f'{A}backdrops/w1sunrise-{n}.webp').convert('RGBA'); return im.resize((round(w * Z), round(im.height * w * Z / im.width)), Image.LANCZOS)
    def put(c, im, w, x, y):
        for k in range(-3, 4): X = round((x + k * (w - 1) + dx) * Z); Y = round((y + dy) * Z); (c.alpha_composite(im, (max(0, X), max(0, Y)), (max(0, -X), max(0, -Y))) if X < c.width and X + im.width > 0 else None)
    def over(c, m, col): a = np.asarray(c).astype(np.float32); m = np.clip(m, 0, 1)[..., None]; a[..., :3] = a[..., :3] * (1 - m) + np.array(col) * 255 * m; return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
    fw, fx, fy = q['far']; far = st('far', fw); top = np.asarray(far)[4, 40:1700, :3].mean(0) / 255; c = Image.new('RGBA', (W * Z, H * Z), (251, 143, 148, 255))
    c = over(c, (yy - (fy - 118 if way == 'up' else -150)) / 118, top); fa = np.asarray(far).copy(); ramp = np.clip((np.arange(far.height) / Z - 2) / 46, 0, 1)[:, None] ** 1.2; fa[..., 3] = (fa[..., 3] * ramp).astype('uint8'); put(c, Image.fromarray(fa, 'RGBA'), fw, fx, fy)
    hx, hy = q['hill']; ridge = hy + (np.sqrt((xx - hx) ** 2 + 90) - 9.5) * .5; c = over(c, np.clip((yy - ridge) * Z / 2, 0, 1) * np.clip(1 - (yy - hy - 4) / 46, 0, 1) * .8, (.62, .50, .42))
    def mist(c, y, h, o, col, seed): n = np.asarray(Image.fromarray((np.random.default_rng(seed).random((6, 12)) * 255).astype('uint8')).resize((W * Z, H * Z), Image.BICUBIC)) / 255; return over(c, np.clip(1 - ((yy - y) / h) ** 2, 0, 1) ** 1.5 * (.45 + .75 * n) * o, col)
    c = mist(c, *q['mist'][0], 1); mw, mx, my = q['mid']; m = st('near', mw).transpose(Image.FLIP_LEFT_RIGHT); ma = np.asarray(m).astype(np.float32); ma[..., :3] = ma[..., :3] * .68 + np.array([.36, .46, .37]) * 255 * .32; put(c, Image.fromarray(ma.astype('uint8'), 'RGBA'), mw, mx, my); c = mist(c, *q['mist'][1], 2)
    n = Image.new('RGBA', c.size, (0, 0, 0, 0))
    for w, x, y in q['near']: put(n, st('near', w), w, x, y)
    K = FIELD[way][3]; size = (round(W * K), round(H * K)); low = np.clip((yy - q['foot']) / 130, 0, 1) * .88; a = np.asarray(n).astype(np.float32); al = np.maximum(a[..., 3], np.clip((yy - q['foot'] + 10) / 40, 0, 1) * 255); a[..., :3] = a[..., :3] * (1 - low[..., None]) + np.array([8, 15, 13]) * low[..., None]; a[..., 3] = al; n = Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
    f = f'{O}w0-{way}'; c.convert('RGB').resize(size, Image.LANCZOS).save(f + '.webp', quality=74, method=6); n.resize(size, Image.LANCZOS).save(f + '-near.webp', quality=70, method=6, alpha_quality=72); print('sunrise', way, os.path.getsize(f + '.webp') // 1024, os.path.getsize(f + '-near.webp') // 1024, 'KB')
# ---- Pokey and Meeca: frame 4 of their own idle clips (in 0 and 1 his eye is half shut), in the clip's own cell; she with what lies under her (meecaUnderData.ts)
HERO = 4
def heroes():
    import re
    c = json.load(open(O + 'cast.json')); p = Image.open(A + 'title/clip-pokey-idle.webp').convert('RGBA'); m = Image.open(A + 'title/clip-meeca-idle.webp').convert('RGBA'); u = Image.open(A + 'title/under-meeca.webp').convert('RGBA')
    q = HERO * 358; un = Image.new('RGBA', (358, 393)); t = open('src/components/title/meecaUnderData.ts').read(); rows = json.loads('[' + re.search(r'idle: \[(.*?)\n  \]', t, re.S).group(1).rstrip().rstrip(',') + ']')
    for X, Y, w, h, dx, dy in rows[HERO]: un.alpha_composite(u.crop((X, Y, X + w, Y + h)), (dx, dy))
    un.alpha_composite(m.crop((q, 0, q + 358, 393)))
    for k, im, w, h, ax, ay in (('pokey', p.crop((HERO * 276, 0, HERO * 276 + 276, 453)), 276, 453, 148.4, 451.5), ('meeca', un, 358, 393, 166.6, 392)): im.save(f'{O}{k}.webp', quality=84, method=6, alpha_quality=90); c[k] = {'w': w, 'h': h, 'ax': ax, 'ay': ay}; print(k, os.path.getsize(f'{O}{k}.webp') // 1024, 'KB')
    json.dump(c, open(O + 'cast.json', 'w'))
def small():
    import re
    Image.open(A + 'title/log.webp').convert('RGBA').save(O + 'log.webp', quality=84, method=6)
    x, y, w, h = map(int, re.search(r'"vineTile": \{"x": (\d+), "y": (\d+), "w": (\d+), "h": (\d+)', open('src/game/hudAtlasData.ts').read()).groups())
    Image.open(A + 'hud/hud-atlas.webp').convert('RGBA').crop((x, y, x + w, y + h)).rotate(-90, expand=True).save(O + 'vine.webp', quality=82, method=6)
if __name__ == '__main__':
    a = sys.argv[1:] or ['grounds', 'small', 'heroes', 'sunrise']
    if 'small' in a: small()
    if 'heroes' in a: heroes()
    if 'sunrise' in a: sunrise('up'); sunrise('side')
    if 'grounds' in a:
        from concurrent.futures import ProcessPoolExecutor
        pal = {'0': {'sky': [250, 196, 150], 'shade': [14, 24, 20]}}
        with ProcessPoolExecutor(3) as ex:
            for r in ex.map(ground, [n for n in range(1, 11) for _ in '12'], ['up', 'side'] * 10): print(*r); pal[str(r[0])] = {'sky': r[-2], 'shade': r[-1]}
        json.dump(pal, open(O + 'grounds.json', 'w'))
