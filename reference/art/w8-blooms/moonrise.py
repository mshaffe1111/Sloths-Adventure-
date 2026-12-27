"""8-2's OWN NIGHT (ART-W6, 12-26), $0: THE MOON COMES UP behind the old jungle. World 8's dawn valley seen from the other side, by night: its sun, its two black birds and its rain painted out,
a big gold moon half out of the haze where the sun lay, few stars. Blue-green, so that it is not 8-1's blue sea of cloud before it and never the dream's violet. The wood before it is w8night's own, moonflowers and all, in the same green.
   python3 moonrise.py <repo> <out>     -> w8rise-{far,mid}.webp, the strips' own sizes, and rise-look.png"""
import sys
import cv2
import numpy as np
from PIL import Image
root, out = sys.argv[1:3]
B = f'{root}/src/assets/backdrops/'
G = cv2.GaussianBlur
st = lambda a, b, v: (lambda q: q * q * (3 - 2 * q))(np.clip((v - a) / (b - a), 0, 1))
a = np.asarray(Image.open(B + 'w8dawn-far.webp').convert('RGB')).astype(np.uint8); h, w = a.shape[:2]; K = w / 1700
P = lambda q: np.round(np.array(q, float) * K).astype(np.int32)
Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
# --- the rain: thin pale streaks, brighter than what lies round them. Painted out
l = a.astype(np.float32) @ np.array((.3, .59, .11), np.float32)
th = l - cv2.morphologyEx(l, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
m = (th > 9).astype(np.uint8); n, lab, s, _ = cv2.connectedComponentsWithStats(m, connectivity=8); rain = np.zeros((h, w), np.uint8)
for k in range(1, n):
    x, y, bw, bh, ar = s[k]
    if bh > 11 and bh > 1.6 * bw and ar < 6.5 * bh and ar < 1400:
        ys, xs = np.nonzero(lab[y:y + bh, x:x + bw] == k); c = np.corrcoef(xs, ys)[0, 1] if bw > 2 else -1; q = a[y + ys, x + xs].astype(float).mean(0)
        if (c < -.9 and bh > 26) or (q[0] - q[2] < 46 and (c < -.5 or bw < .3 * bh)): rain[lab == k] = 1
a = cv2.inpaint(a, cv2.dilate(rain, np.ones((5, 5), np.uint8)), 5, cv2.INPAINT_TELEA)
# --- the birds: the one in the air under the sky round it, the one on the tree under more of the tree
air = np.zeros((h, w), np.uint8); cv2.fillPoly(air, [P(((1290, 70), (1400, 40), (1400, 90), (1385, 160), (1340, 158), (1292, 118)))], 1); a = cv2.inpaint(a, air, 9, cv2.INPAINT_TELEA)
f = a.astype(np.float32)
# --- which of it is sky: the hot colors
R, Gc, Bl = f[..., 0], f[..., 1], f[..., 2]; hot = st(150, 186, R); hill = st(386, 424, Y / K + 5 * np.sin(X / K / 47) + 2 * np.sin(X / K / 19))  # (no line where the sky stops: mist)
sky = hot * (1 - hill)
bird = np.zeros((h, w), np.uint8); cv2.fillPoly(bird, [P(((610, -9), (812, -9), (800, 60), (786, 82), (640, 82), (610, 60)))], 1); on = bird.astype(bool)
edge = np.clip((X / K - 640) / 170, 0, 1) ** .7 * 50 * K - 15 * np.abs(np.sin(X / 24)) - 6 * np.abs(np.sin(X / 11)); sky[on] = np.where(Y[on] < edge[on], 1, 0)
# (the sun's red edge along the crown is leaf, not sky; and the air in between is let out)
crown = np.zeros((h, w), np.uint8); cv2.fillPoly(crown, [P(((790, 40), (980, 100), (980, 252), (936, 252), (936, 230), (846, 226), (846, 190), (640, 190), (640, 90)))], 1); lf = cv2.morphologyEx((sky < .5).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))); sky[(crown > 0) & (lf > 0)] = 0; sky = st(.22, .78, G(sky.astype(np.float32), (0, 0), .9))
l = f @ np.array((.3, .59, .11), np.float32); l[on] = 24
# (whatever stands against the sky is as dark at its edge as inside: no pale line round every twig)
by = cv2.dilate((sky > .04).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; er = cv2.erode(l, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))); by &= er < 46; l = np.where(by, er, l); l = np.where(by, G(l, (0, 0), 1.2), l); l = np.where(crown > 0, np.minimum(l, 74), l)
# --- the land: by its light, dark green-blue to pale mist; a breath of its own color left out altogether
def ramp(v, stops): xs = [q[0] for q in stops]; return np.stack([np.interp(v, xs, [q[1][k] for q in stops]) for k in range(3)], -1)
rim = np.clip((R - Bl - 6) / 60, 0, 1) * (1 - sky); rim[on] = 0; rim = G(np.where(crown > 0, rim * .4, np.where(by, rim * .15, rim)), (0, 0), .8)  # the sun's red edges: the moon's, and paler
land = ramp(l * 1.06, ((0, (4, 13, 22)), (28, (8, 27, 38)), (60, (16, 50, 61)), (95, (36, 86, 92)), (135, (78, 134, 126)), (190, (150, 186, 152)), (255, (196, 214, 172))))
land = land * (1 - .42 * rim[..., None]) + np.array((150, 176, 140)) * .42 * rim[..., None]
# --- the sky, painted new: deep over the crowns, green and light down where the moon comes up; its clouds from the old sky's, soft
mx, my, mr = 1128 * K, 292 * K, 122 * K
dx = np.minimum(np.abs(X - mx), w - np.abs(X - mx)); d = np.hypot(dx, Y - my)
base = ramp(Y / K, ((0, (9, 34, 58)), (140, (14, 56, 78)), (270, (30, 92, 104)), (360, (74, 138, 128)), (420, (122, 172, 142))))
low = np.exp(-(dx / (430 * K)) ** 2)[..., None]; base = base * (.80 + .20 * low)
glow = np.exp(-((d - mr).clip(0) / (118 * K)))[..., None]; base = base + (np.array((250, 226, 150)) - base) * glow * .50
red = np.clip((R - Gc - 105) / 90, 0, 1) * np.clip((R - 170) / 50, 0, 1); cl = np.clip(.75 * red + .8 * np.clip((l - G(l, (0, 0), 46 * K)) / 30, 0, 1) * st(250 * K, 300 * K, Y) * (d > mr * 1.25), 0, 1); cl = G(cl, (0, 0), 1.6)[..., None]
lit = (Y / K) / 420; cc = ramp(np.clip(lit, 0, 1), ((0, (30, 78, 98)), (.5, (62, 120, 124)), (1, (150, 186, 148)))); sk = base + (cc - base) * cl * .62
# --- no star is painted: 8-1's one stands here alone, and more come out as he wakes (pictures/dreamArt.ts STARS); where they can stand, in open sky, is measured here
from scipy import ndimage as nd
room = nd.distance_transform_edt(np.pad((sky > .5) & (cl[..., 0] < .5) & (Y < 300 * K), 1)[1:-1, 1:-1]); rng = np.random.default_rng(82); at = [(w - 880, 178)]  # (8-1's own star, by the moon)
for need, far_ in ((26, 150), (20, 96), (14, 76)):
    for x, y in zip(rng.uniform(0, w, 6000), rng.uniform(14, 300 * K, 6000) * rng.uniform(.25, 1, 6000)):
        q = min(abs(x - mx), w - abs(x - mx))
        if room[int(y), int(x)] > need and np.hypot(q, y - my) > 1.5 * mr and all(np.hypot(min(abs(x - u), w - abs(x - u)), y - v) > far_ for u, v in at): at.append((x, y))
