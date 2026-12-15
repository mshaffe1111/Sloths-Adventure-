"""Dot tangled in 4-5's net: 3 frames composed from Dot's PAINTED frames (src/assets/characters/dot-atlas.webp: flinch, yelp) and
World 4's PAINTED rope (hf44 rope-taut + rope-frayed, wet like the net set), so she is the same bird and the strands are the net's own
rope. A loose torn strand crosses her near wing and loops a foot; she wriggles (tug, squawk, tug): comic, never hurt-looking.
Frames are at the atlas's own density (her flying frame is ~130 px wide here), so the engine draws them at her flying scale; each frame
is FW x FH with her body centre at (CX, CY), beak to the left (f -1, as the atlas). Built at 2x, downscaled.
Run: python3 reference/art/hf45/dot45.py <out dir>."""
import sys, os, math
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
B = 2                                   # build scale
FW, FH = 176, 150                       # frame size (atlas px)
CX, CY = 86, 74                         # her body centre in the frame
STRAND = 9 * B                          # strand thickness: ~2.5 world at her 0.6 flying scale, thinner than a net cord (a torn fibre)
WET = 0.80

atlas = Image.open('src/assets/characters/dot-atlas.webp').convert('RGBA')
FR = {'flinch': (123, 122, 127, 97), 'yelp': (322, 227, 112, 85)}
rope = Image.open('reference/art/hf44/cut/rope-taut.webp').convert('RGBA')
fray = Image.open('reference/art/hf44/cut/rope-frayed.webp').convert('RGBA')


def wet(im, k=WET):
    r, g, b, a = im.split()
    rgb = ImageEnhance.Brightness(Image.merge('RGB', (r, g, b))).enhance(k)
    rgb = ImageEnhance.Color(rgb).enhance(0.9)
    return Image.merge('RGBA', (*rgb.split(), a))


