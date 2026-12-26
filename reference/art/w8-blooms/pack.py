"""8-2 "Night Blooms": what the level is painted with, cut and coloured once, on one sheet (DIRECT-65, 12-25). $0: all of it is ours (NOTE.md).
  python3 pack.py <repo> <row.json> <ART-W6's reference/art/w8-tapir/cut, dd09d9a39> <out dir>  ->  src/assets/w8/blooms.webp and blooms.json: a part's name, its box on the sheet, and its box in the world (px) from its own (0, 0)"""
import os, sys
import numpy as np
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'still.py')).read(); exec(src[:src.index('def still(W, H')]) # its cuts, its joints, its clouds
P = {} # name: picture, its left and top from its own (0, 0), dots a px
def put(n, im, x, y, d): P[n] = (im, x, y, d)
def rnd(im, a, b): sh = Image.new('L', (im.width, 1)); [sh.putpixel((q, 0), int(a * abs(2 * q / im.width - 1) ** 2.4)) for q in range(im.width)]; s = Image.new('RGBA', im.size, b + (0,)); s.putalpha(ImageChops.multiply(sh.resize(im.size), im.getchannel('A'))); return Image.alpha_composite(im, s)
# THE TREE, one turn of it (it meets itself): behind, dark, awake; lilac asleep. And as a thing one stands on: lit
W1 = 264; turn = 2 * (int(TREE.height * W1 / TREE.width) - 70); col = column(W1, turn * 3, 0).crop((0, turn, W1, turn * 2))
put('treeA', rnd(ramp(col, (5, 10, 28), (46, 76, 124), 8, 130), 110, (3, 6, 20)), 0, 0, 1.2); put('treeD', rnd(ramp(col, (84, 66, 150), (184, 162, 228), 10, 120), 110, (54, 40, 110)), 0, 0, 1.2)
put('stumpA', rnd(lum(col, (.78, .86, .98)), 90, (5, 9, 26)), 0, 0, 1.2); put('stumpD', rnd(ramp(col, (104, 84, 172), (214, 196, 244), 10, 130), 90, (70, 54, 130)), 0, 0, 1.2)
# THE OLD GIANTS: their wood, and their painted side, lit on the left, dark on the right
q4 = [WOOD.crop((a, b, a + 1024, b + 1024)).resize((620, 620), Image.LANCZOS) for a, b in ((0, 0), (1024, 0), (0, 1024), (1024, 1024))]; w = Image.new('RGBA', (1240, 510 * 5)) # (two rows of two, and it meets itself both ways)
for n in range(5): r = Image.new('RGBA', (1240, 620)); r.paste(q4[n % 2 * 2], (0, 0)); r.paste(q4[n % 2 * 2 + 1], (620, 0)); seam(w, r, n * 510, n > 0)
w = w.crop((0, 1020, 1240, 2040)); put('wall', lum(w, (.74, .82, 1.0)), 0, 0, 1.2)
e = column(345, turn * 4, 0); T2 = 2 * (int(TREE.height * 345 / TREE.width) - 70); e = e.crop((0, T2, 345, T2 * 2)) if e.height >= 2 * T2 else column(345, T2 * 3, 0).crop((0, T2, 345, T2 * 2))
def side(im, right):
    n = 190; s = im.crop((im.width - n, 0, im.width, im.height)) if right else im.crop((0, 0, n, im.height)); m = Image.new('L', (n, 1)); [m.putpixel(((n - 1 - v) if right else v, 0), int(255 * min(1, (n - v) / 105))) for v in range(n)]; s.putalpha(ImageChops.multiply(s.getchannel('A'), m.resize(s.size))); return s
def noline(im, out=7, dim=44): # (the lead, 12-25: at the steps of the ground its lit rim stood out as a pale strip with a thin black line beside it: the line is cut off, the rim is as dark as the wood)
    q = np.asarray(im).astype(float); m = q[..., 3] > 128; first = np.where(m.any(1), m.argmax(1), 0)[:, None]; d = np.arange(q.shape[1])[None] - first
    u = np.clip(1 - (d - out) / dim, 0, 1)[..., None] ** .8 * .82; q[..., :3] = q[..., :3] * (1 - u) + np.array((25, 34, 66.)) * u; q[..., 3] *= np.clip((d - out + 1) / 2, 0, 1); return Image.fromarray(q.astype('uint8'), 'RGBA')