P_ = [[int(w - x), int(y)] for x, y in at]; A = sorted((q for q in P_[1:] if 560 < q[0] < 1060), key=lambda q: q[1] < 40); Bb = [q for q in P_[1:] if q not in A]; mix = [P_[0]]
while A or Bb: mix += A[:1] + Bb[:3]; A, Bb = A[1:], Bb[3:]  # (upright only what lies by the moon is in the picture: of every four one is there)
print('places for stars, in the picture as it ships:', mix)
# --- the moon: our own (w8night's), warm, as big as it is only when it comes up; its foot already in the haze
M = np.asarray(Image.open(B + 'w8night-far.webp').convert('RGB')).astype(np.float32); cx, cy, cr = 1876, 347, 139
q = M[cy - cr - 4:cy + cr + 4, cx - cr - 4:cx + cr + 4]; D = int(round(2 * mr * (cr + 4) / cr)); q = cv2.resize(q, (D, D), interpolation=cv2.INTER_CUBIC); ql = G(q @ np.array((.3, .59, .11), np.float32), (0, 0), 1.2); face = ramp(ql, ((90, (206, 160, 92)), (150, (236, 196, 122)), (200, (252, 224, 158)), (245, (255, 244, 206))))
x0, y0 = int(mx - D / 2), int(my - D / 2); s0 = np.s_[y0:y0 + D, x0:x0 + D]; disc = np.clip(mr - np.hypot(X[s0] - mx, Y[s0] - my) + .5, 0, 1)
# (its foot melts into the mist, and the mist's edge is no line)
foot = Y[s0] / K + 5 * np.sin(X[s0] / K / 31) + 3 * np.sin(X[s0] / K / 13 + 1); haze = st(318, 396, foot)[..., None] * .8; face = face * (1 - haze) + np.array((180, 196, 146)) * haze; disc = disc * (1 - st(352, 404, foot)); sk[s0] = sk[s0] + (face - sk[s0]) * disc[..., None]
# (two thin bars of cloud go over its foot)
for yy, x1, x2, t in ((350, 955, 1290, 6.5), (379, 1010, 1370, 5.5)):
    u = (X / K - x1) / (x2 - x1); th_ = t * np.clip(4 * u * (1 - u), 0, 1) ** .55 * (1 + .25 * np.sin(X / K / 23 + yy)); b_ = np.clip((th_ - np.abs(Y / K - yy - 2.5 * np.sin(X / K / 60 + yy))) / 6 + .3, 0, 1) * (u > 0) * (u < 1); sk = sk + (np.array((138, 168, 130)) - sk) * b_[..., None] * .8
