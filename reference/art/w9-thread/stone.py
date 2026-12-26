"""9-8's TOWER (ART-W6, 12-26), $0: its walls, its floors, the mountain it is built against. Old hand-laid blocks, blue and cold, so that everything warm is the spark's.
   python3 stone.py <repo> <out>     -> w9-thread-stone.webp and stone.json (its parts: 1.5 dots a px of the world; slab and slat 2)"""
import sys, json, math, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; G = cv2.GaussianBlur
def noise(h, w, s, seed, sx=None):
    r = np.random.default_rng(seed).normal(0, 1, (h, w)); r = nd.gaussian_filter(r, (s, sx or s), mode='wrap'); return (r / r.std()).astype(np.float32)
def blocks(W, H, courses, seed, base, joint, spread, wide=(58, 128), Z=1.5, crack=3, soft=1.):
    """courses of blocks that meet themselves on every side; `base`: their color, `spread`: how much one differs from the next"""
    h, w = round(H * Z), round(W * Z); y, x = np.mgrid[0:h, 0:w].astype(np.float32) / Z; rng = np.random.default_rng(seed)
    x = x + 1.5 * noise(h, w, 9, seed + 1) + .5 * noise(h, w, 3, seed + 2); y = y + 1.3 * noise(h, w, 10, seed + 3) + .4 * noise(h, w, 3, seed + 4)
    c = np.zeros((h, w, 3), np.float32) + np.array(joint, np.float32); y0 = 0.
    for hh in courses:
        cuts = []; at = rng.uniform(0, wide[0])
        first = at
        while at < first + W - wide[0] * .8: cuts.append(at); at += rng.uniform(*wide)
        cuts.append(first + W)
        for a, b in zip(cuts, cuts[1:]):
            for sh in (-W, 0, W):
                for sv in (-H, 0, H):
                    if b + sh < -8 or a + sh > W + 8 or y0 + hh + sv < -8 or y0 + sv > H + 8: continue
                    q = np.random.default_rng(int(a * 97 + y0 * 13 + seed)); u, v = (x - a - sh), (y - y0 - sv); bw = b - a; m = 7.
                    X0, X1, Y0, Y1 = [int(max(0, min(n, z * Z))) for z, n in ((a + sh - 8, w), (b + sh + 8, w), (y0 + sv - 8, h), (y0 + hh + sv + 8, h))]
                    if X1 <= X0 or Y1 <= Y0: continue
                    s_ = np.s_[Y0:Y1, X0:X1]; U, V = u[s_], v[s_]; r = q.uniform(5, 11); dx = np.abs(U - bw / 2) - (bw / 2 - 1.7 - r); dy = np.abs(V - hh / 2) - (hh / 2 - 1.7 - r); d = np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) + np.minimum(np.maximum(dx, dy), 0) - r
                    k = np.clip(.5 - d * Z * .8, 0, 1)[..., None]; tone = 1 + spread * q.normal(0, .8); warm = q.normal(0, .03); col = np.array(base) * tone * np.array((1 + warm, 1, 1 - warm))
                    lit = 1.10 - .26 * np.clip(V / hh, 0, 1) - .05 * np.clip(U / bw, 0, 1); edge = np.exp(-((d + 2.6) / 1.6) ** 2); top = edge * np.clip((hh * .35 - V) / (hh * .3), 0, 1); low = edge * np.clip((V - hh * .6) / (hh * .3), 0, 1)
                    z = col * lit[..., None] * (1 + (.42 * top - .30 * low)[..., None] * soft); c[s_] = c[s_] * (1 - k) + z * k
        y0 += hh
    c *= (1 + .055 * noise(h, w, 2.2, seed + 7) + .05 * noise(h, w, 16, seed + 8) + .02 * noise(h, w, .7, seed + 9))[..., None]
    for i in range(crack):  # (a crack or two, and chips)
        q = np.random.default_rng(seed * 7 + i); px, py = q.uniform(0, w), q.uniform(0, h); an = q.uniform(1.1, 2.); pts = [(px, py)]
        for _ in range(q.integers(7, 12)): an += q.normal(0, .45); an = np.clip(an, .5, 2.6); l = q.uniform(6, 13) * Z; px += math.cos(an) * l; py += math.sin(an) * l; pts.append((px, py))
        m = np.zeros((h * 3, w * 3), np.uint8); cv2.polylines(m, [np.int32((np.array(pts) + (w, h)) * 8)], False, 255, 2, cv2.LINE_AA, 3); m = m.reshape(3, h, 3, w).max((0, 2)) / 255.; c *= (1 - .55 * m)[..., None]; c *= 1 + (.22 * np.roll(m, (2, 2), (0, 1)) * (1 - m))[..., None]
    return np.clip(c, 0, 255)
