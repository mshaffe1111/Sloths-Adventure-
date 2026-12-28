"""9-2's FIRE IN THE LAST CHIMNEY, second paint (ART-W6, 12-28; the lead: "one tall flame, carved from our own painted fire"), $0: the tongues are the fire jet of our own boss sheet (boss-atk.webp 'jetFire'), stood on end.
   python3 flame.py <repo> <out>   -> src/assets/w9/w9-rise-fire.webp (one and a half dots a px: the tall one, the roof's two rows of four, the low one, a round of light) and flame-tall.png 8 x (150 x 500), flame-roof.png 8 x (300 x 60), flame-low.png 8 x (150 x 150), all px at two dots a px; _flame.png to look at
Eight pictures, one round: each long tongue is born at the foot, climbs, grows thinner and tears off; under the roof the stream bends to both sides (a stream against a wall: x * d stays the same along it)"""
import sys, math, json, re, numpy as np, cv2; from PIL import Image
repo, out = sys.argv[1:3]; N, K, Q = 8, 2, 2; Z = K * Q; H, D = 560, 54
q = json.loads(re.search(r'"jetFire": (\{[^}]*\})', open(repo + '/src/game/bossAtkData.ts').read())[1]); J = np.asarray(Image.open(repo + '/src/assets/bosses/boss-atk.webp').convert('RGBA'))[q['y']:q['y'] + q['h'], q['x']:q['x'] + q['w']].astype(np.float32)
a, rgb = J[..., 3] / 255, J[..., :3]; n, L, st, _ = cv2.connectedComponentsWithStats((a > .5).astype(np.uint8)); big = 1 + np.argmax(st[1:, 4]); a = a * (cv2.dilate((L == big).astype(np.uint8), np.ones((3, 3))) > 0)
ink = ((rgb.max(2) < 170) | (a < .9)).astype(np.uint8); G = cv2.inpaint(np.clip(rgb[..., 1], 0, 255).astype(np.uint8), cv2.dilate(ink, np.ones((3, 3))), 3, cv2.INPAINT_TELEA).astype(np.float32)
x0 = int(J.shape[1] * .26); up = lambda m: cv2.GaussianBlur(cv2.resize(m[:, x0:], None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC), (0, 0), 2); TA, TH = up(a), np.clip((up(G) - 45) / 165, 0, 1); hh, ww = TA.shape; mid = hh / 2   # (its broad half: from its widest place to its tip)
smooth = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
WIDE = np.array([max((np.abs(np.where(TA[:, c:] > .5)[0] - mid)).max() / mid, .1) if (TA[:, c:] > .5).any() else .1 for c in range(0, ww - 60, 20)])
def tongue(X, S, b, l, w, m, flip, thin=9.):
    """the painted jet, its broad end at height b, l long, w to each side of the line m: how much of it is there, how hot. A short one is only the jet's end, so that its licks keep their shape"""
    part = min(1., l / (np.max(w) * thin)); g = WIDE[min(len(WIDE) - 1, int((1 - part) * ww / 20))]; u = (S - b) / l; t = smooth(u / .30); v = (X - m) / (w * (.35 + .65 * t)) * flip
    mx = ((1 - part + u * part) * ww).astype(np.float32); my = (mid + v * mid * g).astype(np.float32); f = lambda T: cv2.remap(T, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    return f(TA) * (u > 0) * smooth(u / .06), f(TH) * (.35 + .65 * smooth(u / .3)) + (1 - part) * np.clip(1.15 - .95 * u - .75 * np.abs(v), 0, 1)
def fire(X, S, T, top, foot, neck, many, k):
    """the flame in its own straight room: X from its line, S from its foot; T goes 0 to 1 through the round, `top` its tip"""
    wave = lambda n, p=0.: math.sin(2 * math.pi * (n * T + p)); W = foot + (neck - foot) * smooth(S / top * 1.1); s_ = np.maximum(S, 0)
    m = (s_ / top) ** 1.1 * 13 * k * np.sin(s_ / (70 * k) - 2 * math.pi * T) + 4 * k * np.sin(s_ / (33 * k) - 4 * math.pi * T + 1.) * np.clip(s_ / top * 3, 0, 1)
    half = W * (.58 * (.72 if k < 1 else 1) + .13 * np.sin(s_ / (40 * k) - 4 * math.pi * T) + .08 * np.sin(s_ / (23 * k) - 6 * math.pi * T + 2)) * np.clip((top * (.52 if k < 1 else .80) - S) / (top * .5), 0, 1) ** .7
    r = np.sqrt(((X - m) / np.maximum(half, 1e-3)) ** 2 + .05); A = np.clip((1 - r) * half / 3 + .5, 0, 1) * (half > 1); HOT = np.clip(1.02 - r * .55 - S / top * .62, 0, 1) * A
    def put(b, l, w, mm, flip, cool=0., thin=9.):
        nonlocal A, HOT
        aa, h = tongue(X, S, b, l, np.maximum(w, 1e-3), mm, flip, thin); A = np.maximum(A, aa); HOT = np.maximum(HOT, (h - .34 * np.clip(S / top, 0, 1) + .06 - cool) * (aa > .5))
    for i in range(many):   # (the climbing ones)
        p = (T + i / many) % 1; side = (-1) ** i; r_ = np.random.default_rng(40 + i); put(top * (-.34 + (.98 if k == 1 else .66) * p), top * (.50 + .16 * p) * r_.uniform(.9, 1.12), W * (.92 - .22 * p) * r_.uniform(.9, 1.1) * smooth((1 - p) / (.2 if k == 1 else .5)) * (.62 if k < 1 else 1), m + side * W * (.40 - .12 * p) * r_.uniform(.8, 1.2), side, 0., 9. if k == 1 else 13.)
    for x, l, w, p, cool in ((0, 300, .74, .3, 0), (.40, 215, .56, .85, 0), (-.40, 170, .56, .45, 0), (.80, 92, .40, .6, .05), (-.78, 112, .42, .1, .05)):   # (and those that stand at its foot, wide and calm)
        put(-14 * k, l * k * (1 + .14 * wave(1, p)), foot * w, x * foot * (1 - .22 * np.clip(S / (l * k), 0, 1)) + 9 * k * np.sin(s_ / (34 * k) - 2 * math.pi * (T + p)) * np.clip(S / (80 * k), 0, 1), 1 if x > 0 else -1, cool, 14.)
    for i in range(8):   # (sparks, torn off at the sides)
        r_ = np.random.default_rng(90 + i); p = (T + r_.uniform()) % 1; s = min(top, 560) * (r_.uniform(.05, .5) + .42 * p); x = (-1) ** i * (foot * (.80 + .3 * r_.uniform()) + 9 * k * p); z = (5 * r_.uniform(.7, 1.2) * k ** .5) * math.sin(math.pi * min(1, p * 1.05 + .06))
        if z > 1.2: dy = (S - s) / (z * 1.8); dx = (X - x - 1.5 * np.sin(dy + i)) / (z * np.clip(.62 - .38 * dy, .02, 1)); aa = np.clip((1 - np.hypot(dx, dy)) * z + .5, 0, 1); A = np.maximum(A, aa); HOT = np.maximum(HOT, aa * .62)
    return A, HOT
RAMP = np.array([(0, 204, 44, 28), (.22, 222, 62, 28), (.40, 236, 98, 26), (.58, 252, 150, 38), (.76, 255, 200, 72), (.92, 255, 232, 134), (1.2, 255, 246, 196)], np.float32)
def paint(A, HOT):
    A = A.astype(np.float32); n, L, st, _ = cv2.connectedComponentsWithStats((A < .5).astype(np.uint8)); fill = np.isin(L, [i for i in range(1, n) if st[i, 4] < 130 * Z]); A[fill] = 1; HOT = np.where(fill, .30, HOT)   # (no pinholes)
    A = np.clip((cv2.GaussianBlur(A.astype(np.float32), (0, 0), 1.3) - .5) * 4 + .5, 0, 1); h = cv2.GaussianBlur(HOT.astype(np.float32), (0, 0), 2.6); st_ = (np.floor(h * 5) + smooth((h * 5 % 1 - .5) / .30 + .5)) / 5; h = .35 * h + .65 * st_   # (soft steps, as the jet has them)
    C = np.dstack([np.interp(h, RAMP[:, 0], RAMP[:, i]) for i in (1, 2, 3)]); r = round(1.5 * Z); O = cv2.GaussianBlur(cv2.dilate(A, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))), (0, 0), .8); C = C * A[..., None] + np.array((62, 16, 18)) * (1 - A[..., None]); return np.dstack([C * O[..., None], O * 255])
