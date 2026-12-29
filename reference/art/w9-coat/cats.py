"""9-6's CATS (ART-W6, 12-29), $0, nothing generated: 9-2's ocelot and her family, too hot, and what each looks like in Pokey's coat of mud. Drawn with 9-2's own tools (../w9-rise/face.py, stuck.py: the painted ocelot's
fur and spots).   python3 cats.py <repo> <out>   -> head-*.png (three dots a px, 116 x 116, the middle at 58, 66), body-*.png (three dots a px; `at.json`: where each one's feet are), _heads.png, _cats.png"""
import sys, os, math, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../w9-rise'))
import numpy as np, cv2; from scipy import ndimage as nd; from PIL import Image
import face as F, stuck as S
repo, out = sys.argv[1:3]; S.load(f'{repo}/src/assets/enemies/ocelot-atlas.webp'); INK = F.INK
MUD, MDEEP, MLITE = np.array((126, 84, 52.)), np.array((84, 54, 34.)), np.array((176, 128, 84.))
A, L_, ell, sdf = F.A, F.line, F.ell, F.sdf; X, Y = F.X, F.Y
def noise(shape, s, seed): n = nd.gaussian_filter(np.random.default_rng(seed).normal(0, 1, shape), s); return (n / n.std()).astype(np.float32)
def mudcolor(d, x, y, seed, step):
    """wet mud, `d` px in from its edge: light on its shoulders, dark where it turns under, a few wet glints and lumps"""
    n = noise(d.shape, 5 * step, seed); m = noise(d.shape, 1.6 * step, seed + 1); g = np.gradient(cv2.GaussianBlur(np.minimum(d, 16).astype(np.float32) + n * .9, (0, 0), 1.6 * step)); l = np.clip((g[0] * .8 + g[1] * .55) * step * .9, -1, 1)
    c = MUD + (MLITE - MUD) * np.clip(l, 0, 1)[..., None] + (MDEEP - MUD) * np.clip(-l * .9, 0, 1)[..., None]; c = c * (1 + .035 * np.clip(m, -2, 2))[..., None]; wet = np.clip((n - 1.25) * 3, 0, 1) * np.clip((d - 2.5) / 2, 0, 1); return c * (1 - .28 * wet[..., None]) + np.array((214, 172, 128.)) * .28 * wet[..., None]
# --- the faces
KIND = {'aside': 'shy', 'hot': 'shy', 'sad': 'shy', 'smile': 'wave', 'wants': 'wave', 'sleep': 'glad', 'tired': 'wave'}
now = [None]
def eyes(P, _, f):
    m = now[0]; EL, ER = F.EL, F.ER; sides = ((0, -1, *EL), (1, 1, *ER))
    if m == 'sleep': [P.lay(INK, A(L_([(x - 8, y - .5, .7), (x - 4.2, y + 4, 1.5), (x, y + 5.4, 1.7), (x + 4.2, y + 4, 1.5), (x + 8, y - .5, .7)])) * f) for _, _, x, y in sides]; return
    if m == 'hot': [P.lay(INK, A(L_([(x + s * 8, y - 6, .8), (x + s * 1, y - 2, 1.6), (x - s * 7, y + 1.4, 1.9)], 20)) * f) or P.lay(INK, A(L_([(x - s * 7, y + 1.4, 1.9), (x + s * 1, y + 4, 1.5), (x + s * 8, y + 7, .8)], 20)) * f) or P.lay(F.DARK, A(L_([(x - s * 6, y - 13.4, 1.5), (x, y - 14.6, 1.8), (x + s * 7, y - 18, .8)])) * f) for _, s, x, y in sides]; return
    look = {'aside': (4.2, .2), 'sad': (.6, 2.6), 'smile': (2.6, -.2), 'wants': (2.2, -1.4), 'tired': (1.2, 3.4)}[m]
    for i, s, x, y in sides:
        rx, ry = ((8.8, 10.4) if i == 0 else (8., 10.4)); k_ = 1.12 if m == 'wants' else 1; rx *= k_; ry *= k_; e = ell(x, y, rx, ry); P.lay(INK, A(e + 1.5)); P.lay((255, 255, 252), A(e)); a = A(e); px, py = x + look[0], y + look[1]; r = 7.6 if m == 'wants' else 6.2 if m in ('aside', 'smile') else 5.8
        P.lay((150, 98, 40), A(ell(px, py, r, r)) * a); P.lay((205, 146, 58), A(ell(px, py + r * .30, r * .82, r * .62)) * a); P.lay(INK, A(ell(px, py, r * .62, r * .66)) * a); P.lay((255, 255, 255), A(ell(px - r * .34, py - r * .42, r * .30, r * .32)) * a); P.lay((255, 255, 255), A(ell(px + r * .36, py + r * .40, r * .15, r * .15)) * a * .9)
        if m in ('tired', 'aside'): h = -1.2 if m == 'tired' else -5.6; q = A(-(Y - (y + h))); P.lay(F.TAN, q * A(e + 1.3) * f); P.lay(INK, A(L_([(x - 8.8, y + h + .8, .9), (x, y + h - .5, 1.6), (x + 8.8, y + h + .8, .9)])) * f)
        if m == 'sad': P.lay((190, 224, 246), A(ell(x + s * 3.4, y + 8.6, 3.2, 1.9)) * a * .85)
        by, lift = {'aside': (-16.2, -2.4), 'sad': (-15.6, -5.2), 'smile': (-17, 1.2), 'wants': (-18.4, -3.4), 'tired': (-13.6, -2.6)}[m]; P.lay(F.DARK, A(L_([(x - s * 5.5, y + by + lift, 1.5), (x, y + by - .4, 1.7), (x + s * 5.8, y + by - lift, .8)])) * f)
