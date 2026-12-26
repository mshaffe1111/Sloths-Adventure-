"""9-2's OCELOT, FROM THE FRONT (ART-W6, 12-26, ENG-W5G's wish 1), $0, painted here in the colors of the ocelot we have: round as a pillow, light as a balloon, never wicked, only stuck.   python3 cat.py <repo> <out>   -> cat-*.png, cat-all.png
Three dots a px. Each 150 x 128; the middle of him at 75, 74, the floor he sits on at y 108"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w9-pepper'))
import wood; from wood import *
INKC = np.array((34, 21, 18.)); TAN = np.array((214, 154, 88.)); DEEP = np.array((160, 100, 56.)); LITE = np.array((240, 190, 124.)); CREAM = np.array((250, 236, 212.)); SPOT = np.array((70, 40, 28.)); IN = np.array((164, 102, 56.)); PINK = np.array((228, 142, 140.)); W, H, CX, CY = 150, 128, 75, 74
def ell(P, cx, cy, rx, ry, turn=0.): c, s = math.cos(turn), math.sin(turn); u, v = P.x - cx, P.y - cy; return (1 - np.hypot((u * c + v * s) / rx, (-u * s + v * c) / ry)) * min(rx, ry)   # (px in from its edge, near enough)
A = lambda d, soft=.35: np.clip(d / soft / 2 + .5, 0, 1)
def curve(p, n=40): return [tuple(q) for q in smooth(np.array(p, float), n)]
def blob(P, pts): q = curve(pts + pts[:1], 90); m = P.poly(q); return (nd.distance_transform_edt(m > .5) - nd.distance_transform_edt(m <= .5)) / P.Z
def hairs(P, inside, seed, n=2600, long=5.5):
    """his fur: fine strokes out from the middle of his face and down his sides, light on light, dark on dark"""
    r = np.random.default_rng(seed); up_, dn = np.zeros(P.x.shape, np.uint8), np.zeros(P.x.shape, np.uint8); Z = P.Z
    for i in range(n):
        a, k = r.uniform(0, 2 * math.pi), r.random() ** .5; x, y = CX + 58 * k * math.cos(a), CY + 42 * k * math.sin(a); t = math.atan2(y - (CY - 2), (x - CX) * .9) + r.normal(0, .25); l = long * r.uniform(.5, 1.1); cv2.line(up_ if i % 2 else dn, (int(x * Z), int(y * Z)), (int((x + math.cos(t) * l) * Z), int((y + math.sin(t) * l) * Z)), int(r.uniform(90, 230)), max(1, int(Z * r.uniform(.22, .42))), cv2.LINE_AA)
    k = np.clip(inside / 1.5, 0, 1); P.on((255, 226, 172), nd.gaussian_filter(up_ / 255., .8) * .34 * k); P.on((110, 62, 34), nd.gaussian_filter(dn / 255., .8) * .30 * k)
def fur(P, d, cx, cy, rx, ry, seed=0, tone=1.):
    """a round of him: tan, light from above left, dark below, inked"""
    P.lay(INKC, A(d + 1.9)); l = -.42 * (P.x - cx) / rx - .85 * (P.y - cy) / ry; c = TAN + (LITE - TAN) * np.clip(l, 0, 1)[..., None] * .9 + (DEEP - TAN) * np.clip(-l - .12, 0, 1)[..., None] * 1.0; P.lay(c * tone, A(d))
def spots(P, d, S_):
    for x, y, rx, ry, t in S_: e = ell(P, x, y, rx, ry, t) + .5 * np.sin(np.arctan2(P.y - y, P.x - x) * 3 + x); P.on(SPOT, A(e) * A(d - 1.)); P.on(IN, A(e - 1.55) * A(d - 1.)) if min(rx, ry) > 2.7 else None
def ears(P, back=0., lean=0.):
    for s in (-1, 1):
        q = [(CX + s * 13, CY - 30), (CX + s * (19 + 2 * back), CY - 45 + 7 * back), (CX + s * (35 + 9 * back), CY - 51 + 13 * back), (CX + s * (43 + 5 * back), CY - 32 + 4 * back), (CX + s * 45, CY - 17), (CX + s * 28, CY - 22)]; d = blob(P, q); fur(P, d, CX + s * 30, CY - 34, 16, 17); i = [(CX + s * 20, CY - 30), (CX + s * (23 + 2 * back), CY - 40 + 6 * back), (CX + s * (33 + 8 * back), CY - 44.5 + 12 * back), (CX + s * (38 + 4 * back), CY - 31 + 4 * back), (CX + s * 38, CY - 20), (CX + s * 28, CY - 22)]; e = blob(P, i); P.on((120, 60, 56), A(e + .6)); P.on(PINK * (1.04 - .012 * (P.y - CY + 44))[..., None], A(e)); [P.on(CREAM, P.line([(CX + s * (19 + k * 3.2), CY - 23), (CX + s * (22 + k * 3.6), CY - 33 - k)], 1.1) * A(e + 1) * .85) for k in range(4)]
def tail(P, pts):
    q = smooth(np.array(pts, float), 120); D = np.stack([(P.x - a) ** 2 + (P.y - b) ** 2 for a, b in q[:, :2]], -1); i = D.argmin(-1); w = np.interp(np.arange(120), (0, 90, 119), (6.6, 6., 5.)); d = w[i] - np.sqrt(np.take_along_axis(D, i[..., None], -1)[..., 0]); P.lay(INKC, A(d + 1.9)); band = (np.sin(i / 120 * 2 * math.pi * 5.5) > .15) | (i > 106); c = np.where(band[..., None], SPOT * 1.05, TAN); g = np.clip((P.y - q[i, 1]) / 6, -1, 1); P.lay(c * (1.06 - .2 * g)[..., None], A(d))
def paw(P, x, y, up=False, k=1.):
    d = ell(P, x, y, 11.5 * k, 8 * k); P.lay(INKC, A(d + 1.9)); P.lay(LITE * (1.05 - .022 * (P.y - y + 6))[..., None], A(d)); [P.on(INKC, P.line(curve([(x + t * k, y + (1.4 if not up else -1.4) * k), (x + t * 1.06 * k, y + (4.5 if not up else -4.5) * k), (x + t * 1.02 * k, y + (7.2 if not up else -7.2) * k)], 8), 1.25)) for t in (-4, 0.2, 4.4)]
def face(P, mood, look=0., low=0.):
    """his face: what he feels is all in the eyes and the mouth; `look`: down and which way"""
    y0 = CY + low; d = body
    for s in (-1, 1):   # (the light over his eyes and the two dark lines of his kind)
        P.on(CREAM, A(ell(P, CX + s * 13.5, y0 - 15.5, 6.8, 4.6, s * .35), .8) * .9); P.on(SPOT, P.line(curve([(CX + s * 7, y0 - 24), (CX + s * 9.5, y0 - 29), (CX + s * 11, y0 - 35)], 12), 2.3) * A(d - 1)); P.on(SPOT, P.line(curve([(CX + s * 28, y0 + 1), (CX + s * 37, y0 + 3.5), (CX + s * 45, y0 + 1.5)], 16), 2.3) * A(d - 1)); P.on(SPOT, P.line(curve([(CX + s * 25, y0 + 9), (CX + s * 33, y0 + 14), (CX + s * 40, y0 + 15)], 16), 2.1) * A(d - 1))
    P.on(SPOT, P.line([(CX, y0 - 25), (CX, y0 - 34)], 2.) * A(d - 1)); m = np.maximum(ell(P, CX - 7.6, y0 + 10, 12, 9.4), ell(P, CX + 7.6, y0 + 10, 12, 9.4)); m = np.maximum(m, ell(P, CX, y0 + 17, 11, 8)); P.on(CREAM, A(m, 1.1)); P.on((214, 178, 140), A(m, 1.1) * np.clip((P.y - y0 - 13) / 14, 0, 1) * .55)
    for s in (-1, 1):
        ex, ey = CX + s * 17.5, y0 - 4.2
        if mood in ('glad',):
            P.on(CREAM, A(ell(P, ex, ey + 1, 9.6, 6.8), 1.2) * .55); P.on(INKC, P.line(curve([(ex - 7.8, ey + 3.4), (ex - 4.4, ey - 2.2), (ex, ey - 4), (ex + 4.4, ey - 2.2), (ex + 7.8, ey + 3.4)], 24), 2.9)); continue
        big = {'cross': 1., 'wow': 1.18, 'open': 1.06}[mood]; e = ell(P, ex, ey, 9.6 * big, 9.2 * big); P.on(INKC, A(e + 1.7)); P.on((248, 246, 226) if mood == 'wow' else (190, 206, 104), A(e)); ir = ell(P, ex + look * 2.2, ey + (2.6 if low else 0), 6.2 if mood == 'wow' else 8.8, 6.2 if mood == 'wow' else 8.8); P.on(np.array((176, 196, 86.)) * (1.12 - .03 * (P.y - ey + 6))[..., None], A(ir) * A(e)); P.on(INKC, A(ell(P, ex + look * 2.6, ey + (3. if low else 0), *(dict(cross=(2.6, 5.6), wow=(3., 3.2), open=(4.8, 6.2))[mood]))) * A(e)); P.on((255, 255, 250), A(ell(P, ex - 2.6 + look * 2, ey - 3.2, 2.3, 2.1)) * A(e))
        if mood == 'cross': lid = [(ex - s * 12, ey - .5), (ex - s * 11, ey - 5), (ex + s * 12, ey - 14), (ex + s * 13, ey - 7.5)]; P.on(TAN * .94, P.poly(lid) * A(e + 2.4)); P.on(INKC, P.line([(ex - s * 11.5, ey - 1.6), (ex + s * 1, ey - 5), (ex + s * 12, ey - 7.2)], 2.9))
    nose = [(CX - 5.4, y0 + 3.2), (CX, y0 + 2.2), (CX + 5.4, y0 + 3.2), (CX + 2.6, y0 + 7.2), (CX, y0 + 8.6), (CX - 2.6, y0 + 7.2)]; nn = blob(P, nose); P.on(INKC, A(nn + 1.3)); P.on(PINK, A(nn)); P.on((255, 214, 208), A(ell(P, CX - 1.6, y0 + 4, 1.8, 1.)))
    P.on(INKC, P.line([(CX, y0 + 9), (CX, y0 + 12)], 1.7))
    if mood == 'cross': P.on(INKC, P.line(curve([(CX - 10, y0 + 18.4), (CX - 6, y0 + 14), (CX, y0 + 12.4), (CX + 6, y0 + 14), (CX + 10, y0 + 18.4)], 20), 2.3)); [P.on((238, 128, 104), np.clip(ell(P, CX + s * 30, y0 + 9, 9, 6) / 6, 0, 1) * .5) for s in (-1, 1)]
    elif mood == 'wow': o = ell(P, CX, y0 + 18, 5.6, 7); P.on(INKC, A(o + 1.2)); P.on((150, 54, 54), A(o - .8)); P.on((236, 138, 132), A(ell(P, CX, y0 + 22, 3.6, 3)) * A(o - .8))
    else:
        g = [(CX - 11, y0 + 12.4), (CX - 6, y0 + 15.8), (CX, y0 + 12.2), (CX + 6, y0 + 15.8), (CX + 11, y0 + 12.4)]
        if mood == 'glad': o = blob(P, [(CX - 7, y0 + 15.4), (CX, y0 + 13.4), (CX + 7, y0 + 15.4), (CX + 4, y0 + 21), (CX, y0 + 22.6), (CX - 4, y0 + 21)]); P.on(INKC, A(o + 1.1)); P.on((152, 58, 58), A(o)); P.on((238, 142, 134), A(ell(P, CX, y0 + 21, 4.6, 3)) * A(o))
        P.on(INKC, P.line(curve(g[:3], 20), 2.2)); P.on(INKC, P.line(curve(g[2:], 20), 2.2)); [P.on((240, 140, 112), np.clip(ell(P, CX + s * 29, y0 + 8, 8, 5) / 5, 0, 1) * .55) for s in (-1, 1)]
    for s in (-1, 1): [P.on(INKC, A(ell(P, CX + s * a, y0 + b, .8, .8))) for a, b in ((9, 8.6), (13, 10.6), (9.6, 12.6))]; [P.lay((255, 252, 244), P.line(curve([(CX + s * 14, y0 + b), (CX + s * 32, y0 + b + c * .5 - 1.5), (CX + s * 50, y0 + b + c)], 20), .95) * .92) for b, c in ((8.4, -5), (11, .5), (13.4, 6))]
SP = [(-47, -4, 4, 5.4, .1), (-50, 9, 3.6, 4.6, 0), (-41, 19, 4.4, 5, .5), (-40, -16, 3.6, 4.6, .7), (-31, 26, 4, 3.6, .3), (47, -5, 4, 5.4, -.1), (50, 8, 3.6, 4.6, 0), (42, 18, 4.4, 5, -.5), (39, -17, 3.6, 4.6, -.7), (31, 26, 4, 3.6, -.3), (-22, -29, 2.4, 3, .5), (22, -29, 2.4, 3, -.5), (-33, -26, 2.2, 2.8, .7), (33, -26, 2.2, 2.8, -.7), (-34, 8, 2, 2.4, 0), (35, 7, 2, 2.4, 0)]
def cat(name):
    global body
    P = Pic(W, H); mood = {'cross': 'cross', 'wow': 'wow', 'glad': 'glad', 'peek': 'open', 'hole': 'glad', 'wave': 'glad'}[name]; hole = name in ('hole', 'wave', 'cross'); ry, rx, cy = (39.5, 56, CY) if name != 'wow' else (41, 53, CY)
    tail(P, {'cross': [(CX + 40, CY + 10), (CX + 60, CY - 2), (CX + 64, CY - 22), (CX + 56, CY - 40)], 'wow': [(CX + 36, CY + 22), (CX + 54, CY + 30), (CX + 66, CY + 20), (CX + 62, CY + 4)]}.get(name, [(CX + 36, CY + 22), (CX + 58, CY + 22), (CX + 66, CY + 4), (CX + 57, CY - 10)]))
    ears(P, back=1. if name == 'cross' else 0.); jag = .55 * np.sin(np.arctan2(P.y - cy, P.x - CX) * 61) + .5 * np.sin(np.arctan2(P.y - cy, P.x - CX) * 37 + 1); r = np.hypot((P.x - CX) / rx, (P.y - cy) / ry); body = (1 - r) * 47 + jag * .5; fur(P, body, CX, cy, rx, ry); P.on(CREAM, np.clip(ell(P, CX, CY + 35, 30, 15) / 5 + .3, 0, 1) * A(body) * .92)
    hairs(P, body, 5); spots(P, body, [(CX + a, cy + b, c, d_, t) for a, b, c, d_, t in SP]); face(P, mood, look=0, low=5. if name == 'peek' else 0.)
    if name == 'cross': [paw(P, CX + s * 37, CY + 29, k=.98) for s in (-1, 1)]
    elif name == 'wow': [paw(P, CX + s * 48, CY + 12, up=True, k=.92) for s in (-1, 1)]; [paw(P, CX + s * 24, CY + 38, k=.9) for s in (-1, 1)]
    elif name == 'peek': [paw(P, CX + s * 17, CY + 33) for s in (-1, 1)]
    elif name == 'glad': [paw(P, CX + s * 13.5, CY + 32.5) for s in (-1, 1)]
    elif name == 'hole': [paw(P, CX + s * 38, CY + 28) for s in (-1, 1)]
    else: paw(P, CX - 38, CY + 28)
    return P
def arm():
    """the paw he waves with, 40 x 60, its shoulder at 14, 52"""
    P = Pic(40, 60); q = smooth(np.array(((14, 54, 8.6), (16, 40, 8.2), (20, 26, 8.4), (22, 15, 10.6)), float), 80); D = np.stack([(P.x - a) ** 2 + (P.y - b) ** 2 for a, b, _ in q], -1); i = D.argmin(-1); d = q[i, 2] - np.sqrt(np.take_along_axis(D, i[..., None], -1)[..., 0]); P.lay(INKC, A(d + 1.9)); P.lay(TAN * (1.08 - .02 * (P.x - q[i, 0]))[..., None], A(d)); P.on(LITE, A(d) * np.clip((24 - P.y) / 8, 0, 1)); [P.on(SPOT, A(ell(P, x, y, 3, 1.7, .1)) * A(d - .6)) for x, y in ((12, 46), (19, 43), (13, 36), (21, 34))]
    P.on((226, 140, 132), A(ell(P, 22, 16.5, 4.6, 3.8))); [P.on((226, 140, 132), A(ell(P, x, y, 1.9, 2.2))) for x, y in ((15.6, 11.2), (20, 8.4), (25, 8.6), (29, 12))]; P.o[..., 3] *= np.clip((58 - P.y) / 3, 0, 1); return P
if __name__ == '__main__':
    N = ('cross', 'wow', 'glad', 'peek', 'hole', 'wave'); ims = {n: cat(n).small() for n in N}; ims['arm'] = arm().small(); [i.save(f'{out}/cat-{n}.png') for n, i in ims.items()]
    L = Image.new('RGB', (1380, 860), (72, 70, 80))
    for i, n in enumerate(N): L.paste(ims[n], ((i % 3) * 460, (i // 3) * 400), ims[n])
    L.paste(ims['arm'], (2 * 460 + 330, 400 + 60), ims['arm']); s = ims['glad'].resize((112, 96), 1); L.paste(s, (20, 760), s); s = ims['cross'].resize((112, 96), 1); L.paste(s, (160, 760), s); L.save(out + '/cat-all.png')
