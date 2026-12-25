"""9-4 THE DRAKE'S DOORSTEP (ART-W6, 12-25), $0, painted here out of World 9's own black stone: the coal and its flame, the lamps (foot, shaft, bowl), the wick with its knot, the doorstep with its mat, light.
   python3 ember.py <repo> <out>       3 dots a px of the world (glow, pool, beam: 1)"""
import sys, os, json, math; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w9-pepper'))
from wood import *
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w8-moth')); from nightwood import Sub
from PIL import ImageDraw, ImageFont
INK9 = np.array((20, 14, 20.)); done, ones = {}, {}; STONE = np.asarray(Image.open(repo + '/src/assets/ground/w9.webp').convert('RGB').crop((0, 0, 1024, 1024))).astype(np.float32)
def fire(v): return np.stack([np.interp(v, (0, .25, .5, .72, 1), c) for c in ((112, 214, 246, 255, 255), (20, 62, 130, 206, 250), (18, 22, 34, 84, 214))], -1)
def noise(P, s, seed): r = np.random.default_rng(seed).normal(0, 1, P.x.shape); r = nd.gaussian_filter(r, s * P.Z); return r / r.std()
if __name__ == '__main__':
    # THE COAL, 40 x 40, 34 across: a broken black lump, every face its own light, the fire looking out of its cracks; hot: the same with the fire awake
    pts = [(20 + (16.6 + (i % 2) * 1.0 - (i % 3 == 0) * 1.9) * math.cos(i * 2 * math.pi / 10 + .1), 20 + (16.6 + (i % 2) * 1.0 - (i % 3 == 0) * 1.9) * math.sin(i * 2 * math.pi / 10 + .1)) for i in range(10)]; hub = [(15.2, 14.6), (25.4, 13.8), (28, 23.6), (19, 27.2), (11.6, 22)]
    faces = [[pts[9], pts[0], pts[1], hub[2], hub[1]], [pts[1], pts[2], pts[3], hub[3], hub[2]], [pts[3], pts[4], pts[5], hub[4], hub[3]], [pts[5], pts[6], hub[0], hub[4]], [pts[6], pts[7], pts[8], hub[1], hub[0]], [pts[8], pts[9], hub[1]], hub]
    for hot in (0, 1):
        P = Pic(40, 40); P.lay(INK9, P.poly(pts, 1.)); n = noise(P, 1.1, 4)
        for f, l in zip(faces, (.92, .62, .52, .78, 1.22, 1.12, 1.0)): cx, cy = np.mean(f, 0); q = [(cx + (x - cx) * .90, cy + (y - cy) * .90) for x, y in f]; P.on(np.array((74, 60, 64.)) * l * (1 + .10 * n)[..., None], P.poly(q, 1.4)); P.on((150, 128, 126), P.line([q[0], q[1]], .7) * .45 * (l > .9))
        cr = np.zeros(P.x.shape); 
        for a, b in [(hub[i], hub[(i + 1) % 5]) for i in range(5)] + [(hub[0], pts[6]), (hub[1], pts[8]), (hub[1], pts[9]), (hub[2], pts[1]), (hub[3], pts[3]), (hub[4], pts[5])]: m = ((a[0] + b[0]) / 2 + (b[1] - a[1]) * .08, (a[1] + b[1]) / 2 - (b[0] - a[0]) * .08); cr = np.maximum(cr, P.line([a, m, b], 1.9 + 1.1 * hot))
        body = P.o[..., 3]; g = nd.gaussian_filter(cr, (3.2 + 2.6 * hot) * P.Z / 3); P.on((255, 110, 36), g * (.75 + .5 * hot) * body); P.on(fire(np.clip(.52 + .30 * cr + .22 * hot, 0, 1)), cr * body); P.on((255, 246, 206), nd.gaussian_filter(cr ** 4, .8) * (.25 + .7 * hot) * body)
        if hot: P.on((255, 150, 60), np.clip(1 - np.hypot(P.x - 20, P.y - 20) / 19, 0, 1) * .28 * body)
        P.lay(INK9, P.line(pts + pts[:1], 1.5)); done['coal-hot' if hot else 'coal'] = P
    # ITS FLAME, 84 x 48, four of them, streaming to the right from 22, 24, where the coal's middle is
    for k in range(4):
        P = Pic(84, 48); X, Y = P.x - 22, P.y - 24; rng = np.random.default_rng(30 + k); ph = k * math.pi / 2; U = np.clip((X + 17) / 76, 0, 1); mid = 2.6 * np.sin(U * 6.5 - ph) * U + 1.4 * np.sin(U * 13 - 2 * ph) * U; wide = 18.5 * (1 - U) ** .72 * (1 + .13 * np.sin(U * 15 - 2 * ph + 1)) * np.clip((X + 18) / 5, 0, 1) ** .5
        tongues = 0
        for a, b, l, r_ in ((-9, -3, 40, 5.5), (8, 4, 34, 5), (-3, -9, 27, 4), (4, 10, 24, 3.6)): u = np.clip((X - 2) / (l * (1 + .16 * math.sin(ph + a))), 0, 1); tongues = np.maximum(tongues, np.clip((r_ * (1 - u) ** .7 * np.clip((X - 2) / 9, 0, 1) - np.abs(Y - (a + (b - a) * u + 1.8 * np.sin(u * 7 - ph + a)))) * .8, 0, 1) * (u < 1) * np.clip((X - 2) / 9, 0, 1))
        d = wide - np.abs(Y - mid); m = np.maximum(np.clip(d * 1.1, 0, 1), tongues); v = np.clip(d / 17, 0, 1) * (1 - .62 * U) + .20 * tongues; lev = v * 5; v = (np.floor(lev) + np.clip((lev - np.floor(lev) - .35) / .3, 0, 1)) / 5; P.lay((150, 34, 24), nd.gaussian_filter(m, 2.2) * np.clip(1.2 - U, 0, 1)); P.lay(fire(.30 + .72 * v), nd.gaussian_filter(m, .8))
        for i in range(5): x, y, r_ = rng.uniform(26, 58), rng.normal(0, 7), rng.uniform(.7, 1.5); P.lay((255, 190, 90), np.clip((r_ - np.hypot(X - x, Y - y)) * 3, 0, 1))
        done[f'flame{k}'] = P
    # a flame that stands (in a bowl), 40 x 56, its foot at 20, 52, three of them
    for k in range(3):
        P = Pic(40, 56); ph = k * 2.1; h = np.clip((52 - P.y) / 48, 0, 1); mid = 20 + 2.2 * np.sin(h * 5 - ph) * h; w_ = 12.5 * np.clip(np.sin(np.clip(h * .92 + .20, 0, 1) * math.pi), 0, 1) ** .9 * (1 - .25 * h) * np.sqrt(np.clip((53 - P.y) / 8, 0, 1)); d = w_ - np.abs(P.x - mid); m = np.clip(d * 1.2, 0, 1) * (P.y < 52.5)
        for a, l in ((-7.5, 22 + 4 * math.sin(ph)), (7, 17 + 4 * math.cos(ph))): u = np.clip((47 - P.y) / l, 0, 1); m = np.maximum(m, np.clip((4.4 * (1 - u) ** .7 - np.abs(P.x - (20 + a + .4 * a * u))) * 1.2, 0, 1) * (u < 1) * (P.y < 47))
        v = np.clip(d / 11.5, 0, 1) * (1 - .45 * h); lev = v * 5; v = (np.floor(lev) + np.clip((lev - np.floor(lev) - .35) / .3, 0, 1)) / 5; P.lay((150, 34, 24), nd.gaussian_filter(m, 2.2)); P.lay(fire(.32 + .70 * v), nd.gaussian_filter(m, .8)); done[f'stand{k}'] = P
    # THE LAMP: World 9's black column grown thin: shaft (14 x 60, repeats), foot (40 x 16, on the road at y 14), bowl (54 x 26, its rim at y 5), and the bowl's inside, lit
    def stone(P, big=2.2, dx=200, dy=60, k=1.): q = cv2.remap(STONE, ((P.x * big * 1.5 + dx) % 1024).astype(np.float32), ((P.y * big * 1.5 + dy) % 1024).astype(np.float32), cv2.INTER_LINEAR); g = q.mean(-1, keepdims=True); return np.clip((g - 52) * .8 + 78, 26, 170) * k
    P = Pic(14, 60); f = np.where(P.x < 4.6, .80, np.where(P.x < 9.4, 1.18, .62)); m = ((P.x > 1.6) & (P.x < 12.4)) * 1.; wave = np.sin(P.y / 60 * 2 * math.pi); P.lay(np.clip(np.array((92, 86, 96.)) * f[..., None] * (1 + .05 * wave)[..., None], 0, 255), m); [P.on(INK9, P.line([(x, 0), (x, 60)], .8) * .8) for x in (4.6, 9.4)]; [P.lay(INK9, P.line([(x, 0), (x, 60)], 1.4)) for x in (1.8, 12.2)]; P.on((178, 170, 178), P.line([(5.6, 0), (5.6, 60)], .7) * .7)
    for q in ([(4.6, 17), (7.2, 20), (9.4, 18.5)], [(2, 41), (4.6, 43.4), (7, 42)]): P.on(INK9, P.line(q, .8) * .8)
    done['shaft'] = P
    P = Pic(40, 16)
    for a, l in (([(3, 14), (6, 7), (12, 5.4), (12, 14)], .72), ([(12, 14), (12, 5.4), (28, 5.4), (28, 14)], 1.1), ([(28, 14), (28, 5.4), (34, 7), (37, 14)], .56), ([(6, 7), (12, 3), (28, 3), (34, 7), (28, 5.6), (12, 5.6)], 1.45)): P.lay(np.array((92, 86, 96.)) * l, P.poly(a)); P.lay(INK9, P.line(a + a[:1], 1.2))
    done['foot'] = P
    P = Pic(54, 26); rim = [(3, 6), (12, 2.4), (42, 2.4), (51, 6), (42, 9.6), (12, 9.6)]
    for a, l in (([(3, 6), (12, 9.6), (18, 23), (13.5, 19.5)], .60), ([(12, 9.6), (42, 9.6), (36, 23.6), (18, 23.6)], 1.02), ([(42, 9.6), (51, 6), (40.5, 19.5), (36, 23)], .50)): P.lay(np.array((92, 86, 96.)) * l, P.poly(a)); P.lay(INK9, P.line(a + a[:1], 1.2))
    P.lay(np.array((150, 142, 150.)), P.poly(rim)); inn = [(27 + (x - 27) * .82, 6 + (y - 6) * .70) for x, y in rim]; P.lay((34, 26, 32), P.poly(inn)); P.lay(INK9, P.line(rim + rim[:1], 1.2)); P.on(INK9, P.line(inn + inn[:1], .8)); [P.on(INK9, P.line(q, .8) * .8) for q in ([(24, 9.6), (26, 14), (23.4, 18)], [(38, 12), (35, 16)])]; done['bowl'] = P
    P = Pic(54, 26); P.lay(fire(np.clip(1.05 - np.hypot((P.x - 27) / 22, (P.y - 6) / 4), .25, 1)), P.poly(inn)); P.lay((255, 176, 84), P.line([(12, 9.9), (42, 9.9)], .9) * .8); g = P.poly([(12, 9.6), (42, 9.6), (37, 21), (17, 21)]); P.lay((255, 140, 60), g * np.clip(1 - (P.y - 9) / 10, 0, 1) * .34); done['bowl-lit'] = P
    # THE WICK: a twisted rope (10 x 24, repeats), its knot with a frayed end (22 x 30, hung at 11, 0), the same where it glows
    P = Pic(10, 24); m = ((P.x > 2.) & (P.x < 8.)) * 1.; u = (P.y + (P.x - 5) * 1.25) % 6 / 6; sh = .72 + .42 * np.sin(u * math.pi) - .24 * np.clip((P.x - 5) / 3, 0, 1); P.lay(np.array((206, 172, 112.)) * sh[..., None], m); P.on((92, 62, 40), m * np.clip(1 - np.abs(u - .02) * 9, 0, 1) * .9); [P.lay((70, 46, 32), P.line([(x, -1), (x, 25)], 1.1)) for x in (2., 8.)]; done['rope'] = P
    P = Pic(22, 30)
    for i in range(9): x = 11 + (i - 4) * 1.1; e = 11 + (i - 4) * 1.9 + (i % 2) * .6; q = [(x, 13), (x + (e - x) * .6, 20), (e, 25 + (i % 3) * 1.6)]; P.lay((70, 46, 32), P.line(q, 1.9)); P.lay(np.array((214, 180, 120.)) * (.8 + .07 * (i % 4)), P.line(q, 1.0))
    h = np.hypot((P.x - 11) / 7.4, (P.y - 9.5) / 6.8); P.lay((70, 46, 32), np.clip((1.12 - h) * 8, 0, 1)); P.lay(np.array((212, 178, 118.)) * (1.12 - .30 * np.clip((P.x - 9) / 8 + (P.y - 8) / 12, -1, 1))[..., None], np.clip((1 - h) * 8, 0, 1)); [P.on((92, 62, 40), P.line(q, 1.) * .85 * (h < 1)) for q in ([(5, 8), (11, 12.6), (18, 7.4)], [(6, 13), (11, 6.4), (16.4, 13)])]; done['knot'] = P
    # THE DOORSTEP, 220 x 78: one cut block of the black stone, let into the road (the road's line is y 8); the mat lies on it and hangs down over its edge, so it can be read
    P = Pic(220, 78); n = noise(P, 2.4, 9); top = [(15, 8.6), (22, 3), (199, 3), (206, 8.6)]; fr = [(12, 8.6), (209, 8.6), (207, 40), (210, 68), (196, 72), (24, 72), (11, 67), (14, 38)]; P.lay((10, 8, 12), nd.gaussian_filter(P.poly([(8, 12), (212, 12), (212, 73), (8, 73)]), 2.2 * P.Z) * .55)
    P.lay(np.array((78, 73, 76.)) * (1.10 + .08 * n - .42 * np.clip((P.y - 8) / 64, 0, 1))[..., None], P.poly(fr)); [P.on(np.array((78, 73, 76.)) * l, P.poly(q, 1.) * .8) for q, l in (([(12, 9), (36, 9), (30, 34), (14, 38)], 1.28), ([(188, 9), (209, 9), (207, 40), (192, 46)], .74), ([(14, 38), (30, 34), (26, 72), (11, 67)], .80), ([(192, 46), (207, 40), (210, 68), (196, 72)], .55))]
    P.lay(np.array((142, 132, 138.)) * (1 + .05 * n)[..., None], P.poly(top)); P.lay(INK9, P.line(fr + fr[:1], 1.5)); P.lay(INK9, P.line(top + top[:1], 1.4)); P.on((190, 178, 182), P.line([(16, 10.2), (205, 10.2)], .8) * .6)
    for q in ([(12, 38), (22, 33), (30, 34), (35, 22)], [(26, 72), (30, 62), (28, 50)], [(209, 40), (198, 44), (192, 56), (195, 72)], [(188, 9), (193, 18), (190, 26)]): P.on(INK9, P.line(q, 1.) * .9)
    q = [(192, 56), (198, 44), (209, 40)]; P.on((255, 110, 36), nd.gaussian_filter(P.line(q, 2.), 1.6 * P.Z) * .8 * P.poly(fr)); P.on((255, 176, 84), P.line(q, 1.1))
    fw, fh = 1088, 416; a = np.zeros((fh, fw, 3)); yy, xx = np.mgrid[0:fh, 0:fw].astype(float); a[:] = (190, 130, 76); a *= (1 + .10 * np.sin(xx / 5.2) * np.sin(yy / 3.1) + .07 * np.random.default_rng(2).normal(0, 1, (fh, fw)))[..., None]; b = np.minimum(np.minimum(xx, fw - xx), fh - yy); a[(b > 24) & (b < 40)] = (112, 62, 40)
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); fnt = lambda s: next((ImageFont.truetype(f, s) for f in (os.environ.get('FONT', ''), '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') if f and os.path.exists(f)), ImageFont.load_default(s)); d.text((fw / 2, 142), 'WELCOME', font=fnt(168), fill=(54, 28, 24), anchor='mm', stroke_width=5, stroke_fill=(54, 28, 24)); d.text((fw / 2, 296), 'GO AWAY', font=fnt(98), fill=(74, 36, 28), anchor='mm', stroke_width=2, stroke_fill=(74, 36, 28)); a = np.asarray(im).astype(np.float32)
    x0, x1, y0 = 42., 178., 7.4; sag = 1.5 * np.sin((P.x - x0) / 136 * math.pi * 2.4 + .6); u, v = (P.x - x0) / (x1 - x0), (P.y - y0) / (52 + sag); w = cv2.remap(a, (u * fw).astype(np.float32), (v * fh).astype(np.float32), cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE); hang = np.clip(np.minimum(np.minimum(P.x - x0, x1 - P.x), np.minimum(P.y - y0, y0 + 52 + sag - P.y)) * P.Z + .5, 0, 1)
    P.on((8, 6, 10), nd.shift(nd.gaussian_filter(hang, 1.2 * P.Z), (2.6 * P.Z, 1.4 * P.Z)) * .55 * P.poly(fr)); [P.lay((62, 34, 26) if k else (172, 116, 66), P.line([(x, 57), (x + .5 * math.sin(x * 3), 63.6 + 1.5 * math.sin((x - x0) / 136 * math.pi * 2.4 + .6))], 1.9 if k else 1.)) for x in np.linspace(43.5, 176.5, 46) for k in (1, 0)]
    fold = 1.06 + .26 * np.exp(-((P.y - 9.6) / 2.) ** 2) - .16 * np.clip((P.y - 40) / 22, 0, 1) + .05 * np.sin((P.x - x0) / 136 * math.pi * 2.4 + 2); P.lay(w * fold[..., None], hang); lie = [(x0 + 5, 2.6), (x1 - 5, 2.6), (x1, 8.), (x0, 8.)]; P.lay(np.array((214, 156, 96.)) * (1 + .05 * n)[..., None], P.poly(lie)); P.lay((58, 30, 26), P.line([(x0, 59), (x0, 8), (x0 + 5, 2.6), (x1 - 5, 2.6), (x1, 8), (x1, 59)], 1.3)); done['step'] = P
    # LIGHT, one dot a px: a round glow, the pool under a lamp, the beam that looks (its top narrow), the patch where it looks
    y, x = np.mgrid[0:128, 0:128]; r = np.hypot(x - 63.5, y - 63.5) / 63.5; v = np.clip(1 - r, 0, 1); ones['glow'] = np.dstack([np.full((128, 128), 255.), 150 + 70 * v ** 2, 62 + 120 * v ** 3, 255 * (v ** 2.1 * .85)])
    y, x = np.mgrid[0:200, 0:180]; u = y / 199; w = 15 + (74 - 15) * u; e = np.clip((w - np.abs(x - 89.5)) / (5 + 14 * u), 0, 1); e = e * e * (3 - 2 * e); ones['beam'] = np.dstack([np.full(x.shape, 255.), np.full(x.shape, 196.), np.full(x.shape, 104.), 255 * e * (.10 + .20 * u) * (1 + .25 * np.sin((x - 89.5) / w * 7))])
    y, x = np.mgrid[0:36, 0:180]; r = np.hypot((x - 89.5) / 80, (y - 17.5) / 13); ones['patch'] = np.dstack([np.full(x.shape, 255.), 200 + 30 * np.clip(1 - r, 0, 1), 110 + 60 * np.clip(1 - r, 0, 1), 255 * np.clip(np.clip((1.12 - r) * 4, 0, 1) * .34 + np.exp(-((r - 1) / .07) ** 2) * .60, 0, 1)])
    WD = 1200; xx_ = yy_ = row = 0; o = Image.new('RGBA', (WD, 1600)); box = {}; ims = {n: P.small() for n, P in done.items()} | {n: Image.fromarray(a.clip(0, 255).round().astype(np.uint8), 'RGBA') for n, a in ones.items()}
    for n, i in sorted(ims.items(), key=lambda q: -q[1].height):
        if xx_ + i.width > WD: xx_, yy_, row = 0, yy_ + row + 4, 0
        o.paste(i, (xx_, yy_)); box[n] = [xx_, yy_, i.width, i.height]; xx_ += i.width + 4; row = max(row, i.height)
    o = o.crop((0, 0, WD, yy_ + row)); o.save(out + '/w9-ember.webp', quality=88, method=6); print(o.size, os.path.getsize(out + '/w9-ember.webp')); json.dump(box, open(out + '/box.json', 'w')); b = Image.new('RGB', o.size, (52, 40, 52)); b.paste(o, (0, 0), o); b.save(out + '/_look.png')