def nose(P, _, f):
    m = now[0]; x = 8.; P.lay(INK, A(L_([(x, 11, .8), (x, 14.6, .9)], 12)))
    if m == 'hot':
        d = sdf([(x - 9, 15), (x - 4, 16.8), (x, 15.6), (x + 4, 16.8), (x + 9, 15), (x + 7.4, 22), (x, 25.6), (x - 7.4, 22)]); P.lay(INK, A(d + 1.4)); P.lay((110, 34, 42), A(d)); t = sdf([(x - 3.2, 20), (x + 4.6, 20), (x + 6.4, 29), (x + 4.4, 36.4), (x + .8, 37.6), (x - 2.6, 35), (x - 3.6, 28)]); P.lay(INK, A(t + 1.4)); P.lay((236, 130, 134), A(t)); P.lay((206, 92, 102), A(L_([(x + 1, 22, .7), (x + 1.6, 31, .5)], 12)) * A(t))
    elif m == 'sleep': P.lay(INK, A(L_([(x - 8.6, 14.4, .7), (x - 4, 18.4, 1.2), (x, 15, 1.1), (x + 4, 18.4, 1.2), (x + 8.6, 14.4, .7)])))
    elif m == 'smile': P.lay(INK, A(L_([(x - 12, 12.6, .8), (x - 6, 18.6, 1.3), (x, 15.4, 1.1), (x + 6, 18.6, 1.3), (x + 12, 12.6, .8)])))
    elif m == 'sad': P.lay(INK, A(L_([(x - 6.4, 20.6, .7), (x - 2.8, 16.8, 1.2), (x + 2.8, 16.8, 1.2), (x + 6.4, 20.6, .7)])))
    elif m == 'wants': d = ell(x, 18.6, 3., 2.6); P.lay(INK, A(d + 1.2)); P.lay((120, 40, 46), A(d))
    elif m == 'tired': P.lay(INK, A(L_([(x - 7, 18.6, .7), (x - 3, 16.4, 1.1), (x + 3, 16.4, 1.1), (x + 7, 18.6, .7)]))); t = sdf([(x + .6, 17), (x + 5.6, 17), (x + 6.4, 24), (x + 3.6, 27.4), (x + .6, 24)]); P.lay(INK, A(t + 1.2)); P.lay((236, 130, 134), A(t))
    else: P.lay(INK, A(L_([(x - 7, 17.4, .6), (x - 3, 15.8, 1.1), (x + 1, 17.2, 1.1), (x + 6, 15.8, .7)])))
    d = sdf([(x - 5.4, 6), (x, 4.8), (x + 5.4, 6), (x + 3.4, 9.6), (x, 11.6), (x - 3.4, 9.6)]); P.lay(INK, A(d + 1.3)); P.lay((216, 116, 112), A(d)); P.lay((250, 190, 182), A(ell(x - 1.6, 6.8, 1.9, .9)))
