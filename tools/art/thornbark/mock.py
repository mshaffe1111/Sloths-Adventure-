"""S-1 AS IT WOULD LOOK from our own paint, nothing bought ($0): a paste-up at the fight's sizes, 2 px for each world px, four moments. python3 tools/art/thornbark/mock.py <out.jpg>   (needs origin/art-director)"""
import io, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageOps
Z = 2; O = 'tools/art/thornbark/out/'; X0, X1, FL = 422, 1012, 1010
def ours(n): return Image.open(io.BytesIO(subprocess.run(['git', 'show', f'origin/art-director:reference/art/cut/{n}.png'], capture_output=True).stdout)).convert('RGBA')
def A(p): return Image.open('src/assets/' + p).convert('RGBA')
def size(i, w=None, h=None): r = w / i.width if w else h / i.height; return i.resize((max(1, int(i.width * r)), max(1, int(i.height * r))), Image.LANCZOS)
def tone(i, c, k, light=1.0):
    a = i.split()[3]; g = ImageOps.colorize(ImageOps.grayscale(i.convert('RGB')), (16, 13, 16), tuple(min(255, int(v * 1.5)) for v in c), mid=c).convert('RGB'); o = ImageEnhance.Brightness(Image.blend(i.convert('RGB'), g, k)).enhance(light).convert('RGBA'); o.putalpha(a); return o
bush, col, tangle, mound, hang, row = (ours('w1-' + n) for n in ('bush-hedge-tall', 'thorn-vine-column', 'thorn-tangle-big', 'thorn-mound', 'thorn-hang-b', 'thorn-row'))
def hedge(pale=0.0):
    W, H = 154 * Z, 484 * Z; o = Image.new('RGBA', (W + 120, H + 40), (0, 0, 0, 0)); o.alpha_composite(tone(bush.resize((W, H), Image.LANCZOS), (52, 66, 48), 0.8, 0.62), (50, 30))
    t = tangle.rotate(90, expand=True).resize((int(W * 1.18), int(H * 0.36)), Image.LANCZOS)
    for i in range(3): q = t if i % 2 else ImageOps.mirror(ImageOps.flip(t)); o.alpha_composite(tone(q, (104, 82, 74), 0.45, 1.0), (22, 20 + int(i * H * 0.325)))
    if pale: a = o.split()[3]; o = Image.blend(o, tone(o, (170, 156, 112), 1.0, 1.15), pale); o.putalpha(a)
    return o
