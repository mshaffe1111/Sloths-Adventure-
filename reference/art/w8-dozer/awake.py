"""8-6's Dozer with her eyes open (ART-W6, 12-25), $0, painted here on her own picture: `peek` one eye half open, `one` that eye open, `woke` both, wide, her mouth a little o, her brows up: just woken, surprised, not cross.
   python3 awake.py <repo> <out>     adds the three to dozer.webp and dozer.json; each: x, y, w, h in the sheet, and where its corner lies in `asleep` (the sheet's px)"""
import sys, json, math
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; I = Image.open(root + '/src/assets/w8/dozer.webp').convert('RGBA'); J = json.load(open(root + '/src/assets/w8/dozer.json')); K = 8
X0, Y0, W, H = 230, 90, 122, 92  # (her face, in `asleep`)
b0 = np.asarray(I.crop((X0, Y0, X0 + W, Y0 + H))).astype(np.float32); B = cv2.resize(b0, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC).clip(0, 255); y, x = np.mgrid[0:H * K, 0:W * K].astype(np.float32); x = x / K + X0; y = y / K + Y0
INK = np.array((22, 13, 32.)); WHITE = np.array((232, 226, 240.)); LID = np.array((112, 82, 136.))
def ell(cx, cy, rx, ry, deg=0., soft=1.):  # (px inside its edge, about)
    a = math.radians(deg); u = (x - cx) * math.cos(a) + (y - cy) * math.sin(a); v = -(x - cx) * math.sin(a) + (y - cy) * math.cos(a); r = np.hypot(u / rx, v / ry); return (1 - r) * min(rx, ry), u, v
def m(d, soft=.35): return np.clip(d / soft + .5, 0, 1)
def on(o, c, a): return o * (1 - a[..., None]) + np.broadcast_to(np.asarray(c, float), o.shape) * a[..., None]
def stroke(o, pts, w, c, k=1.):
    t = np.linspace(0, 1, 60)[:, None]; a, q, e = (np.array(p, float) for p in pts); P = (1 - t) ** 2 * a + 2 * t * (1 - t) * q + t * t * e; d = np.full(x.shape, 1e9, np.float32); wd = np.zeros(x.shape, np.float32)
    for i, (px, py) in enumerate(P): dd = np.hypot(x - px, y - py) - w / 2 * (.35 + .65 * math.sin(math.pi * (i + 4) / 67)); d = np.minimum(d, dd)
    return on(o, c, m(-d) * k)
def eye(o, cx, cy, rx, ry, deg, patch, open_, look):
    """one open eye in its dark patch: `open_` 0..1 how far the lid is up; `look`: where its iris lies"""
    pd, _, pv = ell(*patch); pry = patch[3]; calm = LID * (1.02 + .10 * np.clip(pv / pry, -1, 1))[..., None]; o = o * (1 - m(pd - 1.1, 1.2)[..., None]) + calm * m(pd - 1.1, 1.2)[..., None]  # (the shut lid goes)
    d, u, v = ell(cx, cy, rx, ry, deg); lid = -ry + 2 * ry * (1 - open_) + ry * .55 * (u / rx) ** 2 * (0 < open_ < 1); see = m(d) * m(v - lid); o = on(o, INK, m(d + 1.5) * m(v - lid + 1.2))
    o = on(o, WHITE, see); o = on(o, (150, 132, 176), see * np.clip(1 - (v - lid) / (ry * .55), 0, 1) * .75)  # (the lid's shade on the white)
    ix, iy, k = look; di, iu, iv = ell(cx + ix, cy + iy, rx * k, ry * k, deg); g = np.clip(iv / (ry * k) * .5 + .5, 0, 1)[..., None]; iris = np.array((62, 34, 104)) * (1 - g) + np.array((186, 128, 222)) * g
    o = on(o, INK, see * m(di + .7)); o = o * (1 - (see * m(di - .3))[..., None]) + iris * (see * m(di - .3))[..., None]; o = on(o, (12, 7, 20), see * m(ell(cx + ix, cy + iy - .3, rx * k * .56, ry * k * .58, deg)[0]))
    o = on(o, (255, 252, 255), see * m(ell(cx + ix + rx * .24, cy + iy - ry * k * .42, rx * .25, ry * .22)[0])); o = on(o, (226, 206, 250), see * m(ell(cx + ix - rx * .24, cy + iy + ry * k * .44, rx * .12, ry * .10)[0])); return o