def small(P): P = cv2.resize(P.astype(np.float32), None, fx=1 / Q, fy=1 / Q, interpolation=cv2.INTER_AREA); P[..., :3] /= np.maximum(P[..., 3:] / 255, 1e-3); return Image.fromarray(np.clip(P, 0, 255).round().astype(np.uint8), 'RGBA')
tall, roof, low = (Image.new('RGBA', (w * K * N, h * K)) for w, h in ((150, 500), (300, 60), (150, 150)))
for f in range(N):
    T = f / N; yy, xx = np.mgrid[0:H * Z, 0:300 * Z] / Z; X, d = xx - 150 + .125, yy + .125   # (d: under the roof)
    near = d < D; X_ = np.where(near, X * d / D, X); S = np.where(near, (H - D) + (X * X * (1.35 + .10 * np.sign(X) * math.sin(2 * math.pi * T)) * smooth((D - d) / (D * .7)) - d * d + D * D) / (2 * D), H - d)
    A, h = fire(X_, S, T, 720, 54, 40, 5, 1.); P = small(paint(A, h)); tall.paste(P.crop((150, 120, 450, 1120)), (f * 300, 0)); roof.paste(P.crop((0, 0, 600, 120)), (f * 600, 0))
    yy, xx = np.mgrid[0:150 * Z, 0:150 * Z] / Z; A, h = fire(xx - 75, 146 - yy, T, 122, 50, 22, 3, .40); low.paste(small(paint(A, h)), (f * 300, 0))
