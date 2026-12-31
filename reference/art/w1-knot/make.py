"""THE KNOT's paint (1-10, Venom Fang; ENG-W6LIGHTS 12-29), $0: everything is his own picture from the old fight (Matt's Gemini sheets of 10-24; kept in src/ here since that fight is out) and the General's collar (props/collar.webp).
   python3 reference/art/w1-knot/make.py  ->  src/assets/enemies/knot.webp and src/game/knotSheet.ts; and, small, for the story and his crest, venom-small.webp and src/game/venomSmallSheet.ts
 - HEADS: seven of his faces; the eye is swollen in the paint itself (a smooth bulge, nothing drawn), so that a mood reads at phone size; dust and puffs that are not him are taken off; the neck is let out softly.
 - SKIN: a hose. The green back of his body strip, brought to the green of his head, mirrored about its middle, so that it has no upper and lower side and can lie any way round a bough; rounded by light.
 - COLLAR: the closed one, its far half and its near half apart, so that his neck goes through it: it sits where head and hose meet."""
import json, os, re
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'); A = os.path.join(R, 'src/assets')
HERE = os.path.dirname(os.path.abspath(__file__)); F = json.load(open(os.path.join(HERE, 'src/venom2-frames.json'))); atlas = Image.open(os.path.join(HERE, 'src/venom2-atlas.webp')).convert('RGBA')
PX = 2.2          # sheet px for one unit of the game
HEAD = 0.25       # units for one px of his old frames: his head is about 95 units long
def bulge(im, cx, cy, r, k):
    """the paint within r of (cx, cy) swells k times in the middle and not at all at the rim"""
    a = np.asarray(im).astype(float); a[..., :3] *= a[..., 3:] / 255; h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(float); dx, dy = x - cx, y - cy; d = np.hypot(dx, dy) / r; f = np.where(d < 1, 1 / k + (1 - 1 / k) * np.clip(d, 0, 1) ** 2, 1.0)
    out = np.stack([nd.map_coordinates(a[..., c], [cy + dy * f, cx + dx * f], order=1, mode='nearest') for c in range(4)], -1); al = np.maximum(out[..., 3:], 1e-6); out[..., :3] = np.where(out[..., 3:] > 0, out[..., :3] * 255 / al, 0); return Image.fromarray(np.clip(out, 0, 255).astype('uint8'), 'RGBA')
def biggest(im):
    a = np.asarray(im).copy(); l, n = nd.label(a[..., 3] > 60); s = nd.sum(a[..., 3] > 60, l, range(1, n + 1)); keep = nd.binary_dilation(l == 1 + int(np.argmax(s)), iterations=3); a[..., 3] = np.where(keep, a[..., 3], 0); return Image.fromarray(a, 'RGBA')
#          his frame       the eye (px in the frame), how far round it, how much
FACES = {'calm': ('head_calm', (240, 150), 92, 1.5), 'looks': ('head_calm', (240, 150), 112, 1.95), 'bliss': ('head_snap', (232, 146), 95, 1.35), 'angry': ('head_angry', None, 92, 1.45), 'strikes': ('head_strike', None, 90, 1.5), 'dazed': ('head_dazed', (200, 158), 90, 1.25), 'tired': ('head_defeated', (205, 118), 90, 1.25), 'wince': ('head_hurt', (232, 150), 60, 1.0)}
EYES = {'head_angry': (275, 162), 'head_strike': (256, 128)}
pieces = {}
for name, (src, eye, r, k) in FACES.items():
    f = F[src]; im = biggest(atlas.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))); eye = eye or EYES[src]; im = bulge(im, eye[0], eye[1], r, k); q = HEAD * PX; s = im.resize((round(im.width * q), round(im.height * q)), Image.LANCZOS); a = np.asarray(s).copy(); yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]].astype(float)
    # (his neck is cut straight across, square to the way it runs, where the collar sits: nothing of it hangs out below)
    way = np.array([1.0, 0.0]) if name == 'dazed' else np.array([f['dx'], f['dy']]); A0 = np.array([np.argmax((a[..., 3] > 128).any(0)) + 7.0, 0]) if name == 'dazed' else np.array([f['ax'], f['ay']]) * q + way * 5
    along = (xx - A0[0]) * way[0] + (yy - A0[1]) * way[1]; a[..., 3] = (a[..., 3] * np.clip(along + .5, 0, 1)).astype('uint8'); band = (np.abs(along - 2) < 2) & (a[..., 3] > 100); l, n = nd.label(band); k = 1 + int(np.argmax(nd.sum(band, l, range(1, n + 1)))); by, bx = np.nonzero(l == k); across = (bx - A0[0]) * -way[1] + (by - A0[1]) * way[0]; mid = (across.min() + across.max()) / 2; at = A0 + np.array([-way[1], way[0]]) * mid
    fy, fx = np.nonzero(a[..., 3] > 128); pieces[name] = (Image.fromarray(a), {'ax': round(float(at[0]), 1), 'ay': round(float(at[1]), 1), 'dx': round(float(way[0]), 3), 'dy': round(float(way[1]), 3), 'wide': round(float(across.max() - across.min()) / PX, 1), 'fx': round(float(np.median(fx)), 1), 'fy': round(float(np.median(fy)), 1)}); print(name, pieces[name][1])
