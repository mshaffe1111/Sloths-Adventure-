# ENG-SPIREFOOT 2: each ring of the spire a face of its own (the lead, 12-22: "from second 14 to second 65 the wall is the same brick"). Three
# things a ring, BUILT INTO the wall (the lead's send-back, 7:03 PM: the first set lay on it like stickers): what is stone is cut in it or laid in its
# courses, in shade inside its edge; what hangs, hangs from a crack, a missing stone or a peg. All from what the catalog has, no new painting,
# graded toward the tower's stone so it stays behind whatever he can touch. 2x: a px here is half a world px; a course is 90.
#   python3 tools/art/spire/faces.py      -> src/assets/w4-49/faces.webp and src/game/spire/spireFacesData.ts (each one's place in it)
import json, re, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
A = 'src/assets/'; op = lambda f: Image.open(f).convert('RGBA')
P = json.load(open(A + 'w6to10/props/props.json'))['_atlas']['frames']; TS = open('src/game/dressNewData.ts').read()
def prop(k): f = P[k]; return op(A + 'w6to10/props/props.webp').crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
def dress(k, w):
    x, y, a, b = map(int, re.search(r'"%s": \{\s*"x": (\d+),\s*"y": (\d+),\s*"w": (\d+),\s*"h": (\d+)' % k, TS).groups()); return op(f'{A}props/dressnew-w{w}.webp').crop((x, y, x + a, y + b))
def cut(f, x, y, w, h): return op(A + f).crop((x, y, x + w, y + h))
def fit(im, w=None, h=None):
    s = w / im.width if w else h / im.height; return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
def unwhite(im):                                                     # (the white left between a chain's links and a grate's bars)
    a = np.asarray(im).astype(float); white = a[..., :3].min(2) > 176; a[..., 3] *= ~np.asarray(Image.fromarray(white).filter(ImageFilter.MaxFilter(3))); return Image.fromarray(a.astype('uint8'), 'RGBA')
def grade(im, tint=(0.84, 0.95, 0.94), sat=0.8, lift=1.0):
    a = np.asarray(im).astype(float); g = a[..., :3].mean(2, keepdims=True); a[..., :3] = (g + (a[..., :3] - g) * sat) * np.array(tint) * lift; return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
def new(w, h): return Image.new('RGBA', (w, h))
def poly(size, pts, soft=0):
    m = Image.new('L', (size[0] * 4, size[1] * 4)); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in pts], fill=255); m = m.resize(size, Image.LANCZOS); return m.filter(ImageFilter.GaussianBlur(soft)) if soft else m
def ink(im, pts, w=5, col=(18, 26, 28, 255), closed=True):
    b = Image.new('RGBA', (im.width * 4, im.height * 4)); ImageDraw.Draw(b).line([(x * 4, y * 4) for x, y in (pts + pts[:1] if closed else pts)], fill=col, width=w * 4, joint='curve'); im.alpha_composite(b.resize(im.size, Image.LANCZOS))
SKY = op(A + 'lairs/lair-sov-calm.webp').convert('RGB'); WALL = op('reference/art/spire49/spire-wall-8-courses.webp'); MORTAR = (30, 46, 48, 255)
def sky(w, h, x, y, s): return SKY.crop((x, y, x + round(w * s), y + round(h * s))).resize((w, h), Image.LANCZOS)
def A_(im): return np.asarray(im).astype(float)
def I_(a): return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
def mul(*ms):
    m = ms[0]
    for q in ms[1:]: m = ImageChops.multiply(m, q)
    return m
