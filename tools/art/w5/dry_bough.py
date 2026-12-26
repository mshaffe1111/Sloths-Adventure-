"""World 5's CRUMBLING BOUGH (ENG-STEPFOOT, 2026-12-22): src/assets/w5/dry-bough.webp, made from World 1's painted creaking log and its two
broken halves (props-atlas.webp branchCreak, snapL, snapR), the log World 5's boughs are drawn from. A crumbling bough stood exactly like
a solid one; this one tells a child by its shape: no moss, pale dry wood, two clear cracks, one splintered end.
  python3 tools/art/w5/dry_bough.py            writes the sheet and prints its frames (src/game/dryBough.ts FRAMES)
"""
import math
import os
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
SRC = Image.open(os.path.join(ROOT, 'src/assets/proto/props-atlas.webp')).convert('RGBA')
F = {'creak': (981, 1583, 598, 178), 'snapL': (1378, 1364, 285, 209), 'snapR': (1665, 1364, 297, 204)}
# the painting's lightness to dry wood
RAMP = [(0, (34, 24, 22)), (45, (64, 46, 40)), (95, (138, 112, 88)), (135, (186, 158, 124)), (180, (222, 200, 164)), (255, (248, 238, 216))]
INK, GRAIN = (44, 30, 28, 255), (96, 74, 58, 255)


def noise(y, x):
    return math.sin(y * .42 + math.sin(x / 73) * 1.6 + x / 210) * .6 + math.sin(y * .23 + 2.1 - x / 95) * .4


def dry(name, keep=None):
    """the frame with its moss gone (each column's moss, from the top edge down, painted over as plain wood) in the dry ramp"""
    x, y, w, h = F[name]
    a = np.array(SRC.crop((x, y, x + w, y + h))).astype(float)
    H, W = a.shape[:2]
    r, g, b, al = (a[:, :, i] for i in range(4))
    lum = .3 * r + .59 * g + .11 * b
    solid = al >= 128
    top = np.where(solid.any(0), solid.argmax(0), H)
    moss = solid & (lum >= 58) & (((g > r + 3) & (b > r - 6)) | ((g > r) & (g > b + 8) & (g - np.minimum(r, b) > 14)))
    bot = np.full(W, -1)
    for X in range(W):
        last, gap = -1, 0
        for Y in range(top[X] + 3, H):
            if moss[Y, X]:
                last, gap = Y, 0
            else:
                gap += 1
                if gap > 12:
                    break
        if last >= 0:
            bot[X] = last if last - top[X] <= H * .62 else int(top[X] + H * .25)
    lo = np.array([max(bot[max(0, X - 9):X + 10]) for X in range(W)]).astype(float)
    sm = np.array([np.mean(lo[max(0, X - 8):X + 9]) for X in range(W)])
    out = lum.copy()
    for X in range(W):
        if lo[X] < 0:
            continue
        side = 1. if not keep else max(0., min(1., max((keep[0] - X) / 14, (X - keep[1]) / 14)))
        yb = max(sm[X], lo[X]) + 4
        for Y in range(top[X] + 4, min(H - 1, int(yb) + 14)):
            if side <= 0 or al[Y, X] < 200:
                continue
            # (light on top, the bark's own tone by the time the drips end)
            u = min(1, (Y - top[X]) / (H * .5))
            f = side * min(1, (yb + 13 - Y) / 13)
            out[Y, X] = out[Y, X] * (1 - f) + (163 - 80 * u ** 1.25 + 6 * noise(Y, X)) * f
    xs = [p[0] for p in RAMP]
    rgb = [np.interp(out, xs, [p[1][k] for p in RAMP]) for k in range(3)]
    return Image.fromarray(np.stack(rgb + [al], 2).astype('uint8'))


def lines(c, k=4):
    """draw on c at k times its size, so the strokes are smooth"""
    big = Image.new('RGBA', (c.width * k, c.height * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    line = lambda p, col, w: d.line([(x * k, y * k) for x, y in p], fill=col, width=int(w * k), joint='curve')
    poly = lambda p, col: d.polygon([(x * k, y * k) for x, y in p], fill=col)
    return big, line, poly


def bough():
    c = dry('creak', (232, 372))
    big, line, poly = lines(c)
    for x0, y0, l, k in ((40, 78, 120, 3), (95, 104, 96, -2), (395, 76, 40, 2), (150, 134, 70, 2), (60, 128, 40, -1)):
        line([(x0 + l * t / 9, y0 + k * math.sin(t * .8)) for t in range(10)], GRAIN, 1.6)
    # the second crack, in the painted one's hand: a jagged wedge open at the top, two hairs off it
    poly([(446, 45), (460, 47), (453, 65), (463, 83), (455, 101), (463, 121), (457, 146), (451, 122), (446, 102), (452, 85), (443, 66)], INK)
    line([(459, 83), (474, 77), (489, 81), (500, 79)], INK, 2.6)
    line([(449, 101), (434, 108), (420, 106), (410, 110)], INK, 2.6)
    c.alpha_composite(big.resize(c.size, Image.LANCZOS))
    # the splintered end: the painted broken half's, turned level, under the log cut back in a jag
    W, H = c.size
    end = dry('snapL').rotate(-23.5, expand=True, resample=Image.BICUBIC).crop((196, 84, 345, 216))
    end = end.resize((end.width, round(end.height * .9)), Image.LANCZOS)
    cut = W - 88
    m = Image.new('L', (W * 4, H * 4), 0)
    ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in ((0, 0), (cut + 4, 0), (cut - 5, 62), (cut + 6, 92), (cut - 4, 122), (cut + 2, H), (0, H))], fill=255)
    m = m.resize((W, H), Image.LANCZOS)
    log = Image.new('RGBA', (cut + 125, H), (0, 0, 0, 0))
    # (cut by its alpha alone: pasted through the mask its edge mixed with clear black, a hairline down the join)
    r, g, b, al = c.split()
    log.paste(Image.merge('RGBA', (r, g, b, Image.fromarray((np.array(al).astype(float) * np.array(m) / 255).astype('uint8')))), (0, 0))
    out = Image.new('RGBA', log.size, (0, 0, 0, 0))
    out.paste(end, (cut - 25, 45))
    out.alpha_composite(log)
    return out.crop(out.getbbox())


frames = {'bough': bough(), 'snapL': dry('snapL'), 'snapR': dry('snapR')}
if __name__ == '__main__':
    pad = 4
    sheet = Image.new('RGBA', (max(frames['bough'].width, frames['snapL'].width + frames['snapR'].width + pad) + 2 * pad, frames['bough'].height + 209 + 3 * pad), (0, 0, 0, 0))
    at = {'bough': (pad, pad), 'snapL': (pad, 2 * pad + frames['bough'].height), 'snapR': (2 * pad + frames['snapL'].width, 2 * pad + frames['bough'].height)}
    for n, im in frames.items():
        sheet.paste(im, at[n])
        print(f"  {n}: {{ x: {at[n][0]}, y: {at[n][1]}, w: {im.width}, h: {im.height} }},")
    out = os.path.join(ROOT, 'src/assets/w5/dry-bough.webp')
    sheet.save(out, quality=88, method=6)
    print(sheet.size, os.path.getsize(out), 'bytes')
