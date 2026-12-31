"""small.py (ART-W6, 12-31): the Marsh Reaver where the story, the map and the cards show him: python3 small.py <pictures of him.py and things.py> <tree>  -> src/assets/w6/reaver-small.webp, and the numbers for reaverSmall.ts.
stands (whole, his spear beside him: among the ten), peeps (before 6-10: his head out of the water, rings round it), after (in his one chair, his lunch before him), face."""
import sys, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import him, things
D, T = sys.argv[1:3]
AT = {'body-noon': (-130, 10), 'arm-up': (-166, -80), 'napkin': (-80, 38), 'sit': (-142, 10), 'fists': (-108, 104), **{k: v[:2] for k, v in things.BOX.items()}}
class Pic:
    """a picture w x h (units), its 0,0 at (ox, oy), k px to a unit"""
    def __init__(s, x, y, w, h, k): s.x, s.y, s.k = x, y, k; s.im = Image.new('RGBa', (round(w * k), round(h * k)))
    def put(s, n, x=0, y=0, k=1., im=None, at=None):
        i = im or Image.open(f'{D}/{n}.png').convert('RGBA'); u, v = at or AT.get(n, him.HEAD[:2]); q = s.k * k / 2; i = i.convert('RGBa').resize((max(1, round(i.width * q)), max(1, round(i.height * q))), Image.LANCZOS); l = Image.new('RGBa', s.im.size); l.paste(i, (round((x + u * k - s.x) * s.k), round((y + v * k - s.y) * s.k))); a = np.asarray(s.im).astype(np.float32); b = np.asarray(l).astype(np.float32); s.im = Image.fromarray((b + a * (1 - b[..., 3:] / 255)).round().clip(0, 255).astype(np.uint8), 'RGBa')
    def out(s): return s.im.convert('RGBA')
def stands():
    p = Pic(-180, -210, 420, 754, .62); sp = Image.open(f'{D}/spear.png'); p.put('spear', him.X, -196, 1.); p.put('body-noon'); p.put('arm-up'); p.put('napkin'); p.put('head-calm'); return p, (0, 526)
def peeps():
    k = 2.; w, h = 400, 190; p = Pic(-w / 2, -96, w, h, k); p.put('head-watch'); a = np.asarray(p.out()).astype(np.float32); y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]].astype(np.float32); x = x / k - w / 2; y = y / k - 96
    # (the water stands at his whiskers: a soft bent line, his chin a shade under it; three rings going out)
    line = 36 + 3 * np.cos(x / 100 * math.pi / 2) + 1.2 * np.sin(x * .11); under = np.clip((y - line) / 1.6, 0, 1); a[..., :3] = a[..., :3] * (1 - under[..., None] * .62) + np.array((104, 146, 118.)) * under[..., None] * .62; a[..., 3] *= 1 - under * (.45 + .55 * np.clip((y - line) / 30, 0, 1))
    out = a / 255
    def over(m, c): m = np.clip(m, 0, 1)[..., None]; A = m + out[..., 3:] * (1 - m); out[..., :3] = np.where(A > 1e-4, (np.array(c) / 255 * m + out[..., :3] * out[..., 3:] * (1 - m)) / np.maximum(A, 1e-4), out[..., :3]); out[..., 3:] = A
    for j, (rx, ry, al, wd) in enumerate(((112, 17, .95, 2.6), (148, 25, .7, 2.2), (186, 34, .42, 1.8))):
        q = np.hypot(x / rx, (y - 38) / ry); d = np.abs(q - 1) * (rx * ry) / np.maximum(np.hypot(x / rx * ry, (y - 38) / ry * rx), 1e-3); front = np.where(y > 38 - (4 if j == 0 else 0), 1, .55 if j else 0) * (np.abs(x) > 95 if j == 0 else 1) if False else np.where((y < 38) & (np.abs(x) < 97), 0, 1); over(np.clip(1.4 - np.abs(d - 1.4) / wd * 1.4, 0, 1) * al * .55 * front, (44, 74, 62)); over(np.clip(1.4 - d / wd * 1.4, 0, 1) * al * front, (240, 250, 240))
    p.im = Image.fromarray((out * 255).round().clip(0, 255).astype(np.uint8), 'RGBA').convert('RGBa'); return p, (0, 38)
def after():
    """as in lunchArt.ts drawTable, drawReaver (he sits), drawFists"""
    p = Pic(-150, -196, 300, 232, 2.); jf = Image.open(T + '/src/assets/w6/friends69.webp').convert('RGBA'); import json; q = json.load(open(T + '/src/game/friends69.json'))['jackfruit0']; jf = jf.crop((q[0], q[1], q[0] + q[2], q[1] + q[3])); C, V = 28, .52
    p.put('chair', C, -149, 1.22); s = Pic(-150, -196, 300, 232, 2.); s.put('sit', C, -106, V); a = np.asarray(s.out()).copy(); a[int((196 - 36) * 2):, :, 3] = 0; b = np.asarray(p.im).astype(np.float32); c = np.asarray(Image.fromarray(a, 'RGBA').convert('RGBa')).astype(np.float32); p.im = Image.fromarray((c + b * (1 - c[..., 3:] / 255)).round().clip(0, 255).astype(np.uint8), 'RGBa')
    p.put('napkin', C, -106, V); p.put('head-calm', C, -106, V); p.put('table', 10, -46); p.put('raft', 8, -5); p.put('plate', -56, -47); w = 104 * 2; p.put('jack', 0, 0, 1., jf.resize((w, 128 * 2), Image.LANCZOS), (-74 - 52, -106 - 64)); p.put('fists', C, -151, V); return p, (0, 32)
def face(): p = Pic(-122, -84, 244, 168, 1.3); p.put('head-calm'); return p, (0, 0)
P = {}; x = 0; H = 0
for n, f in (('stands', stands), ('peeps', peeps), ('after', after), ('face', face)):
    p, (fx, fy) = f(); i = p.out(); b = i.getchannel('A').point(lambda v: 255 if v > 5 else 0).getbbox(); i = i.crop(b); P[n] = (i, x, round((fx - p.x) * p.k - b[0]), round((fy - p.y) * p.k - b[1]), p.k); x += i.width + 4; H = max(H, i.height)
s = Image.new('RGBA', (x, H)); [s.paste(i, (X, 0)) for i, X, *_ in P.values()]; f = f'{T}/src/assets/w6/reaver-small.webp'; s.save(f, quality=86, method=6, alpha_quality=92); print(s.size, os.path.getsize(f))
for n, (i, X, fx, fy, k) in P.items(): print(f"  {n}: {{ x: {X}, y: 0, w: {i.width}, h: {i.height}, footX: {fx}, footY: {fy} }},  // {k} px to a unit")
b = Image.new('RGB', s.size, (92, 120, 100)); b.paste(s, (0, 0), s); b.save(f'{D}/small.png')