put('left', noline(lum(side(e, False), (.46, .56, .72))), 0, 0, 1.2); put('right', lum(side(e, True), (.62, .7, .86)), -190 / 1.2, 0, 1.2)
# moss on top of whatever is thick; it goes on and on
m = MOSS.crop((0, 0, MOSS.width, int(MOSS.height * .4))); mh = 66; m = m.resize((int(m.width * mh / m.height), mh), Image.LANCZOS); put('mossA', lum(m, (.92, .96, 1.04)), 0, -18.5, 1.5); put('mossD', ramp(m, (110, 92, 176), (236, 222, 252), 20, 150), 0, -18.5, 1.5)
# A BOUGH, 62 px high, its top at 0: this world's, and the other one's, a breath of it with its own painted outline
b = LOG.resize((int(LOG.width * 124 / LOG.height), 124), Image.LANCZOS); put('boughA', lum(b, (1.28, 1.22, 1.16)), 0, -18, 2); put('boughD', ramp(b, (96, 78, 160), (255, 250, 255), 20, 170), 0, -18, 2)
def faint(col, fill):
    a = b.getchannel('A').point(lambda q: 255 if q > 120 else 0); out = ImageChops.subtract(a.filter(ImageFilter.MaxFilter(3)), a.filter(ImageFilter.MinFilter(5))).filter(ImageFilter.GaussianBlur(.8)); ink = b.convert('L').point(lambda q: max(0, min(110, int((64 - q) * 3)))); ink = ImageChops.multiply(ink, a)
    o = Image.new('RGBA', b.size, col + (0,)); o.putalpha(ImageChops.lighter(ImageChops.lighter(out, ink), a.point(lambda q: int(q * fill)))); return o
put('faintA', faint((214, 198, 255), .16), 0, -18, 2); put('faintD', faint((74, 92, 196), .15), 0, -18, 2)
g = Image.new('L', (240, 80)); ImageDraw.Draw(g).ellipse([24, 6, 216, 54], fill=255); g = g.filter(ImageFilter.GaussianBlur(11)); s = Image.new('RGBA', g.size, (3, 5, 20, 0)); s.putalpha(g.point(lambda q: int(q * .66))); put('shadeA', s, 0, 0, 1); s = Image.new('RGBA', g.size, (60, 44, 120, 0)); s.putalpha(g.point(lambda q: int(q * .36))); put('shadeD', s, 0, 0, 1)
# THE FLOWER, hanging: (0, 0) is where its stem ends
def flo(s, h, up): s = s.crop(s.getbbox()); s = s.resize((int(s.width * h * 2 / s.height), h * 2), Image.LANCZOS).rotate(180); return lum(s, (1.04, .86, .97)), -s.width / 4, up, 2
B2 = BUD.crop(BUD.getbbox()); B2 = B2.crop((0, 0, B2.width, int(B2.height * .92))); put('open', *flo(OPEN, 171, -45)); put('bud', *flo(B2, 74, -26))
def halo(r, col, a): g = Image.new('L', (4 * r,) * 2); ImageDraw.Draw(g).ellipse([r, r, 3 * r, 3 * r], fill=a); s = Image.new('RGBA', g.size, col + (0,)); s.putalpha(g.filter(ImageFilter.GaussianBlur(r * .55))); return s
put('halo', halo(48, (255, 214, 236), 150), -96, -96, 1); put('warm', halo(48, (255, 240, 170), 190), -96, -96, 1)
# THE DREAM'S CLOUDS, three banks, each its own length round; and one slow star
for n, (k, far, near, fl) in enumerate(((1.0, (120, 96, 186), (176, 152, 226), 0), (1.25, (146, 122, 206), (208, 190, 244), 0), (1.5, (250, 214, 255), (250, 236, 255), 1))):
    im = Image.new('RGBA', CLOUD.size, near + (0,)); c = ramp(CLOUD, tuple(int(v * .72) for v in far), near, 20, 104); body = Image.new('RGBA', CLOUD.size, near + (0,)); mm = Image.new('L', (1, CLOUD.height)); [mm.putpixel((0, q), int(min(255, 150 * min(1, q / 210) + max(0, q - 250) * 2))) for q in range(CLOUD.height)]
    body.putalpha(ImageChops.multiply(mm.resize(CLOUD.size), CLOUD.getchannel('A'))); c = Image.alpha_composite(c, body); c = ImageOps.mirror(c) if fl else c; d = 1760 / (CLOUD.width * k / K); put(f'cloud{n}', c.resize((1760, round(CLOUD.height * 1760 / CLOUD.width)), Image.LANCZOS), 0, 0, d)
