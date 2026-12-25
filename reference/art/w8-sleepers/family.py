"""8-6's SLEEPING FAMILIES (ART-W6, 12-24): Matt's own squirrels of World 1 (w1-new.webp squirrel-sit), put to sleep: the head cut free and let sink on the folded hands, the eyes painted shut in the
picture's own cream and ink, a leaf for a blanket (4-3's broad leaf, its note and bow out), all in moonlight. Mother and small one, each asleep, one eye open, awake. Nothing bought.
    python3 family.py <game tree> <out dir>   -> flight-sleepers.webp, flight-sleepers.json, look.jpg"""
import json, sys
import cv2, numpy as np
import scipy.ndimage as nd
from PIL import Image
root, out = sys.argv[1], sys.argv[2]; HI = 3.
A = np.asarray(Image.open(root + '/src/assets/w1to4art/w1-new.webp').convert('RGBA').crop((0, 0, 361, 420))).astype(np.float32)
A = np.pad(A, ((40, 6), (30, 60), (0, 0))); OX, OY = 30, 40; H, W = A.shape[:2]
P = lambda pts: np.array([(x / 1.7 + OX, y / 1.7 + OY) for x, y in pts], np.float32)  # (points read off a view 1.7 times as large)
def poly(pts, soft=.8):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(P(pts) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return nd.gaussian_filter(m.astype(np.float32) / 255, soft)
INK, CREAM, FUR = np.array((26, 14, 12.)), np.array((250, 229, 190.)), np.array((186, 90, 46.))
def lay(img, colour, m): img[..., :3] = img[..., :3] * (1 - m[..., None]) + colour * m[..., None]
def line(pts, wide):
    k = 8; m = np.zeros((H * k // 2, W * k // 2), np.uint8); q = P(pts) * k / 2; t = np.linspace(0, 1, 40)[:, None]; c = (1 - t) ** 2 * q[0] + 2 * t * (1 - t) * q[1] + t ** 2 * q[2]
    for i, (a, b) in enumerate(zip(c[:-1], c[1:])): w = wide * k / 2 * (.55 + .45 * np.sin(np.pi * (i + .5) / 39)); cv2.line(m, tuple(np.int32(a)), tuple(np.int32(b)), 255, max(1, round(w)), cv2.LINE_AA)
    return cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
def shut(img, left=True, right=True):
    if left: lay(img, CREAM, poly([(349, 146), (356, 122), (376, 107), (400, 104), (416, 116), (423, 146), (420, 172), (404, 186), (378, 186), (356, 172)], 1.)); lay(img, INK, line([(354, 142), (386, 178), (420, 146)], 4.2)); [lay(img, INK, line(p, 2.6)) for p in ([(360, 152), (354, 158), (347, 159)], [(372, 161), (367, 168), (361, 171)])]
    if right: lay(img, CREAM, poly([(483, 132), (486, 110), (496, 101), (510, 104), (518, 122), (520, 146), (510, 158), (494, 152), (484, 144)], .9)); lay(img, INK, line([(486, 128), (502, 158), (521, 134)], 4.)); lay(img, INK, line([(516, 142), (522, 147), (527, 147)], 2.4))
HEAD = [(238, 10), (290, 5), (330, 40), (400, 10), (440, -10), (490, 10), (520, 80), (590, 120), (585, 235), (540, 262), (495, 292), (440, 300), (380, 298), (332, 286), (292, 268), (270, 240), (254, 190), (262, 120), (246, 60)]
def figure(state, nod, sink, big=1.):
    a = A.copy(); head = a.copy()
    if state != 'awake': shut(head, state != 'peek', True)  # (the near eye is the one that opens: the far one was a dot at phone size)
    m = poly(HEAD, .7); tail = poly([(-20, 40), (258, 60), (262, 120), (254, 190), (262, 236), (225, 330), (-20, 330)], .3); m = m * (1 - tail)
    head[..., 3] *= m; body = a.copy(); body[..., 3] *= 1 - m
    l, n = nd.label(body[..., 3] > 60); keep = nd.binary_dilation(l == 1 + int(np.argmax(nd.sum(l > 0, l, range(1, n + 1)))), iterations=2); body[..., 3] *= keep
    if nod: body[..., 3] *= 1 - poly([(228, 0), (285, 0), (285, 130), (232, 74)], .5)
    # what the head had covered of the neck and the tail behind it: fur, so that no hole opens when it sinks
    neck = poly([(268, 222), (300, 200), (520, 210), (540, 262), (500, 310), (380, 312), (300, 296)], 1.5); under = neck[..., None] * np.ones(4); under[..., :3] = FUR * .8; under[..., 3] = neck * 255
    if nod:
        back = poly([(205, 74), (236, 84), (262, 100), (292, 132), (330, 180), (330, 300), (228, 300), (215, 200)], .8); on = back[..., None]; under[..., :3] = under[..., :3] * (1 - on) + FUR * .88 * on; under[..., 3] = np.maximum(under[..., 3], back * 255)
        ink = line([(214, 74), (268, 88), (322, 170)], 5.); lay(under, INK, ink); under[..., 3] = np.maximum(under[..., 3], ink * 255)
    c = P([(420, 285)])[0]; M = cv2.getRotationMatrix2D((float(c[0]), float(c[1])), -nod, big); M[:, 2] += (4 if nod else 0, sink); pm = lambda q: np.dstack([q[..., :3] * q[..., 3:] / 255, q[..., 3]])
    h = cv2.warpAffine(pm(head), M, (W, H), flags=cv2.INTER_CUBIC); r = pm(under)
    for q in (pm(body), None if not nod else 'shade', h):
        if q is None: continue
        if isinstance(q, str): s = nd.shift(nd.gaussian_filter(h[..., 3] / 255, 5), (7, 1), order=1) * .45; r[..., :3] *= (1 - s)[..., None]; continue
        r = q + r * (1 - q[..., 3:] / 255)
    r[..., :3] /= np.maximum(r[..., 3:] / 255, 1e-3); return np.clip(r, 0, 255)
def moon(a, low=.74):
    """by moonlight: cooler and darker, silver on what looks up, its own colour still in it"""
    al = a[..., 3] / 255; c = a[..., :3] / 255; g = c @ np.array((.3, .59, .11)); c = c * .72 + g[..., None] * .28; c = c * np.array((.66, .76, 1.0)) * (low + .24)
    blur = nd.gaussian_filter(al, 5); up = np.clip(nd.shift(blur, (7, 0), order=1) * -1 + blur, 0, 1); edge = np.clip(1 - nd.distance_transform_edt(al > .5) / 9, 0, 1); rim = np.clip(up * 3.2, 0, 1) * edge * (g > .16)
    yy = np.linspace(1.10, .78, a.shape[0])[:, None, None]; c = c * yy + rim[..., None] * np.array((.62, .74, .86)) * .62; return np.dstack([np.clip(c, 0, 1) * 255, a[..., 3]])
def small(a, tall):
    a = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]).astype(np.float32); k = tall * HI / 420; a = cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:] / 255, 1e-3); return np.clip(a, 0, 255).round().astype(np.uint8)
