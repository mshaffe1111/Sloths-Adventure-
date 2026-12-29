"""THE KNOT's paint (1-10, Venom Fang; ENG-W6LIGHTS 12-29), $0: everything is his own shipped picture (Matt's Gemini sheets of 10-24, venom2-atlas.webp, venom-body.webp) and the General's collar (props/collar.webp).
   python3 reference/art/w1-knot/make.py  ->  src/assets/enemies/knot.webp and src/game/knotSheet.ts
 - HEADS: seven of his faces; the eye is swollen in the paint itself (a smooth bulge, nothing drawn), so that a mood reads at phone size; dust and puffs that are not him are taken off; the neck is let out softly.
 - SKIN: a hose. The green back of his body strip, brought to the green of his head, mirrored about its middle, so that it has no upper and lower side and can lie any way round a bough; rounded by light.
 - COLLAR: the closed one, its far half and its near half apart, so that his neck goes through it: it sits where head and hose meet."""
import json, os, re
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'); A = os.path.join(R, 'src/assets')
F = json.loads(re.search(r'VENOM2_FRAMES[^=]*= (\{.*?\});', open(os.path.join(R, 'src/game/venom2AtlasData.ts')).read(), re.S)[1]); atlas = Image.open(os.path.join(A, 'enemies/venom2-atlas.webp')).convert('RGBA')
PX = 2.2          # sheet px for one unit of the game
HEAD = 0.25       # units for one px of his old frames: his head is about 95 units long
def bulge(im, cx, cy, r, k):
    """the paint within r of (cx, cy) swells k times in the middle and not at all at the rim"""
    a = np.asarray(im).astype(float); a[..., :3] *= a[..., 3:] / 255; h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(float); dx, dy = x - cx, y - cy; d = np.hypot(dx, dy) / r; f = np.where(d < 1, 1 / k + (1 - 1 / k) * np.clip(d, 0, 1) ** 2, 1.0)
    out = np.stack([nd.map_coordinates(a[..., c], [cy + dy * f, cx + dx * f], order=1, mode='nearest') for c in range(4)], -1); al = np.maximum(out[..., 3:], 1e-6); out[..., :3] = np.where(out[..., 3:] > 0, out[..., :3] * 255 / al, 0); return Image.fromarray(np.clip(out, 0, 255).astype('uint8'), 'RGBA')
def biggest(im):
    a = np.asarray(im).copy(); l, n = nd.label(a[..., 3] > 60); s = nd.sum(a[..., 3] > 60, l, range(1, n + 1)); keep = nd.binary_dilation(l == 1 + int(np.argmax(s)), iterations=3); a[..., 3] = np.where(keep, a[..., 3], 0); return Image.fromarray(a, 'RGBA')
#          his frame       the eye (px in the frame), how far round it, how much
FACES = {'calm': ('head_calm', (240, 150), 92, 1.5), 'looks': ('head_calm', (240, 150), 112, 1.95), 'bliss': ('head_snap', (232, 146), 95, 1.35), 'angry': ('head_angry', None, 92, 1.45), 'strikes': ('head_strike', None, 90, 1.5), 'dazed': ('head_dazed', (200, 158), 90, 1.25), 'tired': ('head_defeated', (205, 118), 90, 1.25)}
EYES = {'head_angry': (275, 162), 'head_strike': (256, 128)}
pieces = {}
for name, (src, eye, r, k) in FACES.items():
    f = F[src]; im = biggest(atlas.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))); eye = eye or EYES[src]; im = bulge(im, eye[0], eye[1], r, k); q = HEAD * PX; s = im.resize((round(im.width * q), round(im.height * q)), Image.LANCZOS); al = np.asarray(s)[..., 3] > 128; left = int(np.argmax(al.any(0))) if name == 'dazed' else 0; col = np.flatnonzero(al[:, left + 6]) if name == 'dazed' else None
    # (dazed he lies on his chin: his neck comes in level, at the cut itself)
    pieces[name] = (s, {'ax': left + 5, 'ay': round(float(col[0] + col[-1]) / 2, 1)} if name == 'dazed' else {'ax': round(f['ax'] * q, 1), 'ay': round(f['ay'] * q, 1)})
