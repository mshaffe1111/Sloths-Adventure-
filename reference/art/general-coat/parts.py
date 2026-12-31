"""parts.py (ART-W6, 12-31, a TRIAL): the General in his coat taken apart out of our own story painting (gn.narrow, cels-0) and put together again with his club up. $0, nothing repainted."""
import numpy as np, cv2, math, sys
from PIL import Image
SRC, OUT = sys.argv[1:3]; A = np.asarray(Image.open(SRC).convert('RGBA')).astype(np.float32); H, W = A.shape[:2]
def poly(p, soft=.7): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(np.array(p) * 8).astype(np.int32)], 255, cv2.LINE_AA, 3); return cv2.GaussianBlur(m, (0, 0), soft).astype(np.float32) / 255
def part(p): r = A.copy(); r[..., 3] *= poly(p); return r
ARM = [(148, 196), (170, 206), (190, 214), (208, 231), (222, 226), (240, 232), (236, 252), (220, 290), (222, 312), (232, 338), (244, 372), (243, 382), (252, 408), (243, 402), (240, 420), (222, 452), (200, 458), (186, 452), (178, 432), (170, 410), (160, 384), (148, 352), (138, 330), (126, 300), (136, 260), (148, 226)]
PLATE = [(140, 128), (165, 74), (178, 78), (196, 100), (204, 70), (226, 66), (240, 108), (258, 112), (272, 130), (279, 160), (279, 192), (240, 222), (208, 238), (182, 216), (148, 212), (150, 180)]
HEAD = [(300, 62), (330, 28), (372, 22), (410, 24), (446, 60), (456, 100), (452, 150), (436, 182), (424, 192), (424, 208), (408, 230), (372, 268), (360, 266), (320, 238), (274, 200), (278, 160), (262, 126), (246, 112), (274, 96)]
CLUB1 = [(148, 20), (160, 2), (178, -2), (260, 5), (300, 40), (300, 66), (284, 88), (262, 106), (236, 96), (150, 62)]
FAR = [(404, 214), (424, 202), (436, 214), (452, 236), (452, 208), (450, 186), (452, 168), (462, 146), (515, 146), (538, 175), (533, 196), (532, 234), (520, 262), (506, 306), (470, 328), (440, 330), (398, 296), (400, 280)]
HAND = [(536, 190), (590, 204), (590, 250), (560, 250), (532, 226)]
def warp(r, M, size, back=False): pre = r.copy(); pre[..., :3] *= pre[..., 3:] / 255; w = cv2.warpAffine(pre, M, size, flags=cv2.INTER_CUBIC, borderValue=0); return np.clip(w, 0, 255)
def put(c, w): k = w[..., 3:] / 255; c[:] = w + c * (1 - k)
def turn(p, deg, to, k=1., flip=False):
    a = math.radians(deg); c, s = math.cos(a) * k, math.sin(a) * k; M = np.array([[c, -s, 0], [s, c, 0]], np.float64)
    if flip: M = M @ np.diag([-1, 1, 1]) if M.shape == (3, 3) else np.array([[-c, -s, 0], [-s, c, 0]], np.float64)
    M[:, 2] = np.array(to) - M[:, :2] @ np.array(p); return M
