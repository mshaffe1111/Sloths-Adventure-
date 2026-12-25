"""WORLD 9'S GROUND (ART-W6, 12-25), $0: cool, hot, crust, lava; first one strip with all of them side by side, a phone's width (390 px of the world), and the same in gray.
   python3 ground.py <repo> <wood dir> <out dir>      2 dots a px for the strip
 Told apart without color:  cool = smooth, dark, still, a clear pale edge and flowers;  hot = pale, dry, broken in plates whose edges curl up, the air over it trembles, no glow;
 crust = black, flat, one thin skin with folds, lava under it;  lava = bright, smooth, no crack anywhere, it runs"""
import sys, math, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
repo, wood, out = sys.argv[1:4]; Z = 4; W, H = 390, 300; Y = 190; G = repo + '/src/assets/'; rng = np.random.default_rng(5); INK = np.array((24, 18, 24.))
yy, xx = np.mgrid[0:H * Z, 0:W * Z].astype(np.float32) / Z; img = np.zeros((H * Z, W * Z, 3)); ss = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
A = lambda p: np.asarray(Image.open(G + p).convert('RGBA')).astype(np.float32)
def on(c, k): global img; k = np.clip(k, 0, 1)[..., None]; img = img * (1 - k) + np.asarray(c, float) * k
def noise(sx, sy, seed): r = np.random.default_rng(seed).normal(0, 1, (H * Z // 4, W * Z // 4)); r = nd.gaussian_filter(r, (sy * Z / 4, sx * Z / 4)); r /= r.std(); return cv2.resize(r, (W * Z, H * Z), interpolation=cv2.INTER_CUBIC)
def poly(p, soft=1.): m = np.zeros(yy.shape, np.uint8); cv2.fillPoly(m, [np.int32(np.array(p, float) * Z * 16)], 255, cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., soft)
def line(p, w, soft=.8): m = np.zeros(yy.shape, np.uint8); cv2.polylines(m, [np.int32(np.array(p, float) * Z * 16)], False, 255, max(1, round(w * Z)), cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., soft)
def stamp(im, x, y, w=None, foot=False, k=1.):
    """a cut picture, its middle at x, its top or foot at y (px of the world), w wide"""
    h = im.shape[0] * w / im.shape[1]; p = im.copy(); p[..., :3] *= p[..., 3:] / 255; p = cv2.resize(p, (round(w * Z), round(h * Z)), interpolation=cv2.INTER_AREA if w * Z < im.shape[1] else cv2.INTER_CUBIC); x0, y0 = round((x - w / 2) * Z), round((y - (h if foot else 0)) * Z); a0, b0 = max(0, -x0), max(0, -y0); p = p[b0:, a0:][:H * Z - max(0, y0), :W * Z - max(0, x0)]; s = np.s_[max(0, y0):max(0, y0) + p.shape[0], max(0, x0):max(0, x0) + p.shape[1]]; a = np.clip(p[..., 3:] / 255, 0, 1) * k; img[s] = img[s] * (1 - a) + np.clip(p[..., :3], 0, 255) * k
C0, C1, C2 = 152, 262, 358   # (cool to here, hot to here, crust over lava to here, then open lava)
# behind: the dawn
F = A('backdrops/w9dawn-far.webp')[330:1302, 1000:2500, :3]; k = .62; b = cv2.resize(F, None, fx=k * Z / 2, fy=k * Z / 2, interpolation=cv2.INTER_CUBIC); hh = Y * Z + 8 * Z; img[:hh] = b[-hh - 60 * Z:-60 * Z, 300:300 + W * Z]; on((250, 196, 196), ss(60, Y, yy) * (yy < Y + 8) * .45)
# the rock of all of it: World 9's columns, their light turned a little to violet
T = A('ground/w9.webp')[0:1024, 0:1024, :3]; q = cv2.remap(T, ((xx * 1.75) % 1024).astype(np.float32), (((yy - Y) * 1.75 + 40) % 1024).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP); body = np.clip((q - 40) * 1.35 + 44, 0, 255) * np.array((1.02, .98, 1.08)); deep = np.clip(1.15 - (yy - Y) / 150, .35, 1.1)[..., None]
edge = Y + .9 * np.sin(xx / 19) + .6 * np.sin(xx / 7.3); land = (yy > edge).astype(float); land = nd.gaussian_filter(land, 1.); rock = land * (xx < C1 + 6); on(np.clip(body * deep, 0, 255), rock)
# --- COOL: the columns' level tops, a pale edge, moss and red flowers, and the shade's blue lying in it
cool = ss(C0 + 1.2, C0 - 1.2, xx + 1.5 * np.sin(yy / 5)); d = yy - edge
low = 13.5 + 2.2 * np.sin(xx / 8.) + 1.5 * np.sin(xx / 3.7); tops = cool * land * ss(low + .8, low - .8, d); on(np.array((158, 152, 154.)) * (1 - .016 * np.clip(d, 0, 20) + .10 * noise(8, 1.6, 1) + .05 * noise(2, 1, 4))[..., None], tops)
on((122, 152, 72), tops * ss(8.5, 6.5, d + 1.5 * noise(4, 3, 9) + 1.2 * np.sin(xx / 2.3)) * .95); on((168, 194, 102), tops * ss(3, 1.6, d + .6 * np.sin(xx / 1.7)) * .8)   # (a little moss along its edge)
xb = np.cumsum(np.r_[-14, rng.uniform(17, 34, 8)]); [on((44, 42, 54), line([(x, Y + 3), (x + 1.2, Y + 9), (x - .6, Y + 17)], .9) * tops * .8) for x in xb]; [on((206, 206, 210), line([(x + 1.3, Y + 4), (x + 2.4, Y + 9), (x + .8, Y + 13)], .8) * tops * .45) for x in xb]
on(INK, np.clip(1.1 - np.abs(d - low) / .7, 0, 1) * cool * land)
# the shade his tree throws: the stone and the moss under it are the same, only darker and a little cooler. Its edge is the crown's own outline, clump by clump; small holes of light in it. It lies on the top
# and hangs hardly 20 px over the wall (a clear blue sheet with a pale edge read as a pool: the lead, 12-25)
sh = np.zeros(yy.shape); mid_ = 62
for x, r, h in ((-12, 18, 13), (12, 19, 15), (37, 20, 12), (62, 19, 16), (84, 18, 12), (103, 13, 9)): sh = np.maximum(sh, np.clip((1 - np.hypot((xx - x) / r, (d - 4) / h)) * 14, 0, 1))
for x, y, a, b in ((8, 5.6, 4.2, 1.5), (27, 9.2, 3., 1.2), (30, 4, 2.2, .9), (47, 6.4, 4.6, 1.5), (58, 10.6, 2.6, 1.1), (73, 4.6, 3.4, 1.2), (84, 8.4, 4.4, 1.5), (99, 6, 2.8, 1.1)): sh = np.minimum(sh, 1 - .92 * np.clip((1 - np.hypot((xx - x) / a, (d - y) / b)) * 4, 0, 1))
sh = nd.gaussian_filter(sh, 1.1) * land * cool; on(img * np.array((.47, .47, .56)) + np.array((5, 4, 13.)), sh * .92)
for x, h_ in ((14, 7), (20, 5), (64, 6), (70, 8), (85, 5), (100, 6)):   # (young green in the cool of it)
    for t in (-.75, -.1, .6): b_ = [(x - 1.1, Y + 2.5), (x + t * h_ * .35 - .9, Y + 1 - h_ * .55), (x + t * h_, Y + 1 - h_ * (1.15 - .3 * abs(t))), (x + t * h_ * .35 + 1., Y + 1.6 - h_ * .5), (x + 1.1, Y + 2.5)]; on((98, 150, 66), poly(b_, .7)); on((36, 60, 36), line(b_, .55, .5) * .9)
# --- HOT: baked earth, broken in plates
hot = ss(C0 - 1.2, C0 + 1.2, xx + 1.5 * np.sin(yy / 5)) * ss(C1 + 1.5, C1 - 1.5, xx); DE = 25
px = np.array([(x + rng.uniform(-9, 9), Y + r * 11 + rng.uniform(-3.4, 3.4) + 1.5) for r in range(-1, 4) for x in np.arange(C0 - 30 + (r % 2) * 13, C1 + 30, 26)]); D = np.stack([np.hypot(xx - a, (yy - c) * 1.75) for a, c in px]); o = np.argsort(D, 0)[:2]; wx, wy = 2.2 * noise(4, 3, 21), 1.2 * noise(4, 2, 22); D = np.stack([np.hypot(xx + wx - a, (yy + wy - c) * 1.9) for a, c in px]); o = np.argsort(D, 0)[:2]; d1, d2 = np.take_along_axis(D, o, 0); gap = (d2 - d1); ci = o[0]
tone = np.array([rng.uniform(.93, 1.07) for _ in px])[ci]; cen = px[ci]; bed = hot * ss(DE + 3, DE - 3, d + 2.4 * np.sin(xx / 6.)) ; up = 3.0 * ss(11, 0, gap) ** 1.6
plate = np.array((226, 172, 130.)) * tone[..., None] * (1.06 - .012 * np.clip(d, 0, 30))[..., None] * (1 + .03 * noise(3, 1.5, 2))[..., None]
top = edge - up * (gap > 1.7); hotland = nd.gaussian_filter(((yy > top) & ((yy > edge) | (gap > 1.7))).astype(float), 1.); on(plate, bed * np.maximum(hotland * (yy > edge - 4), 0))
crack = ss(2.6, 1.3, gap); on((86, 38, 34), bed * crack * (d > -.4)); on((250, 206, 164), bed * ss(2.6, 3.4, gap) * ss(7.5, 4, gap) * (yy < cen[..., 1]) * .75 * hotland); on((166, 98, 74), bed * ss(2.6, 3.6, gap) * ss(11, 4, gap) * (yy > cen[..., 1]) * .6)
tl = np.where(gap > 1.7, edge - up, edge); fine = plate; [on((150, 92, 70), line([(a_, c_), (a_ + rng.uniform(3, 7), c_ + rng.uniform(-1, 2)), (a_ + rng.uniform(7, 11), c_ + rng.uniform(-1, 3))], .55) * bed * (gap > 4) * .7) for a_, c_ in px + rng.uniform(-4, 2, px.shape) if C0 < a_ < C1]; on(INK, hot * np.clip(1.1 - np.abs(yy - tl) / .62, 0, 1) * (gap > 1.2)); on((120, 58, 48), hot * land * ss(DE - 2, DE + 5, d + 2.4 * np.sin(xx / 6.)) * ss(DE + 20, DE + 4, d) * .38)
for x in (C0 + 12, C0 + 74, C0 + 96):   # (the air trembles)
    for s_, h_ in ((0, 34), (7, 46), (14, 30)): on((255, 246, 232), line([(x + s_ + 2.6 * math.sin(t / 6. + s_), Y - 9 - t) for t in np.arange(0, h_, 1.)], 1.3) * .62 * np.sin(np.clip((Y - 9 - yy) / h_, 0, 1) * math.pi))
# --- LAVA, smooth and bright, its running part on top
lv = ss(C1 - 1, C1 + 1, xx) * (yy > Y + 9 + 1.2 * np.sin(xx / 9)); lt = Y + 9 + 1.2 * np.sin(xx / 9); q = yy - lt; n = noise(16, 1.8, 7) * .8 + noise(6, 1., 8) * .35 + .9 * np.sin(xx / 21 + q / 5)
w_ = q + 3.2 * np.sin(xx / 17 + q / 13) + 2.0 * np.sin(xx / 7.5 - q / 9) + 1.4 * noise(12, 3, 7); v = np.clip(1.04 - q / 92 + .10 * np.sin(w_ / 3.1) + .05 * n, 0, 1); lev = v * 9; v = (np.floor(lev) + ss(.30, .70, lev - np.floor(lev))) / 9; lava = np.stack([np.interp(v, (0, .3, .6, .82, 1), c) for c in ((120, 214, 250, 255, 255), (22, 60, 126, 196, 238), (26, 24, 26, 60, 150))], -1); on(lava, lv); on((214, 84, 26), lv * np.clip(1 - np.abs(np.mod(w_ / 3.1 / 6.283 * 1., 1) - .5) / .035, 0, 1) * ss(6, 12, q) * .55 * ss(.2, .9, noise(9, 2, 31) + .4)); on((255, 250, 214), lv * ss(3, 1.4, q) * .95); on((255, 236, 150), lv * line([(x, Y + 17 + 1.6 * math.sin(x / 13)) for x in np.arange(C1, W, 2.)], 1.6) * ss(0, .8, noise(14, 9, 33)))
for x, y, r in ((372, Y + 19, 5.2), (331, Y + 34, 3.4), (268, Y + 33, 4.2), (383, Y + 42, 3.2)): h = np.hypot(xx - x, (yy - y) * 1.15); on((255, 214, 92), np.clip((r - h) * 1.5, 0, 1) * lv); on((190, 58, 24), np.clip(1.1 - np.abs(h - r) / .7, 0, 1) * lv); on((255, 252, 226), np.exp(-((xx - x + r * .35) ** 2 + (yy - y + r * .4) ** 2) / (r * .3) ** 2))
on((255, 150, 60), ss(C1 + 60, C2 + 10, xx) * np.exp(-np.clip(lt - yy, 0, 99) / 15) * (yy < lt) * .5)
# --- CRUST: 
# the slab World 9 already owns (kits/w9.webp), its green off it, made black: so its two other states, cracked and broken in two, fit it
SL = A('kits/w9.webp')[798:940, 1028:1588].copy(); c = SL[..., :3]; gr = c.mean(-1, keepdims=True); green = np.clip((c[..., 1] - c[..., 2] - 4) / 10, 0, 1); green = nd.gaussian_filter(nd.maximum_filter(green, 7), 2)[..., None]; c = gr * np.array((.98, .92, 1.04)); c = c * (1 - green * .35); lum = c.mean(-1, keepdims=True); c = np.clip((c - 22) * .80 + 13, 0, 255); c = c * (1 + .55 * np.clip((lum - 62) / 40, 0, 1)); SL[..., :3] = c; lb, n_ = nd.label(SL[..., 3] > 60); SL[..., 3] *= nd.binary_dilation(lb == 1 + np.argmax(nd.sum(np.ones(lb.shape), lb, range(1, n_ + 1))), iterations=2)
wide = C2 - C1 + 10; hs = wide * 142 / 560; glow = np.exp(-((yy - (Y + 15)) / 3.5) ** 2) * ss(C1, C1 + 8, xx) * ss(C2 + 8, C2 - 4, xx); on((90, 26, 20), np.exp(-((yy - (Y + 17.5)) / 2.4) ** 2) * ss(C1 + 2, C1 + 10, xx) * ss(C2 + 4, C2 - 8, xx) * lv * .8); stamp(SL, C1 + wide / 2 - 2, Y - 4, wide); on((255, 138, 46), glow * .42 * (img.sum(-1) < 300))
# the line of the land, then what stands there
on(INK, np.clip(1.15 - np.abs(yy - edge) / .62, 0, 1) * (xx < C0))
on(INK, line([(C1 - .5, Y - 1), (C1 + .5, Y + 40), (C1 - 1, Y + 74), (C1 + 1, H)], 1.4) * (yy > Y + 14))
P = lambda p: np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
fl = A('ground/w9.webp')[2056:2126, 290:560]; stamp(fl, 135, Y + 4.5, 62, True) if 0 else None
tr = P(wood + '/tree.png'); stamp(tr, 44, Y + 3.5, 196 * .84, True)
for x0_, x1_, x, w_, fl_ in ((296, 338, 80, 17, 1), (342, 384, 96, 13, 0)):   # (its own red flowers, open)
    q_ = A('ground/w9.webp')[2050:2108, x0_:x1_].copy(); sat = q_[..., :3].max(-1) - q_[..., :3].min(-1); q_[..., 3] *= np.where(np.arange(58)[:, None] > 40, np.clip((sat - 26) / 10, 0, 1), 1); q_[..., :3] = np.clip((q_[..., :3] - 60) * 1.3 + 74, 0, 255); stamp(q_[:, ::-1] if fl_ else q_, x, Y + 3, w_, True)
him = Image.open(G + 'hero/hero-story.webp').convert('RGBA').crop((670, 0, 770, 208)); him = him.crop(him.getbbox()); h_ = np.asarray(him).astype(np.float32); print('him', him.size); stamp(h_, 206, Y + 1, 78 * him.width / him.height, True)
im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).resize((W * 2, H * 2), Image.LANCZOS); im.save(out + '/strip.png'); g = im.convert('L').convert('RGB'); o = Image.new('RGB', (W * 2, H * 4 + 10), (255, 255, 255)); o.paste(im, (0, 0)); o.paste(g, (0, H * 2 + 10)); o.save(out + '/strip-both.png')
