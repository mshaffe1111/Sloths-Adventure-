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
    @part(f'keeperBody{k}', -140, -64, 280, 296)
    def _(o):
        G = o.groove; h = hollow(k); D = DEPTH[k]; a, z = h[0], h[-1]; cut = ' '.join(f'L{x:.1f} {y:.1f}' for x, y in h)
        if k: cut = ' '.join(f'L{x:.1f} {y:.1f}' for x, y in h if y > -D + 20 or abs(x) < 26)
        d = f'M-62 {-D + 8} C-52 {-D + 5} -43 {-D + 9} -36 {-D + 21} {cut} L36 {-D + 21} C43 {-D + 9} 52 {-D + 5} 62 {-D + 8} C84 {-D + 12} 104 -28 112 -14 C118 -2 118 18 113 36 C110 50 100 54 99 64 L95 182 C94 196 84 205 70 206 L-70 206 C-84 205 -94 196 -95 182 L-99 64 C-100 54 -110 50 -113 36 C-118 18 -118 -2 -112 -14 C-104 -28 -84 {-D + 12} -62 {-D + 8} Z' if k else f'M{a[0] - 3} {-D} {cut} L{z[0] + 3} {-D} C92 -34 116 -8 118 34 C134 98 126 180 92 212 C84 219 -84 219 -92 212 C-126 180 -134 98 -118 34 C-116 -8 -92 -34 {a[0] - 3} {-D} Z'
        m = o.mask(d, .9, [(-131, 88, 7), (130, 122, 7), (62, 219, 7), (-122, 156, 6)] if not k else [(-97, 96, 6), (95, 70, 7), (-60, 208, 7), (113, 12, 6)]); H = dome(o, m, 34, 74, 4)
        rows = (('M-124 66 Q0 103 124 66', 2.4), ('M-124 122 Q0 161 124 122', 2.4), ('M-46 82 L-48 137', 2.), ('M44 83 L46 138', 2.), ('M0 153 L0 219', 2.), ('M-86 135 L-78 206', 2.), ('M86 135 L78 206', 2.)) if not k else (('M-100 62 L100 62', 2.4), ('M-96 124 L96 124', 2.4), ('M-44 62 L-44 124', 2.), ('M44 62 L44 124', 2.), ('M0 124 L0 206', 2.), ('M-96 180 L96 180', 2.2), ('M-100 8 L-70 10', 1.6), ('M70 10 L104 6', 1.6))
        cuts = [(G(q, w, .5, False), 3.4) for q, w in rows] + [(G(q, 1.8, .9), 4) for q in (('M74 92 L62 104 L70 116 L58 128 L60 138', 'M-96 34 L-84 44 L-88 56', 'M-30 122 L-22 112') if not k else ('M-86 140 L-74 152 L-80 166', 'M60 -16 L66 -2 L58 10', 'M30 62 L24 74 L30 84'))]
        for x in (-22, 0, 22): cuts.append((G(f'M{x - 7} 113 L{x} 101 L{x + 7} 113 L{x - 7} 113' if not k else f'M{x - 7} 87 L{x + 7} 87 L{x} 99 L{x - 7} 87', 2., .2, False), 3))
        sign = outline(k, SEAT[k]); q = (0, 26, .27) if not k else (0, 34, .27); cuts.append((G('M' + ' L'.join(f'{x * q[2] + q[0]:.1f} {y * q[2] + q[1]:.1f}' for x, y in sign + sign[:1]), 2.6, .15, False), 3.4))
        carve(o, m, H, tuple(c * .85 for c in BASE[k]), 171 + k * 6, cuts=cuts, planes=.8, line=1.05, grain=1.5, light=(-.42, -.7, .62))
        row = (o.gy > 62 + (0 if k else 34 * (1 - (o.gx / 124) ** 2))).astype(int) + (o.gy > 124 + (0 if k else 34 * (1 - (o.gx / 124) ** 2))); col = np.where(row == 1, np.digitize(o.gx, (-45, 45)), np.where(row == 2, np.digitize(o.gx, (-84, 0, 84)), 0)); q = np.random.default_rng(9 + k).uniform(-1, 1, (3, 4)); tint = cv2.GaussianBlur(q[row, col].astype(np.float32), (0, 0), .7 * S); o.rgb = np.clip(o.rgb * (1 + .1 * tint[..., None] * np.array((1., .95, .85))), 0, 255)
        for x, y, w, d in ((-70, 66, 46, .5), (40, 128, 50, .45)) if not k else ((30, 64, 44, .45), (-60, 126, 40, .4)): hang(o, [(x, y + (0 if k else 22)), (x + w / 2, y + (0 if k else 26)), (x + w, y + (0 if k else 27))], 201 + int(x) % 7, d, .8, 1)
        # (its hollow: a lip worn bright, the seat's own shade above it)
        lip = G('M' + ' L'.join(f'{x:.1f} {y + 4.2:.1f}' for x, y in h), 6.4, taper=False) * m; paint(o, lip, tuple(min(250, c * 1.32) for c in PAL[k]), .8); paint(o, G('M' + ' L'.join(f'{x:.1f} {y + 8.6:.1f}' for x, y in h), 1.8, .2) * m, (60, 42, 34), .5)
        if k: hang(o, [(-117, 8), (-112, -15), (-98, -24), (-78, -33), (-62, -37)], 181, .7, .8); hang(o, [(84, -33), (98, -26), (112, -16), (117, 0)], 183, .5, .7)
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
    limb('keeperLeg', k, (-64, -126, 128, 146), 'M-32 -112 L30 -112 L34 -30 L44 -22 L46 0 L-40 0 L-38 -24 L-34 -32 Z' if k else 'M-34 -84 C-36 -122 34 -122 34 -84 L34 -32 C50 -26 50 -6 42 0 L-38 0 C-46 -10 -44 -26 -34 -32 Z', 20, 28, [('M-35 -33 Q0 -24 37 -32', 2.6), ('M-14 -13 L-13 0', 2.2), ('M8 -13 L9 0', 2.2), ('M28 -13 L29 0', 2.2), ('M20 -96 L12 -84 L18 -74', 1.5)] + ([('M-33 -72 L33 -72', 2.2)] if k else [('M-34 -66 Q0 -58 34 -67', 2.)]), lambda o, m: hang(o, [(-43, -6), (-38, -20), (-31, -29), (-20, -30)], 193, .42, .6, 1.5), 191, light=UL)
    @part(f'keeperUpper{k}', -44, -44, 88, 170)
    def _(o, k=k):
        U = ARMS[0]; b = tuple(c * .9 for c in BASE[k]); m = o.mask(f'M-27 0 L27 0 C28 40 25 76 23 {U + 6} C14 {U + 14} -14 {U + 14} -23 {U + 6} C-25 76 -28 40 -27 0 Z' if not k else f'M-27 0 L27 0 L25 {U - 6} L18 {U + 9} L-18 {U + 9} L-25 {U - 6} Z', .8); shadow(o, m, 3, 5, 3.4, .5); carve(o, m, dome(o, m, 26, 25, 2), b, 195 + k, cuts=[(o.groove('M9 66 L2 78 L9 90', 1.5, .4), 3.4)], planes=.6, grain=1.5, light=(-.42, -.5, .72))
        c = o.mask('M-35 6 C-39 -38 39 -38 35 6 C35 26 24 39 0 41 C-24 39 -35 26 -35 6 Z' if not k else 'M-34 -14 C-32 -26 -24 -33 -14 -33 L14 -33 C24 -33 32 -26 34 -14 L34 18 C33 30 26 38 14 40 L-14 40 C-26 38 -33 30 -34 18 Z', .7, [(33, 30, 5)]); shadow(o, c, 1, 5, 3, .6); carve(o, c, dome(o, c, 30, 32, 2.2), b, 231 + k, cuts=[(o.groove('M-20 26 Q0 33 20 26', 1.6, .4), 2.4), (o.groove('M-22 -8 L-14 2 L-18 12', 1.4, .5), 3)], planes=.7, grain=1.5, light=(-.42, -.6, .66))
    @part(f'keeperFore{k}', -40, -38, 80, 166)
    def _(o, k=k):
        L = ARMS[1]; b = tuple(c * .92 for c in BASE[k]); m = o.mask(f'M-23 0 L23 0 C26 34 23 72 19 {L + 2} L-19 {L + 2} C-23 72 -26 34 -23 0 Z' if not k else f'M-23 0 L23 0 L24 44 L19 {L + 2} L-19 {L + 2} L-24 44 Z', .8); shadow(o, m, 3, 5, 3.2, .5); carve(o, m, dome(o, m, 23, 22, 2), b, 197 + k, cuts=[(o.groove('M-10 44 L-4 54 L-9 64', 1.4, .4), 3)], planes=.6, grain=1.5, light=(-.42, -.5, .72))
        e = o.mask('M-27 -2 C-29 -33 29 -33 27 -2 C26 15 15 22 0 23 C-15 22 -26 15 -27 -2 Z' if not k else 'M-26 -12 L-16 -26 L16 -26 L26 -12 L25 12 L14 22 L-14 22 L-25 12 Z', .7); shadow(o, e, 1, 4, 2.6, .6); carve(o, e, dome(o, e, 24, 24, 2), b, 235 + k, cuts=[(o.groove('M-12 8 Q0 13 12 8', 1.5, .3), 2.2)], planes=.6, grain=1.5, light=(-.42, -.6, .66))
        w = o.mask(f'M-23 {L - 20} Q0 {L - 13} 23 {L - 20} L22 {L} Q0 {L + 8} -22 {L} Z', .5); shadow(o, w, .5, 3, 2, .5); carve(o, w, dome(o, w, 12, 9, 1.4), PAL[k], 239 + k, cuts=[(o.groove(f'M{x - 4} {L - 7} L{x} {L - 13} L{x + 4} {L - 7} Z', 1.3, .1, False), 2.4) for x in (-11, 0, 11)], planes=.4, grain=1.2, light=(-.42, -.6, .66))
    @part(f'keeperPaw{k}', -38, -26, 76, 62)
    def _(o, k=k):
        G = o.groove; b = tuple(min(255, c * 1.02) for c in BASE[k]); p = o.mask('M-27 6 C-31 -14 -20 -23 0 -23 C20 -23 31 -14 27 6 C26 16 -26 16 -27 6 Z' if not k else 'M-27 6 L-26 -12 L-16 -22 L16 -22 L26 -12 L27 6 C26 15 -26 15 -27 6 Z', .5)
        t = o.mask('M-22 -8 C-33 -4 -37 8 -34 19 C-31 26 -23 24 -22 15 C-21 8 -18 2 -14 -2 Z', .4); shadow(o, np.maximum(p, t), 1, 3, 2.4, .55); carve(o, t, dome(o, t, 9, 9, 1.2), tuple(c * .92 for c in b), 209, planes=.3, line=1., grain=.9, light=UL)
        F4 = [o.mask(f'M{x - 7} 0 C{x - 8} -9 {x + 8} -9 {x + 7} 0 L{x + 6.4} {24 - e} C{x + 5} {33 - e} {x - 5} {33 - e} {x - 6.4} {24 - e} Z', .4) for x, e in ((-19, 3), (-5.5, 0), (8, 1), (21, 5))]; carve(o, p, dome(o, p, 13, 15, 1.6), b, 207, cuts=[(G('M-8 -17 L-3 -10', 1.3, .3), 2.4)], planes=.4, line=1.05, grain=.9, light=UL)
        for i, m in enumerate(F4): shadow(o, m, .4, 1.6, 1.2, .5); carve(o, m, dome(o, m, 8, 7, 1.1), b, 201 + i, cuts=[(G(f'M{(-19, -5.5, 8, 21)[i] - 5} 10 Q{(-19, -5.5, 8, 21)[i]} 13 {(-19, -5.5, 8, 21)[i] + 5} 10', 1.1, .2), 1.8)], planes=.2, line=.95, grain=.8, light=UL)
    # (a HAND HELD OUT FLAT, seen from its side: it is the only thing that says "step up here". Four thick fingers one under the other, their tips a little up, the thumb hanging before them; light stone where he stands)
    @part(f'keeperPalm{k}', -62, -30, 128, 84)
    def _(o, k=k):
        G = o.groove; b = BASE[k]; low = lambda d, seed, t, tall, wide, cuts=(): (lambda m: (shadow(o, m, .8, 2., 1.6, .5), carve(o, m, dome(o, m, tall, wide, 1.2), tuple(min(255, c * t) for c in b), seed, cuts=[(G(q, w, .2), z) for q, w, z in cuts], planes=.35, line=1.05, light=UL)))(o.mask(d, .35))
        low('M-17 26 L18 26 C18 34 19 40 20 47 L-20 47 C-19 40 -18 34 -17 26 Z', 241, .84, 10, 13)
        for i, (y, h, tip, t) in enumerate(((27.6, 9.6, 43, .72), (19.4, 10.6, 55, .82), (10.6, 11.4, 61, .94), (0, 13, 57, 1.05))):  # (each: its top, how thick, where its tip is, its tone; the one he stands on last)
            u = (4., 5., 6., 5.6)[i]; j = tip - 17
            low(f'M-6 {y} L{j - 2} {y} C{tip - 9} {y} {tip - 6} {y - u} {tip - 2.4} {y - u + .4} C{tip + 2.6} {y - u + 2} {tip + 2} {y + h - 4.6} {tip - 3.6} {y + h - 2} C{tip - 9} {y + h + .4} {j} {y + h} {j - 6} {y + h} L-6 {y + h} Z', 213 + i, t, 7, 7, [(f'M{j - 1} {y + 1.6} Q{j + 2.4} {y + h / 2} {j - 1.4} {y + h - 1.4}', 1.6, 2.8)])
        low('M-45 5 C-45 1.6 -43 0 -39 0 L6 0 C9 10 7 22 9 33 C2 38 -14 38 -24 34 C-38 30 -46 20 -45 5 Z', 221, 1., 14, 15, [('M-14 1 C-17 9 -12 15 -16 21', 1.7, 3.), ('M-43 12 L-36 14 L-34 20', 1.4, 2.6)])
        low('M-36 13 C-30 7 -18 8 -12 15 C-8 22 -12 30 -20 30 C-31 30 -41 21 -36 13 Z', 223, 1.05, 9, 9); low('M-16 17 C-9 14 6 19 13 25 C17 30 14 36 8 36 C-2 36 -13 31 -17 27 C-20 23 -19 19 -16 17 Z', 211, 1.1, 8, 8, [('M0 19.6 Q.4 27 -4 33', 1.4, 2.4)])
        m = np.clip(o.a, 0, 1); e = 5.4 + o.noise(12) * .4; r = smooth(41, 36, o.gx) * smooth(-45, -41, o.gx) * smooth(-.4, .8, o.gy); c = np.array(tuple(min(246, v * 1.2 + 44) for v in PAL[k])); o.over(c * (.76 + .24 * skin(o, 9)), m * smooth(e + .7, e - .7, o.gy) * r); paint(o, m * smooth(e, e + .6, o.gy) * smooth(e + 2.4, e + 1.2, o.gy) * r, (58, 42, 34), .5)
        for x in (7.4, 39): paint(o, G(f'M{x} 0 L{x + .4} 6', 1.3, .1, False) * m, (52, 38, 32), .75)
        hang(o, [(-42, 24), (-34, 30), (-25, 34)], 225, .4, .7, 1.)
    @part(f'keeperLay{k}', -62, -28, 128, 52)
    def _(o, k=k):
        G = o.groove; b = BASE[k]; shadow(o, smooth(1.2, .5, np.hypot((o.gx - 2) / 56, (o.gy - 17) / 5)), 0, 0, 1.5, .5)
        far = o.mask('M24 2 C36 2 44 -5 46 -14 C48 -22 58 -20 57 -11 C56 2 48 11 36 13 L18 12 Z', .4); carve(o, far, dome(o, far, 7, 8, 1), tuple(c * .8 for c in b), 215, planes=.2, line=1., light=UL)
        m = o.mask('M-54 -2 C-54 -8 -44 -8 -40 -2 C-38 0 -34 0 -30 0 L26 0 C36 0 43 -3 46 -10 C49 -18 59 -15 58 -5 C57 8 50 17 36 17.5 L-36 17.5 C-50 18 -56 8 -54 -2 Z', .5); carve(o, m, dome(o, m, 13, 12, 1.6), b, 213, cuts=[(G('M10 7 Q32 10 49 0 Q53 -4 55 -10', 1.8, .2), 3), (G('M14 12.5 Q34 14.5 49 8 Q54 5 56 0', 1.8, .2), 3)], planes=.4, line=1.05, light=UL); paint(o, smooth(1.1, .8, np.hypot((o.gx - 52.5) / 3.2, (o.gy + 11.5) / 2.6)), PAL[k], .75)
        e = 5.5 + o.noise(12) * .5; top = m * smooth(e + .7, e - .7, o.gy) * smooth(-.3, 1.4, o.gy) * smooth(37, 30, o.gx) * smooth(-40, -34, o.gx); o.over(np.array((250, 240, 212.)) * (.72 + .28 * skin(o, 9)), top); paint(o, m * smooth(e, e + .6, o.gy) * smooth(e + 2.8, e + 1.4, o.gy) * smooth(37, 30, o.gx) * smooth(-40, -34, o.gx), (60, 44, 36), .55)
        t = o.mask('M-40 8 C-34 3 -20 5 -8 6.5 C2 7 6 11 3 15 C-2 20 -20 20 -32 19 C-42 18 -45 13 -40 8 Z', .4); shadow(o, t, .6, 1, 1.4, .5); carve(o, t, dome(o, t, 8, 6, 1.1), tuple(min(255, c * 1.06) for c in b), 211, cuts=[(G('M-19 7 Q-16 12 -19 17', 1.2, .2), 2)], planes=.3, line=1., light=UL); paint(o, smooth(1.1, .8, np.hypot((o.gx + 1) / 3., (o.gy - 11.4) / 2.6)), PAL[k], .7)
    @part(f'keeperFist{k}', -40, -34, 80, 92)
    def _(o, k=k):
        G = o.groove; b = BASE[k]; w = o.mask('M-17 14 L17 14 C19 24 25 30 26 50 Q0 55 -26 50 C-25 30 -19 24 -17 14 Z', .4); carve(o, w, dome(o, w, 14, 15, 1.5), b, 241, planes=.3, line=1., light=UL); p = o.mask('M-27 -8 C-30 -26 28 -28 28 -8 C31 12 24 26 0 28 C-24 26 -31 10 -27 -8 Z' if not k else 'M-28 -14 L-18 -26 L18 -26 L28 -14 L28 14 L18 27 L-18 27 L-28 14 Z', .5); shadow(o, p, 1, 3, 2, .5); carve(o, p, dome(o, p, 18, 20, 2), tuple(c * .86 for c in b), 243, planes=.3, line=1., light=UL)
        for i, y in enumerate((-17, -5.5, 6, 17)): q = 21 - abs(i - 1.3) * 1.6; f = o.mask([[(4 + math.cos(t) * q, y + math.sin(t) * 6.6 + math.cos(t) * 1.2) for t in np.linspace(0, TAU, 50, False)]]); shadow(o, f, 0, 1.8, 1.4, .5); carve(o, f, dome(o, f, 9, 7, 1.1), tuple(min(255, c * 1.05) for c in b), 245 + i, cuts=[(G(f'M{8} {y - 5} Q10 {y} 8 {y + 5}', 1.1, .1), 1.6)], planes=.2, line=1., light=UL)
        t = o.mask('M-24 18 C-32 6 -30 -10 -20 -14 C-11 -16 -8 -8 -11 0 C-13 8 -8 14 -4 20 C-8 28 -18 26 -24 18 Z', .4); shadow(o, t, 1, 2, 1.6, .5); carve(o, t, dome(o, t, 10, 9, 1.2), tuple(min(255, c * 1.08) for c in b), 251, planes=.3, line=1.05, light=UL)
@part('keeperChin', -80, -30, 160, 100)
def _(o): q = np.exp(-2.2 * ((o.gx / 58) ** 2 + ((o.gy - 6) / 26) ** 2)); paint(o, q, (24, 18, 16), .62)
if __name__ == '__main__': F.run()