st = Image.new('RGBA', (160, 160)); star(st, 80, 80, 28, 255); put('star', st, -40, -40, 2)
# THE TAPIR (ART-W6, dd09d9a39): (0, 0) the middle of his back, his feet; his head to the right. The ball's is its own middle. Asleep he is in the night's light, awake in the dream's
def tap(n, dark): s = op(f'{him}/{n}.webp'); s = s.resize((round(s.width * 2 / 4.2), round(s.height * 2 / 4.2)), Image.LANCZOS); v = Image.new('RGBA', s.size, (214, 200, 240, 255)); v.putalpha(s.getchannel('A')); return lum(s, (.80, .82, .92)) if dark else Image.blend(s, v, .2)
for n in ('asleep', 'one-eye'): put(n, tap(n, True), -116, -112.5, 2)
put('curling', tap('curling', True), -102, -123, 2); put('ball', tap('ball', True), -71.5, -71.5, 2); put('ball-light', tap('ball-light', True), -71.5, -71.5, 2)
for n in ('swims-1', 'swims-2', 'swims-3', 'swims-4', 'nose-up', 'eats', 'licks'): put(n, tap(n, False), -112, -178, 2)
# what he dreams of; the way out; who lives on the giant beside the tree
f = op('pickups/fruit-mango.webp'); put('mango', f, -32, -40, 1.2); f2 = f.copy(); f2.putalpha(f.getchannel('A')); g = ramp(f, (70, 50, 90), (150, 126, 176), 30, 220); put('mangoA', fade(g, .5), -32, -40, 1.2)
g = op('props/gates/w8.webp'); g = g.crop((487, 0, 974, 562)); g = g.crop(g.getbbox()); d = g.height / 216; put('gate', g, -g.width / d / 2, -213, d)
h = op('w6to10/props-made/w8c.webp').crop((176, 600, 316, 812)); mk = Image.new('L', h.size); ImageDraw.Draw(mk).ellipse([4, 4, h.width - 5, h.height - 5], fill=255); h.putalpha(ImageChops.multiply(h.getchannel('A'), mk.filter(ImageFilter.GaussianBlur(5)))); put('knot', lum(h, (.8, .9, 1.05)), -35, -53, 2)
f = op('w6to10/props-made/w8c.webp').crop((0, 0, 250, 235)); f = f.crop(f.getbbox()); f = f.resize((int(f.width * 44 / f.height), 44), Image.LANCZOS); put('pale', lum(f, (.78, .86, 1.0)), -f.width / 4, -11, 2)
# THE STARS THAT COME OUT WHILE HE SLEEPS (the lead, 12-26: 8-2's own sky): cut from the painted night with its stars, against the same painting before them (w8first, ENG-W5T: the same picture, 1717 px further round)
na = np.roll(np.asarray(op('backdrops/w8night-far.webp').convert('RGB')).astype(float), 1717, 1); fi = np.asarray(op('backdrops/w8first-far.webp').convert('RGB')).astype(float)
def lit(x, y, r):
    s, z = na[y - r:y + r, x - r:x + r], fi[y - r:y + r, x - r:x + r]; e = np.clip((s - z).max(-1), 0, 255); v, u = np.mgrid[-r:r, -r:r]; al = np.clip(e / np.percentile(e, 97), 0, 1) * np.clip((r - np.hypot(u, v)) / (r * .3), 0, 1); c = np.where(al[..., None] > .05, (s - z * (1 - al[..., None])) / np.maximum(al, .05)[..., None], s)
    return Image.fromarray(np.dstack([np.clip(c, 0, 255), al * 255]).astype('uint8'), 'RGBA')
put('ystar', lit(582, 191, 36), -36, -36, 1); put('dot', lit(667, 385, 9), -9, -9, 1)
# on the sheet, the tallest first
W = 2048; x = y = row = 0; at = {}; S2 = Image.new('RGBA', (W, 4096))
for n, (im, px, py, d) in sorted(P.items(), key=lambda q: -q[1][0].height):
    if x + im.width > W: x = 0; y += row + 2; row = 0
    S2.paste(im, (x, y)); at[n] = [x, y, im.width, im.height, round(px, 1), round(py, 1), round(im.width / d, 2), round(im.height / d, 2)]; x += im.width + 2; row = max(row, im.height)
S2 = S2.crop((0, 0, W, y + row)); S2.save(repo + '/src/assets/w8/blooms.webp', quality=84, method=6); open(repo + '/src/assets/w8/blooms.json', 'w').write(json.dumps(at, separators=(',', ':')) + '\n'); print(S2.size, os.path.getsize(repo + '/src/assets/w8/blooms.webp'), {k: v[2:] for k, v in at.items()})
z = Image.new('RGBA', S2.size, (90, 120, 90, 255)); z.alpha_composite(S2); z.convert('RGB').save(out + '/pack.jpg', quality=80)