# THE HOSE
strip = np.asarray(Image.open(os.path.join(HERE, 'src/venom-body.webp')).convert('RGB')).astype(float); h = strip.shape[0]; back = strip[int(h * .05):int(h * .50)]
head = np.asarray(atlas.crop((F['head_calm']['x'], F['head_calm']['y'], F['head_calm']['x'] + 440, F['head_calm']['y'] + 361))).astype(float)
g = head[(head[..., 3] > 250) & (head[..., 1] > head[..., 0] + 40) & (head[..., 1] > 90) & (head[..., 1] < 170)][:, :3]; to = np.median(g, 0); fr = np.median(back.reshape(-1, 3), 0); print('his head', to, 'his strip', fr)
T = 40; H = round(T * PX); half = H // 2; L = round(150 * PX) # one length of the pattern: 150 units; the hose is painted 40 high and laid as thick as one wants
b = np.asarray(Image.fromarray(np.clip(back + (to - fr), 0, 255).astype('uint8')).resize((L, half), Image.LANCZOS)).astype(float); under = np.roll(b[::-1], L // 2 + 23, 1); hose = np.vstack([b, under]); n = hose.shape[0]
cream = strip[int(h * .585):int(h * .955)]; chin = head[(head[..., 3] > 250) & (head[..., 0] > 215) & (head[..., 2] > 150) & (head[..., 2] < 200)][:, :3]; cream = np.clip(cream + (np.median(chin, 0) - np.median(cream.reshape(-1, 3), 0)), 0, 255).astype('uint8'); v = (np.arange(n) + .5) / n
# (his belly is always the under side: seven skins, from none of it, where he hangs straight down, to all of it, where he lies level. The painter takes the one that fits, and turns it over)
for k in range(7):
    skin = hose * (1 + .22 * np.exp(-((v - .30) / .13) ** 2) - .30 * np.clip((np.abs(v - .48) - .28) / .24, 0, 1) ** 1.4)[:, None, None]; m = round(n * .36 * (k / 6) ** .8)
    if m > 5: c = np.asarray(Image.fromarray(cream).resize((L, m), Image.LANCZOS)).astype(float) * (1.03 - .34 * (np.arange(m) / m) ** 2.2)[:, None, None]; skin[n - m:] = c; skin[n - m - 2:n - m + 1] = skin[n - m - 2:n - m + 1] * .35 + np.array([40, 30, 24]) * .65
    pieces['skin%d' % k] = (Image.fromarray(np.clip(skin, 0, 255).astype('uint8')).convert('RGBA'), {})
# THE COLLAR: the General's one iron, the same for all who wear it (tools/art/iron/band.py, ART-W6; the lead, 12-30): a closed grey band with round studs across his neck, no spike; at the neck's two outlines it goes out of sight behind him. 44 units is his neck; the painter makes it as wide as the neck of the face he has. Its stone is the painter's (knotPaint.ts stone())
import sys; sys.path.insert(0, os.path.join(R, 'tools/art/iron'))
from band import band
bw, bh = 48, 26; z = PX * 2; a = np.zeros((round(bh * z), round(bw * z), 4), np.float32); yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]] / z; X = xx - bw / 2; bow = lambda x: bh / 2 + 5.0 * (1 - (x / 22.) ** 2) - 1.5
inside = np.clip((22.6 - np.abs(X)) * z / 2 + .5, 0, 1); b, _ = band(a, [(bw / 2 + x, bow(x)) for x in np.linspace(-25, 25, 11)], 12.5, z, studs=(.17, .33, .67, .83), within=inside)
rim = np.clip((np.abs(X) - 20.9) * z / 1.5, 0, 1)[..., None]; b[..., :3] = b[..., :3] * (1 - rim) + np.array([15, 14, 20]) * rim # (its ends, where it goes round)
near = Image.fromarray(b.round().astype('uint8'), 'RGBA').resize((round(bw * PX), round(bh * PX)), Image.LANCZOS); pieces['near'] = (near, {})
# HIS HOME: World 1's trunk with the mossy hollow (props2-atlas `hollow`), its light fringe taken off
t = np.asarray(Image.open(os.path.join(A, 'proto/props2-atlas.webp')).convert('RGBA').crop((203, 0, 404, 418))).copy(); solid = nd.binary_erosion(t[..., 3] > 200, iterations=2); t[..., 3] = np.clip(nd.gaussian_filter(solid.astype(float), .7) * 1.6 - .3, 0, 1) * 255; t = t[16:384]; q = .8 * PX
pieces['tree'] = (Image.fromarray(t).resize((round(t.shape[1] * q), round(t.shape[0] * q)), Image.LANCZOS), {'ax': round(97 * q, 1), 'ay': round(206 * q, 1)})
W = 700; x = y = row = 0; sheet = Image.new('RGBA', (W, 3000)); out = {}
for n, (im, more) in sorted(pieces.items(), key=lambda p: -p[1][0].height):
    if x + im.width + 3 > W: x = 0; y += row + 3; row = 0
    sheet.paste(im, (x, y)); out[n] = {'x': x, 'y': y, 'w': im.width, 'h': im.height, **more}; x += im.width + 3; row = max(row, im.height)
