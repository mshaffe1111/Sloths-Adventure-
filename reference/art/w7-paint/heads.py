"""7-4's two heads and their bodies out of the wall's own stone (ART-W6): the parts of ../w7-heads/twoHeadsArt.ts. PARTS=<dir> python3 heads.py [name ...]
A head TURNS, so its light must not: the stone (`roller0/1`) is made in even light, and the light and the line come over it (`rollerLight0`; for the three-cornered one eight, a third of a turn long)."""
import faces as F
from faces import *
F.FN.clear(); part = F.part
R = 64; NUB = 15.; WIDE = 128 - 2 * NUB; ARM = WIDE / math.sqrt(3); TAU = math.tau; THIRD = TAU / 3; SEAT = (0, math.pi / 3); LIGHTS = (1, 8)
BASE = ((152, 135, 96), (138, 97, 80)); PAL = ((178, 161, 119), (166, 124, 103)); INKS = (27, 22, 20)
def outline(k, turn=0., inset=0.):
    if not k: p = [(math.cos(i / 90 * TAU) * (R - inset), math.sin(i / 90 * TAU) * (R - inset)) for i in range(90)]
    else:
        p = []
        for c in range(3):
            a = -math.pi / 2 + c * THIRD; v = (math.cos(a) * ARM, math.sin(a) * ARM); b = a + THIRD / 2 + math.pi; w = (math.cos(b) * ARM, math.sin(b) * ARM)
            p += [(v[0] + math.cos(n) * (NUB - inset), v[1] + math.sin(n) * (NUB - inset)) for n in np.linspace(a - math.pi / 6, a + math.pi / 6, 12)] + [(w[0] + math.cos(n) * (WIDE + NUB - inset), w[1] + math.sin(n) * (WIDE + NUB - inset)) for n in np.linspace(a + math.pi / 6, a + math.pi / 2, 22)[1:-1]]
    c, s = math.cos(turn), math.sin(turn); return [(x * c - y * s, x * s + y * c) for x, y in p]
def relief(o, m, k): return dome(o, m, 30, 52, 3)
def ball(k):
    @part(f'roller{k}', -80, -80, 160, 160)
    def _(o):
        G = o.groove; m = o.mask([outline(k, 0, 1.2)]); cuts = []
        def spun(d, a): c, s = math.cos(a), math.sin(a); return 'M' + ' L'.join(f'{x * c - y * s:.1f} {x * s + y * c:.1f}' for x, y in points(d)[0])
        if not k:
            for i in range(9):
                if i != 7: q = 9 if i % 3 == 0 else 5.5; cuts.append((G(spun(f'M{-q} -53 L0 -54.4 L{q} -53', i * TAU / 9), 2.2, .25), 2.6))
            cuts += [(G('M61 12 L49 17 L45 28 L36 31', 1.8, .7), 4), (G('M45 28 L48 36', 1.2, .4), 3), (G('M-60 22 L-50 26 L-48 35', 1.5, .5), 3.4)]
        else:
            for i in range(3): cuts += [(G(spun('M-7.5 -48 L0 -60 L7.5 -48 L-7.5 -48', i * THIRD), 1.9, .2, False), 2.6), (G(spun('M-30 45 L-19 48', i * THIRD), 1.9, .3), 2.2), (G(spun('M19 48 L30 45', i * THIRD), 1.9, .3), 2.2)]
            cuts += [(G('M-52 40 L-40 31 L-43 21', 1.7, .6), 4), (G('M30 -26 L22 -16 L26 -8', 1.4, .5), 3)]
        carve(o, m, dome(o, m, 9, 16, 2), BASE[k], 131 + k * 17, cuts=cuts, planes=.55, line=0, light=(0, 0, 1), dark=tuple(c * .45 for c in BASE[k]), lit=(1.12, 1.12, 1.08), bands=.2, grain=1.5)
    @part(f'rollerMoss{k}', -80, -80, 160, 160)
    def _(o):
        if not k: a = [(-58, -28), (-46, -45), (-30, -57), (-12, -63), (8, -64), (22, -61)]; hang(o, a, 211, .8, 1.0, 1.5)
        else: hang(o, [(-24, -56), (-13, -68), (0, -73), (13, -68), (24, -56)], 223, .7, .85, 1.5)