# ---- the coat without arms: the green goes on under the arm that hung before it, the belt too
C = A.copy(); arms = np.clip(poly(ARM) + poly(PLATE) + poly(FAR) + poly(HAND) + poly(CLUB1), 0, 1); hole = arms > .02; cape = (A[..., 0] > A[..., 1] * 1.6) & (A[..., 3] > 200)
body = poly([(166, 206), (212, 190), (300, 196), (404, 206), (412, 236), (401, 270), (398, 300), (400, 316), (394, 344), (410, 392), (424, 452), (434, 500), (434, 512), (380, 538), (280, 546), (270, 532), (200, 510), (140, 504), (126, 492), (140, 440), (158, 392), (166, 340), (172, 300), (160, 260)], .6)
green = np.zeros((H, W, 3), np.float32) + (70, 76, 54); y, x = np.mgrid[0:H, 0:W].astype(np.float32); shade = np.clip((214 - x) / 60, 0, 1) * .42; green = green * (1 - shade)[..., None]
known = (A[..., 3] > 240) & ~hole & (body > .9); src = np.where(known[..., None], A[..., :3], 0).astype(np.uint8)
t = cv2.inpaint(np.where(known[..., None], A[..., :3], green).astype(np.uint8), (hole & (body > .5) & (y < 306)).astype(np.uint8), 5, cv2.INPAINT_TELEA) if False else None
fill = green.copy(); belt = (np.abs(y - (318 - (x - 224) * -.02) - 11 + (224 - x) * .16) < 17) & (x < 236); fill[belt] = (76, 47, 42); e = (np.abs(np.abs(y - (318 - (x - 224) * -.02) - 11 + (224 - x) * .16) - 17) < 2.2) & (x < 236); fill[e] = (18, 14, 14)
under = np.dstack([fill, body * 255]); ins = cv2.distanceTransform((body > .5).astype(np.uint8), cv2.DIST_L2, 5); ink = np.clip((4.6 - ins) / 1.2, 0, 1)[..., None]; under[..., :3] = under[..., :3] * (1 - ink) + np.array((16, 14, 14)) * ink
top = A.copy(); top[..., 3] *= 1 - np.clip(cv2.GaussianBlur(cv2.dilate(arms, np.ones((3, 3))), (0, 0), .8), 0, 1); top[..., 3] *= 1 - poly(HEAD); 
# ---- the club whole: its two seen ends, the hidden middle between them out of the shaft
deg = math.degrees(math.atan2(225 - 48, 566 - 200)); L = 470; CL = np.zeros((150, L + 40, 4), np.float32)
def flat(p, a, at): return warp(part(p), turn(a, -deg, at), (L + 40, 150))
h = flat(HAND, (566, 225), (440, 75)); b = flat(CLUB1, (200, 48), (70, 75)); shaft = np.zeros_like(CL)
def rows(q): r = np.nonzero(q[:, :, 3].mean(1) > 200)[0]; return r[0], r[-1]
r0, r1 = rows(b[:, 56:70]), rows(h[:, 414:426]); tex = b[:, 40:88]; x0, x1 = 138, 416  # (the wood of its thick end, drawn out and narrowed to its grip)
for k in range(x1 - x0):
    u = k / (x1 - x0); t0, t1 = r0[0] * (1 - u) + r1[0] * u, r0[1] * (1 - u) + r1[1] * u; v = (np.arange(150) - t0) / (t1 - t0) * (r0[1] - r0[0]) + r0[0]; m = 4 + 40 * abs((k / 84.) % 2 - 1); col = cv2.remap(tex, np.full((150, 1), m, np.float32), v.astype(np.float32)[:, None], cv2.INTER_LINEAR).reshape(150, 4); a = np.clip(np.minimum(v - r0[0] + 1, r0[1] + 1 - v) * .8, 0, 1); d = np.minimum(np.arange(150) - t0, t1 - np.arange(150)); col[:, :3] = np.where((d < 2.6)[:, None], (16, 13, 12), col[:, :3]); shaft[:, x0 + k] = col; shaft[:, x0 + k, 3] = a * 255; shaft[:, x0 + k, :3] *= a[:, None]
put(CL, shaft); put(CL, h); put(CL, b)
def show(name, f, size=(860, 860), at=(140, 270)):
    c = np.zeros((size[1], size[0], 4), np.float32); f(c, size, np.array(at, float)); a = c[..., 3:]; rgb = np.where(a > 0, c[..., :3] / np.maximum(a, 1e-3) * 255, 0); Image.fromarray(np.dstack([rgb, a]).round().clip(0, 255).astype(np.uint8), 'RGBA').save(f'{OUT}/{name}.png')
def move(at): return np.array([[1, 0, at[0]], [0, 1, at[1]]], np.float64)
CAPE = [(152, 200), (166, 214), (172, 300), (170, 400), (140, 480), (100, 470), (90, 380), (120, 290)]
CLAWS = [(188, 410), (246, 410), (238, 440), (204, 460), (186, 452)]
def cloak(c, z, at): m = np.zeros((H, W, 4), np.float32); q = poly(CAPE); m[..., :3] = (62, 22, 26); m[..., 3] = q * 255; put(c, warp(m, move(at), z))
def held(c, z, r, M, grip): put(c, warp(r, M, z)); return M
def overhead(c, z, at):
    T = move(at); p = lambda r, M: put(c, warp(r, M, z)); far = part(ARM); far[..., :3] *= .8; claws = part(CLAWS); F = turn((190, 222), 206, at + (386, 232), 1.0); N = turn((190, 222), 172, at + (210, 214)); K = turn((255, 75), -12, at + (300, 6)) 
    p(far, F); cloak(c, z, at); put(c, warp(under, T, z)); put(c, warp(top, T, z)); p(part(ARM), N); put(c, warp(CL, K, z)); fc = claws.copy(); fc[..., :3] *= .85; p(fc, F); p(claws, N); p(part(HEAD), turn((360, 200), -7, at + (356, 200))); p(part(PLATE), turn((214, 170), -16, at + (206, 196)))