def hole(h, wide, high, whole=False):
    m = Image.new('L', h.size, 255); d = ImageDraw.Draw(m); x1 = h.width if whole else 50 + wide * Z; y0 = h.height - 10 - high * Z; d.rectangle((0, y0, x1, h.height), fill=0)
    if not whole:
        for i in range(high * Z // 26 + 1): d.ellipse((x1 - 14, y0 + i * 26 - 4, x1 + 17, y0 + i * 26 + 27), fill=0)
    h = h.copy(); h.putalpha(ImageChops.multiply(h.split()[3], m)); return h
def glow(s, x, y, r, c, k):
    g = Image.new('L', s.size, 0); ImageDraw.Draw(g).ellipse((x - r * 0.6, y - r * 0.6, x + r * 0.6, y + r * 0.6), fill=int(255 * k)); g = g.filter(ImageFilter.GaussianBlur(r * 0.4)); r > 40 and ImageDraw.Draw(g).rectangle((0, FL + 4, s.width, s.height), fill=0); s.alpha_composite(Image.merge('RGBA', [Image.new('L', s.size, v) for v in c] + [g]))
def world(x): return int((x - X0) * Z)
def him(face, limb=None, turn=0.0):
    """him, and his far arm behind him: turn = how far it hangs under level, degrees; 900 x 620, the shoulder at 345, 345"""
    o = Image.new('RGBA', (900, 720), (0, 0, 0, 0))
    if limb:
        a = Image.open(O + limb + '.png'); b = a.split()[3]; a = ImageEnhance.Brightness(a.convert('RGB')).enhance(0.86).convert('RGBA'); a.putalpha(b); p = Image.new('RGBA', (1100, 1100), (0, 0, 0, 0)); p.alpha_composite(a, (550 - 40, 550 - a.height // 2)); p = p.rotate(-turn, resample=Image.BICUBIC); o.alpha_composite(p.crop((550 - 345, 550 - 345, 550 + 550, 550 + 375)), (0, 0))
    o.alpha_composite(Image.open(O + face + ('-armless' if limb else '') + '.png')); return ImageOps.mirror(o)
def scene(kind):
    s = Image.new('RGBA', ((X1 - X0) * Z, 1330), (50, 44, 48, 255)); k = size(A('backdrops/w7dusk-sky.webp'), h=900); s.paste(k.crop((200, 0, 200 + s.width, 900)), (0, 0))
    for n, h in (('far', 1080), ('mid', 1080)): q = size(A(f'backdrops/w7dusk-{n}.webp'), h=h); s.alpha_composite(q.crop((310, 0, 310 + s.width, q.height)), (0, FL - q.height + 40))
    v = Image.new('RGBA', s.size, (30, 20, 40, 70)); s.alpha_composite(v); d = ImageDraw.Draw(s); d.rectangle((0, FL, s.width, s.height), fill=(47, 40, 44, 255)); d.rectangle((0, FL, s.width, FL + 10), fill=(92, 98, 68, 255)); d.rectangle((0, FL + 10, s.width, FL + 14), fill=(28, 23, 26, 255))
    face = {'red': 'asleep', 'way': 'asleep', 'shield': 'awake', 'end': 'content'}[kind]; limb = {'red': None, 'way': ('arm-claws', 31), 'shield': ('arm-claws', 31), 'end': ('paw', 12)}[kind]; h = him(face, *(limb or ())); r = 300 * Z / 520; h = h.resize((int(h.width * r), int(h.height * r)), Image.LANCZOS); hx = world(874) - int((900 - 248) * r); hy = FL - int(600 * r) + 4
    s.alpha_composite(h, (hx, hy)) if hx >= 0 else s.alpha_composite(h.crop((-hx, 0, h.width, h.height)), (0, hy))
    if kind == 'red':
        for e in (196,): glow(s, hx + int((900 - 435) * r), hy + int(150 * r), 26, (255, 60, 40), 0.95)
    root = size(ours('w1-hide-root-arch').crop((172, 0, 345, 180)), h=170 * Z)
    if kind in ('red', 'way'):
        if kind == 'red': glow(s, world(450), FL - 90, 210, (255, 206, 120), 0.75)
        s.alpha_composite(root, (world(X0) - 60 if world(X0) >= 60 else 0, FL - root.height + 12))
        h = hole(hedge(0.0 if kind == 'red' else 0.35), 44, 88) if kind == 'red' else hole(hedge(0.35), 0, 88, True); s.alpha_composite(h, (world(618) - 50, FL - h.height + 10))
        if kind == 'red': b = Image.new('RGBA', s.size, (0, 0, 0, 0)); ImageDraw.Draw(b).rounded_rectangle((world(520), FL - 172, world(666), FL - 6), 26, fill=(255, 70, 46, 120)); s.alpha_composite(b)
        if kind == 'way': glow(s, world(612), FL - 30, 90, (255, 206, 120), 0.45)
    else:
        m = size(tone(mound, (92, 84, 66), 0.35, 0.95), w=(150 if kind == 'shield' else 110) * Z); s.alpha_composite(root, (0, FL - root.height + 12)); m = m if kind == 'shield' else m.resize((m.width, m.height // 2)); s.alpha_composite(m, (0, FL - m.height + 10))
        if kind == 'shield':
            l = tone(hang, (92, 84, 66), 0.3).rotate(90, expand=True).resize(((664 - 500) * Z, 46 * Z), Image.LANCZOS); s.alpha_composite(l, (world(500), FL - 84)); glow(s, world(700), FL - 90, 90, (255, 206, 120), 0.5)
    return s
# Pokey: x, how high his feet stand, which of his frames, which way he looks
P = {'red': (596, 0, 'crouch', 1), 'way': (520, 0, 'run', 1), 'shield': (700, 92, 'hold', -1), 'end': (640, 104, 'stand', 1)}
SH = A('hero/hero-standard.webp'); q = SH.width / 1201
BOX = {'crouch': (815, 1036, 895, 1163), 'run': (1052, 878, 1177, 1027), 'hold': (608, 546, 738, 705), 'stand': (640, 545, 640, 545), 'stand': (528, 376, 622, 536)}
def put_pokey(s, kind):
    x, up, n, way = P[kind]; p = SH.crop(tuple(int(v * q) for v in BOX[n])); p = p.crop(p.getbbox()); k = 72 * Z / (156 * q); p = p.resize((int(p.width * k), int(p.height * k)), Image.LANCZOS); p = p if way > 0 else ImageOps.mirror(p); s.alpha_composite(p, (world(x) - p.width // 2, FL - p.height + 4 - up * Z)); return s
T = [put_pokey(scene(k), k).convert('RGB').resize((590, 665), Image.LANCZOS) for k in ('red', 'way', 'shield', 'end')]; o = Image.new('RGB', (4 * 594, 665)); [o.paste(t, (i * 594, 0)) for i, t in enumerate(T)]; o.save(sys.argv[1], quality=88)