def clean(w, h, n):
    """the n plainest places of the wall w x h big: no moss, no fern, no joint in them (so no dressed stone wears a stretched leaf)"""
    a = A_(WALL)[..., :3]; bad = (np.clip(a[..., 1] - a[..., 0] - 22, 0, 60) * 3 + np.clip(92 - a.mean(2), 0, 92)); s = np.pad(bad, ((1, 0), (1, 0))).cumsum(0).cumsum(1); c = s[h:, w:] - s[:-h, w:] - s[h:, :-w] + s[:-h, :-w]; out = []
    for i in np.argsort(c, axis=None):
        y, x = divmod(int(i), c.shape[1])
        if all(abs(x - X) > w * 0.7 or abs(y - Y) > h * 0.7 for X, Y in out): out.append((x, y))
        if len(out) == n: return out
def shade_in(o, m, w=22, dark=0.72):
    """shade inside a recess's upper and left edges (the light is from the upper left), and a thin lit line at its lower right"""
    a = np.asarray(m).astype(float) / 255; off = Image.new('L', m.size); off.paste(m, (w, w)); s = np.asarray(off.filter(ImageFilter.GaussianBlur(w * 0.6))).astype(float) / 255
    q = A_(o); q[..., :3] *= (1 - dark * (1 - s) * a)[..., None]; return I_(q)
PLAIN = clean(104, 44, 7); PLAIN2 = clean(150, 56, 2)[0]
def block(w, h, seed, lift=1.0, tint=(1, 1, 1)):
    """one dressed stone, squared, from the wall's own: its face, its lit upper left, its inked edge"""
    rnd = random.Random(seed); X, Y = rnd.choice(PLAIN); q = grade(WALL.crop((X, Y, X + 104, Y + 44)).resize((max(w, 2), max(h, 2)), Image.LANCZOS), tuple(1.12 * lift * c for c in tint), 0.7)
    d = Image.new('RGBA', (w * 4, h * 4)); g = ImageDraw.Draw(d); g.line([(14, h * 4 - 20), (14, 14), (w * 4 - 20, 14)], fill=(214, 232, 224, 150), width=14); g.line([(20, h * 4 - 14), (w * 4 - 14, h * 4 - 14), (w * 4 - 14, 20)], fill=(20, 34, 38, 110), width=16)
    q.alpha_composite(d.resize((w, h), Image.LANCZOS)); m = Image.new('L', (w * 4, h * 4)); ImageDraw.Draw(m).rounded_rectangle([0, 0, w * 4 - 1, h * 4 - 1], 22, fill=255); q.putalpha(m.resize((w, h), Image.LANCZOS)); e = Image.new('RGBA', (w * 4, h * 4)); ImageDraw.Draw(e).rounded_rectangle([5, 5, w * 4 - 6, h * 4 - 6], 22, outline=MORTAR, width=14); q.alpha_composite(e.resize((w, h), Image.LANCZOS)); return q
def sillOf(w, seed):
    """a sill of stones side by side, none longer than the wall's own"""
    n = max(1, round(w / 118)); o = new(w, 36); xs = [round(w * k / n) for k in range(n + 1)]
    for k in range(n): o.alpha_composite(block(xs[k + 1] - xs[k] + (3 if k < n - 1 else 0), 36, seed + k * 5, 1.15), (xs[k], 0))
    return o
