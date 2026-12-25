"""9-1's OTHER PICTURES (ART-W6, 12-25), $0: the basin (the big ones on their backs: belly.py) and its pot, puffs. python3 rest.py <repo> <out>   3 dots a px"""
import sys, math; sys.argv = [sys.argv[0], sys.argv[1], sys.argv[2]]
from wood import *
G = repo + '/src/assets/'; done = {}
def up(im, w):
    """larger, its lines kept clean"""
    a = np.asarray(im).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; h = im.height * w / im.width; b = cv2.resize(a, (round(w * K), round(h * K)), interpolation=cv2.INTER_LANCZOS4); g = cv2.GaussianBlur(b, (0, 0), 2.2); b = np.clip(b + .7 * (b - g), 0, 255); al = np.clip((b[..., 3:] - 128) * 1.7 + 128, 0, 255); b[..., :3] = np.clip(b[..., :3] / np.maximum(b[..., 3:] / 255, .05), 0, 255); b[..., 3:] = al; return b
def paste(P, b, x, y): Z = P.Z // K; q = cv2.resize(b, None, fx=Z, fy=Z, interpolation=cv2.INTER_CUBIC); x, y = round(x * P.Z), round(y * P.Z); sx, sy = max(0, -x), max(0, -y); q = q[sy:, sx:][:P.o.shape[0] - max(0, y), :P.o.shape[1] - max(0, x)]; f = np.zeros(P.o.shape); f[max(0, y):max(0, y) + q.shape[0], max(0, x):max(0, x) + q.shape[1]] = q; P.lay(f[..., :3], f[..., 3] / 255)
if __name__ == '__main__':
    # the basin, 220 x 60: water between two of World 9's own columns
    P = Pic(220, 60); X, Y = P.x, P.y; d = Y - 7 - .5 * np.sin(X / 9); w = np.clip(d * 2, 0, 1) * (X > 14) * (X < 206) * (Y < 52); P.lay(np.array((74, 158, 196.)) * (1.12 - np.clip(d, 0, 50) / 95)[..., None] + np.array((10, 14, 20.)) * (np.sin(X / 13 + d / 3) * np.sin(d / 5))[..., None], w * .96); P.on((214, 244, 252), np.clip(1.2 - np.abs(d - 1) / 1.1, 0, 1) * w); P.on((166, 220, 238), np.clip(1 - np.abs(d - 7 - 1.3 * np.sin(X / 11)) / .8, 0, 1) * w * (np.sin(X / 17) > .1) * .8)
    col = Image.open(G + 'kits/w9.webp').convert('RGBA').crop((1325, 0, 1443, 236)); c = np.asarray(col).astype(np.float32).copy(); c[..., :3] = np.clip((c[..., :3] - 40) * 1.25 + 56, 0, 255); c = Image.fromarray(c.astype(np.uint8)); s_ = up(c, 27); paste(P, s_, 0, 0); P.o[..., 3] *= (P.x < 30) | (P.x > 100) | (P.o[..., 2] > .0); paste(P, s_, 193, 0); done['bowl'] = P
    B_ = done['bowl']; B_.o[..., 3] *= np.clip((52 + 1.6 * np.sin(B_.x / 2.7) + 1.1 * np.sin(B_.x / 1.1) - B_.y) / 11, 0, 1)   # (it goes over into the rock below: no straight cut)
    # the water over his feet, before him, 300 x 26: its top moves in small waves, clear above, deeper below, light lying on it
    P = Pic(300, 26); X, Y = P.x, P.y; top = 7 + 1.5 * np.sin(X / 9.5) + 1.0 * np.sin(X / 4.1 + 1) + .8 * np.sin(X / 23); d = Y - top; m = np.clip(d * 2, 0, 1) * np.clip((24 - Y) / 5, 0, 1); q = np.sin(X / 15 + 1.4 * np.sin(X / 37) + d / 2.4); c = np.array((86, 172, 210.)) * (1.10 - .014 * np.clip(d, 0, 20))[..., None] + np.array((26, 26, 22.)) * (np.clip(q - .35, 0, 1) * 1.5)[..., None]; P.lay(c, m * .80); P.on((226, 248, 253), np.clip(1.25 - np.abs(d - .9) / .95, 0, 1) * (Y < 20)); P.lay((44, 96, 128), np.clip(1.1 - np.abs(d + .5) / .5, 0, 1) * .85)
    for i, (x, w_) in enumerate(((34, 15), (78, 9), (121, 19), (170, 10), (214, 16), (262, 11))): y = 13 + (i * 37 % 5); P.on((226, 247, 252), P.line([(x + t, y + .9 * math.sin(t / 3.)) for t in np.linspace(-w_, w_, 14)], .95, 1.2) * .85 * m)
    P.o[..., 3] *= np.clip(np.minimum(X, 300 - X) / 3, 0, 1); done['wet'] = P
    for n, P in done.items(): P.small().save(f'{out}/{n}.png'); print(n, P.w, P.h)
    # the pot on its rim, 50 x 46: World 5's stained teapot
    i = Image.open(G + 'props/w5-props.webp').convert('RGBA').crop((0, 1478, 184, 1605)); i = i.crop(i.getbbox()); h = round(i.height * 150 / i.width); o = Image.new('RGBA', (150, 138)); o.paste(i.resize((150, h), Image.LANCZOS), (0, 138 - h)); o.save(f'{out}/pot.png')
