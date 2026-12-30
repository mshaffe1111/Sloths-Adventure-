"""9-4's STONES TO HOP (ENG-W9FIRE, 12-27), $0: cut as ART-W6 cut the doorstep (ember.py, THE DOORSTEP) out of World 9's own black stone: a pale upper face and an ink line, so that they are seen before the red.
  block-110         whole: under the wicks, where only high ones fly
  table-<w>         A TABLE OF STONE, where low ones roll: a capstone on legs, and the coal goes through under it, seen, before the far legs and behind the near ones (the lead, 12-27: nothing burns in the middle of a rock).
                    LEGS on the screen: the outline of each near leg, ink and all, x from the table's left side and y up from the road (roadStones.ts): a coal is not drawn where one stands
python3 stones.py <repo> <out>  (needs ../w9-pepper/wood.py)   -> w9-stones.webp, and its table on the screen. 3 dots a px of the world; in each picture the top he stands on is y 8, the ground y 68, its sides 6 px in"""
import sys, os, json; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w9-pepper'))
from wood import *
INK9 = np.array((20, 14, 20.)); OPEN = (64, 80, 110, 140); H = 60; A, T, F = 6., 8.6, 8. + H + 3; CAP = 17
def noise(P, s, seed): r = np.random.default_rng(seed).normal(0, 1, P.x.shape); r = nd.gaussian_filter(r, s * P.Z); return r / r.std()
def body(P, fr, n, lit=1., base=(96, 90, 98.)): P.lay(np.array(base) * lit * (1.10 + .07 * n - .46 * np.clip((P.y - 8) / 62, 0, 1))[..., None], P.poly(fr))
def lid(P, a, b, n): q = [(a + 4, 2.4), (b - 5, 2.4), (b, T), (a, T)]; P.lay(np.array((176, 166, 172.)) * (1 + .05 * n)[..., None], P.poly(q)); P.on((226, 212, 210), P.line([(a + 2, T + 1.5), (b - 2, T + 1.5)], .9) * .75); return q
def whole(w):
    P = Pic(w + 12, H + 16); r = np.random.default_rng(w); n = noise(P, 2.4, w); a, b, t, f = A, A + w, T, F; j = lambda k: float(r.uniform(-k, k))
    fr = [(a, t), (b, t), (b - 1.6, t + 26 + j(4)), (b + 1.2, f - 5), (b - 7, f), (a + 7, f), (a - 1.2, f - 6), (a + 1.6, t + 24 + j(4))]; P.lay((10, 8, 12), nd.gaussian_filter(P.poly([(a - 3, t + 4), (b + 3, t + 4), (b + 3, f), (a - 3, f)]), 2. * P.Z) * .5)
    body(P, fr, n); e = min(17., w * .3)
    for q, l in (([(a, t), (a + e, t), (a + e * .72, t + 25), (a + 1.6, t + 28)], 1.30), ([(b - e * .9, t), (b, t), (b - 1.6, t + 28), (b - e * .75, t + 34)], .72), ([(a + 1.6, t + 28), (a + e * .72, t + 25), (a + e * .6, f), (a + 7, f), (a - 1.2, f - 6)], .84), ([(b - e * .75, t + 34), (b - 1.6, t + 28), (b + 1.2, f - 5), (b - 7, f)], .56)): P.on(np.array((96, 90, 98.)) * l, P.poly(q, 1.) * .8)
    q = lid(P, a, b, n)
    for c in ([(a + 1, t + 28), (a + e * .5, t + 24), (a + e * .8, t + 26), (a + e, t + 14)], [(b - e * .9, t), (b - e * .6, t + 9), (b - e * .8, t + 18)], [(a + e * .6, f), (a + e * .9, f - 10), (a + e * .75, f - 20)], [(a + w * .52, f), (a + w * .50, f - 13), (a + w * .57, f - 24)], [(a + w * .44, t), (a + w * .47, t + 12), (a + w * .43, t + 20)]): P.on(INK9, P.line(c, 1.) * .9)
    P.lay(INK9, P.line(fr + fr[:1], 2.0)); P.lay(INK9, P.line(q + q[:1], 1.8)); return P.small()
