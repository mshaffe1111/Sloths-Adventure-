"""The ending's card "He talks the slowest at the council now. The others wait.": OUR Golem of 7-10 in the middle of the council (ART-W6, 12-24), where a green mossy one sat with his back to us. python3 card.py <golem-small.webp out of figure.py> <stone-golem.webp as it was> <out.webp>"""
import sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
fig, src, out = sys.argv[1:4]; a = np.asarray(Image.open(src).convert('RGB')).astype(np.float32); H, W = a.shape[:2]; C = lambda q: np.array([(560 + x / 1.5, 230 + y / 1.5) for x, y in q], np.int32)
OLD = [(424, 690), (436, 640), (470, 610), (500, 560), (540, 520), (580, 490), (610, 468), (650, 466), (690, 490), (728, 516), (748, 570), (742, 640), (786, 690), (792, 740), (776, 800), (752, 832), (740, 850), (752, 880), (744, 908), (690, 916), (628, 912), (560, 896), (548, 830), (554, 760), (548, 700), (520, 668), (490, 680), (470, 760), (440, 758)]
m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [C(OLD)], 255); cv2.fillPoly(m, [C([(722, 436), (764, 440), (760, 497), (722, 499)])], 255); m = cv2.dilate(m, np.ones((9, 9), np.uint8))
# what lay behind him: the trodden ground, taken from its open part in the middle of the ring
yy, xx = np.mgrid[0:H, 0:W]; f = cv2.inpaint(np.clip(a, 0, 255).astype('uint8'), m, 9, cv2.INPAINT_TELEA).astype(np.float32); px, py = C([(800, 640)])[0]; qx, qy = C([(905, 760)])[0]; patch = a[py:qy, px:qx]; ph, pw = patch.shape[:2]; tx = np.abs((xx - px) % (2 * pw) - pw).clip(0, pw - 1); ty = np.abs((yy - py) % (2 * ph) - ph).clip(0, ph - 1); tex = patch[ty, tx]; tex = tex - cv2.GaussianBlur(tex, (0, 0), 14)
k = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1.6)[..., None]; a = a * (1 - k) + (cv2.GaussianBlur(f, (0, 0), 5) + tex * .8) * k
# (left of where the new one's head comes the other's back had been: plain trodden ground)
g_ = np.zeros((H, W), np.uint8); cv2.fillPoly(g_, [C([(440, 640), (470, 588), (512, 536), (560, 500), (560, 700), (470, 690)])], 255); g_ = cv2.GaussianBlur(g_.astype(np.float32) / 255, (0, 0), 7)[..., None]; a = a * (1 - g_) + (patch.reshape(-1, 3).mean(0) * .93 + tex) * g_
# (the spider's legs, off the stones and the ground they stood before)
sp = np.zeros((H, W), np.uint8)
for q_, w_ in (([(352, 778), (300, 850), (286, 930), (270, 985)], 22), ([(528, 806), (480, 868), (452, 935), (440, 985)], 22), ([(314, 912), (322, 985)], 26), ([(396, 912), (386, 985)], 26), ([(228, 962), (190, 1010)], 26), ([(470, 975), (520, 1010)], 26), ([(355, 985), (355, 1040)], 70), ([(292, 822), (281, 880), (282, 975)], 30), ([(356, 900), (352, 1040)], 40), ([(462, 880), (434, 930), (424, 1040)], 36), ([(395, 950), (395, 1040)], 60), ([(500, 960), (530, 1040)], 40)): cv2.polylines(sp, [C(q_)], False, 255, w_, cv2.LINE_AA)
a = cv2.inpaint(np.clip(a, 0, 255).astype('uint8'), (sp > 60).astype(np.uint8), 7, cv2.INPAINT_TELEA).astype(np.float32); sp_ = cv2.GaussianBlur((sp > 60).astype(np.float32), (0, 0), 1.2)[..., None]; a += tex * .55 * sp_; CLEAN = a.copy()
# he: seated, a little back in the ring, in the wood's own light: green, from above, going dark toward the ground
g = Image.open(fig).convert('RGBA').crop((439, 0, 870, 600)); h = round(482 / 1.5); w = round(h * 431 / 600); cx, foot = C([(630, 896)])[0]; g = np.asarray(g.resize((w * 2, h * 2), Image.LANCZOS)).astype(np.float32); x0, y0 = cx - w // 2, foot - round(h * 588.3 / 600)
L = g[..., :3]; m2 = g[..., 3] / 255; hh, ww = m2.shape; v, u = np.mgrid[0:hh, 0:ww].astype(np.float32); v /= hh; u /= ww; r = np.random.default_rng(5); N = lambda *q: nd.gaussian_filter(r.normal(0, 1, (hh, ww)), q)
eye = (L[..., 0] > 170) & (L[..., 0] > L[..., 2] + 60); eye = cv2.GaussianBlur(nd.binary_dilation(eye, iterations=3).astype(np.float32), (0, 0), 1.5)[..., None]; green = np.clip((L[..., 1] - np.maximum(L[..., 0], L[..., 2])) / 26, 0, 1)
lum = L.mean(-1) / 255; col = np.stack([np.interp(lum, (0, .18, .42, .7, 1), c) for c in ((16, 44, 92, 150, 206), (18, 50, 104, 164, 214), (14, 36, 72, 112, 150))], -1); col = col * .84 + L * np.array((.9, 1, .74)) * .16  # (the picture's own stone, dark to light)
mo = np.array((84, 108, 44.)) * (.62 + lum[..., None] * 1.1); col = col * (1 - green[..., None]) + mo * green[..., None]
up = np.clip(m2 - nd.shift(m2, (13, 0), order=1), 0, 1); dy = np.clip(-cv2.Sobel(cv2.GaussianBlur(lum, (0, 0), 2.5), cv2.CV_32F, 0, 1) * 3, -1, 1)
edge = cv2.GaussianBlur((lum < .13).astype(np.float32), (0, 0), 1.); ledge = np.clip(nd.shift(edge, (9, 0), order=1) * 1.7 - edge, 0, 1) * m2  # (where a stone's upper side begins under a joint)
moss = np.clip((np.maximum(up, ledge * .8) * 1.5 + N(5, 9) * 14 - .95), 0, 1) * (v < .86) * (1 - eye[..., 0]); moss = cv2.GaussianBlur(moss.astype(np.float32), (0, 0), 1.2)[..., None]; col = col * (1 - moss) + (np.array((82, 100, 42.)) * (.7 + .5 * np.clip(N(1.5, 1) * 4 + .5, 0, 1))[..., None]) * moss
light = 1.14 - .3 * v - .34 * np.clip((v - .5) / .5, 0, 1) ** 1.2 - .13 * np.clip((.4 - u) / .4, 0, 1); col *= light[..., None]; col += (up * .7)[..., None] * np.array((46, 50, 26.)); chin = np.exp(-((v - .56) / .035) ** 2 - ((u - .5) / .2) ** 2); col *= (1 - .42 * chin)[..., None]  # (his head's shade on his chest)
col = col * (1 - eye) + L * np.array((.9, .88, .62)) * .92 * eye
q = cv2.resize(np.dstack([col * m2[..., None], m2]), (w, h), interpolation=cv2.INTER_AREA); q = cv2.GaussianBlur(q, (0, 0), .5); al = np.clip(q[..., 3:], 0, 1); p = np.s_[y0:y0 + h, x0:x0 + w]
# his shadow: dark where he sits, long and soft to the left as the others' are
for ox, oy, sx, sy, k in ((-58, 2, .78, 24, .42), (-8, -3, .56, 13, .72)): sh = np.exp(-(((xx - cx - ox) / (w * sx)) ** 2 + ((yy - foot - oy) / sy) ** 2) ** 1.5)[..., None]; a = a * (1 - k * sh) + np.array((22, 26, 15.)) * k * .35 * sh
a[p] = a[p] * (1 - al) + q[..., :3]
# (what stands before him: the mossy stump at his right hand, as it stood before the other)
b0 = np.asarray(Image.open(src).convert('RGB')).astype(np.float32); b0 = b0 * (1 - sp_) + CLEAN * sp_; F = np.zeros((H, W), np.uint8); cv2.fillPoly(F, [C([(440, 752), (450, 690), (462, 668), (486, 676), (520, 664), (540, 690), (552, 740), (553, 800), (549, 850), (557, 900), (572, 960), (600, 1010), (430, 1010)])], 255); F = cv2.GaussianBlur(F.astype(np.float32) / 255, (0, 0), 1.)[..., None]; a = a * (1 - F) + b0 * F
# (the black cat lies before him)
cat = np.zeros((H, W), np.uint8); cv2.fillPoly(cat, [C([(622, 960), (640, 926), (680, 908), (740, 906), (790, 925), (820, 960), (820, 1080), (640, 1080)])], 255); b = np.asarray(Image.open(src).convert('RGB')).astype(np.float32); cat = (cat > 0) & (b.max(-1) < 92) & (b[..., 1] < b[..., 2] + 12); cat = cv2.GaussianBlur(nd.binary_opening(cat, iterations=1).astype(np.float32), (0, 0), .8)[..., None]; a = a * (1 - cat) + b * cat
# THE FOOT. The picture ended in a ruled line there, its spider and its cat cut off by it, and a flat green field under it. The ground goes on now and down into the dark, the card's own, and there is no line anywhere;
# the spider, six legs without a body, is out; the cat lies with her cut in the dark. Three or four clumps of fern of the shade: two at the sides, high, a small one or two between, nearly black where they grow
import math
low = np.clip(1800 - yy, 0, H - 1); g_ = np.clip((yy - 893) / 7., 0, 1)[..., None]; cat2 = cv2.GaussianBlur((((yy > 860) & (yy < 948) & (xx > 962) & (xx < 1300) & (b.max(-1) < 92) & (b[..., 1] < b[..., 2] + 12))).astype(np.float32), (0, 0), 1.)[..., None]; a = a * (1 - g_) + a[low, xx] * g_; a = a * (1 - cat2) + b * cat2
foot_ = 838 + 12 * np.sin(xx / 97.) + 8 * np.sin(xx / 41. + 2) + 5 * np.sin(xx / 19. + 1) - 26 * np.clip(np.abs(xx - 960) / 720. - .3, 0, 1); d_ = np.clip((yy - foot_) / 104., 0, 1); d_ = (d_ * d_ * (3 - 2 * d_))[..., None]; DARK = np.array((12, 18, 12.)); a = a * (1 - d_) + DARK * d_
ov = np.zeros((H * 2, W * 2, 4), np.float32); rr = np.random.default_rng(23)
def frond(x, y, L_, turn, tone):
    n_ = 19; t = np.linspace(0, 1, n_); an = -math.pi / 2 + turn * (.2 + 1.25 * t ** 1.3); st = np.stack([np.cumsum(np.cos(an)), np.cumsum(np.sin(an))], 1) * L_ / n_ + (x, y)
    for shade, off in ((.55, 1.6), (1., 0)):
        lay = np.zeros((H * 2, W * 2), np.uint8); lit_ = np.zeros_like(lay); Q = lambda z: np.round((np.array(z) + (off, off)) * 2 * 16).astype(np.int32); cv2.polylines(lay, [Q(st)], False, 255, 3, cv2.LINE_AA, 4)
        for i in range(2, n_):
            n = L_ * .3 * math.sin(math.pi * (.14 + t[i] * .84)) + 2
            for d in (-1, 1):
                b_ = an[i] + d * (1.12 - .35 * t[i]); u_ = np.array((math.cos(b_), math.sin(b_))); v_ = np.array((-u_[1], u_[0])); e = st[i] + u_ * n + (0, n * .14); mid = st[i] + u_ * n * .42; wd = L_ / n_ * .4; cv2.fillPoly(lay, [Q([st[i], mid + v_ * wd, e, mid - v_ * wd])], 255, cv2.LINE_AA, 4)
                if off == 0 and d * turn < 0: cv2.fillPoly(lit_, [Q([st[i], mid + v_ * wd * (.9 if u_[0] * v_[1] > 0 else -.9), e])], 255, cv2.LINE_AA, 4)
        m_ = lay[..., None] / 255.; k_ = lit_[..., None] / 255. * m_; ov[..., :3] = ov[..., :3] * (1 - m_) + (np.array(tone, np.float32) * shade * (1 + .5 * k_)) * m_; ov[..., 3:] = np.maximum(ov[..., 3:], m_)