o = land * (1 - sky[..., None]) + sk * sky[..., None]
# the moon's light lies in the valley under it
v = np.exp(-(dx / (300 * K)) ** 2) * np.exp(-((Y / K - 430) / 90) ** 2) * (1 - sky); o = o + (np.array((190, 206, 150)) - o) * (v * .42 * st(60, 130, l))[..., None]
o = o[:, ::-1]
Image.fromarray(np.clip(o, 0, 255).round().astype(np.uint8)).save(f'{out}/w8rise-far.webp', quality=84, method=6)
# --- the wood before it: the same flowers, the wood in this night's green
i = np.asarray(Image.open(B + 'w8night-mid.webp').convert('RGBA')).astype(np.float32); c = i[..., :3]; l = c @ np.array((.3, .59, .11), np.float32)
fl = st(150, 185, l); g = ramp(l, ((0, (4, 14, 22)), (40, (10, 34, 44)), (80, (20, 60, 68)), (125, (44, 96, 96)), (200, (170, 210, 190)))); t = .74 * (1 - fl[..., None]); mid = c * (1 - t) + g * t
Image.fromarray(np.dstack([np.clip(mid, 0, 255), i[..., 3]]).round().astype(np.uint8)).save(f'{out}/w8rise-mid.webp', quality=82, method=6)
L = Image.new('RGB', (2 * 1080, 652)); f_ = Image.open(f'{out}/w8rise-far.webp').resize((w // 2, 651)); [L.paste(f_, (k * (w // 2), 0)) for k in range(2)]
L.save(out + '/rise-look.png')