def strip(W, H, seed, base, Z=2):
    """a floor from the side: slabs of it, their upper edge the lightest line in the tower"""
    h, w = H * Z, W * Z; y, x = np.mgrid[0:h, 0:w].astype(np.float32) / Z; rng = np.random.default_rng(seed); c = np.zeros((h, w, 3), np.float32) + (15, 16, 24); cuts = [0.]
    while cuts[-1] < W - 62: cuts.append(cuts[-1] + rng.uniform(34, 62))
    cuts.append(W); yy = y + .5 * noise(h, w, 5, seed + 1, 12); xx = x + .7 * noise(h, w, 4, seed + 2)
    for i, (a, b) in enumerate(zip(cuts, cuts[1:])):
        for sh in (-W, 0, W):
            bw = b - a; U, V = xx - a - sh, yy - rng.uniform(-.3, .5) * 0; r = 3.2; dx = np.abs(U - bw / 2) - (bw / 2 - .8 - r); dy = np.abs(V - H / 2 + .2) - (H / 2 - .9 - r); d = np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) + np.minimum(np.maximum(dx, dy), 0) - r
            k = np.clip(.5 - d * Z * .8, 0, 1)[..., None]; t = 1 + .10 * np.random.default_rng(seed + i * 5).normal(0, 1); lit = np.interp(V / H, (0, .16, .24, .7, 1), (1.02, 1., .80, .62, .42)); z = np.array(base) * t * lit[..., None]; topl = np.clip((3.6 - V) / 1.4, 0, 1)[..., None]; z = z + (np.array((178, 186, 208.)) * (.93 + .07 * t) - z) * topl * .82; c = c * (1 - k) + z * k
    c *= (1 + .05 * noise(h, w, 1.6, seed + 7) + .03 * noise(h, w, .7, seed + 9))[..., None]; a = np.full((h, w, 1), 255.); return np.dstack([np.clip(c, 0, 255), a])
wall = blocks(480, 480, (62, 54, 70, 58, 66, 52, 64, 54), 5, (48, 53, 73), (20, 21, 32), .10, crack=0, soft=.62)
face = blocks(320, 320, (44, 40, 46, 38, 42, 36, 40, 34), 11, (76, 81, 102), (24, 25, 37), .10, (40, 84), crack=0)
g = np.asarray(Image.open(f'{root}/src/assets/ground/w9.webp').convert('RGB').crop((0, 0, 1024, 1024)).resize((768, 768), Image.LANCZOS)).astype(np.float32); 
def meet(a, n):   # (its lower and right edge run over into what begins again there)
    for ax in (0, 1): a = np.moveaxis(a, ax, 0); L = len(a) - n; t = np.linspace(0, 1, n)[:, None, None]; t = t * t * (3 - 2 * t); b = a[:L].copy(); b[:n] = a[L:] * (1 - t) + a[:n] * t; a = np.moveaxis(b, 0, ax)
    return a
