"""4-5's rope net, composed from World 4's PAINTED rope (hf44: rope-taut, rope-knot; the soldiers' ropes of 4-4), so the net and the
lines are one rope. Built at 4x, downscaled to the file size (2x world). Run: python3 reference/art/hf45/net45.py <out dir>.
taut tile: 512x512 file = 256x256 world, 8 x 8 cells of 32 world (64 file), cords ~6 world thick, a knot at every crossing; the
crossings sit half a cell in from the edges, so the tile repeats with no seam (every cord is a whole number of the rope's own twist)."""
import sys, os, random
import numpy as np
from PIL import Image, ImageEnhance

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
A = 'reference/art/hf44/cut/'
S = 4                     # build scale (x the file)
TILE = 512 * S            # 2048
CELL = 64 * S             # 256
N = TILE // CELL          # 8
CORD_H = 12 * S           # cord thickness at build scale (file 12 px = 6 world)
WET = 0.80                # the net hangs in the cascade's spray: darker than 4-4's dry lines

rope = Image.open(A + 'rope-taut.webp').convert('RGBA')         # 278 x 32, seamless at 278
knot_src = Image.open(A + 'rope-knot.webp').convert('RGBA')     # the stopper knot; its round top is the crossing knot


def wet(im, k=WET):
    r, g, b, a = im.split()
    rgb = Image.merge('RGB', (r, g, b))
    rgb = ImageEnhance.Brightness(rgb).enhance(k)
    rgb = ImageEnhance.Color(rgb).enhance(0.9)
    return Image.merge('RGBA', (*rgb.split(), a))


def strip(length, periods):
    """a seamless cord `length` long: `periods` whole twists of the painted rope, squeezed to the cord's thickness"""
    long = Image.new('RGBA', (rope.width * periods, rope.height))
    for i in range(periods):
        long.paste(rope, (i * rope.width, 0))
    return long.resize((length, CORD_H), Image.LANCZOS)


