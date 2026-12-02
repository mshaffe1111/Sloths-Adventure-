"""ART-W3CAP (R-165.636): the caps at GAME size beside Pokey (idle frame, 89.1 world px, as tools/art/hfw3/stills.py) over a stand-in of
3-1's dark water, laid as w3-shelf-hops lays its shelves (85 across, 70 down), in a phone frame UPRIGHT (440 x 952 world px) and SIDEWAYS (952 x 440), drawn at 2 still px a world px (a phone's 2x).
A MOCK-UP (scratch, said so on each still): the cave is World 3's far backdrop darkened, the dark is a flat shade with a light round Pokey
as 3-1's dark draws it; the caps are drawn over the dark (their glow is painted). The water band is a stand-in, not the engine's.
    python3 -I tools/art/hfw3cap/stills.py <cut dir> <out dir>
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
C, OUT = sys.argv[1], sys.argv[2]
GROUND = os.environ.get('GROUND')   # ART-W3CAP-c: a floor strip png for the surface below
ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None   # ART-W3CAP-b: shoot only these stills
os.makedirs(OUT, exist_ok=True)
D, P = 2, 89.1
picks = json.load(open(os.path.join(C, 'picks.json')))
hero = Image.open('src/assets/hero/hero-standard.webp').convert('RGBA').crop((674, 478, 674 + 127, 478 + 209))
hk = P * D / 200; pk = hero.resize((round(hero.width * hk), round(hero.height * hk)), Image.LANCZOS); PAX, PAY = 57 * hk, 205 * hk


def piece(n):
    p = picks[n]; im = Image.open(os.path.join(C, p['file'])).convert('RGBA'); k = D / p['cpu']
    g = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    st = None
    if 'stalk' in p:   # ART-W3CAP-b: the cap's stalk piece, drawn under it (its top row on the cap box's bottom), stretched to the water
        si = Image.open(os.path.join(C, p['stalk']['file'])).convert('RGBA'); st = (si.resize((round(si.width * k), round(si.height * k)), Image.LANCZOS), round(p['stalk']['dx'] * k), [round(v * k) for v in p['stalk'].get('slices', [si.height, 0, 0])])
    return g, [v * k for v in p['walk']], st


def still(names, w, h, out, label):
    if ONLY and out.split('.')[0] not in ONLY: return
    W, H = w * D, h * D
    im = Image.open('src/assets/backdrops/w3cavern-far.webp').convert('RGBA')
    k = max(H / im.height, W / im.width); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x0 = (im.width - W) // 2; S = im.crop((x0, im.height - H, x0 + W, im.height))
    S = ImageEnhance.Brightness(S).enhance(0.55)
    wl = H - 95 * D   # the water line
    dr = ImageDraw.Draw(S)
    if GROUND:   # ART-W3CAP-c: the surface below is ground (the kit's mossy floor strip), not water
        fl = Image.open(GROUND).convert('RGBA'); fl = fl.resize((round(fl.width * (H - wl) / fl.height * 1.0), H - wl + 10 * D), Image.LANCZOS)
        for xx in range(0, W, fl.width): S.alpha_composite(fl, (xx, wl - 10 * D))
        FLOOR = fl
    else: dr.rectangle([0, wl, W, H], fill=(8, 22, 26, 255))
    for i, y in enumerate(range(wl + 6, H if not GROUND else wl, 14 * D)):
        for x in range((i * 37) % 90, W, 90 * D): dr.line([x, y, x + 30 * D, y], fill=(40, 90, 95, 255), width=2)
    gap = 85 * D   # w3-shelf-hops' gap (gapPx 80-89) and drop (dy 60-80): each cap 85 across and 70 down from the last
    caps = [piece(n) for n in names]
    tw = sum(c[0].width for c in caps) + gap * (len(caps) - 1); x = (W - tw) // 2
    placed = []
    low = wl - 30 * D   # ART-W3CAP-b: every cap now stands on its stalk, the last one 30 px over the water
    for i, (g, wk, st) in enumerate(caps):
        y = round(low - g.height - (len(caps) - 1 - i) * 70 * D); placed.append((g, x, y, wk, st)); x += g.width + gap
    # the dark: shade the scene, a light round Pokey (on the second-to-last cap)
    g, gx, gy, wk, _ = placed[-2]
    fx, fy = gx + wk[1] + (wk[2] - wk[1]) * 0.6, gy + wk[0]
    shade = Image.new('L', (W, H), 175); ImageDraw.Draw(shade).ellipse([fx - 120 * D, fy - 150 * D, fx + 120 * D, fy + 90 * D], fill=40)
    shade = shade.filter(ImageFilter.GaussianBlur(40 * D))
    S = Image.composite(Image.new('RGBA', (W, H), (0, 0, 0, 255)), S, shade)
    for g, gx_, gy_, _, st in placed:
        if st:   # the stalk from the cap box's bottom into the water (its foot 6 world px under the water line, hidden by the water redrawn)
            # (a drop shorter than the stalk: drawn at 1x, its foot cut by the water; longer: stretched to reach it, never squashed)
            si, dx, (hh, th, fh) = st; L = max(4, wl + 6 * D - (gy_ + g.height)); y0 = gy_ + g.height
            if th and L > hh + fh:   # ART-W3CAP-c: 3-slice, as the kit draws it: head, the tile repeated to fill, the foot on the surface
                S.alpha_composite(si.crop((0, 0, si.width, hh)), (gx_ + dx, y0)); y = y0 + hh; tile = si.crop((0, hh, si.width, hh + th))
                while y < y0 + L - fh: S.alpha_composite(tile.crop((0, 0, si.width, min(th, y0 + L - fh - y))), (gx_ + dx, y)); y += th
                S.alpha_composite(si.crop((0, hh + th, si.width, hh + th + fh)), (gx_ + dx, y0 + L - fh))
            else:   # a short drop: head + foot (no tile; they meet at the shaft tone) squashed together to the drop
                hf = Image.new('RGBA', (si.width, hh + fh)); hf.alpha_composite(si.crop((0, 0, si.width, hh))); hf.alpha_composite(si.crop((0, hh + th, si.width, hh + th + fh)), (0, hh))
                S.alpha_composite(hf.resize((si.width, L), Image.LANCZOS), (gx_ + dx, y0))
        S.alpha_composite(g, (gx_, gy_))
    # the water's top band redrawn over the stalks' feet (they grow FROM the water)
    if not GROUND: wt = Image.new('RGBA', (W, 6 * D), (8, 22, 26, 235)); S.alpha_composite(wt, (0, wl))
    else:   # the floor's grassy top redrawn over the feet (they grow FROM the floor)
        for xx in range(0, W, fl.width): S.alpha_composite(fl.crop((0, 0, fl.width, 14 * D)), (xx, wl - 10 * D))
    S.alpha_composite(pk, (round(fx - PAX), round(fy - PAY)))
    ImageDraw.Draw(S).text((8, 8), f'MOCK-UP (scratch, not the engine): {label}', fill=(255, 255, 255, 200))
    S.convert('RGB').save(os.path.join(OUT, out), quality=90)
    print(out, S.size)


if GROUND:
    still(['capS', 'capM', 'capW'], 952, 440, 'stalks-ground-sideways.jpg', 'stalks grow to GROUND below (a cave floor): capS, capM, capW, each stalk head + tile x n + foot')
    still(['capM', 'capW'], 440, 952, 'stalks-ground-upright.jpg', 'stalks to ground, upright: capM (Pokey on it), capW')
    sys.exit(0)
still(['capS', 'capS', 'capS', 'capM'], 952, 440, 'hops-normal-sideways.jpg', "3-1 hops on Normal: a, b, c = capS (130), d = capM (192); Pokey on c")
still(['capS', 'capM', 'capM', 'capW'], 952, 440, 'hops-easy-sideways.jpg', "3-1 hops on Easy: a = capS, b, c = capM (184-188), d = capW (238-248); Pokey on c")
still(['capS', 'capM'], 440, 952, 'hops-normal-upright.jpg', 'Normal upright: c = capS (Pokey on it), d = capM')
still(['capM', 'capW'], 440, 952, 'hops-easy-upright.jpg', 'Easy upright: c = capM (Pokey on it), d = capW')