def leg(P, x0, x1, top, n, lit, seed, foot=F):
    r = np.random.default_rng(seed); j = lambda k: float(r.uniform(-k, k)); m = (x0 + x1) / 2; fr = [(x0 + 1, top), (x1 - 1, top), (x1 - 1.6 + j(1), top + 16), (x1 + 1.5, foot - 4), (x1 - 2, foot), (x0 + 2, foot), (x0 - 1.5, foot - 5), (x0 + 1.4 + j(1), top + 18)]
    body(P, fr, n, lit); P.on(np.array((96, 90, 98.)) * lit * 1.3, P.poly([(x0 + 1, top), (m - 1, top), (m - 2, foot), (x0 + 2, foot)], 1.) * .55); P.on(INK9, P.line([(m - 1, top + 8), (m + 2, top + 17), (m, top + 25)], .9) * .8); P.lay(INK9, P.line(fr + fr[:1], 1.9)); return fr
def wide(w): return 11. if w < 80 else 13. if w < 110 else 16.
def back(w):
    P = Pic(w + 12, H + 16); r = np.random.default_rng(w + 7); n = noise(P, 2.4, w + 7); a, b = A, A + w; L = wide(w); under = T + CAP
    # (what is under it lies in its shade; the far legs, darker, a little further in)
    P.lay((12, 8, 12), nd.gaussian_filter(P.poly([(a + 7, under - 2), (b - 7, under - 2), (b - 7, F - 4), (a + 7, F - 4)]), 2.2 * P.Z) * np.clip(.72 - .5 * (P.y - under) / 40, .12, .72)); k = L * .78
    for i, x in enumerate(() if w < 80 else (a + L * .72, b - L * .72 - k)): leg(P, x, x + k, under - 3, n, .5, w + i, F - 5)
    cap = [(a, T), (b, T), (b + .6, T + 9), (b - 3, T + CAP), (b - w * .3, T + CAP - 2), (a + w * .55, T + CAP + 1.2), (a + w * .2, T + CAP - 1.4), (a + 3, T + CAP), (a - .8, T + 8)]; body(P, cap, n); e = min(15., w * .2)
    for q, l in (([(a, T), (a + e, T), (a + e * .8, T + CAP - 1), (a + 3, T + CAP), (a - .8, T + 8)], 1.28), ([(b - e, T), (b, T), (b + .6, T + 9), (b - 3, T + CAP), (b - e * .8, T + CAP - 2)], .72)): P.on(np.array((96, 90, 98.)) * l, P.poly(q, 1.) * .8)
    P.on((30, 24, 30), np.clip((P.y - T - CAP + 5) / 5, 0, 1) * P.poly(cap) * .5); q = lid(P, a, b, n)
    for c in ([(a + w * .33, T), (a + w * .36, T + 7), (a + w * .32, T + 13)], [(b - w * .2, T + CAP - 2), (b - w * .17, T + 9), (b - w * .22, T + 4)]): P.on(INK9, P.line(c, 1.) * .9)
    P.lay(INK9, P.line(cap + cap[:1], 2.0)); P.lay(INK9, P.line(q + q[:1], 1.8)); return P.small()
LEGS = {}
def grown(fr, d=1.): m = sum(x for x, _ in fr) / len(fr); return [[round(x + (d if x > m else -d) - A, 1), round(F - 3 - y, 1)] for x, y in fr]
def front(w):
    P = Pic(w + 12, H + 16); n = noise(P, 2.4, w + 13); a, b = A, A + w; L = wide(w); LEGS[w] = [grown(leg(P, a + 1.5, a + 1.5 + L, T + CAP - 1.5, n, 1., w + 21)), grown(leg(P, b - 1.5 - L, b - 1.5, T + CAP - 1.5, n, .86, w + 22))]; return P.small()
ims = {'block-110': whole(110)}
for w in OPEN: ims[f'table-{w}'] = Image.alpha_composite(back(w).convert('RGBA'), front(w).convert('RGBA'))
W = 900; x = y = 0; h = 228; at = {}; spots = []
for k, i in ims.items():
    if x + i.width > W: x, y = 0, y + h + 6
    at[k] = [x, y, i.width, i.height]; x += i.width + 6
O = Image.new('RGBA', (W, y + h), (0, 0, 0, 0)); [O.paste(i, (at[k][0], at[k][1])) for k, i in ims.items()]
O.save(out + '/w9-stones.webp', quality=88, method=6); O.save(out + '/w9-stones.png'); print(O.size, os.path.getsize(out + '/w9-stones.webp')); print(json.dumps(at)); print(json.dumps(LEGS))
