"""8-9's last picture (ART-W6, 12-25), $0: the enormous one hangs there with her wings FOLDED round her: a shoulder on each side, where a wing bends, and her head and ears under them; the lead: her body was a straight block. The outline
is the one all of World 8 shares (src/game/herShade.ts WRAPPED), her shoulders drawn out a little and the claw on each bend. One dark shape: no fur, no nose; a breath of night light along her upper edges and where one wing lies over the other.
   python3 folded.py <out>     -> bigone.webp, 1120 x 672 as before: her feet at x 350, y 20 (her px, 1.6 dots each), her head's middle 283 under them"""
import sys, math; import numpy as np, cv2; from scipy import ndimage as nd; from PIL import Image
W, H, OX, OY, Q = 700, 420, 350, 20, 1.6; K = 4
WRAPPED = [[-64,-359],[-69,-349],[-69,-326],[-60,-302],[-70,-279],[-77,-235],[-77,-185],[-68,-128],[-51,-86],[-42,-72],[-44,-67],[-49,-67],[-52,-64],[-46,-46],[-46,-37],[-57,-20],[-60,-11],[-48,2],[-31,1],[-32,-15],[-26,-27],[-26,-36],[-17,-48],[-4,-61],[0,-62],[25,-35],[24,-27],[30,-15],[28,-1],[31,2],[46,2],[56,-7],[57,-15],[44,-38],[50,-65],[41,-68],[40,-71],[49,-85],[66,-128],[75,-178],[75,-237],[68,-280],[58,-303],[67,-326],[66,-353],[62,-359],[53,-358],[42,-352],[25,-337],[4,-341],[-27,-337],[-47,-354],[-58,-359]]
def out(x, y): u = -y; k = 1 + .62 * math.exp(-((u - 214) / 40) ** 2) + .20 * math.exp(-((u - 150) / 50) ** 2); return x * k, y + 10 * math.exp(-((u - 236) / 30) ** 2) * (abs(x) > 40)
def soft(p):
    p = [out(*q) for q in p]; n = len(p); r = []
    for i in range(n):
        a, b, c = np.array(p[i - 1]), np.array(p[i]), np.array(p[(i + 1) % n]); m0, m1 = (a + b) / 2, (b + c) / 2; r += [(1 - t) ** 2 * m0 + 2 * t * (1 - t) * b + t * t * m1 for t in np.linspace(0, 1, 9)[:-1]]
    return np.array(r)
def px(q): q = np.atleast_2d(np.array(q, float)); return np.int32(np.c_[(OX + q[:, 0]) * K, (OY - q[:, 1]) * K])
m = np.zeros((H * K, W * K), np.uint8); cv2.fillPoly(m, [px(soft(WRAPPED))], 255, cv2.LINE_AA)
for s in (-1, 1):  # (the thumb's claw on each bend, pointing down, beside her head)
    b = np.array([(s * 98, -226), (s * 110, -243), (s * 112, -260), (s * 104, -272), (s * 105, -259), (s * 97, -250), (s * 80, -246)], float); cv2.fillPoly(m, [px(b)], 255, cv2.LINE_AA)
a = nd.gaussian_filter(m / 255., 1.4 * K); a = np.clip((a - .5) * 3 + .5, 0, 1); s_ = nd.gaussian_filter(a, 4 * K); up = np.roll(s_, 5 * K, 0); rim = np.clip((.90 - up) * 1.8, 0, 1) * .62 * (a > 0)
def fold(p, w):  # (where one wing lies over the other: light along it, thinner to its ends)
    t = np.linspace(0, 1, 90)[:, None]; A, B, C, D = (np.array(q, float) for q in p); q = (1 - t) ** 3 * A + 3 * t * (1 - t) ** 2 * B + 3 * t * t * (1 - t) * C + t ** 3 * D; l = np.zeros_like(m); [cv2.line(l, tuple(map(int, u)), tuple(map(int, v)), int(255 * math.sin(math.pi * (i + 1) / 91)), int(w * K), cv2.LINE_AA) for i, (u, v) in enumerate(zip(px(q)[:-1], px(q)[1:]))]; return nd.gaussian_filter(l / 255., .8 * K)
f = np.maximum(fold([(94, -240), (58, -218), (4, -170), (-30, -92)], 2.6), fold([(-94, -240), (-66, -226), (-40, -206), (-14, -180)], 2.2)); rim = np.maximum(rim, f * .34 * (a > .5))
g = np.array([9, 8, 19.]) * (1 - rim[..., None]) + np.array([84, 92, 138.]) * rim[..., None]; o = cv2.resize(np.dstack([g, a * 255]).astype(np.float32), (round(W * Q), round(H * Q)), interpolation=cv2.INTER_AREA)
Image.fromarray(o.clip(0, 255).round().astype(np.uint8)).save(sys.argv[1] + '/bigone.webp', quality=82, alpha_quality=92, method=6)