# THE HOSE
strip = np.asarray(Image.open(os.path.join(A, 'enemies/venom-body.webp')).convert('RGB')).astype(float); h = strip.shape[0]; back = strip[int(h * .05):int(h * .50)]
head = np.asarray(atlas.crop((F['head_calm']['x'], F['head_calm']['y'], F['head_calm']['x'] + 440, F['head_calm']['y'] + 361))).astype(float)
g = head[(head[..., 3] > 250) & (head[..., 1] > head[..., 0] + 40) & (head[..., 1] > 90) & (head[..., 1] < 170)][:, :3]; to = np.median(g, 0); fr = np.median(back.reshape(-1, 3), 0); print('his head', to, 'his strip', fr)
T = 40; H = round(T * PX); half = H // 2; L = round(150 * PX) # one length of the pattern: 150 units; the hose is painted 40 high and laid as thick as one wants
b = Image.fromarray(np.clip(back + (to - fr), 0, 255).astype('uint8')).resize((L, half), Image.LANCZOS); b = np.asarray(b).astype(float); under = np.roll(b[::-1], L // 2 + 23, 1); skin = np.vstack([b, under])
# (his own marks come in from both edges; the light falls on the middle of the upper half, and the edges turn away)
v = (np.arange(skin.shape[0]) + .5) / skin.shape[0]; light = 1 + .20 * np.exp(-((v - .34) / .15) ** 2) - .42 * np.clip((np.abs(v - .46) - .27) / .27, 0, 1) ** 1.5; skin = np.clip(skin * light[:, None, None], 0, 255)
# (no outline in it: the painter draws that, one smooth line, or it breaks in the bends)
pieces['skin'] = (Image.fromarray(skin.astype('uint8')).convert('RGBA'), {})
# THE COLLAR
C = json.load(open(os.path.join(A, 'w6to10/props/collar.json')))['_atlas']['frames']['collar-closed']; c = Image.open(os.path.join(A, 'w6to10/props/collar.webp')).convert('RGBA').crop((C['x'], C['y'], C['x'] + C['w'], C['y'] + C['h'])); q = 58 * PX / c.width; c = c.resize((round(c.width * q), round(c.height * q)), Image.LANCZOS); a = np.asarray(c).copy(); mid = round(c.height * .47); far, near = a.copy(), a.copy(); far[mid:, :, 3] = 0
# (the near half is the lower rim: from the ring's inner edge down)
hh, ww = a.shape[:2]; yy, xx = np.mgrid[0:hh, 0:ww]; inner = ((xx - ww / 2) / (ww * .36)) ** 2 + ((yy - hh * .36) / (hh * .27)) ** 2 < 1; near[(yy < mid) & ~((np.abs(xx - ww / 2) > ww * .36))] = 0; near[inner] = 0; far[near[..., 3] > 0] = 0
pieces['far'] = (Image.fromarray(far), {}); pieces['near'] = (Image.fromarray(near), {})
W = 700; x = y = row = 0; sheet = Image.new('RGBA', (W, 900)); out = {}
for n, (im, more) in sorted(pieces.items(), key=lambda p: -p[1][0].height):
    if x + im.width + 3 > W: x = 0; y += row + 3; row = 0
    sheet.paste(im, (x, y)); out[n] = {'x': x, 'y': y, 'w': im.width, 'h': im.height, **more}; x += im.width + 3; row = max(row, im.height)
sheet = sheet.crop((0, 0, W, y + row)); p = os.path.join(A, 'enemies/knot.webp'); sheet.save(p, quality=88, method=6); print(sheet.size, os.path.getsize(p))
open(os.path.join(R, 'src/game/knotSheet.ts'), 'w').write('/** Generated by reference/art/w1-knot/make.py: never hand-edit. The Knot\'s faces, his skin (one length of it) and his collar, KNOT_PX sheet px for one unit; (ax, ay): where his neck comes in */\nexport interface KnotPiece { x: number; y: number; w: number; h: number; ax?: number; ay?: number }\nexport const KNOT_PX = %s;\nexport const KNOT_SHEET = %s as const satisfies Record<string, KnotPiece>;\n' % (PX, json.dumps(out).replace('"', '')))
b = Image.new('RGB', sheet.size, '#bfe0b0'); b.paste(sheet, (0, 0), sheet); b.save('/tmp/claude-0/s/632033719436/scratchpad/snake/sheet.png')