g = np.asarray(Image.open(f'{root}/src/assets/ground/w9.webp').convert('RGB').crop((0, 0, 1024, 1024)).resize((834, 834), Image.LANCZOS)).astype(np.float32); g = meet(g, 66)[:768, :768]; l = g @ np.array((.3, .59, .11), np.float32); rock = np.stack([np.interp(l, (0, 40, 80, 130), t) for t in ((7, 30, 62, 104), (8, 32, 66, 110), (14, 45, 86, 134))], -1)
slab, slat = strip(240, 24, 3, (112, 118, 140)), strip(240, 14, 8, (104, 110, 131))
P = {'wall': (wall, 1.5), 'face': (face, 1.5), 'rock': (rock, 1.5), 'slab': (slab, 2), 'slat': (slat, 2)}; at = {'wall': (0, 0), 'rock': (724, 0), 'face': (0, 772), 'slab': (484, 772), 'slat': (484, 824)}
sheet = Image.new('RGB', (1492, 1252)); T = {}
for n, (a, z) in P.items():
    im = Image.fromarray(a[..., :3].round().astype(np.uint8)); sheet.paste(im, at[n]); T[n] = [*at[n], im.width, im.height, 0, 0, round(im.width / z), round(im.height / z)]
sheet.save(f'{out}/w9-thread-stone.webp', quality=82, method=6); json.dump(T, open(f'{out}/stone.json', 'w')); print(T); sheet.save(f'{out}/stone-look.png')

# --- the night outside: World 9's own, its fires far off and almost out: nothing out there is as warm as his spark
n = np.asarray(Image.open(f'{root}/src/assets/backdrops/w9night-far.webp').convert('RGB')).astype(np.float32); v = n @ np.array((.42, .42, .16), np.float32); hot = np.clip((n[..., 0] - n[..., 2] - 120) / 110, 0, 1) * np.clip((n[..., 1] - 40) / 110, 0, 1)
cold = np.stack([np.interp(v, (0, 20, 60, 120, 200), t) for t in ((8, 17, 35, 62, 96), (10, 21, 42, 74, 110), (18, 36, 68, 108, 146))], -1); smo = np.clip(hot * 1.15, 0, 1)[..., None] * .74; cold = cold * (1 - smo) + (np.array((196, 92, 54)) + np.array((40, 58, 40)) * np.clip((v - 120) / 80, 0, 1)[..., None]) * smo
# (a few stars, high up, where the sky is open and nothing burns)
h, w = v.shape; rng = np.random.default_rng(98); yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); calm = G(np.abs(v - G(v, (0, 0), 6)), (0, 0), 8) < 1.6; put = []
for _ in range(4000):
    x, y = rng.uniform(8, w - 8), rng.uniform(6, h * .40) * rng.uniform(.25, 1)
    if len(put) > 95 or not calm[int(y), int(x)] or v[int(y), int(x)] > 34 or hot[int(y), int(x)] > .03 or any(np.hypot(x - a, y - b) < 52 for a, b in put): continue
    put.append((x, y)); q = rng.choice((1.2, 1.7, 2.5), p=(.55, .33, .12)); f = rng.uniform(.5, .95) * (1.1 - y / (h * .5)); sl = np.s_[max(0, int(y) - 12):int(y) + 13, max(0, int(x) - 12):int(x) + 13]; dx, dy = xx[sl] - x, yy[sl] - y; k = np.exp(-(dx * dx + dy * dy) / (2 * (q * .8) ** 2)) + (q > 2) * .55 * (np.exp(-np.abs(dx) / 3.2 - np.abs(dy) * 1.5) + np.exp(-np.abs(dy) / 3.2 - np.abs(dx) * 1.5)); cold[sl] = cold[sl] + (np.array((226, 232, 246)) - cold[sl]) * np.clip(k * f, 0, 1)[..., None]
print(len(put), 'stars')
Image.fromarray(np.clip(cold, 0, 255).round().astype(np.uint8)).save(f'{out}/w9quiet-far.webp', quality=82, method=6)