near, far = (261.6, 136.2, 25.0, 27.4, 0.), (328.0, 153.9, 8.6, 20.4, 9.)
def face(open_, both):
    o = B[..., :3].copy(); o = eye(o, 262.6, 136.4, 18.4, 21.2, 0, near, open_, (1.6, -.6, .66) if both else (1.6, 1.4, .74))
    if open_ < 1:  # (the edge of her lid, thick, a little past the eye at both ends)
        top = 136.4 - 21.2 + 42.4 * (1 - open_); q = [u for u in np.linspace(0, 1, 200) if top + 21.2 * .55 * u * u - 136.4 <= 21.2 * math.sqrt(1 - u * u)][-1]; w_ = 18.4 * q + 1.4; e = top + 21.2 * .55 * q * q; o = stroke(o, ((262.6 - w_, e), (262.6, 2 * top - e), (262.6 + w_, e)), 4.4, INK)
    if both:
        o = eye(o, 327.6, 153.2, 6.3, 15.8, 9, far, 1, (.5, -.4, .68)); mm = (m(ell(300.8, 163.8, 13, 9)[0]) > .5).astype(np.uint8); o = cv2.inpaint(o.clip(0, 255).astype(np.uint8), mm, 14, cv2.INPAINT_TELEA).astype(np.float32); s = nd.gaussian_filter(o, (2.4 * K, 2.4 * K, 0)); e = nd.gaussian_filter(mm.astype(np.float32), 5)[..., None]; o = o * (1 - e) + s * e
        o = on(o, INK, m(ell(301, 164.2, 5.2, 6.3)[0])); o = on(o, (96, 44, 72), m(ell(301, 164.4, 3.7, 4.8)[0])); o = on(o, (206, 122, 146), m(ell(301, 167.6, 2.9, 2.4)[0]) * m(ell(301, 164.4, 3.7, 4.8)[0]))
        o = stroke(o, ((247, 105.2), (260, 96.4), (274.5, 104)), 4.2, (112, 84, 128)); o = stroke(o, ((323.4, 129.6), (330.6, 124.2), (335.4, 131.4)), 3.2, (112, 84, 128))
    return o
S_ = I.copy(); at = {'peek': (290, 322), 'one': (416, 322), 'woke': (290, 418)}; look = Image.new('RGB', (377 * 3 * 2 // 2 + 0, 206 * 3), (44, 58, 104))
for n, o in (('peek', face(.42, False)), ('one', face(.93, False)), ('woke', face(1, True))):
    ch = nd.gaussian_filter((np.abs(o - B[..., :3]).sum(-1) > 6).astype(np.float32), .4 * K); ch = np.clip(nd.gaussian_filter(nd.binary_dilation(ch > .3, iterations=K // 2).astype(np.float32), .5 * K) * 1.2, 0, 1) * np.clip(B[..., 3] / 180, 0, 1)
    e = np.minimum(np.minimum(np.arange(W * K)[None], W * K - 1 - np.arange(W * K)[None]), np.minimum(np.arange(H * K)[:, None], H * K - 1 - np.arange(H * K)[:, None])); ch = ch * np.clip(e / K / 1.5 - .3, 0, 1)
    p = cv2.resize(np.dstack([o * ch[..., None], ch * 255]).astype(np.float32), (W, H), interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3); q = Image.fromarray(p.clip(0, 255).round().astype(np.uint8)); S_.paste(Image.new('RGBA', (W, H)), at[n]); S_.paste(q, at[n]); J[n] = [*at[n], W, H, X0, Y0]
S_.save(out + '/dozer.webp', quality=92, method=6, alpha_quality=95); json.dump(J, open(out + '/dozer.json', 'w'), separators=(',', ':')); print(S_.size, J)
L = Image.new('RGB', (4 * 380, 206 * 3 + 8), (44, 58, 104))
for i, n in enumerate(('asleep', 'peek', 'one', 'woke')):
    c = S_.crop((0, 0, 377, 206)); 
    if n != 'asleep': c.alpha_composite(S_.crop((at[n][0], at[n][1], at[n][0] + W, at[n][1] + H)), (X0, Y0))
    L.paste(c, (i * 380, 0), c); c2 = c.crop((200, 30, 377, 206)).resize((354, 352), 3); L.paste(c2, (i * 380, 212), c2); c3 = c.resize((94, 52), 1); L.paste(c3, (i * 380 + 140, 566), c3)
L.save(out + '/awake-look.png')