def hood(P):
    """the coat's hood: mud over his brow, and a sloth's round ears low at its two sides"""
    step = F.Q
    for x, y, s in ((-41, -6, 1), (40, -7, .92)): d = ell(x, y, 11.5 * s, 12.5 * s); P.lay(INK, A(d + 1.6)); P.lay(mudcolor(d, X, Y, 60 + int(x), step), A(d)); P.lay(MLITE * .96, A(ell(x + (1.4 if x < 0 else -1.4), y + 1.4, 6 * s, 7 * s), .8))
    # (her own two ears stand up under it, or she is a mushroom: the lead, 12-29; one is not quite covered)
    d = sdf([(-44, 8), (-46, -10), (-40, -26), (-39, -44), (-37, -57), (-27, -56), (-17, -43), (0, -40), (16, -43), (26, -57), (36, -59), (39, -47), (40, -28), (44, -11), (42, 8), (36, 3), (31, -12), (22, -21), (13, -16), (5, -24), (-4, -17), (-13, -23), (-24, -13), (-33, -9), (-37, 4)])
    P.lay(INK, A(d + 1.6)); P.lay(mudcolor(d, X, Y, 3, step), A(d)); [P.lay(MDEEP * .8, A(L_(l, 20)) * A(d)) for l in ([(-30, -38, .5), (-22, -39, 1.), (-16, -44, .4)], [(15, -44, .4), (22, -39, 1.), (31, -38, .5)], [(-3, -38, .4), (-7, -30, .9), (-6, -23, .4)])]
    e = sdf([(30, -54), (35, -56), (36, -47), (31, -43), (27, -47)]); P.lay(INK, A(e + 1.)); P.lay((226, 140, 136), A(e))
def head(m, coat=False):
    now[0] = m; e, n, r = F.eyes, F.nose, F.ear; F.eyes, F.nose = eyes, nose
    if coat: F.ear = lambda *a: None
    elif m == 'sad': F.ear = lambda P, x, y, t, k, far: r(P, x + (-6 if not far else 6), y + 7, t + (-.75 if not far else .75), k * .95, far)
    try: P = F.head(KIND[m])
    finally: F.eyes, F.nose, F.ear = e, n, r
    if coat: hood(P)
    return P.out()
# --- the bodies
def room(w, h, at): S.W, S.H, S.AT = w, h, at; yy, xx = np.mgrid[0:h * S.K, 0:w * S.K].astype(np.float32); S.X, S.Y = (xx + .5) / S.K - at[0], (yy + .5) / S.K - at[1]
blank = lambda: np.zeros((S.H * S.K, S.W * S.K, 4), np.float32)
def wet(C, d, seed):
    """wet, not chocolate (the lead, 12-29): the coat darkens to where the water has run, and the light lies in a few soft streaks along its back"""
    k = S.K; s = cv2.GaussianBlur(np.clip(d, 0, 40).astype(np.float32), (0, 0), 4. * k); g = np.gradient(s); up, side = np.clip(g[0] * k, -1, 1), np.clip(g[1] * k, -1, 1); ins = np.clip(d * 2 + .5, 0, 1); u = np.clip(-up * 1.7 + side * -.25, 0, 1) * np.clip(1 - d / 30, 0, 1) ** .8; S.over(C, np.float32((44, 25, 20)), u * .74 * ins)
    r = np.random.default_rng(seed + 7); w = d.shape[1]; q = np.arange(0, w + 13 * k, 13 * k); n = cv2.GaussianBlur(np.interp(np.arange(w), q, r.random(len(q))).astype(np.float32)[None, :], (0, 0), 2.4 * k); lit = np.clip((up * .92 + side * .4 - .42) * 4, 0, 1); fat = 2.5 * np.clip((n - .40) * 4, 0, 1)
    S.over(C, np.float32((252, 230, 200)), np.clip((fat - np.abs(d - 8.4)) * 1.1, 0, 1) * lit * (fat > .2) * .78)