def light(k, i):
    @part(f'rollerLight{k}{i}', -72, -74, 144, 146)
    def _(o):
        t = i * THIRD / LIGHTS[k]; m = o.mask([outline(k, t)]); h = dome(o, m, 34, 50, 2.5); f = 1.; nx, ny = -np.gradient(h, axis=1) * S, -np.gradient(h, axis=0) * S; L = np.array((-.5, -.72, .55)); L /= np.linalg.norm(L); d = (nx * L[0] + ny * L[1] + L[2]) / np.sqrt(nx * nx + ny * ny + 1) + o.noise(26, 5) * .025
        d = lerp(d, sum(smooth(q - .04, q + .04, d) for q in (.08, .26, .42, .56, .7, .86)) / 6, .5); lo = np.clip((.52 - d) / .62, 0, 1); hi = np.clip((d - .6) / .4, 0, 1); paint(o, m, (38, 26, 24), lo * .74); paint(o, m, (255, 244, 214), hi * .34)
        ins = nd.distance_transform_edt(m > .5) / S; out = nd.distance_transform_edt(m < .5) / S; g = cv2.GaussianBlur(m, (0, 0), 1.1 * S); ex, ey = cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1); face = -(ex * L[0] + ey * L[1]) / (np.hypot(ex, ey) + 1e-6) / math.hypot(L[0], L[1])
        paint(o, m * smooth(4.6, 2.4, ins) * smooth(1., 2.2, ins) * smooth(.2, .8, face), (255, 246, 220), .5); w = 2.9 - 1.5 * smooth(-.5, .75, face); rim = np.where(m > .5, ins, -out); paint(o, smooth(-.9, -.2, rim) * smooth(w + .5, w - .4, rim) * (1 - .55 * smooth(.3, .9, face) * smooth(.3, .9, o.noise(12, 9))), INKS, .96)
for k in (0, 1):
    ball(k)
    for i in range(LIGHTS[k]): light(k, i)
# ---------------- their faces
def eye(k, e):
    @part(f'rollerEye{k}{e}', -20, -20, 40, 40)
    def _(o):
        G = o.groove
        if e == 3: paint(o, o.bump(0, 0, 18, 13), (44, 32, 28), .4); g = G('M-13 6 Q0 -13 13 6', 4.4, .2); paint(o, np.clip(nd.shift(g, (1.5 * S, .7 * S), order=1), 0, 1), PAL[k], .8); paint(o, g, INKS); return
        if not e: m = o.mask('M-15 1 C-13 -15 13 -15 15 1 C11 11 -11 11 -15 1 Z', .3); shadow(o, m, .8, 1.8, 1.3, .6); carve(o, m, dome(o, m, 8, 10, 1), PAL[k], 141 + k, planes=.25, line=.7, grain=.6); paint(o, G('M-15 1.6 Q0 15 15 1.6', 4.2, .15), INKS); return
        shadow(o, smooth(16.4, 15.4, np.hypot(o.gx, o.gy)), .6, 1.4, 1.2, .55); eyeball(o, 0, 0, 11.6, 11.6, 3.1)
        if e == 1: up = smooth(15.3, 14.6, np.hypot(o.gx, o.gy)) * smooth(-.4, -1.1, o.gy); carve(o, up, dome(o, up, 8, 9, 1), PAL[k], 145 + k, planes=.25, line=1., grain=.6); paint(o, G('M-14.8 -.8 L14.8 -.8', 3.7, taper=False), INKS)
        else: up = o.mask('M-15.5 -3 C-14 -18 14 -18 15.5 -3 C11 -11 -11 -11 -15.5 -3 Z', .3); carve(o, up, dome(o, up, 4, 4, .8), PAL[k], 147 + k, planes=.2, line=.8, grain=.5)
for k in (0, 1):
    for e in range(4): eye(k, e)
