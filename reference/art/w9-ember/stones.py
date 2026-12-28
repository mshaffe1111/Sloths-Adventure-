"""9-4's STONES TO HOP (ENG-W9FIRE, 12-27), $0: cut as ART-W6 cut the doorstep (ember.py, THE DOORSTEP): blocks of World 9's own black stone, one for each width he hops, a pale upper face and an ink line, so that they are seen
before the red. python3 stones.py <repo> <out>  (needs ../w9-pepper/wood.py)   -> w9-stones.webp, and its table on the screen. 3 dots a px of the world; in each picture the top he stands on is y 8, the ground y 68"""
import sys, os, json; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w9-pepper'))
from wood import *
INK9 = np.array((20, 14, 20.)); WIDE = (44, 80, 110, 140); H = 60
def noise(P, s, seed): r = np.random.default_rng(seed).normal(0, 1, P.x.shape); r = nd.gaussian_filter(r, s * P.Z); return r / r.std()
def block(w):
    P = Pic(w + 12, H + 16); r = np.random.default_rng(w); n = noise(P, 2.4, w); a, b, t, f = 6., 6. + w, 8.6, 8. + H + 3; j = lambda k: float(r.uniform(-k, k)); lid = [(a + 4, 2.4), (b - 5, 2.4), (b, t), (a, t)]
    fr = [(a, t), (b, t), (b - 1.6, t + 26 + j(4)), (b + 1.2, f - 5), (b - 7, f), (a + 7, f), (a - 1.2, f - 6), (a + 1.6, t + 24 + j(4))]; P.lay((10, 8, 12), nd.gaussian_filter(P.poly([(a - 3, t + 4), (b + 3, t + 4), (b + 3, f), (a - 3, f)]), 2. * P.Z) * .5)
    P.lay(np.array((96, 90, 98.)) * (1.10 + .07 * n - .46 * np.clip((P.y - 8) / 62, 0, 1))[..., None], P.poly(fr)); e = min(17., w * .3); L = [(a, t), (a + e, t), (a + e * .72, t + 25), (a + 1.6, t + 28)]; R = [(b - e * .9, t), (b, t), (b - 1.6, t + 28), (b - e * .75, t + 34)]
    for q, l in ((L, 1.30), (R, .72), ([(a + 1.6, t + 28), (a + e * .72, t + 25), (a + e * .6, f), (a + 7, f), (a - 1.2, f - 6)], .84), ([(b - e * .75, t + 34), (b - 1.6, t + 28), (b + 1.2, f - 5), (b - 7, f)], .56)): P.on(np.array((96, 90, 98.)) * l, P.poly(q, 1.) * .8)
    P.lay(np.array((176, 166, 172.)) * (1 + .05 * n)[..., None], P.poly(lid)); P.on((226, 212, 210), P.line([(a + 2, t + 1.5), (b - 2, t + 1.5)], .9) * .75)
    c = [[(a + 1, t + 28), (a + e * .5, t + 24), (a + e * .8, t + 26), (a + e, t + 14)], [(b - e * .9, t), (b - e * .6, t + 9), (b - e * .8, t + 18)], [(a + e * .6, f), (a + e * .9, f - 10), (a + e * .75, f - 20)]]
    if w >= 80: c += [[(a + w * .52, f), (a + w * .50, f - 13), (a + w * .57, f - 24)]]
    if w >= 110: c += [[(a + w * .44, t), (a + w * .47, t + 12), (a + w * .43, t + 20)]]
    for q in c: P.on(INK9, P.line(q, 1.) * .9)
    P.lay(INK9, P.line(fr + fr[:1], 2.0)); P.lay(INK9, P.line(lid + lid[:1], 1.8)); return P.small()
ims = [block(w) for w in WIDE]; W = sum(i.width + 6 for i in ims); O = Image.new('RGBA', (W, max(i.height for i in ims)), (0, 0, 0, 0)); x = 0; at = {}
for w, i in zip(WIDE, ims): O.paste(i, (x, 0)); at[w] = [x, 0, i.width, i.height]; x += i.width + 6
O.save(out + '/w9-stones.webp', quality=88, method=6); O.save(out + '/w9-stones.png'); print(O.size, os.path.getsize(out + '/w9-stones.webp'), json.dumps(at))