def mud(C, pts, seed, drips=(), lay=None):
    """mud over him, inside a closed line; `drips`: (x, y, long, wide)"""
    P = F.loop(pts); m = S.shape(P); 
    for x, y, l, w in drips: m = np.maximum(m, S.shape(F.loop([(x - w, y - 4), (x + w, y - 4), (x + w * .55, y + l * .5), (x + w * .75, y + l * .8), (x, y + l + 1), (x - w * .75, y + l * .8), (x - w * .55, y + l * .5)])))
    d = S.dist(m); S.over(C, S.INK, np.clip((d + 2.2) * 2 + .5, 0, 1)); S.over(C, mudcolor(d, S.X, S.Y, seed, S.K).astype(np.float32), np.clip(d * 2 + .5, 0, 1)); wet(C, d, seed); return d
def folds(C, lines, d=None):
    """where the coat is too large for her: a dark fold, and a lit edge beside it"""
    for l in lines:
        q = S.spline(l); n = len(q); far = np.min(np.stack([np.hypot(S.X - a - 2.2, S.Y - b - .4) for a, b in q[4:-4:2]]), 0); S.over(C, np.float32(MLITE), np.clip(1.5 - far, 0, 1) * .55); S.ink(C, l, .35, 1.25)
def runs(C, drops, seed=90):
    """mud that ran down over the coat and dried: (x, y, long, wide)"""
    for i, (x, y, l, w) in enumerate(drops):
        m = S.shape(F.loop([(x - w * .6, y), (x + w * .6, y), (x + w * .5, y + l * .5), (x + w, y + l * .84), (x, y + l), (x - w, y + l * .84), (x - w * .5, y + l * .5)])); d = S.dist(m); S.over(C, np.float32(MDEEP), np.clip((d + 1.5) * 2 + .5, 0, 1) * .8 * np.clip((S.Y - y) / 5, 0, 1)); S.over(C, np.float32(MUD * 1.13), np.clip(d * 2 + .5, 0, 1) * np.clip((S.Y - y) / 6, 0, 1)); S.over(C, np.float32((222, 184, 140)), np.clip((1 - np.hypot((S.X - x + w * .3) / (w * .3), (S.Y - y - l * .8) / (w * .55))) * 2, 0, 1) * .8)
s_ = None
SITL = [(8, -86), (-12, -80), (-36, -62), (-57, -38), (-67, -16), (-62, -2), (-30, 1), (0, 1.4)]; SITR = [(8, -86), (28, -76), (44, -58), (57, -36), (62, -16), (55, -2), (30, 1), (0, 1.4)]
SP = ((.40, -.2, 0, 1.4), (.50, .35, 3, 1.3), (.6, -.2, 1, 1.3), (.74, .3, 4, 1.1))
def sit(arms):
    """he sits (stuck.py sits), his forelegs as `arms` says: down, heart (one paw on it), cups (both before him, cupped), none"""
    C = blank(); S.tail(C, (-50, -16), 1.05, -6); S.foot(C, 46, -7, 19, 8.6, True); m, d, rgb, w = S.torso((SITL, SITR), .30, (-76, 8)); S.skin(C, m, d, rgb, w, (((S.Y + 12) / 12, .22),)); S.ink(C, [(-30, -45), (-13, -40), (-3, -26), (-3, -11)], .5, 1.3); S.foot(C, 0, -7.5, 21, 9.4)
    if arms == 'down' or arms == 'heart' or arms == 'one': S.limb(C, [(19, -66, 13), (22, -32, 11.4), (23, -15, 9.6), (29, -9, 9)], s_, spots=SP, toes=.1)
    if arms == 'down': S.limb(C, [(41, -62, 11), (44, -30, 9.8), (45, -15, 8.8), (50, -8.6, 8.4)], s_, spots=((.50, .1, 2, 1.2), (.66, -.3, 1, 1.2)), toes=.1)
    if arms == 'heart': S.limb(C, [(46, -62, 11), (57, -40, 10), (44, -32, 9.4), (27, -40, 10)], s_, spots=((.40, .1, 2, 1.2),), toes=math.pi + .5)
    if arms == 'cups': S.limb(C, [(46, -62, 11), (56, -36, 10), (42, -20, 9.4), (21, -15, 10.5)], s_, spots=((.45, .1, 2, 1.2),), toes=math.pi - .2); S.limb(C, [(-6, -64, 13), (-24, -40, 11.4), (-14, -21, 10), (5, -13, 11)], s_, spots=((.38, -.2, 0, 1.4), (.55, .3, 3, 1.3)), toes=0.)
    return np.clip(C, 0, 255)
