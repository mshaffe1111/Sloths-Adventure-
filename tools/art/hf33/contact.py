"""ART-33: the giant's first-takes contact sheet for the lead, at PHONE size beside Pokey (MOCK-UP: a scratch layout, not the engine).
Each take is keyed from its grey, scaled so the animal stands 5x Pokey (445 world px; Pokey 89.1), and set on a dark grotto floor in
an upright phone frame (390x844 css px at 2x) with Pokey standing under its belly, the way beat 7 shows it; a sideways frame (844x390)
shows the whole animal. Camera: ENG-33B's upright framing is not set yet, so the sheet assumes the giant's height fills ~62% of the
upright screen (its legs and belly in view, the back at the top) and the whole animal at ~80% of the sideways height.
    python3 -I tools/art/hf33/contact.py <out.jpg> <take.png>[:label] ...
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd

GREY = np.array([128, 128, 128], np.float32)
R = __file__.rsplit('/tools/', 1)[0]


def keyed(path):
    im = np.asarray(Image.open(path).convert('RGB'), np.float32)
    a = np.clip((np.sqrt(((im - GREY) ** 2).sum(-1)) - 18) / 24, 0, 1)
    lab, n = nd.label(a > 0.08)
    if n:
        a = a * (lab == 1 + int(np.argmax(nd.sum(a > 0.08, lab, range(1, n + 1)))))
    out = Image.fromarray(np.dstack([im, a * 255]).astype(np.uint8))
    return out.crop(out.getbbox())


def pokey():
    h = Image.open(R + '/src/assets/hero/hero-standard.webp').convert('RGBA').crop((0, 690, 120, 920))
    return h.crop(h.getbbox())


def frame(g, pk, W, H, fill, under):
    """one phone screen: dark grotto, floor line at 86%, the giant scaled to `fill` of the screen height, Pokey 1/5 of it"""
    sc = Image.new('RGBA', (W, H), (14, 18, 24, 255))
    d = ImageDraw.Draw(sc)
    fy = int(H * 0.86)
    d.rectangle((0, fy, W, H), fill=(46, 34, 26, 255)); d.line((0, fy, W, fy), fill=(90, 70, 52, 255), width=3)
    gh = int(H * fill); gw = int(g.width * gh / g.height)
    gi = g.resize((gw, gh), Image.LANCZOS)
    ph = gh // 5; pi = pk.resize((int(pk.width * ph / pk.height), ph), Image.LANCZOS)
    gx = (W - gw) // 2 if not under else int(W * 0.5 - gw * 0.42)
    sc.alpha_composite(gi, (gx, fy - gh))
    sc.alpha_composite(pi, (W // 2 - pi.width // 2 if under else gx - pi.width - 10, fy - ph))
    return sc


def main():
    out, takes = sys.argv[1], sys.argv[2:]
    pk = pokey()
    cols = []
    font = ImageFont.load_default()
    for t in takes:
        path, _, label = t.partition(':')
        g = keyed(path)
        up = frame(g, pk, 780, 1688, 0.62, True)      # upright 390x844 at 2x: under its belly (beat 7)
        side = frame(g, pk, 1688, 780, 0.80, False)  # sideways 844x390 at 2x: the whole animal, Pokey beside it
        col = Image.new('RGB', (1688 + 780 + 30, 1688 + 50), (40, 40, 40))
        col.paste(up.convert('RGB'), (0, 50)); col.paste(side.convert('RGB'), (810, 50))
        ImageDraw.Draw(col).text((10, 12), f'{label or path.rsplit("/", 1)[-1]}  (MOCK-UP; upright 390x844 left, sideways 844x390 right; Pokey = 1/5 of its height)',
                                 fill=(230, 230, 230), font=font)
        cols.append(col)
    sheet = Image.new('RGB', (cols[0].width, sum(c.height for c in cols)), (40, 40, 40))
    y = 0
    for c in cols:
        sheet.paste(c, (0, y)); y += c.height
    sheet = sheet.resize((sheet.width // 2, sheet.height // 2), Image.LANCZOS)  # back to 1x css px: phone size on a screen
    sheet.save(out, quality=86)
    print('wrote', out, sheet.size)


main()
