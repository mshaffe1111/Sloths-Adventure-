"""THE FAR SIDE OF 7-3's CHANNEL (ENG-W6MUD, 12-24): what stands behind the chairs over the water, so that the channel says WATER from the flag, where its water is under the picture (sideways 277 px).
$0. PARTS=<dir> python3 farwall.py   (ART-W6's stones: ../w7-court/court.py `block`, ../w7-paint/sculpt.py, on t-art-w6). (0, 0): the wall's upper left; its top is a ruin's, broken and unlit, so that nobody
takes it for a ledge.   `far` 505 x 418 (its highest stone 80 px and more under the seats of the chairs before it: the lead, 12-24), meets itself left to right: the banks' own stone in deep shade, greener and lighter toward the water, a slime line where the water has stood
`drain` a square mouth in it, 92 x 74, its lip worn    `fall` 7-2's green water, one repeat, 64 wide    `foam` where it lands    `glint` the light that comes up off the water: World 6's calm water, its light lines alone"""
import sys, os
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H + '/../w7-paint', H + '/../w7-court']
import court as C
from court import *
C.F.FN.clear(); part = C.F.part; W, D = 505, 418; SHADE = np.array((.335, .40, .385), np.float32)
RAMP = np.array([(0, 12, 30, 25), (.3, 24, 62, 50), (.62, 62, 120, 88), (.82, 122, 174, 124), (1, 214, 236, 190)], np.float32)
def cool(q): return lerp(q, lum(q)[..., None] * 255 * np.array((.94, 1.03, 1.03), np.float32), .55)
def lum(q): return (q[..., 0] * .3 + q[..., 1] * .59 + q[..., 2] * .11) / 255
def green(l): return np.dstack([np.interp(l, RAMP[:, 0], RAMP[:, k]) for k in (1, 2, 3)])
def asset(p): return np.asarray(Image.open(f'{ROOT}/src/assets/{p}').convert('RGBA')).astype(np.float32)
def lay(o, q, x, y, w, h, k=1.):
    """a picture of ours laid on the sheet, x y w h in px of the game"""
    q = cv2.resize(np.dstack([q[..., :3] * q[..., 3:] / 255, q[..., 3:]]), (int(w * S), int(h * S)), interpolation=cv2.INTER_AREA if q.shape[1] > w * S else cv2.INTER_CUBIC); X, Y = int((x - o.x) * S), int((y - o.y) * S); a = np.zeros_like(o.a); c = np.zeros_like(o.rgb); hh, ww = min(q.shape[0], o.H - Y), min(q.shape[1], o.W - X)
    al = np.clip(q[:hh, :ww, 3] / 255, 0, 1); a[Y:Y + hh, X:X + ww] = al; c[Y:Y + hh, X:X + ww] = np.where(al[..., None] > .004, q[:hh, :ww, :3] / np.maximum(al, .004)[..., None], 0); o.over(np.clip(c, 0, 255), a * k)
@part('far', 0, -34, W, D + 34)
def _(o):
    r = np.random.default_rng(71); B = Sheet(-160, -34, W + 320, D + 34, 5); ys = [6]
    while ys[-1] < D: ys.append(ys[-1] + r.uniform(60, 84))
    paint(B, B.mask(f'M-160 {ys[1] + 5} L{W + 160} {ys[1] + 5} L{W + 160} {D + 4} L-160 {D + 4} Z'), (30, 27, 25))
    for i, (a, b) in enumerate(zip(ys, ys[1:])):
        xs = [r.uniform(0, 70)]
        while xs[-1] < xs[0] + W - 150: xs.append(xs[-1] + r.uniform(74, 132))
        ws = list(zip(xs, [*xs[1:], xs[0] + W])); gone = {0: (0, 4)}.get(i, ())
        for k, (p, q) in enumerate(ws):
            if k in gone: continue
            t = 0 if i else (r.uniform(-3, 4), r.uniform(20, 34))[k % 2]; s = 3300 + i * 17 + k; crack = r.random() < .3
            for m in (-W, 0, W):
                if p + m > -140 and q + m < W + 140: block(B, p + m, a + t, q - p, b - a - t, s, 1., crack)
    x0 = 160 * S; o.rgb, o.a = B.rgb[:, x0:x0 + o.W].copy(), B.a[:, x0:x0 + o.W].copy()
    # in the shade; toward the water its green light; the line where it has stood
    o.rgb = cool(o.rgb); v = o.gy / D; up = smooth(.18, 1., v)[..., None]; o.rgb = o.rgb * lerp(SHADE, np.array((.30, .56, .47), np.float32), up) + up * np.array((2, 14, 11), np.float32)
    far = smooth(210, -10, o.gy)[..., None]; o.rgb = lerp(o.rgb, np.array((112, 142, 134.)), far * .34); wet = smooth(D - 62, D - 34, o.gy); o.rgb *= (1 - .34 * wet)[..., None]
    for a, y, w in ((30, 126, 70), (300, 72, 90), (190, 250, 80), (400, 196, 74)):
        n = Sheet(o.x, o.y, o.w, o.h, a); hang(n, [(a + w * u, y) for u in np.linspace(0, 1, 5)], 2200 + a, .7, 1.7, 2.); o.over(n.rgb * (.42, .52, .45), n.a * (o.a > .5))
    n = Sheet(o.x, o.y, o.w, o.h, 9); hang(n, [(W * u, D - 44 + 2.5 * math.sin(u * TAU)) for u in np.linspace(0, 1, 24)], 2301, .5, .8, 1.); o.over(n.rgb * (.50, .66, .52), n.a)