def coated():
    """he sits in the coat: mud down to his feet"""
    C = blank(); S.tail(C, (-50, -16), 1.05, -6); S.foot(C, 44, -7, 19, 8.6, True); S.foot(C, 4, -7.5, 21, 9.4)
    mud(C, [(8, -90), (-14, -84), (-40, -64), (-60, -38), (-70, -15), (-62, -6), (-44, -9), (-30, -5), (-14, -14), (6, -17), (24, -13), (40, -15), (54, -7), (66, -14), (60, -38), (46, -62), (28, -80)], 5, ((-52, -8, 9, 4), (-22, -8, 7, 3.4), (33, -14, 9, 3.6))); folds(C, [[(20, -58), (25, -40), (22, -24)], [(-30, -62), (-42, -44), (-46, -24)], [(-10, -58), (-14, -40), (-10, -26)]]); runs(C, [(-26, -58, 26, 4.4), (42, -52, 20, 3.8)]); return np.clip(C, 0, 255)
def alone():
    """the same, and his little tail is not there: the long one hangs over the edge (row.tail; two were seen, ENG-W9HEAT, 12-29)"""
    return asleep(False)
def asleep(tail=True):
    """he lies in the coat, 172 long, his back flat, 98 over the floor: there Pokey stands"""
    C = blank(); (S.tail(C, (-74, -16), 1.05, 8) if tail else None); d = mud(C, [(-88, 0), (-94, -30), (-88, -66), (-72, -90), (-50, -97.5), (-10, -98), (30, -98), (56, -92), (76, -74), (86, -44), (88, -14), (84, 0), (50, 2), (0, 2.6), (-50, 2)], 11, ((-60, -1, 7, 4), (-22, -1, 9, 4.4), (8, -1, 6, 3.6)))
    folds(C, [[(-66, -46), (-46, -54), (-28, -42), (-20, -18)], [(-56, -97), (-62, -84), (-60, -70)], [(-22, -97), (-28, -80), (-24, -66)], [(14, -97), (8, -82), (12, -70)], [(-80, -40), (-76, -22), (-80, -8)]]); runs(C, [(-42, -97, 30, 5), (-4, -97, 40, 5.6), (30, -97, 26, 4.6), (-74, -80, 26, 4.4)]); S.limb(C, [(4, -20, 13), (22, -11, 11), (40, -9.4, 10)], s_, spots=((.5, .1, 3, 1.2),), toes=0.); return np.clip(C, 0, 255)
def ball():
    """the upper one of a pile: rolled up, round, 104 long, 96 high, flat enough on top to stand on"""
    C = blank(); mud(C, [(-40, 1), (-51, -18), (-52, -48), (-44, -76), (-28, -92), (-6, -96), (16, -96), (34, -90), (48, -72), (53, -44), (50, -16), (40, 1), (0, 2.4)], 15, ((-26, -1, 7, 3.6), (14, -1, 8, 3.8))); folds(C, [[(-34, -62), (-14, -70), (6, -60)], [(20, -92), (30, -74), (28, -54)]]); runs(C, [(-12, -95, 24, 4.6), (12, -95, 32, 5), (-36, -80, 24, 4.2)])
    S.limb(C, [(-44, -30, 7), (-30, -14, 7.4), (0, -7, 7.6), (26, -8, 7)], (), root=.10, toes=0.); X, Y = S.X, S.Y; near = (C[..., 0] > 150) & (Y > -36) & (X > -44); band = (np.sin((X + 60) / 5.2) > .1) & near; C[..., :3] = np.where(band[..., None], np.array((66, 42, 34.)), C[..., :3]); return np.clip(C, 0, 255)
def neck():
    """the paw at his neck"""
    C = blank(); S.limb(C, [(42, -60, 11), (58, -44, 9.6), (60, -57, 8.4), (49, -68, 9)], s_, root=.2, spots=((.40, .1, 2, 1.2), (.56, -.2, 1, 1.2)), toes=math.pi + .5); return np.clip(C, 0, 255)