F.pupil('rollerPupil', 8, 5.9)
@part('rollerNose0', -18, -30, 36, 56)
def _(o): m = o.mask('M-10.5 0 C-10.5 -10.5 10.5 -10.5 10.5 0 C10.5 9.5 -10.5 9.5 -10.5 0 Z', .4); shadow(o, m, 1.4, 2.6, 1.7, .65); carve(o, m, dome(o, m, 8, 9, 1), PAL[0], 151, planes=.3, line=.9, grain=.7)
@part('rollerNose1', -18, -30, 36, 56)
def _(o): m = o.mask('M-5 -23 Q0 -26 5 -23 L6.5 0 L12 11 Q10 19 0 19 Q-10 19 -12 11 L-6.5 0 Z', .4); shadow(o, m, 2, 2.6, 1.8, .65); carve(o, m, dome(o, m, 9, 8, 1.2) + 4 * o.bump(0, 12, 12, 8), PAL[1], 157, cuts=[(o.groove('M-5 -8 Q0 -6 5 -8', 1.1, .2), 1.6)], planes=.3, line=.9, grain=.7)
def mouth(k, n):
    @part(f'rollerMouth{k}{n}', -34, -14, 68, 30)
    def _(o):
        def cut(d, w): g = o.groove(d, w, .12); paint(o, np.clip(nd.shift(g, (1.5 * S, .6 * S), order=1), 0, 1), PAL[k], .75); paint(o, g, INKS)
        if n == 'oh': q = np.hypot(o.gx / 8.4, (o.gy - 1) / 9); paint(o, smooth(1.3, 1, np.hypot(o.gx / 8.4, (o.gy - 2.4) / 9)), PAL[k], .75); o.over(lerp(np.array((60, 34, 30.)), np.array((18, 12, 12.)), smooth(8, -4, o.gy)[..., None]), smooth(1.03, .96, q)); return
        if n == 'glad':
            w = 18 if k else 28; d = f'M{-w} -5 Q0 -1 {w} -5 Q{w * .7} 14 0 14 Q{-w * .7} 14 {-w} -5 Z'; m = o.mask(d, .3); paint(o, np.clip(nd.shift(m, (1.8 * S, .5 * S), order=1), 0, 1), PAL[k], .8); paint(o, m, (24, 15, 14)); paint(o, m * smooth(1.05, .9, np.hypot(o.gx / (w * .55), (o.gy - 14) / 7.5)), (150, 66, 54)); paint(o, m * smooth(2.4, 1.2, nd.distance_transform_edt(m > .5) / S), INKS); return
        if n == 'sorry': cut('M-11 5 Q0 -5 11 5' if k else 'M-16 6 Q0 -7 16 6', 3.8); return
        if k: cut('M-10 1 Q1 6 12 -4', 3.6); return
        cut('M-28 -8 Q0 17 28 -8', 4.); cut('M-33 -5 Q-30 -10 -24 -10', 2.2); cut('M33 -5 Q30 -10 24 -10', 2.2)
for k in (0, 1):
    for n in ('calm', 'oh', 'glad', 'sorry'): mouth(k, n)
@part('rollerCheek', -14, -10, 28, 20)
def _(o): paint(o, np.exp(-2.4 * np.hypot(o.gx / 12, o.gy / 8) ** 2) * (1 + .2 * o.noise(4)), (186, 86, 58), .5)
for k in (0, 1):
    @part(f'rollerBrow{k}', -18, -8, 36, 16)
    def _(o, k=k): m = o.mask('M-15 1 L-12 -6 L13 -4 L15 2 L-12 6 Z' if k else 'M-14 4 Q-9 -7 2 -6 Q13 -5 14 4 Q2 0 -14 4 Z', .3); shadow(o, m, .8, 1.8, 1, .6); carve(o, m, dome(o, m, 4, 4, .7), PAL[k], 163 + k, planes=.3, line=.9, grain=.6)