@part('gloom', 0, 0, W, 204)
def _(o):
    # (over the wall's top the air of the drop: the hour's own mist, pale at its top as the mist behind it, dark by where the wall stands. The near picture goes under in it, so no ground is seen behind the
    #  chairs, and nothing dark hangs in a white sky. Uneven, as mist lies; it meets itself left to right)
    x = o.gx / W * TAU; e = 20 * np.sin(x * 2 + .6) + 12 * np.sin(x * 5 + 2) + 7 * np.sin(x * 9 + 1); y = o.gy + e * smooth(170, 40, o.gy); a = smooth(4, 92, y); u = smooth(56, 168, y)[..., None]
    o.rgb[:] = lerp(np.array((158, 184, 176.)), np.array((46, 68, 62.)), u); o.a = (a * .98).astype(np.float32)
@part('drain', -46, -14, 92, 88)
def _(o):
    r = [(-44, -8, 88, 24), (-44, 16, 22, 40), (22, 16, 22, 40), (-40, 54, 80, 18)]; paint(o, o.mask('M-24 12 L24 12 L24 60 L-24 60 Z'), (10, 17, 16))
    for k, (x, y, w, h) in enumerate(r): block(o, x, y, w, h, 3700 + k, 1., False, 4.)
    o.rgb = o.rgb * np.array((.47, .56, .52), np.float32); n = Sheet(o.x, o.y, o.w, o.h, 3); hang(n, [(-40, -6), (-8, -7), (16, -6)], 2401, .55, 1.2, 3.); o.over(n.rgb * (.55, .68, .55), n.a); paint(o, o.bump(0, 54, 30, 12), (110, 176, 124), .35)
FALL = json.load(open(H + '/falls.json'))
@part('fall', -34, 0, 68, 224)
def _(o):
    # (7-2's own water: its strands wander from side to side and its light is broken in three places, or it reads as a beam: wallWaterArt.ts `wander`)
    x, y, w, h = FALL['fallNarrow']; q = asset('w4/falls.webp')[y:y + h, x:x + w]; Y, X = np.mgrid[0:h, 0:w].astype(np.float32); t = TAU / h; by = 9 * np.sin(Y * t * 2 + X * .024) + 5 * np.sin(Y * t * 5 + 1 - X * .041)
    q = cv2.remap(q, np.clip(X + by, 0, w - 1), Y, cv2.INTER_LINEAR); l = np.clip(lum(q), 0, 1) ** 1.35; dim = np.zeros_like(l)
    for at, tall in ((.14, 46), (.45, 74), (.8, 58)): c = at * h + 26 * np.sin(X * .21) + 14 * np.sin(X * .47 + 2); off = np.abs((Y - c + h * 1.5) % h - h / 2) / tall; dim = np.maximum(dim, np.clip((1 - off) * 2.6, 0, 1))
    e = green(l * (1 - .42 * dim)); side = np.clip(np.minimum(X, w - 1 - X) / (w * .16), 0, 1); lay(o, np.dstack([e, q[..., 3] * .92 * side * side * (3 - 2 * side)]), -34, 0, 68, 224)
@part('foam', -60, -34, 120, 46)
def _(o): x, y, w, h = FALL['splash1']; q = asset('w4/falls.webp')[y:y + h, x:x + w]; u = np.clip(np.minimum(np.arange(w), w - 1 - np.arange(w)) / (w * .24), 0, 1)[None]; lay(o, np.dstack([green(np.clip(lum(q), 0, 1) ** 1.2), q[..., 3] * u * u * (3 - 2 * u)]), -60, -32, 120, 43)
@part('glint', 0, 0, 252, 60)
def _(o):
    q = asset('props/w6-calm-water.webp'); a = q[50:98, :180]; l = lum(a); hi = cv2.GaussianBlur(l, (0, 0), 7); k = np.clip((l - hi) * 6, 0, 1) * (a[..., 3] / 255); k *= np.hanning(k.shape[0] + 2)[1:-1, None] ** .5
    e = np.minimum(np.arange(180), 179 - np.arange(180)) / 26.; k *= np.clip(e, 0, 1)[None]; k = np.clip(cv2.GaussianBlur(cv2.resize(k.astype(np.float32), None, fx=5.6, fy=5.6, interpolation=cv2.INTER_CUBIC), (0, 0), 3.), 0, 1); a = np.zeros((*k.shape, 4), np.float32); lay(o, np.dstack([np.zeros_like(a[..., :3]) + (176, 232, 172), k * 255]), 0, 0, 252, 60)
if __name__ == '__main__': C.F.run()