def tired():
    """too tired to sit: flat on the ash, his legs from him"""
    C = blank(); S.tail(C, (-62, -9), .9, 12); S.limb(C, [(30, -16, 11), (54, -8, 9.4), (74, -7.6, 8.4)], s_, True, toes=0.); m, d, rgb, w = S.torso(([(-4, -40), (-34, -38), (-62, -26), (-76, -10), (-66, 0), (-34, 1), (0, 1.4)], [(-4, -40), (26, -36), (50, -26), (62, -10), (54, -1), (30, 1), (0, 1.4)]), .55, (-36, 8), clear=((-34, -10, 16),))
    S.skin(C, m, d, rgb, w, (((S.Y + 9) / 9, .22),)); S.limb(C, [(-40, -16, 13), (-60, -7.6, 10), (-82, -6.6, 8.6)], s_, spots=((.4, 0, 1, 1.2),), toes=math.pi); S.limb(C, [(14, -20, 12), (34, -9, 9.8), (56, -8, 9)], s_, spots=((.55, .1, 3, 1.2),), toes=0.); return np.clip(C, 0, 255)
def lift():
    """up on his toes, his paws together high over his head, 214 over the floor: Pokey stands on them"""
    C = blank(); S.tail(C, (-34, -22), 1.05, -16); S.foot(C, 30, -7, 18, 8.6, True)
    S.limb(C, [(34, -106, 12), (50, -136, 11), (42, -176, 10), (17, -205, 11.5)], s_, True, toes=-2.3); m, d, rgb, w = S.torso(([(4, -134), (-14, -130), (-34, -112), (-46, -80), (-50, -40), (-42, -4), (-20, 1), (0, 1.4)], [(4, -134), (22, -128), (38, -110), (46, -80), (48, -40), (40, -4), (20, 1), (0, 1.4)]), .24, (-122, 8)); S.skin(C, m, d, rgb, w, (((S.Y + 12) / 12, .22),))
    S.foot(C, -6, -7.5, 20, 9.2); return np.clip(C, 0, 255)
def liftarm(): C = blank(); S.limb(C, [(-24, -108, 13), (-46, -138, 12), (-40, -178, 10.6), (-11, -204, 12)], s_, spots=((.34, .1, 0, 1.3), (.5, -.3, 2, 1.3), (.66, .2, 1, 1.2)), toes=-.8); return np.clip(C, 0, 255)
def hang():
    """the arm he lets hang over the edge: 172 long, barred and spotted to the wrist, then a broad cream paw with four round toes: nobody takes it for a tail (ENG-W9HEAT, 12-29)"""
    C = blank(); S.limb(C, [(0, 0, 13), (50, 0, 12), (104, 0, 11.6), (138, 0, 12.4), (146, 0, 14)], s_, root=.06, spots=tuple((.12 + .104 * i, (-.42, .38, -.05)[i % 3], i + 1, 1.3) for i in range(7)), toes=math.pi); X, Y = S.X, S.Y; CREAM = np.float32((250, 236, 212))
    disc = lambda x, y, rx, ry: (1 - np.hypot((X - x) / rx, (Y - y) / ry)) * min(rx, ry); palm = disc(149, 0, 17, 19.5); toes = [(162, -13.4, 8.6, 6.8), (167.5, -4.7, 9.2, 6.6), (167.5, 4.7, 9.2, 6.6), (162, 13.4, 8.6, 6.8)]; every = np.maximum.reduce([palm, *(disc(*t) for t in toes)])
    S.over(C, S.INK, np.clip((every + 2.4) * 2 + .5, 0, 1) * np.maximum(np.clip((X - 143) / 3, 0, 1), np.abs(Y) > 11.8)); S.over(C, CREAM * .96, np.clip(palm * 2 + .5, 0, 1))
    for t in toes: d = disc(*t); S.over(C, S.INK, np.clip((d + 1.5) * 2 + .5, 0, 1) * (X > 157)); S.over(C, CREAM, np.clip(d * 2 + .5, 0, 1))
    S.over(C, CREAM * .97, np.clip((disc(150, 0, 13, 16) - 1) * .7, 0, 1)); S.over(C, np.float32((176, 128, 84)), np.clip(1 - np.abs(X - 133 - 2.4 * np.sin(Y * .9)) / 3.4, 0, 1) * (np.abs(Y) < 11.6) * .55); return np.clip(C, 0, 255)
def reach():
    """an arm that reaches out to the right from 0, 0: 96 long, a paw at its end"""
    C = blank(); S.limb(C, [(0, 0, 12), (32, 3, 11), (66, 1, 9.6), (92, 0, 11.4)], s_, root=.10, spots=((.30, .1, 0, 1.3), (.46, -.3, 2, 1.3), (.60, .25, 1, 1.2)), toes=0.); return np.clip(C, 0, 255)