UPPER = [(401, 238), (408, 214), (421, 205), (436, 214), (452, 236), (470, 250), (500, 300), (470, 326), (440, 332), (412, 316), (401, 296)]
FORE = [(462, 200), (520, 222), (534, 232), (522, 262), (508, 306), (470, 328), (440, 330), (424, 306), (436, 262), (452, 236)]
PAW = [(452, 208), (449, 186), (452, 168), (462, 146), (515, 146), (538, 175), (533, 196), (530, 206), (586, 206), (590, 250), (560, 250), (520, 228), (506, 218), (466, 208)]
SCRAP = [(180, 58), (187, 84), (196, 97), (206, 97), (210, 84), (213.5, 76), (217, 76), (222, 84), (230, 98), (240, 101), (262, 106), (262, 40), (190, 30)]
def dot(c, z, xy, r, col): m = np.zeros((z[1], z[0]), np.uint8); cv2.circle(m, tuple(int(round(v * 8)) for v in xy), int(r * 8), 255, -1, cv2.LINE_AA, 3); a = m[..., None].astype(np.float32); put(c, np.dstack([a / 255 * np.array(col, np.float32), a]))
def raised(c, z, at, up, fo, wr):
    T = move(at); p = lambda r, M: put(c, warp(r, M, z)); go = lambda M, q: M @ np.array([q[0], q[1], 1.]); sh = np.array((414., 232.)); el = (462., 296.); wrist = (496., 226.); ink_u = cv2.GaussianBlur((poly(UPPER, .1) > .5).astype(np.float32), (0, 0), .6); d_u = cv2.distanceTransform((ink_u > .5).astype(np.uint8), cv2.DIST_L2, 5); UP_ = part(UPPER); nearcut = poly([(380, 200), (412, 200), (412, 300), (452, 320), (452, 345), (380, 345)]) * np.clip((3.6 - d_u) / 1.2, 0, 1) * (ink_u > .5); UP_[..., :3] *= (1 - nearcut)[..., None]; rest = A.copy(); rest[..., 3] *= 1 - poly(SCRAP); rest[..., 3] *= 1 - np.clip(poly([(412, 206), (416, 190), (446, 196), (454, 140), (600, 140), (600, 345), (404, 345), (398, 300), (401, 276), (405, 250), (409, 226)]) , 0, 1)
    gone = poly(CLUB1); rest[..., 3] *= 1 - gone * (1 - np.clip(poly(HEAD) + poly(PLATE), 0, 1))
    U = turn(sh, up, at + sh); E = go(U, el); F = turn(el, fo, E); Wp = go(F, wrist); K = turn(wrist, wr, Wp)
    # the club whole, laid along the paw's own bit of handle
    a = math.radians(deg + wr); C0 = go(K, (566, 225)); club = turn((440, 75), deg + wr, C0); 
    p(CL, club); p(part(PAW), K); p(part(FORE), F); p(UP_, U); line = np.zeros((H, W), np.uint8); cv2.polylines(line, [np.round(np.array([(407, 230), (402.5, 250), (398.5, 276), (396.5, 300)]) * 8).astype(np.int32)], False, 255, 4, cv2.LINE_AA, 3); lk = cv2.GaussianBlur(line, (0, 0), .5).astype(np.float32)[..., None] / 255; ra = rest[..., 3:] / 255; na = np.maximum(ra, lk); rest = np.dstack([(rest[..., :3] * (1 - lk) + np.array((14, 14, 13)) * lk), na * 255]).astype(np.float32); p(rest, T); 
show('overhead', lambda c, z, at: raised(c, z, at, -78, -2, 10))
show('bare', lambda c, z, at: raised(c, z, at, -30, 96, 178), (1160, 860))
show('club', lambda c, z, at: raised(c, z, at, 0, 0, 0))
