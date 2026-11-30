"""ART-W3CAP (R-165.636): the caps at GAME size beside Pokey (idle frame, 89.1 world px, as tools/art/hfw3/stills.py) over a stand-in of
3-1's dark water, in a phone frame UPRIGHT (440 x 952 world px) and SIDEWAYS (952 x 440), drawn at 2 still px a world px (a phone's 2x).
A MOCK-UP (scratch, said so on each still): the cave is World 3's far backdrop darkened, the dark is a flat shade with a light round Pokey
as 3-1's dark draws it; the caps are drawn over the dark (their glow is painted). The water band is a stand-in, not the engine's.
    python3 -I tools/art/hfw3cap/stills.py <cut dir> <out dir>
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
C, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
D, P = 2, 89.1
picks = json.load(open(os.path.join(C, 'picks.json')))
hero = Image.open('src/assets/hero/hero-standard.webp').convert('RGBA').crop((674, 478, 674 + 127, 478 + 209))
hk = P * D / 200; pk = hero.resize((round(hero.width * hk), round(hero.height * hk)), Image.LANCZOS); PAX, PAY = 57 * hk, 205 * hk


def piece(n):
    p = picks[n]; im = Image.open(os.path.join(C, p['file'])).convert('RGBA'); k = D / p['cpu']
    return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS), [v * k for v in p['walk']]


def still(names, w, h, out, label):
    W, H = w * D, h * D
    im = Image.open('src/assets/backdrops/w3cavern-far.webp').convert('RGBA')
    k = max(H / im.height, W / im.width); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x0 = (im.width - W) // 2; S = im.crop((x0, im.height - H, x0 + W, im.height))
    S = ImageEnhance.Brightness(S).enhance(0.55)
    wl = H - 95 * D   # the water line
    dr = ImageDraw.Draw(S)
    dr.rectangle([0, wl, W, H], fill=(8, 22, 26, 255))
    for i, y in enumerate(range(wl + 6, H, 14 * D)):
        for x in range((i * 37) % 90, W, 90 * D): dr.line([x, y, x + 30 * D, y], fill=(40, 90, 95, 255), width=2)
    gap = 70 * D   # the gap between caps (a hop)
    caps = [piece(n) for n in names]
    tw = sum(g.width for g, _ in caps) + gap * (len(caps) - 1); x = (W - tw) // 2
    placed = []
    for (g, wk), lift in zip(caps, (70, 95, 60)):
        y = round(wl - lift * D - wk[0]); placed.append((g, x, y, wk)); x += g.width + gap
    # the dark: shade the scene, a light round Pokey (on the middle cap)
    g, gx, gy, wk = placed[len(placed) // 2]
    fx, fy = gx + (wk[1] + wk[2]) / 2, gy + wk[0]
    shade = Image.new('L', (W, H), 175); ImageDraw.Draw(shade).ellipse([fx - 120 * D, fy - 150 * D, fx + 120 * D, fy + 90 * D], fill=40)
    shade = shade.filter(ImageFilter.GaussianBlur(40 * D))
    S = Image.composite(Image.new('RGBA', (W, H), (0, 0, 0, 255)), S, shade)
    for g, gx_, gy_, _ in placed:
        S.alpha_composite(g, (gx_, gy_))
        # the water over the stalk's foot (semi-clear: it sinks in)
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(ov).rectangle([gx_, wl, gx_ + g.width, H], fill=(8, 22, 26, 150)); S.alpha_composite(ov)
    S.alpha_composite(pk, (round(fx - PAX), round(fy - PAY)))
    ImageDraw.Draw(S).text((8, 8), f'MOCK-UP (scratch, not the engine): {label}', fill=(255, 255, 255, 200))
    S.convert('RGB').save(os.path.join(OUT, out), quality=90)
    print(out, S.size)


names = [n for n in ('capS', 'capM', 'capW') if n in picks]
order = [names[0], names[2], names[1]] if len(names) == 3 else names   # small, wide (Pokey on it), medium
still(order, 440, 952, 'caps-upright.jpg', 'capS, capW (Pokey on it), capM over dark water, upright')
still(order, 952, 440, 'caps-sideways.jpg', 'capS, capW (Pokey on it), capM over dark water, sideways')