def knot():
    """the crossing's lashing: two short turns of the same painted rope crossed in an X over the crossing, a little thicker than the cord"""
    seg = Image.new('RGBA', (rope.width, rope.height))
    seg.paste(rope, (0, 0))
    seg = seg.crop((0, 0, rope.height * 2, rope.height))                        # two cord-widths of twist
    t = round(CORD_H * 1.2)
    seg = seg.resize((round(t * 1.9), t), Image.LANCZOS)
    box = round(t * 2.2)
    k = Image.new('RGBA', (box, box), (0, 0, 0, 0))
    for ang in (45, -45):
        r = seg.rotate(ang, expand=True, resample=Image.BICUBIC)
        k.alpha_composite(r, ((box - r.width) // 2, (box - r.height) // 2))
    return k


def roll(im, dx):
    a = np.asarray(im)
    return Image.fromarray(np.roll(a, dx, axis=1), 'RGBA')


def taut_tile(seed=45):
    rnd = random.Random(seed)
    base = strip(TILE, 13)                                       # 13 twists across 256 world: about the soldiers' line's own twist
    t = Image.new('RGBA', (TILE, TILE), (0, 0, 0, 0))
    # vertical cords first (behind), then the level ones, then the knots on top
    for i in range(N):
        v = roll(base, rnd.randrange(TILE)).rotate(90, expand=True)
        x = CELL // 2 + i * CELL - CORD_H // 2
        t.alpha_composite(v, (x, 0))
    for j in range(N):
        h = roll(base, rnd.randrange(TILE))
        y = CELL // 2 + j * CELL - CORD_H // 2
        t.alpha_composite(h, (0, y))
    k0 = knot()
    for i in range(N):
        for j in range(N):
            k = k0 if rnd.random() < 0.5 else k0.transpose(Image.FLIP_TOP_BOTTOM)
            cx, cy = CELL // 2 + i * CELL, CELL // 2 + j * CELL
            t.alpha_composite(k, (cx - k.width // 2, cy - k.height // 2))
    return wet(t)


def down(big, file_w, file_h):
    """downscale x S with the tile wrapped round, so its edges stay seamless"""
    a = np.asarray(big)
    p = 16 * S
    a = np.pad(a, ((p, p), (p, p), (0, 0)), mode='wrap')
    im = Image.fromarray(a, 'RGBA').resize(((big.width + 2 * p) // S, (big.height + 2 * p) // S), Image.LANCZOS)
    return im.crop((p // S, p // S, p // S + file_w, p // S + file_h))


# ---------- the torn net, the slit and the bundle: all cut from the same built tile, so their cords are the net's own ----------
frayed = Image.open(A + 'rope-frayed.webp').convert('RGBA')    # 128 x 36: a cord, its whipping and its brush at the right


def brush():
    """the frayed end alone (the brush at rope-frayed's right), scaled to the net's cord, pointing right"""
    bb = frayed.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    f = frayed.crop(bb)
    f = f.crop((int(f.width * 0.70), 0, f.width, f.height))
    s = CORD_H * 1.8 / f.height
    return wet(f.resize((max(1, round(f.width * s)), max(1, round(f.height * s))), Image.LANCZOS), 0.82)


def stub(length):
    """a broken cord: `length` of the net's cord ending in a frayed brush, pointing right, its root at x 0"""
    c = strip(TILE, 13).crop((0, 0, max(4, length), CORD_H))
    b = brush()
    im = Image.new('RGBA', (c.width + b.width, max(CORD_H, b.height)), (0, 0, 0, 0))
    cy = im.height // 2
    im.alpha_composite(c, (0, cy - CORD_H // 2))
    im.alpha_composite(b, (c.width - b.width // 5, cy - b.height // 2))
    return im, cy


def put_stub(img, x, y, ang, length):
    """a broken cord from the knot at (x, y), `ang` degrees (0 = right, 90 = up, -90 = down; screen y grows down)"""
    st, cy = stub(length)
    pad = Image.new('RGBA', (st.width * 2, st.width * 2), (0, 0, 0, 0))
    pad.alpha_composite(st, (st.width, st.width - cy))
    r = pad.rotate(ang, resample=Image.BICUBIC)
    img.alpha_composite(r, (round(x - r.width / 2), round(y - r.height / 2)))


TILE_BIG = None


def tile_big():
    global TILE_BIG
    if TILE_BIG is None:
        TILE_BIG = taut_tile()
    return TILE_BIG


def patch(cw, ch):
    """cw x ch cells of the built tile, from a cell line (its cords at half cells, as on the net)"""
    t = tile_big()
    big = Image.new('RGBA', (cw * CELL, ch * CELL))
    for x in range(0, cw * CELL, TILE):
        for y in range(0, ch * CELL, TILE):
            big.alpha_composite(t, (x, y))
    return big


def erase(img, box):
    a = np.array(img)
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    a[max(0, y0):max(0, y1), max(0, x0):max(0, x1), 3] = 0
    return Image.fromarray(a, 'RGBA')


KR = round(CORD_H * 1.2 * 2.2) // 2          # the lashing's half size
HALF = CORD_H // 2 + 3


def tear(img, cw, ch, gone_h, gone_v, rnd):
    """take away level segments gone_h {(i, j): from crossing (i, j) to (i+1, j)} and upright ones gone_v {(i, j): (i, j) to (i, j+1)};
    a crossing whose four segments are all gone goes too; every kept crossing beside a gone segment keeps a frayed stub of it"""
    cx = lambda i: CELL // 2 + i * CELL
    for (i, j) in gone_h:
        img = erase(img, (cx(i) + KR - 2, cx(j) - HALF, cx(i + 1) - KR + 2, cx(j) + HALF))
    for (i, j) in gone_v:
        img = erase(img, (cx(i) - HALF, cx(j) + KR - 2, cx(i) + HALF, cx(j + 1) - KR + 2))
    alive = {}
    for i in range(cw):
        for j in range(ch):
            segs = [(i, j) in gone_h, (i - 1, j) in gone_h, (i, j) in gone_v, (i, j - 1) in gone_v]
            n_in = sum(1 for ok in [i < cw - 1, i > 0, j < ch - 1, j > 0] if ok)
            if all(segs[k] for k, ok in enumerate([i < cw - 1, i > 0, j < ch - 1, j > 0]) if ok) and n_in == 4:
                img = erase(img, (cx(i) - KR, cx(j) - KR, cx(i) + KR, cx(j) + KR)); alive[(i, j)] = False
            else:
                alive[(i, j)] = True
    gap = CELL - 2 * KR
    for (i, j) in gone_h:
        if alive.get((i, j)):
            put_stub(img, cx(i) + KR * 0.6, cx(j), -rnd.uniform(8, 35), int(gap * rnd.uniform(0.15, 0.45)))
        if alive.get((i + 1, j)):
            put_stub(img, cx(i + 1) - KR * 0.6, cx(j), 180 + rnd.uniform(8, 35), int(gap * rnd.uniform(0.15, 0.45)))
    for (i, j) in gone_v:
        if alive.get((i, j)):
            put_stub(img, cx(i), cx(j) + KR * 0.6, -90 + rnd.uniform(-12, 12), int(gap * rnd.uniform(0.25, 0.55)))
        if alive.get((i, j + 1)):
            put_stub(img, cx(i), cx(j + 1) - KR * 0.6, 90 + rnd.uniform(-25, 25), int(gap * rnd.uniform(0.08, 0.25)))
    return img


def hole(cells, opening_world, seed):
    """a torn hole about `opening_world` across in a cells x cells patch"""
    rnd = random.Random(seed)
    img = patch(cells, cells)
    c = cells * CELL / 2
    R = opening_world * 2 * S / 2            # world -> build px
    rr = lambda a: R * (1 + 0.18 * np.sin(3 * a + seed) + 0.10 * np.sin(5 * a + 2 * seed))
    def inside(x, y):
        a = np.arctan2(y - c, x - c)
        return np.hypot(x - c, y - c) < rr(a)
    cx = lambda i: CELL // 2 + i * CELL
    gone_h = {(i, j) for i in range(cells - 1) for j in range(cells) if inside((cx(i) + cx(i + 1)) / 2, cx(j))}
    gone_v = {(i, j) for i in range(cells) for j in range(cells - 1) if inside(cx(i), (cx(j) + cx(j + 1)) / 2)}
    return tear(img, cells, cells, gone_h, gone_v, rnd)


def slit_closed(seed=7):
    """4 cells wide x 5 tall: the level cords cut down the middle line (between the 2nd and 3rd upright cords), rows 1-3"""
    rnd = random.Random(seed)
    img = patch(4, 5)
    gone_h = {(1, j) for j in (1, 2, 3)}
    img = tear(img, 4, 5, gone_h, set(), rnd)
    return img


def slit_held(closed, pull_world=30):
    """the slit held open: the cords either side pulled apart, most at its middle, none at the patch's edges (so it meets the net)"""
    a = np.asarray(closed).astype(np.float32)
    H, W = a.shape[:2]
    c = W / 2; Wh = W / 2
    A = pull_world * 2 * S
    ys = np.arange(H)[:, None].astype(np.float32); xs = np.arange(W)[None, :].astype(np.float32)
    s = np.sin(np.pi * np.clip((ys - CELL * 0.5) / (H - CELL), 0, 1))       # 0 on the top and bottom cords, 1 at the middle
    v = xs - c
    k = 1 - A * s / Wh
    sx = np.where(np.abs(v) <= A * s, np.nan, c + np.sign(v) * (np.abs(v) - A * s) / np.maximum(k, 1e-3))
    sx = np.broadcast_to(sx, (H, W)); sy = np.broadcast_to(ys, (H, W))
    valid = ~np.isnan(sx)
    x0 = np.clip(np.floor(np.nan_to_num(sx)).astype(int), 0, W - 2); fx = np.nan_to_num(sx) - x0
    y0 = sy.astype(int)
    out = a[y0, x0] * (1 - fx)[..., None] + a[y0, x0 + 1] * fx[..., None]
    out[~valid] = 0
    return Image.fromarray(out.astype(np.uint8), 'RGBA')


def bundle():
    """the net tied up: rolled into a sagging bundle 220 x 90 world (file 440 x 180), two lashings round it, its knot on top"""
    from PIL import ImageFilter
    W, H = 440 * S, 110 * S
    xx = np.arange(W)[None, :] / (W - 1)
    yy = np.arange(H)[:, None] / (H - 1)
    sag = (0.10 * H * np.sin(np.pi * xx)).astype(np.float32)
    # the roll's shape: a capsule that sags in the middle, rounded at both ends
    end = np.clip(np.minimum(xx, 1 - xx) * W / (H * 0.5), 0, 1)
    half = 0.5 * H * (0.80 + 0.20 * np.sqrt(end))
    ty = np.arange(H + int(0.12 * H))[:, None].astype(np.float32)
    cyl = (ty - (H / 2 + sag)) / half                    # -1 top .. 1 bottom of the roll at each x
    inside = (np.abs(cyl) <= 1) & (end > 0.02)
    Ht = ty.shape[0]
    # body: dark wet rope, round-shaded
    shade = np.clip(0.45 + 0.65 * np.sqrt(np.clip(1 - cyl ** 2, 0, 1)), 0, 1)
    body = np.zeros((Ht, W, 4), np.float32)
    body[..., 0] = 58 * shade; body[..., 1] = 44 * shade; body[..., 2] = 32 * shade
    body[..., 3] = inside * 255
    # mesh wrapped round it: the net squeezed hard (its turns seen edge on), two turns offset by half a cell
    mesh = patch(8, 8).resize((W, Ht), Image.LANCZOS)
    m = np.asarray(mesh).astype(np.float32)
    m2 = np.roll(m, CELL // 2, axis=1) * 0.75
    for layer in (m2, m):
        al = layer[..., 3:4] / 255 * inside[..., None]
        body[..., :3] = body[..., :3] * (1 - al) + layer[..., :3] * shade[..., None] * al
    img = Image.fromarray(np.clip(body, 0, 255).astype(np.uint8), 'RGBA')
    edge = img.getchannel('A').filter(ImageFilter.GaussianBlur(1.5 * S))
    img.putalpha(edge)
    out = Image.new('RGBA', (W, 180 * S), (0, 0, 0, 0))
    oy = 180 * S - Ht - 2 * S
    out.alpha_composite(img, (0, oy))
    band = strip(TILE, 13).crop((0, 0, int(H * 1.2), CORD_H)).rotate(90, expand=True)
    band = band.resize((int(CORD_H * 1.5), band.height), Image.LANCZOS)
    for fx in (0.28, 0.72):
        bx = int(W * fx); sy = int(0.10 * H * np.sin(np.pi * fx))
        out.alpha_composite(band, (bx - band.width // 2, oy + sy - int(0.06 * H)))
    kn = knot()                                           # the net's own lashing, big: the knot Dot picks, ~24 world
    s2 = 24 * 2 * S / kn.width
    kn = kn.resize((int(kn.width * s2), int(kn.height * s2)), Image.LANCZOS)
    out.alpha_composite(kn, (W // 2 - kn.width // 2, max(0, oy + int(0.10 * H) + int(0.12 * H) - kn.height)))
    return wet(out, 1.0)


def plain_down(big, w, h):
    return big.resize((w, h), Image.LANCZOS)


if __name__ == '__main__':
    tile = down(taut_tile(), 512, 512)
    tile.save(os.path.join(OUT, 'net-taut.webp'), quality=92)
    # a 2 x 2 repeat to judge the seams
    rep = Image.new('RGBA', (1024, 1024))
    for i in range(2):
        for j in range(2):
            rep.paste(tile, (i * 512, j * 512))
    rep.save(os.path.join(OUT, 'net-taut-2x2.png'))
    print('net-taut', tile.size)
    for cells, op in ((4, 80), (5, 120), (6, 160)):
        h = plain_down(hole(cells, op, op), cells * 64, cells * 64)
        h.save(os.path.join(OUT, f'net-hole-{op}.webp'), quality=92); print(f'net-hole-{op}', h.size)
    sc = slit_closed()
    plain_down(sc, 256, 320).save(os.path.join(OUT, 'net-slit-closed.webp'), quality=92)
    plain_down(slit_held(sc), 256, 320).save(os.path.join(OUT, 'net-slit-held.webp'), quality=92)
    b = plain_down(bundle(), 440, 180); b.save(os.path.join(OUT, 'net-bundle.webp'), quality=92); print('net-bundle', b.size)