# ---------------- their bodies
DEPTH = (30, 46); ARMS = (100, 104)
def hollow(k): low = R if not k else ARM + NUB; return sorted([(x, y - low) for x, y in outline(k, SEAT[k]) if y - low > -DEPTH[k]])
def torso(k):
    @part(f'keeperBody{k}', -140, -64, 280, 270)
    def _(o):
        G = o.groove; h = hollow(k); D = DEPTH[k]; a, z = h[0], h[-1]; cut = ' '.join(f'L{x:.1f} {y:.1f}' for x, y in h)
        d = f'M{a[0] - 3} {-D} {cut} L{z[0] + 3} {-D} L76 {-D + 6} L112 -20 L116 34 L98 60 L92 178 L70 192 L-70 192 L-92 178 L-98 60 L-116 34 L-112 -20 L-76 {-D + 6} Z' if k else f'M{a[0] - 3} {-D} {cut} L{z[0] + 3} {-D} C92 -34 116 -8 118 34 C132 96 122 170 84 190 L-84 190 C-122 170 -132 96 -118 34 C-116 -8 -92 -34 {a[0] - 3} {-D} Z'
        m = o.mask(d, .9, [(-119, 88, 7), (108, 130, 8), (62, 194, 7), (-112, 150, 6)] if not k else [(-97, 96, 6), (95, 70, 7), (-60, 194, 7), (113, 12, 6)]); H = dome(o, m, 34, 74, 4)
        rows = (('M-124 66 Q0 103 124 66', 2.4), ('M-124 122 Q0 161 124 122', 2.4), ('M-46 82 L-48 137', 2.), ('M44 83 L46 138', 2.), ('M0 153 L0 194', 2.), ('M-86 135 L-81 184', 2.), ('M86 135 L81 184', 2.)) if not k else (('M-100 62 L100 62', 2.4), ('M-96 124 L96 124', 2.4), ('M-44 62 L-44 124', 2.), ('M44 62 L44 124', 2.), ('M0 124 L0 192', 2.), ('M-100 8 L-70 10', 1.6), ('M70 10 L104 6', 1.6))
        cuts = [(G(q, w, .5, False), 3.4) for q, w in rows] + [(G(q, 1.8, .9), 4) for q in (('M74 92 L62 104 L70 116 L58 128 L60 138', 'M-96 34 L-84 44 L-88 56', 'M-30 122 L-22 112') if not k else ('M-86 140 L-74 152 L-80 166', 'M60 -16 L66 -2 L58 10', 'M30 62 L24 74 L30 84'))]
        for x in (-22, 0, 22): cuts.append((G(f'M{x - 7} 113 L{x} 101 L{x + 7} 113 L{x - 7} 113' if not k else f'M{x - 7} 87 L{x + 7} 87 L{x} 99 L{x - 7} 87', 2., .2, False), 3))
        sign = outline(k, SEAT[k]); q = (0, 26, .27) if not k else (0, 34, .27); cuts.append((G('M' + ' L'.join(f'{x * q[2] + q[0]:.1f} {y * q[2] + q[1]:.1f}' for x, y in sign + sign[:1]), 2.6, .15, False), 3.4))
        carve(o, m, H, tuple(c * .85 for c in BASE[k]), 171 + k * 6, cuts=cuts, planes=.8, line=1.05, grain=1.5, light=(-.42, -.7, .62))
        row = (o.gy > 62 + (0 if k else 34 * (1 - (o.gx / 124) ** 2))).astype(int) + (o.gy > 124 + (0 if k else 34 * (1 - (o.gx / 124) ** 2))); col = np.where(row == 1, np.digitize(o.gx, (-45, 45)), np.where(row == 2, np.digitize(o.gx, (-84, 0, 84)), 0)); q = np.random.default_rng(9 + k).uniform(-1, 1, (3, 4)); tint = cv2.GaussianBlur(q[row, col].astype(np.float32), (0, 0), .7 * S); o.rgb = np.clip(o.rgb * (1 + .1 * tint[..., None] * np.array((1., .95, .85))), 0, 255)
        for x, y, w, d in ((-70, 66, 46, .5), (40, 128, 50, .45)) if not k else ((30, 64, 44, .45), (-60, 126, 40, .4)): hang(o, [(x, y + (0 if k else 22)), (x + w / 2, y + (0 if k else 26)), (x + w, y + (0 if k else 27))], 201 + int(x) % 7, d, .8, 1)
        # (its hollow: a lip worn bright, the seat's own shade above it)
        lip = G('M' + ' L'.join(f'{x:.1f} {y + 4.2:.1f}' for x, y in h), 6.4, taper=False) * m; paint(o, lip, tuple(min(250, c * 1.32) for c in PAL[k]), .8); paint(o, G('M' + ' L'.join(f'{x:.1f} {y + 8.6:.1f}' for x, y in h), 1.8, .2) * m, (60, 42, 34), .5)
        if k: hang(o, [(-117, 8), (-112, -18), (-98, -27), (-76, -39), (-62, -44)], 181, .8, .85); hang(o, [(80, -38), (98, -28), (112, -19), (117, 0)], 183, .6, .7)
        else: hang(o, [(-119, 24), (-110, -4), (-94, -22), (-76, -30), (-60, -31)], 185, .85, .85); hang(o, [(66, -31), (88, -25), (106, -6), (115, 14)], 187, .62, .75)
