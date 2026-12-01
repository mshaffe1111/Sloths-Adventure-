"""ART-W3CAP-b (R-165.636 pass 2): paste-ups for the img2img edit of the three chosen caps. The lead 11-30: they read as hovering saucers
(the stalk fades in mid-air, its brightest band right under the gills = a light beam under a disc) with LED-like spots (an even row of
white dots along the rim). From each chosen take (flatS-s23, flatM-s23, flatW-s37), on a TALLER canvas (the take on top, 1024 px under it):
1. the even dot row is painted out (each dot's disc refilled by interpolating the cap face between the rows above and below it);
2. organic spots: irregular sizes and spacing, some smaller ones on the top, soft (blurred), pale teal, not white;
3. the stalk: the take's pale stalk dimmed (no bright band under the gills: at most the cap's under-glow on its top 10%), continued
   straight down to the canvas bottom, slightly flaring, darkening to near-black blue (it reaches the water; the water is the engine's).
python3 -I tools/art/hfw3cap/starts3.py -> reference/art/hfw3cap/starts/grow{S,M,W}.png"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = Path(__file__).resolve().parents[3]
TAKES = {'growS': 'flatS-s23', 'growM': 'flatM-s23', 'growW': 'flatW-s37'}
EXT = 1024
for name, take in TAKES.items():
    T = np.asarray(Image.open(R / f'reference/art/hfw3cap/takes/{take}.webp').convert('RGB')).astype(np.float32)
    H, W = T.shape[:2]
    bg = np.median(np.concatenate([T[0], T[:, 0], T[:, -1]]), axis=0)
    off = np.abs(T - bg).max(axis=2) > 45
    lum = T @ np.array([0.3, 0.59, 0.11], np.float32)
    # the cap: widest solid row; the gills' bottom = first row below it where the solid run < 45% of the widest
    wid = off.sum(axis=1); rmax = int(np.argmax(wid[:H // 2 + 60]))
    ys = np.where(wid[rmax:] < 0.45 * wid[rmax])[0]; yg = rmax + int(ys[0])
    xs = np.where(off[rmax])[0]; c0, c1 = xs.min(), xs.max()
    # 1. the dot row: bright blobs (lum > 205) in the cap face above the gills, away from the top rim
    capm = np.zeros_like(off); capm[:yg] = off[:yg]
    rows_on = np.where(off[:, (c0 + c1) // 2])[0]; ytop = rows_on.min()
    # the dots: near-white (red > 170 on a teal face) in SHORT runs along a row (< 40 px; the lit rim is a run hundreds of px long),
    # inside the cap (above the gills)
    W8 = T[:, :, 0] > 170; dots = np.zeros_like(off)
    for y in range(0, yg):
        xs_ = np.where(W8[y, c0:c1])[0] + c0
        if not len(xs_): continue
        for r in np.split(xs_, np.where(np.diff(xs_) > 1)[0] + 1):
            if len(r) < 40 and 16 <= y < yg - 16:
                ab = T[y - 16, r, 0].max(); be = T[y + 16, r, 0].max()   # a dot sits ON the teal face: teal 16 px above and below it
                if ab < 135 and be < 135: dots[y, r] = True
    dy_ = np.where(dots.any(axis=1))[0]; f0, f1 = int(np.percentile(dy_, 5)), int(np.percentile(dy_, 95))
    dm = Image.fromarray((dots * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.MaxFilter(13))
    D = np.asarray(dm) > 0
    out = T.copy()
    for x in range(W):
        col = np.where(D[:, x])[0]
        if not len(col): continue
        # contiguous runs
        runs = np.split(col, np.where(np.diff(col) > 1)[0] + 1)
        for r in runs:
            a, b = r[0] - 3, r[-1] + 3
            for y in range(a, b + 1):
                t = (y - a) / max(1, b - a); out[y, x] = T[a, x] * (1 - t) + T[b, x] * t
    # blend the fill softly
    soft = np.asarray(dm.filter(ImageFilter.GaussianBlur(4))).astype(np.float32)[:, :, None] / 255
    sm = np.asarray(Image.fromarray(out.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)
    out = out * (1 - soft) + sm * soft
    # 2. organic spots: irregular, seeded, on the face (most) and a few on the top
    rng = np.random.default_rng({'growS': 5, 'growM': 7, 'growW': 9}[name])
    sp = Image.new('L', (W, H), 0); d = ImageDraw.Draw(sp)
    ym = int(np.median(dy_)); face0, face1 = ym - 26, ym + 20
    x = c0 + 50 + rng.integers(0, 30)
    while x < c1 - 50:
        r = int(rng.choice([4, 6, 8, 11, 14], p=[.25, .25, .22, .18, .10])); y = int(rng.integers(face0, face1))
        d.ellipse([x - r * 1.2, y - r, x + r * 1.2, y + r], fill=int(rng.integers(120, 200)))
        if rng.random() < 0.35:   # a small cluster mate
            r2 = max(3, r // 2); dx, dy = rng.integers(-24, 24), rng.integers(-12, 12); d.ellipse([x + dx - r2, y + dy - r2, x + dx + r2, y + dy + r2], fill=140)
        x += int(rng.integers(35, 120))
    for _ in range({'growS': 3, 'growM': 4, 'growW': 5}[name]):   # a few on the top, flattened (seen side-on)
        xx = int(rng.integers(c0 + 80, c1 - 80)); r = int(rng.integers(4, 9)); y = ytop + 10 + int(rng.integers(0, 10))
        d.ellipse([xx - r * 1.6, y - r * 0.6, xx + r * 1.6, y + r * 0.6], fill=130)
    spa = np.asarray(sp.filter(ImageFilter.GaussianBlur(2.5))).astype(np.float32)[:, :, None] / 255
    spa *= capm[:, :, None]
    out = out * (1 - spa) + np.array([175, 240, 225], np.float32) * spa
    # 3. the stalk: dim the take's stalk (below the gills), a faint under-glow at its top, then carry it down EXT px
    stalk = off.copy(); stalk[:yg] = False
    cols = np.where(off[min(H - 1, yg + 70)])[0]; s0, s1 = cols.min(), cols.max()
    C = np.zeros((H + EXT, W, 3), np.float32); C[:] = bg; C[:H] = out
    # the take's own stalk and its glow go: each row below the gills, between s0 - 60 and s1 + 60, is filled by interpolating the row's
    # own px just outside that span (the cap's under-halo continues across; no grey notch), then the new stalk is drawn over it
    L_, R_ = s0 - 61, s1 + 61
    for y in range(yg, H):
        t = np.linspace(0, 1, R_ - L_ - 1)[:, None]; C[y, L_ + 1:R_] = C[y, L_] * (1 - t) + C[y, R_] * t
    top_c = np.array([135, 170, 168], np.float32); mid_c = np.array([95, 120, 125], np.float32); bot_c = np.array([16, 26, 36], np.float32)
    Y = H + EXT
    for y in range(yg, Y):
        t = (y - yg) / (Y - yg)
        half = (s1 - s0) / 2 * (1 + 0.18 * t ** 2); cx = (s0 + s1) / 2
        l, r = int(round(cx - half)), int(round(cx + half))
        if t < 0.25: col = top_c + (mid_c - top_c) * (t / 0.25)
        else: col = mid_c + (bot_c - mid_c) * min(1, (t - 0.25) / 0.6)
        xx = np.arange(l, r + 1); u = (xx - l) / max(1, r - l)
        shade = 0.72 + 0.38 * np.sin(np.pi * np.clip(u * 1.1 - 0.05, 0, 1))   # round: darker at its sides
        fib = 1 + 0.05 * np.sin(xx * 0.9) * np.sin(xx * 0.23 + 1.3)               # faint vertical fibres
        C[y, l:r + 1] = (col[None, :] * (shade * fib)[:, None]).clip(0, 255)
        C[y, l - 2:l] = col * 0.35; C[y, r + 1:r + 3] = col * 0.35               # thin dark ink sides
    Image.fromarray(C.clip(0, 255).astype(np.uint8)).save(R / f'reference/art/hfw3cap/starts/{name}.png')
    print(name, W, Y, 'face', f0, f1, 'gills', yg, 'stalk', s0, s1, 'dots px', int(dots.sum()))