for x0_, n, L0, spread, base in ((-10, 9, 330, 1.0, 1030), (120, 11, 300, .95, 1040), (262, 8, 190, .9, 1030), (1935, 9, 340, 1.0, 1030), (1800, 11, 300, .95, 1040), (1655, 8, 185, .9, 1030), (748, 7, 150, .85, 1000), (812, 11, 212, .8, 1012), (1352, 6, 122, .85, 990)):
    for f in sorted(np.linspace(-1, 1, n), key=lambda v: -abs(v)): frond(x0_ + f * 26 + rr.uniform(-6, 6), base + rr.uniform(-4, 6), L0 * (1 - .3 * abs(f)) * rr.uniform(.84, 1.08), (f if abs(f) > .12 else .14) * spread + rr.uniform(-.08, .08), np.array((38, 56, 33.)) * rr.uniform(.62, 1.05))
ov = cv2.resize(ov, (W, H), interpolation=cv2.INTER_AREA); m_ = ov[..., 3:]; fall = np.clip((yy - 660) / 270., 0, 1)[..., None]; F_ = ov[..., :3] / np.maximum(1, 1) * (1 - .86 * fall) + DARK * m_ * fall * .8; a = a * (1 - m_) + F_ * m_
# (upright the game lays the card over a soft blur of itself: the foot goes out into that, so no lower edge shows)
v_ = np.clip((1062 - yy - 9 * np.sin(xx / 150.)) / 150., 0, 1); v_ = v_ * v_ * (3 - 2 * v_)
Image.fromarray(np.dstack([np.clip(a, 0, 255), v_ * 255]).astype('uint8')).save(out, quality=88, method=6, alpha_quality=95)