def limb(name, k, box, d, tall, wide, cuts=(), more=None, seed=0, base=None, dim=0., line=1., light=(-.36, -.42, .83)):
    @part(f'{name}{k}', *box)
    def _(o):
        m = o.mask(d, .8); shadow(o, m, 3, 5, 3.4, .5); carve(o, m, dome(o, m, tall * 1.35, wide, 2.2), base or tuple(c * .88 for c in BASE[k]), seed + k, cuts=[(o.groove(q, w, .4), 3) for q, w in cuts], planes=.85, line=line, light=light, grain=1.5)
        if dim: o.rgb = o.rgb * (1 - dim)
        if more: more(o, m)
UL = (-.46, -.78, .52)
for k in (0, 1):
    torso(k)
    limb('keeperThigh', k, (-34, -70, 68, 104), 'M-27 -66 L27 -66 L27 30 L-27 30 Z' if k else 'M-29 -66 L29 -66 C32 -30 30 0 28 30 L-28 30 C-30 0 -32 -30 -29 -66 Z', 14, 22, seed=217, dim=.3)
    limb('keeperLeg', k, (-52, -126, 104, 132), 'M-32 -112 L30 -112 L34 -30 L44 -22 L46 0 L-40 0 L-38 -24 L-34 -32 Z' if k else 'M-34 -84 C-36 -122 34 -122 34 -84 L34 -32 C50 -26 50 -6 42 0 L-38 0 C-46 -10 -44 -26 -34 -32 Z', 20, 28, [('M-35 -33 Q0 -24 37 -32', 2.6), ('M-14 -13 L-13 0', 2.2), ('M8 -13 L9 0', 2.2), ('M28 -13 L29 0', 2.2), ('M20 -96 L12 -84 L18 -74', 1.5)] + ([('M-33 -72 L33 -72', 2.2)] if k else [('M-34 -66 Q0 -58 34 -67', 2.)]), lambda o, m: hang(o, [(-43, -6), (-38, -20), (-31, -29), (-20, -30)], 193, .42, .6, 1.5), 191, light=UL)
    limb('keeperUpper', k, (-30, -28, 60, 142), f'M-24 -18 L22 -20 L21 {ARMS[0] + 6} L-20 {ARMS[0] + 8} Z' if k else f'M-25 0 C-25 -30 25 -30 25 0 C27 40 23 80 20 {ARMS[0] + 10} L-20 {ARMS[0] + 10} C-23 80 -27 40 -25 0 Z', 16, 22, [('M-24 50 Q0 58 24 49', 2.2), ('M8 72 L2 82 L8 92', 1.4)], seed=195)
    limb('keeperFore', k, (-28, -26, 56, 150), f'M-21 -16 L20 -17 L18 {ARMS[1]} L-18 {ARMS[1]} Z' if k else f'M-21 0 C-21 -25 21 -25 21 0 C22 40 20 84 17 {ARMS[1]} L-17 {ARMS[1]} C-20 84 -22 40 -21 0 Z', 14, 18, [(f'M-19 {ARMS[1] - 26} Q0 {ARMS[1] - 20} 19 {ARMS[1] - 26}', 2.4), (f'M-19 {ARMS[1] - 16} Q0 {ARMS[1] - 10} 19 {ARMS[1] - 16}', 2.4)], seed=197)
    @part(f'keeperPaw{k}', -34, -20, 68, 54)
    def _(o, k=k):
        F4 = [o.mask(f'M{x - 7.5} 0 L{x + 7.5} 0 L{x + 6.5} {22 - i} Q{x} {30 - i} {x - 6.5} {22 - i} Z', .4) for i, x in enumerate((-20, -6, 8, 21))]; shadow(o, np.maximum.reduce(F4), 1, 3, 2, .55)
        for i, m in enumerate(F4): carve(o, m, dome(o, m, 7, 7, 1), BASE[k], 201 + i, planes=.2, line=.95, grain=.8, light=UL)
        m = o.mask('M-28 -14 L28 -15 L29 6 L-29 7 Z' if k else 'M-28 4 C-32 -20 32 -20 29 4 Q0 13 -28 4 Z', .5); shadow(o, m, .5, 2.4, 1.4, .5); carve(o, m, dome(o, m, 10, 12, 1.5), PAL[k], 207, planes=.3, line=1., grain=.8, light=UL)
    @part(f'keeperPalm{k}', -56, -22, 112, 66)
    def _(o, k=k):
        t = o.mask('M36 10 C33 -4 35 -17 43 -18 C52 -18 53 -4 49 8 L44 18 Z', .4); shadow(o, t, 1, 3, 2, .4); carve(o, t, dome(o, t, 8, 8, 1), BASE[k], 211, planes=.2, line=1., light=UL)
        F4 = [o.mask(f'M{x - 11} 3 L{x + 10.5} 3 L{x + 10} {27 - abs(i - 1.4) * 3} Q{x} {35 - abs(i - 1.4) * 3} {x - 10} {27 - abs(i - 1.4) * 3} Z' if not k else f'M{x - 11} 3 L{x + 10.5} 3 L{x + 9.5} {31 - abs(i - 1.4) * 3} L{x - 9.5} {32 - abs(i - 1.4) * 3} Z', .5) for i, x in enumerate((-32, -11, 10, 31))]; back = o.mask('M-40 4 L42 4 L30 38 L-28 38 Z', .5); carve(o, back, dome(o, back, 8, 12, 1), tuple(c * .7 for c in BASE[k]), 215, planes=.2, line=1., light=UL)
        for i, m in enumerate(F4): shadow(o, m, .6, 2, 1.4, .4); carve(o, m, dome(o, m, 10, 10, 1.2), BASE[k], 221 + i, cuts=[(o.groove(f'M{(-32, -11, 10, 31)[i] - 7} 16 Q{(-32, -11, 10, 31)[i]} 18.5 {(-32, -11, 10, 31)[i] + 7} 16', 1.3, .2), 2)], planes=.25, line=1., light=UL)
        m = o.mask('M-45 2 L-42 0 L41 0 L44 2.4 L43 9 L-44 9 Z', .4); e = 6.4 + o.noise(12) * .5; carve(o, m, dome(o, m, 3, 4, .6), PAL[k], 213, planes=.2, line=1.); o.over(np.array((250, 240, 212.)) * (.72 + .28 * skin(o, 9)), m * smooth(e + .7, e - .7, o.gy) * smooth(-.3, 1.4, o.gy)); paint(o, m * smooth(e, e + .6, o.gy), (60, 44, 36), .5)
@part('keeperChin', -80, -30, 160, 100)
def _(o): q = np.exp(-2.2 * ((o.gx / 58) ** 2 + ((o.gy - 6) / 26) ** 2)); paint(o, q, (24, 18, 16), .62)
if __name__ == '__main__': F.run()