parts = {}
for who, tall, big in (('mum', 70, 1.), ('kid', 50, 1.12)):
    for st, nod, sink in (('asleep', 24, 21), ('peek0', 19, 16), ('peek1', 12, 8), ('peek2', 4, -2), ('peek3', -4, -7), ('awake', 0, 0)): parts[f'{who}-{st}'] = small(moon(figure(st[:4] if st[:4] == 'peek' else st, nod, sink, big)), tall)
# the blanket: 4-3's broad leaf without its note, its bow and its stalk
L = np.asarray(Image.open(root + '/src/assets/w4-43/leaf-open.webp').convert('RGBA')).astype(np.float32); h, w = L.shape[:2]; m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.array([(108, 58), (150, 44), (170, 84), (128, 106)])], 255)
L[..., :3] = cv2.inpaint(L[..., :3].astype(np.uint8), cv2.dilate(m, np.ones((5, 5))), 7, cv2.INPAINT_TELEA); k = np.zeros((h, w), np.uint8); cv2.fillPoly(k, [np.array([(70, -5), (310, -5), (310, 150), (95, 150), (104, 100), (96, 86), (70, 70)])], 255); L[..., 3] *= nd.gaussian_filter(k / 255., .6)
for nm, how in (('leaf', None), ('fresh', 1)):
    Q = moon(L[:140, 66:], .86) if how is None else np.dstack([np.clip(L[:140, 66:, :3] * np.array((.98, 1.02, .92)) + np.array((8, 14, 4)), 0, 255), L[:140, 66:, 3]]); al = Q[..., 3] > 128; e = nd.distance_transform_edt(al); hem = np.clip(1 - np.abs(e - 5.5) / 3.5, 0, 1)[..., None] * .75; Q[..., :3] = Q[..., :3] * (1 - hem) + np.array((150, 206, 170) if how is None else (206, 240, 150)) * hem  # (a lighter hem, so that the pair stands out from the crown it lies on)
    parts[nm] = small(Q, 420 * 56 / 234)  # (56 px wide in the world)
def pack():
    x = y = hh = 0; at = {}; W_ = 1000
    for n, p in parts.items():
        ys, xs = np.where(p[..., 3] > 40); p = parts[n] = p[max(0, ys.min() - 1):ys.max() + 2, max(0, xs.min() - 1):xs.max() + 2]
        if x + p.shape[1] > W_: x, y, hh = 0, y + hh + 4, 0
        at[n] = [x, y, p.shape[1], p.shape[0]]; x += p.shape[1] + 4; hh = max(hh, p.shape[0])
    I = Image.new('RGBA', (W_, y + hh)); [I.paste(Image.fromarray(parts[n]), tuple(at[n][:2])) for n in parts]; I.save(out + '/flight-sleepers.webp', quality=90, method=6); json.dump({'hi': HI, 'parts': at}, open(out + '/flight-sleepers.json', 'w'))
    B = Image.new('RGB', I.size, (34, 60, 92)); B.paste(I, (0, 0), I); B = B.resize((B.width * 3 // 2, B.height * 3 // 2)); B.save(out + '/look.jpg', quality=92); print(I.size, at)
pack()