def points():
    """the same arm, a finger out"""
    C = blank(); S.limb(C, [(78, -4, 7), (90, -5, 6), (102, -5, 5.6)], s_, root=.02, toes=0.); S.limb(C, [(0, 0, 12), (32, 3, 11), (64, 1, 9.6), (84, 1, 11)], s_, root=.10, spots=((.30, .1, 0, 1.3), (.46, -.3, 2, 1.3), (.62, .25, 1, 1.2)), toes=.5); return np.clip(C, 0, 255)
def up():
    """an arm thrown up, from 0, 0: he pops out"""
    C = blank(); S.limb(C, [(0, 0, 12), (12, -20, 11.4), (17, -42, 10.4), (18, -58, 12)], s_, root=.10, spots=((.40, .2, 2, 1.3), (.56, -.3, 0, 1.3), (.70, .2, 1, 1.1)), toes=-1.5, pads=True); return np.clip(C, 0, 255)
def legs(k, coat):
    """on his feet, step `k` of 6: a fat cat on short legs, looking right"""
    C = blank(); a = k / 6 * 2 * math.pi; bob = 1.6 * math.cos(2 * a)
    def leg(x, ph, far): u = math.sin(a + ph); lift_ = max(0, math.cos(a + ph)) * 9; S.limb(C, [(x, -42 + bob, 13), (x + 5 * u, -22, 11), (x + 13 * u, -8.6 - lift_, 9.4)], s_, far, root=.02 if far else .30, spots=() if far else ((.45, .1, int(abs(x)) % 5, 1.2),), toes=0.)
    S.tail(C, (-58, -56 + bob), 1.05, 14); leg(-30, math.pi, True); leg(44, 0, True)
    m, d, rgb, w = S.torso(([(-2, -92 + bob), (-34, -88 + bob), (-62, -70 + bob), (-70, -48 + bob), (-58, -28 + bob), (-26, -20 + bob), (0, -19 + bob)], [(-2, -92 + bob), (30, -90 + bob), (56, -76 + bob), (66, -54 + bob), (56, -30 + bob), (26, -20 + bob), (0, -19 + bob)]), .70, (-86, -16)); S.skin(C, m, d, rgb, w, (((S.Y + 36 - bob) / 16, .24),))
    leg(-44, 0, False); leg(30, math.pi, False)
    if coat: mud(C, [(-2, -97 + bob), (-36, -93 + bob), (-66, -74 + bob), (-76, -48 + bob), (-66, -30 + bob), (-50, -37 + bob), (-36, -28 + bob), (-16, -38 + bob), (2, -31 + bob), (20, -42 + bob), (38, -40 + bob), (54, -58 + bob), (58, -78 + bob), (32, -95 + bob)], 21, ((-56, -34 + bob, 9, 4), (-22, -34 + bob, 8, 3.6), (6, -34 + bob, 10, 3.8)))
    if coat: folds(C, [[(-40, -90 + bob), (-46, -72 + bob), (-42, -54 + bob)], [(-6, -94 + bob), (-12, -76 + bob), (-8, -60 + bob)]]); runs(C, [(-26, -92 + bob, 26, 4.4), (16, -92 + bob, 30, 4.8)])
    return np.clip(C, 0, 255)
def trim(im): b = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox(); return im.crop(b), b
def only(names):
    global s_
    s_ = S.spots_()[1]; AT = json.load(open(out + '/at.json')); room(260, 290, (130, 260))
    for n in [n for n in names if n.startswith('head-')]: head('sleep' if n == 'head-hood' else n[5:], n == 'head-hood').save(f'{out}/{n}.png')
    for n in [n for n in names if not n.startswith('head-')]:
        if n == 'hang': room(200, 60, (18, 30))
        i, b = trim(S.out(np.clip(globals()[{'coat': 'coated', 'sit': 'sit'}.get(n, n)](), 0, 255))); i.save(f'{out}/body-{n}.png'); AT[n] = [S.AT[0] * S.K - b[0], S.AT[1] * S.K - b[1], *i.size]
    json.dump(AT, open(out + '/at.json', 'w'))