def bird(name, rot, dx=0, dy=0):
    x, y, w, h = FR[name]
    im = atlas.crop((x, y, x + w, y + h)).resize((w * B, h * B), Image.LANCZOS)
    im = im.rotate(rot, Image.BICUBIC, expand=True)
    c = Image.new('RGBA', (FW * B, FH * B))
    c.alpha_composite(im, ((CX + dx) * B - im.width // 2, (CY + dy) * B - im.height // 2))
    return c


def strip(length):
    """a strand `length` long (build px): the painted rope squeezed thin, its last part the frayed end, both ends tapered"""
    n = max(1, round(length / (rope.width * STRAND / rope.height)))
    body = Image.new('RGBA', (rope.width * n, rope.height))
    for i in range(n):
        body.paste(rope, (i * rope.width, 0))
    endw = int(fray.width * STRAND / fray.height * 1.15)
    body = body.resize((max(4, length - endw), STRAND), Image.LANCZOS)
    tip = fray.crop((fray.width * 0.42, 0, fray.width, fray.height)).resize((endw, int(STRAND * 1.15)), Image.LANCZOS)
    s = Image.new('RGBA', (body.width + tip.width, tip.height))
    s.alpha_composite(body, (0, (tip.height - STRAND) // 2))
    s.alpha_composite(tip, (body.width - 2, 0))
    a = np.asarray(s.split()[3]).astype(np.float32)
    xs = np.arange(s.width)
    taper = np.clip(xs / (STRAND * 1.2), 0.35, 1.0)                 # the near end thins (pulled out of the net)
    a *= taper[None, :]
    s.putalpha(Image.fromarray(a.astype(np.uint8)))
    return wet(s)


def bez(p0, p1, p2, n=48):
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 2 * np.array(p0) + 2 * (1 - t) * t * np.array(p1) + t ** 2 * np.array(p2)


def lay(path, front):
    """the strand along `path` (frame px), split into front (over her) and back (behind her) by `front(i, n)`; returns (back, front)"""
    pts = path * B
    seg = np.hypot(*np.diff(pts, axis=0).T)
    L = int(seg.sum()) + 8
    s = strip(L)
    back = Image.new('RGBA', (FW * B, FH * B))
    fr = Image.new('RGBA', (FW * B, FH * B))
    pos = 0.0
    for i in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        d = seg[i]
        piece = s.crop((int(pos), 0, min(s.width, int(pos + d) + 3), s.height))
        pos += d
        if piece.width < 2:
            continue
        ang = math.degrees(math.atan2(-(y1 - y0), x1 - x0))
        r = piece.rotate(ang, Image.BICUBIC, expand=True)
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        (fr if front(i, len(pts) - 1) else back).alpha_composite(r, (int(mx - r.width / 2), int(my - r.height / 2)))
    return back, fr


def shade(strand, under):
    """the strand's shadow on her feathers: its alpha blurred, offset down-right, only where she is"""
    a = strand.split()[3].filter(ImageFilter.GaussianBlur(2.2 * B))
    a = Image.fromarray((np.asarray(a).astype(np.float32) * 0.42).astype(np.uint8))
    sh = Image.new('RGBA', strand.size, (20, 18, 16, 0))
    sh.putalpha(a)
    off = Image.new('RGBA', strand.size)
    off.alpha_composite(sh, (int(1.5 * B), int(2.5 * B)))
    mask = Image.fromarray(np.minimum(np.asarray(off.split()[3]), np.asarray(under.split()[3])))
    off.putalpha(mask)
    return off


def frame(name, rot, dx, dy, wing, foot):
    """wing / foot: bezier control points (frame px), each from its hidden end (behind her) to its frayed tip; the wing strand crosses
    the near wing at its middle (the wing is what is caught), the foot strand goes over one foot and hangs below"""
    b = bird(name, rot, dx, dy)
    wb, wf = lay(bez(*wing), lambda i, n: i > n * 0.42)              # from behind her body, out over the near wing, its tip above
    fb, ff = lay(bez(*foot), lambda i, n: i > n * 0.38)              # from behind her tail, over the foot, its tip hanging
    out = Image.new('RGBA', (FW * B, FH * B))
    out.alpha_composite(wb)
    out.alpha_composite(fb)
    out.alpha_composite(b)
    out.alpha_composite(shade(wf, b))
    out.alpha_composite(shade(ff, b))
    out.alpha_composite(wf)
    out.alpha_composite(ff)
    return out.resize((FW, FH), Image.LANCZOS)


def W(dx, dy, lean):
    return ((118 + dx, 100 + dy), (140 + dx + lean, 54 + dy), (130 + dx + 2 * lean, 10 + dy))


def Ft(dx, dy, swing):
    return ((114 + dx, 108 + dy), (86 + dx, 112 + dy), (60 + dx + swing, 142 + dy))


F = [
    # 1: tug (eyes squeezed, wings up, leaning back from the strand)
    frame('flinch', -7, 2, 0, wing=W(2, 0, 4), foot=Ft(2, 0, 6)),
    # 2: squawk (beak open, the strand taut over the wing)
    frame('yelp', 3, -2, 4, wing=W(-4, 4, 0), foot=Ft(-2, 4, 0)),
    # 3: tug the other way (leaning forward)
    frame('flinch', 6, -3, -2, wing=W(-2, -2, -4), foot=Ft(-3, -2, -6)),
]
for i, f in enumerate(F, 1):
    f.save(os.path.join(OUT, f'dot-tangled-{i}.webp'), lossless=True)

# the check: the three frames at 4x on the net's own colour, and at her in-game size (0.6 x her flying scale) over the taut net tile
chk = Image.new('RGB', (FW * 4 * 3 + 40, FH * 4 + 300), (70, 82, 78))
for i, f in enumerate(F):
    big = f.resize((FW * 4, FH * 4), Image.LANCZOS)
    chk.paste(big, (10 + i * (FW * 4 + 10), 10), big)
net = Image.open('reference/art/hf45/cut/net-taut.webp').convert('RGBA')
small_k = 36 / 130 * 2                                                # her flying frame ~130 atlas px = 36 world; the net file is 2x world
for i, f in enumerate(F):
    tile = net.crop((0, 0, 240, 240)).copy()
    sm = f.resize((int(FW * small_k), int(FH * small_k)), Image.LANCZOS)
    tile.alpha_composite(sm, (120 - sm.width // 2, 120 - sm.height // 2))
    chk.paste(Image.new('RGB', (240, 240), (190, 200, 196)), (10 + i * 260, FH * 4 + 40))
    bg = Image.new('RGBA', (240, 240), (190, 200, 196, 255))
    bg.alpha_composite(tile)
    chk.paste(bg.convert('RGB'), (10 + i * 260, FH * 4 + 40))
chk.save(os.path.join(OUT, 'check-dot45.jpg'), quality=88)
print('ok', [f.size for f in F])