def arch(w, h, inside, seed=1, frame=40, sill=True):
    """an arched opening cut in the wall, dressed stones round it: `inside` seen through it, in shade under its edge"""
    o = new(w, h); i = frame; r = w / 2 - i; cx, cy = w / 2, i + r; foot = h - (34 if sill else 0); m = Image.new('L', (w * 4, h * 4)); d = ImageDraw.Draw(m); d.ellipse([(cx - r) * 4, i * 4, (cx + r) * 4, (cy + r) * 4], fill=255); d.rectangle([(cx - r) * 4, cy * 4, (cx + r) * 4, foot * 4], fill=255); m = m.resize((w, h), Image.LANCZOS)
    o.paste(inside.convert('RGBA').resize((w, h)), (0, 0), m); o = shade_in(o, m)
    y = cy; k = 0
    while y < foot - 4:                                                 # the jambs
        q = min(58 if k % 2 else 46, foot - y); q = round(foot - y) if foot - y - q < 24 else round(q); jut = 6 if k % 2 else 0
        for sd in (0, 1): z = block(i + 4 + jut, q, seed * 31 + k * 2 + sd, 1.05); o.alpha_composite(z, (0 if not sd else w - i - 4 - jut, round(y))) if not sd else o.alpha_composite(z, (w - z.width, round(y)))
        y += q; k += 1
    n = 7                                                              # and the ring of stones over it
    for j in range(n):
        t0, t1 = np.pi + np.pi * j / n, np.pi + np.pi * (j + 1) / n; R = r + i - (0 if j == n // 2 else 5); pts = [(cx + (r - 3) * np.cos(t0), cy + (r - 3) * np.sin(t0)), (cx + R * np.cos(t0), cy + R * np.sin(t0)), (cx + R * np.cos((t0 + t1) / 2) * 1.0, cy + R * np.sin((t0 + t1) / 2)), (cx + R * np.cos(t1), cy + R * np.sin(t1)), (cx + (r - 3) * np.cos(t1), cy + (r - 3) * np.sin(t1))]
        bx, by = int(min(p[0] for p in pts)) - 2, int(min(p[1] for p in pts)) - 2; bw, bh = int(max(p[0] for p in pts)) + 3 - bx, int(max(p[1] for p in pts)) + 3 - by; X, Y = PLAIN[(seed * 7 + j) % len(PLAIN)]      # (each its own plain stone at near its own size: one stretched over the arch smeared)
        q = grade(WALL.crop((X, Y, X + 104, Y + 44)).resize((max(bw, 104), max(bh, 44) if bw >= bh else round(bh)), Image.LANCZOS), tuple(1.12 * (1.08 if j != n // 2 else 1.2) for _ in range(3)), 0.7).crop((0, 0, bw, bh)); pm = poly((w, h), pts); st = new(w, h); q2 = new(w, h); q2.paste(q, (bx, by)); st.paste(q2, (0, 0), pm); st.putalpha(pm); o.alpha_composite(st); ink(o, pts, 4, MORTAR)
        l = [(cx + (R - 6) * np.cos(t0 + 0.06), cy + (R - 6) * np.sin(t0 + 0.06)), (cx + (R - 6) * np.cos((t0 + t1) / 2), cy + (R - 6) * np.sin((t0 + t1) / 2)), (cx + (R - 6) * np.cos(t1 - 0.06), cy + (R - 6) * np.sin(t1 - 0.06))]; ink(o, l, 3, (214, 232, 224, 130), False)
    if sill: o.alpha_composite(sillOf(w, seed + 90), (0, h - 36))
    return o
def rough(pts, seed, step=16, by=3.2):
    rnd = random.Random(seed); out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        n = max(1, round(np.hypot(x1 - x0, y1 - y0) / step)); out += [(x0 + (x1 - x0) * i / n + rnd.uniform(-by, by), y0 + (y1 - y0) * i / n + rnd.uniform(-by, by)) for i in range(n)]
    return out
def hole(w, h, pts, inside, thick=26, seed=1):
    """stones out of the wall: what is seen through, the wall's own thickness at its left and its foot, its rough inked edge"""
    pts = rough(pts, seed); o = new(w, h); m = poly((w, h), pts); back = [(x + thick, y - thick * 0.8) for x, y in pts]; b = mul(poly((w, h), back), m)
    st = grade(WALL.crop((PLAIN2[0], PLAIN2[1], PLAIN2[0] + 150, PLAIN2[1] + 56)).resize((w, h), Image.LANCZOS), (0.58, 0.68, 0.68), 0.6); o.paste(st, (0, 0), m); q = new(w, h); q.paste(inside.convert('RGBA'), (0, 0), b); q = shade_in(q, b, 26, 0.6); o.paste(q, (0, 0), b)
    line = Image.fromarray((np.asarray(b.filter(ImageFilter.MaxFilter(5))).astype(int) - np.asarray(b.filter(ImageFilter.MinFilter(3))).astype(int)).clip(0, 255).astype('uint8')); o.paste((16, 24, 28, 255), (0, 0), mul(line, m)); ink(o, pts, 6, MORTAR); return o
def room(w, h, beam=True):
    """a dark room behind the wall: its far wall, just seen, and a shaft of evening light across it"""
    back = grade(WALL.crop((0, 90, 718, 90 + round(718 * h / w))).resize((w, h), Image.LANCZOS), (0.17, 0.22, 0.25), 0.4); a = A_(back); y, x = np.mgrid[0:h, 0:w]
    if beam: d = np.clip(1 - np.abs((x - 0.18 * w) - (y * 0.9)) / (0.17 * w), 0, 1) ** 1.4 * 0.62; a[..., :3] = a[..., :3] * (1 - d[..., None]) + np.array([214, 150, 104]) * d[..., None]
    return I_(a)
def tuft(o, x, y, w): f = fit(FERN, w=w); o.alpha_composite(f, (round(x - f.width / 2), round(y - f.height * 0.72)))
def crack(o, x0, x1, y, seed=3, t=13):
    """a crack along the mortar, open and dark, its lower edge lit, moss in it: what a hanging thing grows out of"""
    rnd = random.Random(seed); xs = np.linspace(x0, x1, 12); up = [(x, y - t * np.sin(np.pi * (k + 0.4) / 12) * rnd.uniform(0.7, 1.2)) for k, x in enumerate(xs)]; dn = [(x, y + 5 * np.sin(np.pi * (k + 0.4) / 12) * rnd.uniform(0.6, 1.4)) for k, x in enumerate(xs)][::-1]
    m = poly(o.size, up + dn); o.paste((12, 20, 24, 255), (0, 0), m); ink(o, dn, 3, (190, 212, 204, 170), False); ink(o, up, 3, MORTAR, False)
MOSS = op(A + 'w3-35/moss-curtain.webp').crop((0, 0, 134, 40)); _k = A_(MOSS); _g = _k[..., 1] - _k[..., 0]; _k[..., 3] *= np.clip((_g - 6) / 14, 0, 1); MOSS = I_(_k)
def moss(o, x, y, w): m = fit(MOSS, w=w); o.alpha_composite(m, (round(x - w / 2), round(y - m.height * 0.45)))
def peg(o, x, y):
    d = Image.new('RGBA', (o.width * 4, o.height * 4)); g = ImageDraw.Draw(d); g.ellipse([(x - 13) * 4, (y - 13) * 4, (x + 13) * 4, (y + 13) * 4], fill=(18, 28, 32, 200)); g.ellipse([(x - 9) * 4, (y - 10) * 4, (x + 9) * 4, (y + 8) * 4], fill=(116, 82, 54, 255), outline=(34, 24, 20, 255), width=12); g.ellipse([(x - 5) * 4, (y - 7) * 4, (x + 1) * 4, (y - 1) * 4], fill=(166, 126, 88, 255)); o.alpha_composite(d.resize(o.size, Image.LANCZOS))
def soft(o, d=5, a=95):                                                 # (a thing that hangs clear of the wall: a thin close shade, never a sticker's)
    s = new(*o.size); s.paste((8, 16, 20, a), (d, d + 1), o.getchannel('A')); s = s.filter(ImageFilter.GaussianBlur(2.2)); s.alpha_composite(o); return s
FERN = grade(cut('props/w3-props.webp', 0, 1749, 380, 235), (0.95, 1.0, 0.8), 0.92)
_r = op(A + 'w1-1111/N-01-b.png'); ROCKS = grade(_r.crop(_r.getbbox()), (0.8, 1.02, 1.0), 0.3, 1.02)
F = {}
# 0 THE JUNGLE HAS HOLD OF IT
o = new(480, 430); c = grade(fit(cut('props/w3-props.webp', 640, 40, 471, 400), w=440), (0.92, 1.0, 0.9), 0.95); o.alpha_composite(soft(c), (20, 18)); crack(o, 14, 466, 24, 3, 18)
for x, w in ((80, 130), (200, 150), (330, 140), (416, 100)): moss(o, x, 30, w)
F['mossFall'] = o
o = new(330, 420); m = op(A + 'w3-35/moss-curtain.webp').crop((0, 44, 134, 340)); z = new(330, 420); z.alpha_composite(fit(m, h=372), (24, 34)); z.alpha_composite(fit(m, h=270).transpose(Image.FLIP_LEFT_RIGHT), (176, 34)); o.alpha_composite(soft(grade(z, (0.95, 1.0, 0.8), 0.85))); crack(o, 10, 320, 36, 4, 18); moss(o, 90, 40, 130); moss(o, 236, 40, 120); tuft(o, 170, 60, 250); F['fernFall'] = o
o = hole(200, 150, [(14, 40), (182, 36), (186, 128), (12, 130)], room(200, 150, False), 14, 2); tuft(o, 104, 122, 176); F['stoneOutFern'] = o
# 1 WHAT FLOWERS ON IT
o = new(420, 440); b = dress('w4BellHang', 4); z = new(420, 440)
for x, h in ((8, 330), (110, 408), (222, 300), (290, 372)): z.alpha_composite(fit(b, h=h), (x, 26))
o.alpha_composite(soft(grade(z, (0.95, 0.98, 0.95), 0.92))); crack(o, 8, 412, 32, 6, 18)
for x, w in ((70, 120), (190, 150), (320, 140)): moss(o, x, 36, w)
F['bellFlowers'] = o
o = new(360, 440); l = dress('w4LeafHang', 4); z = new(360, 440); z.alpha_composite(fit(l, h=392), (18, 44)); z.alpha_composite(fit(l, h=300).transpose(Image.FLIP_LEFT_RIGHT), (200, 44)); h0 = hole(330, 96, [(12, 12), (318, 10), (320, 82), (10, 84)], room(330, 96, False), 14, 4); o.alpha_composite(h0, (14, 0)); o.alpha_composite(soft(grade(z, (0.9, 0.98, 0.86), 0.88))); moss(o, 90, 84, 130); moss(o, 262, 84, 110); F['bigLeaves'] = o
o = new(130, 330); z = new(130, 330); z.alpha_composite(fit(dress('w4BellHang', 4), h=290), (10, 24)); o.alpha_composite(soft(grade(z, (0.95, 0.98, 0.95), 0.92))); crack(o, 4, 126, 28, 8, 14); moss(o, 64, 32, 100); F['bellOne'] = o
# 2 IT IS COMING DOWN
W, H = 380, 310; o = hole(W, H, [(24, 104), (78, 100), (82, 26), (194, 20), (284, 26), (288, 100), (358, 104), (354, 184), (308, 188), (310, 284), (76, 288), (72, 190), (20, 184)], room(W, H), 24, 1); z = fit(ROCKS, w=216); o.alpha_composite(z, (86, H - z.height - 20)); F['gapDark'] = o
W, H = 310, 330; o = hole(W, H, [(26, 26), (150, 18), (282, 26), (284, 104), (262, 108), (264, 184), (288, 190), (284, 306), (150, 314), (66, 310), (20, 304), (24, 188), (48, 184), (46, 108), (22, 104)], sky(W, H, 1120, 60, 1.35), 26, 5); z = fit(ROCKS, w=170); o.alpha_composite(z, (84, H - z.height - 16)); F['gapSky'] = o
F['stoneOut'] = hole(180, 108, [(10, 12), (170, 10), (172, 98), (8, 98)], room(180, 108, False), 16, 7)
# 3 SOMEBODY CARVED IT, FOR SOMEBODY LIKE HIM: a carved course all the way round, a niche in it, tablets laid as its stones
def carved(im, w, seed):
    q = fit(im, w=w).resize((w, 90), Image.LANCZOS); q = grade(q, (0.98, 1.16, 1.12), 0.55, 1.12); e = Image.new('RGBA', (w * 4, 360)); g = ImageDraw.Draw(e); g.rectangle([6, 6, w * 4 - 7, 353], outline=MORTAR, width=20); g.line([(26, 26), (w * 4 - 26, 26)], fill=(10, 20, 24, 150), width=22); g.line([(26, 332), (w * 4 - 26, 332)], fill=(206, 226, 218, 120), width=10); q.alpha_composite(e.resize((w, 90), Image.LANCZOS)); return q
BEAM5, BEAM17 = prop('w7-beam-5').crop((6, 21, 414, 92)), prop('w7-beam-17').crop((6, 20, 414, 90))
o = new(1005, 90); o.alpha_composite(carved(BEAM5, 340, 1), (0, 0)); o.alpha_composite(carved(BEAM17, 325, 2), (340, 0)); o.alpha_composite(carved(BEAM5.transpose(Image.FLIP_LEFT_RIGHT).crop((60, 0, 408, 71)), 340, 3), (665, 0)); F['carvedCourse'] = o
t = dress('w7Tablet', 7); m = Image.new('L', (t.width * 4, t.height * 4)); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in ((124, 92), (126, 76), (134, 64), (147, 56), (155, 48), (168, 46), (186, 53), (194, 63), (202, 74), (205, 90), (204, 104), (197, 119), (196, 142), (194, 166), (184, 190), (171, 206), (164, 229), (150, 228), (146, 212), (137, 210), (131, 208), (130, 220), (112, 219), (107, 203), (108, 180), (117, 155), (133, 128), (125, 112))], fill=255)
t.putalpha(mul(t.getchannel('A'), m.resize(t.size, Image.LANCZOS))); t = t.crop(t.getbbox()).rotate(8, expand=True, resample=Image.BICUBIC); t = fit(t.crop(t.getbbox()), h=236)
back = grade(WALL.crop((PLAIN2[0], PLAIN2[1], PLAIN2[0] + 150, PLAIN2[1] + 56)).resize((290, 352), Image.LANCZOS), (0.66, 0.76, 0.76), 0.5); a = A_(t); g = a[..., :3].mean(2, keepdims=True); a[..., :3] = (g * 0.74 + 58) * np.array([0.84, 1.0, 0.97]); t = I_(a); lit = new(*t.size); lit.paste((206, 228, 220, 150), (-3, -3), t.getchannel('A')); back.alpha_composite(lit, ((290 - t.width) // 2, 66)); sh = new(*t.size); sh.paste((8, 18, 22, 170), (0, 0), t.getchannel('A')); back.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)), ((290 - t.width) // 2 + 6, 73)); back.alpha_composite(t, ((290 - t.width) // 2, 68)); F['slothNiche'] = arch(290, 352, back, 5, 38)
g = op(A + 'w7slide/chute-wall-glyph.webp'); o = new(400, 180)
for i, sx in enumerate((326, 838, 326)):
    c = g.crop((sx, 306, sx + 172, 306 + 250)).resize((132, 180), Image.LANCZOS); c = c.transpose(Image.FLIP_TOP_BOTTOM) if i == 2 else c; c = grade(c, (0.88, 1.12, 1.08), 0.5, 1.05); e = Image.new('RGBA', (528, 720)); q = ImageDraw.Draw(e); q.rectangle([6, 6, 521, 713], outline=MORTAR, width=22); q.line([(28, 700), (28, 28), (500, 28)], fill=(10, 20, 24, 150), width=22); q.line([(30, 692), (498, 692), (498, 30)], fill=(206, 226, 218, 120), width=10); c.alpha_composite(e.resize(c.size, Image.LANCZOS)); o.alpha_composite(c, (i * 134, 0))
F['glyphs'] = o
# 4 THE WIND HAS IT
o = new(300, 440); b = dress('w7Banner', 7).crop((0, 30, 239, 412)); b = grade(fit(b, h=410), (0.88, 0.92, 0.88), 0.85); m = A_(b); m[:14, :, 3] = 0; o.alpha_composite(soft(I_(m)), (20, 22)); peg(o, 20 + round(119 * b.width / 239), 34); F['bannerPale'] = o
b = cut('w6to10/props-made/w10alt.webp', 0, 0, 207, 429); a = A_(b); g2 = a[..., :3].max(2, keepdims=True); red = np.clip((a[..., :1] - a[..., 1:2]) / 60, 0, 1); a[..., :3] = a[..., :3] * (1 - red) + g2 * np.array([0.62, 0.62, 0.95]) * red; b = grade(I_(a), (0.95, 0.97, 1.0), 0.85, 1.12)
o = new(270, 440); z = new(270, 440); z.alpha_composite(b, (30, 10)); o.alpha_composite(soft(z)); peg(o, 62, 50); peg(o, 210, 50); F['bannerTorn'] = o
F['slit'] = arch(124, 270, sky(124, 270, 300, 200, 1.0), 11, 36)
# 5 HER KEEP: barred, the light behind
def bars(w, h, n, m):
    d = Image.new('RGBA', (w * 4, h * 4)); g = ImageDraw.Draw(d)
    for k in range(n): x = w * (k + 1) / (n + 1); g.rectangle([(x - 7) * 4, 0, (x + 7) * 4, h * 4], fill=(40, 46, 52, 255), outline=(12, 16, 20, 255), width=9); g.line([((x - 3) * 4, 0), ((x - 3) * 4, h * 4)], fill=(112, 122, 130, 255), width=9)
    for y in (0.42, 0.74): g.rectangle([0, (h * y - 7) * 4, w * 4, (h * y + 7) * 4], fill=(40, 46, 52, 255), outline=(12, 16, 20, 255), width=9); g.line([(0, (h * y - 3) * 4), (w * 4, (h * y - 3) * 4)], fill=(112, 122, 130, 255), width=9)
    return d.resize((w, h), Image.LANCZOS)
w, h = 350, 340; q = sky(w, h, 820, 150, 1.0).convert('RGBA'); q.alpha_composite(bars(w - 90, h, 4, None), (45, 0)); F['windowBarred'] = arch(w, h, q, 21, 46)
o = new(470, 330); w = 236; o.alpha_composite(arch(w, 296, sky(w, 296, 1440, 60, 1.25), 31, 40, False), (0, 0)); o.alpha_composite(arch(w, 296, sky(w, 296, 1735, 60, 1.25), 37, 40, False), (234, 0)); o.alpha_composite(sillOf(470, 44), (0, 293)); F['windowTwin'] = o
q = room(150, 200, False); q.alpha_composite(bars(80, 200, 2, None), (35, 0)); F['grate'] = arch(150, 200, q, 41, 34)
# 6 HERS
W, H = 480, 350; o = hole(W, H, [(40, 170), (70, 78), (180, 26), (310, 24), (412, 86), (446, 180), (424, 270), (330, 326), (150, 328), (62, 270)], room(W, H, False), 24, 9)
nest = op('reference/art/spire49/her-ledge-as-painted.webp').crop((28, 44, 312, 222)); mk = Image.new('L', nest.size); ImageDraw.Draw(mk).polygon([(8, 92), (40, 66), (84, 74), (96, 30), (132, 8), (160, 34), (196, 40), (236, 0), (246, 4), (236, 66), (284, 76), (284, 150), (230, 172), (60, 174), (8, 150)], fill=255); nest.putalpha(mul(nest.getchannel('A'), mk)); z = new(W, H); z.alpha_composite(grade(fit(nest, w=384), (0.95, 0.98, 0.95), 0.95), (52, 104)); z.putalpha(mul(z.getchannel('A'), o.getchannel('A'))); o.alpha_composite(z); e = rough([(424, 270), (330, 326), (150, 328), (62, 270)], 9)[:-22]; ink(o, e, 7, MORTAR, False); F['nestHole'] = o
o = new(540, 340); D = Image.new('RGBA', (2160, 1360)); q = ImageDraw.Draw(D); rnd = random.Random(4)
for i, (x, y0, y1, wd) in enumerate(((150, 40, 268, 7), (258, 16, 318, 9.5), (366, 14, 326, 9.5), (474, 44, 276, 7))):
    T = np.linspace(0, 1, 46); L = [(x + 40 - 150 * v ** 1.25 + rnd.uniform(-1.1, 1.1), y0 + (y1 - y0) * v) for v in T]; ws = [wd * min(1, v / 0.1 + 0.15, (1 - v) / 0.3 + 0.08) * rnd.uniform(0.7, 1.15) for v in T]
    side = lambda s, k=1.0, d=0: [((px + s * w * k + d) * 4, (py + s * w * k * 0.4 + d) * 4) for (px, py), w in zip(L, ws)]
    q.polygon(side(-1, 1.25, -1) + side(1, 1.0)[::-1], fill=(40, 60, 62, 235)); q.polygon(side(-0.55) + side(1)[::-1], fill=(172, 192, 184, 255)); q.line(side(1, 1.0, 1), fill=(226, 240, 232, 235), width=9)
    for v in range(4, 42, 5): px, py = L[v]; r = rnd.uniform(3, 7); d = ws[v] * rnd.choice((-1.2, 1.5)); q.polygon([((px + d + r * np.cos(z) * rnd.uniform(0.6, 1.2)) * 4, (py + r * np.sin(z)) * 4) for z in np.linspace(0, 6.28, 6)[:-1]], fill=(160, 182, 174, 235))
    fx, fy = L[8]; q.line([((fx + 16) * 4, (fy - 20) * 4), ((fx - 2) * 4, (fy + 26) * 4), ((fx - 16) * 4, (fy + 74) * 4)], fill=(158, 180, 172, 190), width=9)      # (a hair of a scratch beside each)
o.alpha_composite(D.resize((540, 340), Image.LANCZOS)); F['claws'] = o
o = new(200, 210); f = fit(op(A + 'w4-42/feather.webp'), w=196).rotate(-62, expand=True, resample=Image.BICUBIC); crack(o, 40, 168, 40, 12, 16); z = new(200, 210); z.alpha_composite(f, (54, 210 - f.height - 2 if f.height < 208 else 0)); o.alpha_composite(soft(z)); F['featherCrack'] = o
# the sheet, packed in rows; each a px clear of the next
fr = {}; X = Y = row = 0; SW = 2040; items = sorted(((k, im if k == 'carvedCourse' else im.crop(im.getbbox())) for k, im in F.items()), key=lambda q: -q[1].height)
for k, c in items:
    if X + c.width > SW: X = 0; Y += row + 4; row = 0
    fr[k] = [X, Y, c.width, c.height]; X += c.width + 4; row = max(row, c.height)
sheet = new(SW, Y + row)
for k, c in items: sheet.alpha_composite(c, tuple(fr[k][:2]))
sheet.save(A + 'w4-49/faces.webp', quality=88, method=6); print(sheet.size, len(fr))
open('src/game/spire/spireFacesData.ts', 'w').write('/** generated by tools/art/spire/faces.py: each thing in the wall, its place in w4-49/faces.webp (x, y, w, h: px, 2 a world px); never hand-edit */\nexport const FACES = {\n' + ''.join(f'  {k}: [{", ".join(map(str, v))}],\n' for k, v in fr.items()) + '} as const satisfies Record<string, readonly [number, number, number, number]>;\n')
