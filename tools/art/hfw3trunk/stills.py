"""ART-W3CAP-c (R-165.663): the trunk top at GAME size beside Pokey (idle, 89.1 world px) on a 3-1 tower storey: a mossy shelf (World
3's kit moss strip, the shelf a storey stands on), the trunk top on it at the climb's x, and World 3's kit trunk (w3#trunk, drawn ~40 wide
as the engine tiles it) going on DOWN under the shelf to the storey below. BEFORE (the dark tower: far cave darkened, a light round
Pokey) and AFTER the glowworm sky (the far cave lit teal, glowworm dots), upright (440 x 952) and sideways (952 x 440), 2 px a world px.
Each still also shows the SAME storey with no trunk top (the flush stump Matt missed) on the left, for the before/after of the piece.
A MOCK-UP (scratch, said so on each still), not the engine.
    python3 -I tools/art/hfw3trunk/stills.py <cut dir> <piece> <kits/w3.webp> <out dir>
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
C, NAME, KIT, OUT = sys.argv[1:5]
os.makedirs(OUT, exist_ok=True)
D, P = 2, 89.1
pk_ = json.load(open(os.path.join(C, 'picks.json')))[NAME]
top = Image.open(os.path.join(C, pk_['file'])).convert('RGBA'); k = D / pk_['cpu']
top = top.resize((round(top.width * k), round(top.height * k)), Image.LANCZOS); TFY, TCX = pk_['floor_y'] * k, pk_['cx'] * k
kit = Image.open(KIT).convert('RGBA')
trunk = kit.crop((714, 0, 946, 420)); tw = 40 * D; trunk = trunk.resize((tw, round(trunk.height * tw / trunk.width)), Image.LANCZOS)
moss = kit.crop((0, 1105, 585, 1229)); moss = moss.crop(moss.getbbox()); mh = 36 * D; moss = moss.resize((round(moss.width * mh / moss.height), mh), Image.LANCZOS)
hero = Image.open('src/assets/hero/hero-standard.webp').convert('RGBA').crop((674, 478, 674 + 127, 478 + 209))
hk = P * D / 200; hero = hero.resize((round(hero.width * hk), round(hero.height * hk)), Image.LANCZOS); PAX, PAY = 57 * hk, 205 * hk


def scene(w, h, lit, out, label):
    W, H = w * D, h * D
    bg = Image.open('src/assets/backdrops/w3cavern-far.webp').convert('RGBA')
    s = max(H / bg.height, W / bg.width); bg = bg.resize((round(bg.width * s), round(bg.height * s)), Image.LANCZOS)
    x0 = (bg.width - W) // 2; S = bg.crop((x0, bg.height - H, x0 + W, bg.height))
    S = ImageEnhance.Brightness(S).enhance(0.75 if lit else 0.5)
    if lit:   # the glowworm sky: teal tint and glowworm dots overhead
        S = Image.blend(S, Image.new('RGBA', (W, H), (20, 70, 80, 255)), 0.18); d = ImageDraw.Draw(S); rng = np.random.default_rng(7)
        for _ in range(int(W * H / 9000)):
            x, y = rng.integers(0, W), rng.integers(0, int(H * 0.45)); r = rng.uniform(1, 2.6) * D / 2
            d.ellipse([x - r, y - r, x + r, y + r], fill=(150, 255, 235, 230))
    fy = round(H * (0.52 if h > w else 0.58))   # the storey's floor top
    lower = H - 30 * D                           # the storey below
    for xx in range(-moss.width // 3, W, moss.width): S.alpha_composite(moss, (xx, fy - 10 * D)); S.alpha_composite(moss, (xx, lower - 10 * D))
    xs = [W * 0.27, W * 0.70] if w > h else [W * 0.27, W * 0.73]
    for i, cx in enumerate(xs):
        # the climb trunk: from under this floor down to the storey below (the engine tiles it ~40 wide)
        y = fy + mh - 12 * D
        while y < lower:
            S.alpha_composite(trunk.crop((0, 0, tw, min(trunk.height, lower - y))), (round(cx - tw / 2), y)); y += trunk.height - 4
        if i == 0:   # BEFORE the piece: the trunk's top flush with the floor (a stump in the dark)
            S.alpha_composite(trunk.crop((0, 0, tw, 14 * D)), (round(cx - tw / 2), fy - 10 * D))
        else:        # the trunk top piece, its floor line on the floor top, its centre on the climb
            S.alpha_composite(top, (round(cx - TCX), round(fy - TFY)))
    # the dark: shade round a light at Pokey (beside the trunk top), as 3-1's dark draws it
    px_, py_ = xs[1] - 70 * D, fy
    if not lit:
        shade = Image.new('L', (W, H), 185); ImageDraw.Draw(shade).ellipse([px_ - 150 * D, py_ - 170 * D, px_ + 150 * D, py_ + 120 * D], fill=30)
        shade = shade.filter(ImageFilter.GaussianBlur(45 * D)); S = Image.composite(Image.new('RGBA', (W, H), (0, 0, 0, 255)), S, shade)
    S.alpha_composite(hero, (round(px_ - PAX), round(py_ - PAY)))
    d = ImageDraw.Draw(S); d.text((8, 8), f'MOCK-UP (scratch, not the engine): {label}', fill=(255, 255, 255, 210))
    d.text((round(xs[0] - 60 * D), fy + 40 * D), 'today: flush top', fill=(255, 255, 255, 160)); d.text((round(xs[1] + 30 * D), fy + 40 * D), 'with the trunk top', fill=(255, 255, 255, 160))
    S.convert('RGB').save(os.path.join(OUT, out), quality=90); print(out, S.size)


for lit in (False, True):
    t = 'under the glowworm sky' if lit else 'the dark tower, before the glowworm sky'
    scene(952, 440, lit, f'trunktop-{"sky" if lit else "dark"}-sideways.jpg', f'{NAME}: {t} (left: today, a flush top; right: the trunk top), Pokey beside it')
    scene(440, 952, lit, f'trunktop-{"sky" if lit else "dark"}-upright.jpg', f'{NAME}: {t}, upright')