if __name__ == '__main__' and len(sys.argv) > 3: only(sys.argv[3].split(','))   # (one body anew: python3 cats.py <repo> <out> neck,ball)
elif __name__ == '__main__':
    os.makedirs(out, exist_ok=True); s_ = S.spots_()[1]; AT = {}
    H = {m: head(m) for m in KIND}; H['hood'] = head('sleep', True); [i.save(f'{out}/head-{m}.png') for m, i in H.items()]
    def save(n, C): i, b = trim(S.out(C)); i.save(f'{out}/body-{n}.png'); AT[n] = [S.AT[0] * S.K - b[0], S.AT[1] * S.K - b[1], *i.size]; return i
    room(260, 290, (130, 260)); B = {n: save(n, C) for n, C in (('sit', sit('down')), ('one', sit('one')), ('bare', sit('none')), ('neck', neck()), ('ball', ball()), ('heart', sit('heart')), ('cups', sit('cups')), ('coat', coated()), ('asleep', asleep()), ('alone', alone()), ('tired', tired()), ('lift', lift()), ('liftarm', liftarm()))}
    room(150, 110, (24, 80)); B |= {n: save(n, C) for n, C in (('reach', reach()), ('point', points()), ('up', up()))}; room(200, 60, (18, 30)); B['hang'] = save('hang', hang())
    room(260, 150, (130, 130)); B |= {f'{n}{k}': save(f'{n}{k}', legs(k, c)) for n, c in (('walk', False), ('trot', True)) for k in range(6)}
    json.dump(AT, open(out + '/at.json', 'w'))
    G = Image.new('RGB', (116 * 3 * 4, 116 * 3 * 2), (190, 176, 172)); [G.paste(i, (k % 4 * 348, k // 4 * 348), i) for k, i in enumerate(H.values())]; G.save(out + '/_heads.png')
    # how they stand together: (body, head, where, how large, turned, after it)
    V = Image.new('RGBA', (2100, 1500), (196, 184, 180, 255)); fl = lambda x, y: (x, y)
    def pose(x, y, k, body, hd=None, hx=0, hy=0, hk=1., turn=0, extra=(), sx=1., sy=1.):
        def lay(i, at, X0, Y0, kx, ky, rot=0): j = i.resize((max(1, round(i.width / 3 * 2 * kx)), max(1, round(i.height / 3 * 2 * ky))), 1); j2 = j.rotate(-rot, Image.BICUBIC, center=(at[0] / 3 * 2 * kx, at[1] / 3 * 2 * ky), expand=False) if rot else j; V.alpha_composite(j2, (max(0, round(X0 - at[0] / 3 * 2 * kx)), max(0, round(Y0 - at[1] / 3 * 2 * ky))))
        lay(B[body], AT[body], x, y, k * sx, k * sy)
        if hd: lay(H[hd], (174, 198), x + hx * 2 * k, y + hy * 2 * k, k * hk, k * hk, turn)
        for n, ex, ey, r in extra: lay(B[n], AT[n], x + ex * 2 * k, y + ey * 2 * k, k, k, r)
    pose(190, 400, 1.1, 'one', 'aside', 12, -80); pose(520, 400, 1.1, 'sit', 'sad', 12, -76); pose(850, 400, 1.1, 'heart', 'smile', 12, -80); pose(1180, 400, 1.1, 'cups', 'smile', 12, -80); pose(1500, 400, 1.1, 'coat', 'hood', 12, -80); pose(1860, 560, 1.1, 'lift', 'smile', 2, -118, 1., 0, (('liftarm', 0, 0, 0),))
    pose(260, 800, 1., 'asleep', 'hood', 56, -34); pose(640, 800, 1., 'asleep', 'hood', 90 * .4, -24, .66, 0, (), .65, .53); pose(960, 800, 1., 'tired', 'tired', 52, -32); pose(1290, 800, 1., 'walk1', 'aside', 56, -84); pose(1660, 800, 1., 'trot3', 'hood', 56, -84)
    pose(190, 1180, .72, 'one', 'hot', 12, -80, 1.); pose(420, 1180, .72, 'one', 'wants', 12, -80); [pose(640 + k * 240, 1180, .7, f'walk{k}', 'smile', 56, -84) for k in range(6)]; pose(200, 1400, 1, 'reach'); pose(560, 1400, 1, 'point'); pose(900, 1440, 1, 'up')
    V.convert('RGB').save(out + '/_cats.png')
