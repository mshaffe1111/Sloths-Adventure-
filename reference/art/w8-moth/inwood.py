"""8-5's way in (ART-W6, 12-26), $0: he stands IN the wood. Behind him its trunks in blue mist (World 8's own night trees, backdrops/w8night-mid.webp), over him its crown, on up into the dark, bunches and lianas hanging out of it, and one
ragged hole with the night in it. No star is seen from down there but in that hole: the sky is what he comes out under.   python3 inwood.py <repo> <out>
-> w8/wood-back.webp (one opaque strip that repeats, one dot is 1.35 px of the world) and w8/wood-in.webp with in.json (2 dots a px)"""
import sys, os, json, math; sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), q) for q in ('.', '../w9-pepper')]
from nightwood import *
from PIL import Image
root, out = sys.argv[1:3]
def noise2(h, w, s, seed, wrap=True): r = np.random.default_rng(seed).normal(0, 1, (h, w)); r = nd.gaussian_filter(r, s, mode=('nearest', 'wrap')); return r / r.std()
# --- THE TRUNKS -------------------------------------------------------------------------------------------------------------------------------------------------
T = np.asarray(Image.open(root + '/src/assets/backdrops/w8night-mid.webp').convert('RGBA')).astype(np.float32)[700:1302]; H, W = T.shape[:2]
# (its white flowers go to sleep: the brightest thing in there is to be the hole)
br = nd.gaussian_filter(np.clip((T[..., 1] - 128) / 26, 0, 1), 2.4); br = np.clip(br * 2.4, 0, 1)[..., None]; blur = np.dstack([nd.gaussian_filter(T[..., i], 9) for i in range(3)]); T[..., :3] = T[..., :3] * (1 - br) + (T[..., :3] * .16 + np.array((26, 58, 104)) * .84) * br
def layer(img, lo, hi, dx): a = img[..., 3:] / 255; l = np.clip((img[..., :3] @ np.array((.3, .5, .2), np.float32) - 26) / 74, 0, 1)[..., None]; return np.roll(np.dstack([np.array(lo) * (1 - l) + np.array(hi) * l, a]), dx, 1)
y, x = np.mgrid[0:H, 0:W].astype(np.float32); u = y / H; o = np.zeros((H, W, 3), np.float32); ky = np.array((0, .30, .62, .86, 1)); cols = np.array(((9, 19, 44), (18, 38, 78), (38, 74, 124), (34, 66, 112), (20, 42, 78)), float); o[:] = np.stack([np.interp(u, ky, cols[:, i]) for i in range(3)], -1); o += (noise2(H, W, (26, 90), 3) * 3.4)[..., None] * np.array((.5, .9, 1.3))
half = cv2.resize(T, (W // 2 + 1, int(H * .5)), interpolation=cv2.INTER_AREA)[:, :W // 2]; far = np.zeros((H, W, 4), np.float32); pad = np.hstack([half, half[:, ::-1]]); pad = np.pad(pad, ((0, 0), (0, W - pad.shape[1]), (0, 0)), 'edge'); far[int(H * .43):int(H * .43) + pad.shape[0]] = pad
for img, lo, hi, dx, k in ((far, (24, 50, 94), (40, 78, 130), 420, .80), (T, (9, 19, 46), (32, 62, 112), 0, 1.)): q = layer(img, lo, hi, dx); a = nd.gaussian_filter(q[..., 3], .6)[..., None] * k; o = o * (1 - a) + q[..., :3] * a; o += np.array((30, 58, 92)) * (np.exp(-((u - .72) / .16) ** 2) * (.16 if k < 1 else .10) * (1 + .35 * noise2(H, W, (14, 120), 5 + dx)))[..., None]
o *= (1 - .55 * np.clip((.34 - u) / .34, 0, 1))[..., None]; Image.fromarray(o.clip(0, 255).astype(np.uint8)).save(out + '/wood-back.webp', quality=80, method=6); print('back', W, H, os.path.getsize(out + '/wood-back.webp'))
# --- THE CROWN OVER HIM, 640 x 350, it repeats; its foot (y 350) lies 46 px under the roof's line, over the bright leaves on top of it ------------------------------------------
CW = 640; done.clear(); P = Pic(CW, 350); rng = np.random.default_rng(12); P.lay((8, 17, 40), np.clip((311 - P.y + 7 * np.sin(P.x * math.pi * 2 * 4 / CW) + 5 * np.sin(P.x * math.pi * 2 * 9 / CW + 1)) / 3, 0, 1))
def bough(pts, tone):
    q0 = smooth([(a, b, c) for a, b, c in pts], 90)
    for dx in (-CW, 0, CW):
        q = q0.copy(); q[:, 0] += dx
        if q[:, 0].max() < -4 or q[:, 0].min() > CW + 4: continue
        n = np.gradient(q[:, :2], axis=0); n = np.c_[-n[:, 1], n[:, 0]] / np.hypot(*n.T)[:, None]; wob = nd.gaussian_filter1d(rng.normal(0, 1, len(q)), 2.) * 1.6; w = np.maximum(q[:, 2:3] + wob[:, None], .4); A, B = q[:, :2] - n * w, q[:, :2] + n * w; xs = np.r_[A, B]; Z = P.Z; x0, x1, y0, y1 = max(0, int((xs[:, 0].min() - 3) * Z)), min(P.x.shape[1], int((xs[:, 0].max() + 3) * Z)), max(0, int((xs[:, 1].min() - 3) * Z)), min(P.x.shape[0], int((xs[:, 1].max() + 3) * Z))
        if x1 <= x0: continue
        S_ = Sub(P, x0, y0, x1, y1); m = S_.poly(np.r_[A, B[::-1]]); S_.lay(np.array(tone), m); S_.on(np.array(tone) * 1.45, S_.poly(np.r_[A, (A * .60 + B * .40)[::-1]]) * .55 * m); [S_.on(np.array(tone) * .62, S_.line((A * (1 - k) + B * k)[i:j], .9) * .8 * m) for k, i, j in ((.55, 4, 30), (.72, 22, 60), (.4, 48, 84))]; S_.lay(INK5, S_.line(A, 1.7)); S_.lay(INK5, S_.line(B, 1.7))
def leaves(n, y0, y1, big, lit, seed):
    r = np.random.default_rng(seed)
    for i in range(n): f = i / n; x_, y_ = r.uniform(0, CW), r.uniform(y0, y1); l = r.uniform(*big); d = np.clip((y_ - 50) / 260, 0, 1); blade(P, x_, y_, l, l * .25, math.pi * (.5 + r.uniform(-.46, .46)), lit * (.35 + .65 * d) * (.8 + .4 * f), wrap=CW, vein=f > .4, ink=1.05)
leaves(210, 0, 300, (17, 27), .34, 1); bough([(-40, 40, 8), (60, 74, 11), (150, 66, 10), (250, 22, 9), (330, -20, 8)], (17, 27, 52)); bough([(150, 300, 5), (200, 236, 10), (300, 192, 14), (410, 188, 13), (520, 128, 13), (610, 40, 14), (640, -14, 15)], (22, 34, 62)); bough([(312, 192, 8), (330, 140, 7), (380, 96, 5), (400, 60, 1)], (20, 31, 57)); bough([(500, 142, 8), (560, 176, 7), (600, 236, 5), (612, 290, 1.5)], (23, 36, 65))
leaves(210, 20, 312, (18, 28), .50, 2); leaves(150, 214, 312, (19, 29), .60, 3); leaves(130, 276, 326, (20, 29), .70, 4); P.on((5, 10, 26), np.clip((245 - P.y) / 245, 0, 1) ** .85 * .84); done['crown'] = P
# --- WHAT HANGS OUT OF IT: three bunches, two lianas ----------------------------------------------------------------------------------------------------------------
for k, (w, h, n) in enumerate(((96, 128, 46), (76, 92, 30), (120, 160, 66))):
    P = Pic(w, h); r = np.random.default_rng(30 + k); [P.lay((34, 40, 62), P.line([(w / 2 + a, -2), (w / 2 + a * .6 + b, h * .7)], 2.6)) for a, b in ((-w * .16, 3), (w * .14, -4))]
    for i in range(n): f = i / n; v = r.beta(1.1, 1.5); s = (1 - v) ** .7; blade(P, w / 2 + r.uniform(-.36, .36) * w * (.35 + .65 * s), 2 + v * h * .74, r.uniform(16, 25), 5.6, math.pi * (.5 + r.uniform(-.30, .30)), (.42 + .34 * f) * (1 - .28 * v), ink=1.05, vein=f > .4)
    done[f'hang{k}'] = P
def liana(w, h, pts, leaves_):
    P = Pic(w, h); q = smooth([(a, b, 0) for a, b in pts])[:, :2]; P.lay(INK5, P.line(q, 5.6)); P.lay((44, 62, 78), P.line(q, 3.4)); P.on((84, 112, 118), P.line(q - (0, .9), 1.) * .8)
    for i in range(0, len(q), 5): P.on(INK5, P.line([q[i] + (-1.6, -1.4), q[i] + (1.6, 1.4)], .8) * .7)
    for t, s, l in leaves_: i = int(t * (len(q) - 1)); blade(P, *q[i], l, l * .27, math.pi * .5 + s, .66)
    return P
done['loop'] = liana(190, 120, [(6, -4), (22, 52), (70, 98), (122, 92), (164, 46), (184, -4)], ((.2, .7, 15), (.42, -.4, 14), (.55, .3, 17), (.8, -.8, 14))); done['rope'] = liana(48, 190, [(26, -4), (20, 50), (27, 100), (20, 150), (24, 176)], ((.3, .9, 15), (.55, -.9, 16), (.8, .8, 14), (.97, 0, 19)))
# --- THE HOLE, 340 x 270, its middle at 170, 74; the roof's line lies at y 150, the step at y 242: the night in it, leaves round it that have its light on them, and what falls through -------------------------
P = Pic(340, 270); r = np.random.default_rng(8); a = np.arctan2((P.y - 74) / .80, P.x - 170); rad = np.hypot((P.y - 74) / .80, P.x - 170); edge = 64 + 7 * np.sin(a * 3 + .6) + 5 * np.sin(a * 5 + 2) + 3 * np.sin(a * 9); sky = np.clip((edge - rad) / 2, 0, 1); glow = np.exp(-(np.maximum(rad - edge * .8, 0) / 46) ** 2) * np.clip((172 - P.y) / 60, 0, 1) * np.clip(P.y / 26, 0, 1) * np.clip(P.x / 40, 0, 1) * np.clip((340 - P.x) / 40, 0, 1); P.lay((92, 138, 196), glow * .30)
v = np.clip((P.y - 20) / 110, 0, 1)[..., None]; P.lay(np.array((22, 60, 128)) * (1 - v) + np.array((58, 128, 186)) * v, sky)
for sx, sy, sr in ((142, 46, 1.5), (190, 38, 2.3), (166, 72, 1.2), (206, 82, 1.6), (134, 88, 1.9), (178, 104, 1.3), (154, 30, 1.1), (214, 58, 1.1)): d = np.hypot(P.x - sx, P.y - sy); P.on((214, 232, 255), np.clip(1 - d / (sr * 3.6), 0, 1) ** 2 * .6 * sky); P.on((255, 255, 250), np.clip((sr - d) * 2, 0, 1) * sky)
done['hole'] = P; holeP, P = P, Pic(340, 270)  # (light: soft shafts that part as they come down: a picture of its own, it lies BEHIND him)
ray = np.zeros(P.x.shape)
for x0, w0, x1, w1, k in ((150, 9, 108, 20, .9), (163, 7, 146, 13, .6), (176, 11, 180, 24, 1.), (190, 6, 214, 12, .55), (199, 5, 240, 15, .75)): t = np.clip((P.y - 118) / 124, 0, 1); c = x0 + (x1 - x0) * t; w = w0 + (w1 - w0) * t; ray = np.maximum(ray, np.exp(-((P.x - c) / w) ** 2) * k)
ray = nd.gaussian_filter(ray, 1.2 * P.Z) * np.clip((P.y - 104) / 26, 0, 1) * np.clip((252 - P.y) / 12, 0, 1); wide = np.exp(-((P.x - 172) / (38 + 40 * np.clip((P.y - 118) / 124, 0, 1))) ** 2) * np.clip((P.y - 110) / 30, 0, 1) * np.clip((252 - P.y) / 14, 0, 1); P.lay((196, 220, 250), wide * .13 + ray * .24); P.lay((206, 228, 250), np.clip(1 - np.hypot((P.x - 174) / 104, (P.y - 243) / 9), 0, 1) ** 1.2 * .50)
for i in range(22): sx, sy = r.uniform(112, 234), r.uniform(128, 236); s = r.uniform(.5, 1.15); d = np.hypot(P.x - sx, P.y - sy); P.lay((236, 244, 255), np.clip(1 - d / (s * 3), 0, 1) ** 2 * .75)
done['rays'] = P; P = holeP
# (the opening he stands in: an arch of leaves, thick at its two sides, over the place where the crown ends)
arch = smooth([(66, 232, 0), (74, 188, 0), (96, 158, 0), (134, 142, 0), (170, 138, 0), (208, 142, 0), (246, 158, 0), (268, 188, 0), (276, 232, 0)], 200)[:, :2]
for i in range(250): t = r.uniform(0, 1) ** 1.; q = arch[int(t * 199)]; side = abs(t - .5) * 2; k = i / 250; v = np.array((170, 215)) - q; ang = math.atan2(v[1], v[0]); off = r.uniform(-4, 30) * (.6 + .5 * side) * (1 - .5 * k); blade(P, q[0] - math.cos(ang) * off, q[1] - math.sin(ang) * off * .7, r.uniform(17, 27), 5.7, math.pi * .5 + r.uniform(-.8, .8), (.42 + .36 * k) * (1 - .12 * side), ink=1.05, vein=k > .4)
for i in range(104):  # (the leaves that reach into it: dark first, then some that have caught the light)
    g = r.uniform(-math.pi, math.pi); far_ = r.uniform(12, 30) if i < 70 else r.uniform(4, 16); e = 64 + 7 * math.sin(g * 3 + .6) + 5 * math.sin(g * 5 + 2) + 3 * math.sin(g * 9); l = r.uniform(17, 27); px_, py_ = 170 + math.cos(g) * (e + far_), 74 + math.sin(g) * (e + far_) * .8; k = i >= 70; blade(P, px_, py_, l, l * .25, g + math.pi + r.uniform(-.8, .8), r.uniform(.42, .6) if not k else r.uniform(.8, 1.1), tone=(46, 100, 108) if not k else (62, 126, 136), hi=(104, 164, 154) if not k else (176, 222, 214), ink=1.05)
# (single leaves that fly up as he bursts out, 34 x 18, their middle at 17, 9)
for k, (t, h) in enumerate((((58, 116, 120), (142, 196, 178)), ((46, 100, 108), (104, 164, 154)))): P = Pic(34, 18); blade(P, 3, 8, 28, 6.6, 0, 1.05, tone=t, hi=h, bend=.10); done[f'leaf{k}'] = P
# --- HER LIGHT THROUGH THE LEAVES: the roof as it is (nightwood.webp), seen against a light -----------------------------------------------------------------------------------
N = np.asarray(Image.open(root + '/src/assets/w8/nightwood.webp').convert('RGBA').crop((0, 484, 720, 856))).astype(np.float32); l = N[..., :3].mean(-1); yy = np.mgrid[0:372, 0:720][0] / 372.; gap = nd.gaussian_filter(np.clip((50 - l) / 20, 0, 1) * (N[..., 3] > 200), 1.2) * np.clip((.80 - yy) / .35, 0, 1) * np.clip((yy - .10) / .1, 0, 1)
leaf = np.clip((l - 40) / 30, 0, 1)[..., None]; L = N[..., :3] * (1 + .55 * leaf) + np.array((26, 30, 18)) * leaf; L = L * (1 - gap[..., None] * .8) + np.array((252, 240, 198)) * gap[..., None] * .8; lit = Image.fromarray(np.dstack([L, N[..., 3] * np.clip((1. - yy) / .35, 0, 1) * np.clip((yy - .03) / .20, 0, 1)]).clip(0, 255).astype(np.uint8)).resize((480, 248), Image.LANCZOS)
ims = {n: (lambda i: i.resize((i.width * 2 // 3, i.height * 2 // 3), Image.LANCZOS))(P.small()) for n, P in done.items()} | {'lit': lit}; WD = 1288; X = Y = R = 0; S = Image.new('RGBA', (WD, 2400)); box = {}
for n, i in sorted(ims.items(), key=lambda q: -q[1].height):
    if X + i.width > WD: X, Y, R = 0, Y + R + 4, 0
    S.paste(i, (X, Y)); (S.paste(i.crop((0, 0, 4, i.height)), (X + i.width, Y)) if n == 'crown' else None); box[n] = [X, Y, i.width, i.height]; X += i.width + 4; R = max(R, i.height)
S = S.crop((0, 0, WD, Y + R)); S.save(out + '/wood-in.webp', quality=86, method=6); json.dump(box, open(out + '/in.json', 'w')); print(S.size, os.path.getsize(out + '/wood-in.webp'), box); b = Image.new('RGB', S.size, (30, 58, 104)); b.paste(S, (0, 0), S); b.save(out + '/in-look.png')