assert y + row <= 3000, 'pieces fall off the sheet'; sheet = sheet.crop((0, 0, W, y + row))
for n, q in out.items(): assert np.asarray(sheet.crop((q['x'], q['y'], q['x'] + q['w'], q['y'] + q['h'])))[..., 3].max() > 200, f'{n} is empty'
p = os.path.join(A, 'enemies/knot.webp'); sheet.save(p, quality=88, method=6); print(sheet.size, os.path.getsize(p))
open(os.path.join(R, 'src/game/knotSheet.ts'), 'w').write('/** Generated by reference/art/w1-knot/make.py: never hand-edit. The Knot\'s faces, his skins (one length of each, by how much of his belly shows) and his collar, KNOT_PX sheet px for one unit; (ax, ay): where his neck comes in, (dx, dy) which way, `wide` how wide (units); (fx, fy) the middle of his face */\nexport interface KnotPiece { x: number; y: number; w: number; h: number; ax?: number; ay?: number; dx?: number; dy?: number; wide?: number; fx?: number; fy?: number }\nexport const KNOT_PX = %s;\nexport const KNOT_SHEET = %s as const satisfies Record<string, KnotPiece>;\n' % (PX, json.dumps(out).replace('"', '')))

# WHERE THE STORY SHOWS HIM (venomSmall.ts): on his own painted coils, calm and angry; and tied, his lids heavy. src/story-*.webp: drawn once by the old fight's own rig with ART-W6's mended neck
# (venomRig.ts at b849d849f04d06a0a9fb28f8bd10b2aee1506b33, its stills `idle`, `enrage` and `dead`); here his eye is swollen as in the fight and the collar comes round his neck, over the join
JOIN = {'calm': [605.9, 389.4], 'angry': [605.9, 389.4], 'tied': [1789.7, 427.1]}
def stands(pose, src, eye, r, k, up, wide):
    im = Image.open(os.path.join(HERE, 'src/story-%s.webp' % pose)).convert('RGBA'); f = F[src]; j = np.array(JOIN[pose]); way = np.array([f['dx'], f['dy']]); e = j + (np.array(eye) - np.array([f['ax'], f['ay']])); im = bulge(im, e[0], e[1], r, k)
    a = np.asarray(im).copy(); hole = nd.binary_closing(a[..., 3] > 200, iterations=9) & (a[..., 3] < 200); hole[:int(j[1] + 60)] = False; under = np.zeros_like(a); under[hole] = (29, 18, 16, 255); back = Image.fromarray(under); back.alpha_composite(im); im = back # (the crack between his neck and his front coil)
    out = Image.new('RGBA', im.size)
    for half in ('near',):
        q = pieces[half][0]; k = wide / q.width; q = q.resize((wide, round(q.height * k)), Image.LANCZOS).rotate(-np.degrees(np.arctan2(way[1], way[0])) - 90, expand=True, resample=Image.BICUBIC); at = j + way * up
        if half == 'near': out.alpha_composite(im)
        out.alpha_composite(q, (round(at[0] - q.width / 2), round(at[1] - q.height / 2)))
    # (the stone on it: red while the General has him, nearly out once he has tied himself; knotPaint.ts stone())
    s = 2.9; pact = .35 if pose == 'tied' else 1; c0 = at - way * 9 * s; side = np.array([-way[1], way[0]]); yy, xx = np.mgrid[0:out.height, 0:out.width]; d = np.hypot(xx - c0[0], yy - c0[1]) / (20 * s); g = np.zeros((out.height, out.width, 4), 'uint8'); g[...] = (255, 70, 70, 0); g[..., 3] = (np.clip(1 - d, 0, 1) * .7 * pact * 255).astype('uint8'); halo = Image.fromarray(g); keep = out.getchannel('A'); out.alpha_composite(halo); out.putalpha(keep)
    ImageDraw.Draw(out).polygon([tuple(c0 + way * 6.5 * s), tuple(c0 + side * 5 * s), tuple(c0 - way * 6.5 * s), tuple(c0 - side * 5 * s)], fill=(round(70 + 185 * pact), round(62 + 42 * pact), round(78 + 4 * pact), 255), outline=(29, 18, 16, 255), width=3)
    return out