[i.save(f'{out}/flame-{n}.png') for i, n in ((tall, 'tall'), (roof, 'roof'), (low, 'low'))]
V = Image.new('RGB', (4 * 600, 2 * 1440), (120, 108, 92))
for f in range(8): x, y = f % 4 * 600, f // 4 * 1440; [V.paste(i.crop((f * w, 0, f * w + w, i.height)), (x + dx, y + dy), i.crop((f * w, 0, f * w + w, i.height))) for i, w, dx, dy in ((roof, 600, 0, 0), (tall, 300, 150, 120), (low, 300, 150, 1130))]
V.save(out + '/_flame.png')
E = lambda i, w, h: i.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
F = Image.new('RGBA', (1800, 1260)); F.paste(E(tall, 1800, 750), (0, 0)); R_ = E(roof, 3600, 90); [F.paste(R_.crop((r * 1800, 0, r * 1800 + 1800, 90)), (0, 752 + r * 92)) for r in (0, 1)]; F.paste(E(low, 1800, 225), (0, 936))
yy, xx = np.mgrid[0:96, 0:96]; r = np.hypot(xx - 47.5, yy - 47.5) / 47.5; F.paste(Image.fromarray(np.dstack([np.full((96, 96), v) for v in (255, 150, 60)] + [np.clip(1 - r, 0, 1) ** 1.6 * 150]).round().astype(np.uint8), 'RGBA'), (0, 1163)); F.save(repo + '/src/assets/w9/w9-rise-fire.webp', quality=88, method=6); print(F.size)