poses = {'calm': stands('calm', 'head_calm', (240, 150), 92, 1.4, 6, 215), 'angry': stands('angry', 'head_angry', (275, 162), 92, 1.35, 6, 215), 'tied': stands('tied', 'head_defeated', (205, 118), 90, 1.25, 6, 215)}; out = {}; x = 0; H = 0; cut = {}
for k, im in poses.items(): b = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); cut[k] = im.crop(b).resize((round((b[2] - b[0]) * .42), round((b[3] - b[1]) * .42)), Image.LANCZOS)
def throat(im, way, off, cream=(200, 170, 146), Z=6):
    """one line under his chin (and down his nape): the old rig laid his throat in short straight bits whose corners stood out (what is outside `way` goes, what was a notch inside it is his belly's shade)"""
    from scipy.interpolate import make_interp_spline
    p = np.array(way, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; c = make_interp_spline(t, p, 3)(np.linspace(0, t[-1], 80)); n = np.gradient(c, axis=0); n = np.stack([-n[:, 1], n[:, 0]], 1) / np.hypot(*n.T)[:, None] * off
    def area(q): m = Image.new('L', (im.width * Z, im.height * Z)); ImageDraw.Draw(m).polygon([tuple(v * Z) for v in q], fill=255); return m.resize(im.size, Image.BOX)
    a = np.asarray(im).astype(float); gone = np.asarray(area(np.r_[c, (c + n)[::-1]])) / 255; a[..., 3] *= 1 - gone; dark = (a[..., :3].sum(-1) < 330) | (a[..., 3] < 250); inner = np.asarray(area(np.r_[c, (c - n * .55)[::-1]])) / 255 * dark; m = nd.gaussian_filter(inner, .5)[..., None]
    a[..., :3] = a[..., :3] * (1 - m) + np.array(cream) * m; a[..., 3] = np.where(inner > .5, 255, a[..., 3]); out = Image.fromarray(a.round().clip(0, 255).astype('uint8'), 'RGBA')
    line = Image.new('L', (im.width * Z, im.height * Z)); d = ImageDraw.Draw(line)
    for x, y in make_interp_spline(t, p, 3)(np.linspace(0, t[-1], 900)): d.ellipse([(x - 1.15) * Z, (y - 1.15) * Z, (x + 1.15) * Z, (y + 1.15) * Z], fill=255)
    ink = Image.new('RGBA', im.size, (29, 14, 12, 0)); ink.putalpha(line.resize(im.size, Image.BOX)); out.alpha_composite(ink); return out
cut['tied'] = throat(cut['tied'], [(638, 159), (655, 156.6), (672, 150.5), (686, 140.5), (697, 128), (706.5, 113.5)], 9)
cut['angry'] = throat(cut['angry'], [(193.6, 102.5), (189.5, 114), (184.6, 128), (180.2, 144), (176.6, 160)], 6, (72, 140, 114))
sheet = Image.new('RGBA', (sum(i.width + 3 for i in cut.values()), max(i.height for i in cut.values())))
for k, im in cut.items(): sheet.paste(im, (x, 0)); out[k] = {'x': x, 'y': 0, 'w': im.width, 'h': im.height}; x += im.width + 3
p = os.path.join(A, 'enemies/venom-small.webp'); sheet.save(p, quality=88, method=6); print(sheet.size, os.path.getsize(p), out)
open(os.path.join(R, 'src/game/venomSmallSheet.ts'), 'w').write("/** Generated by reference/art/w1-knot/make.py: never hand-edit. Venom Fang where the story shows him (venomSmall.ts) */\nexport const VENOM_SMALL_SIZE = { w: %d, h: %d } as const;\nexport const VENOM_SMALL = %s as const;\n" % (sheet.width, sheet.height, json.dumps(out).replace('"', '')))
