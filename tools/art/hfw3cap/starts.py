"""ART-W3CAP (R-165.636): start paste-ups for 3-1's glowing fungus caps (img2img sources for Qwen-Image-Edit-2511).
A domed teal cap with a flat-ish top (the footing), a soft glow rim, a pale stalk running off the bottom edge, on flat grey 128.
python3 tools/art/hfw3cap/starts.py -> reference/art/hfw3cap/starts/cap{S,M,W}.png"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
OUT = Path(__file__).resolve().parents[3] / 'reference/art/hfw3cap/starts'
OUT.mkdir(parents=True, exist_ok=True)
# name: (canvas w, h, cap width, cap height, stalk width)
CAPS = {'capS': (512, 768, 330, 120, 70), 'capM': (768, 768, 520, 150, 95), 'capW': (1024, 768, 780, 170, 120)}
for name, (W, H, cw, ch, sw) in CAPS.items():
    im = Image.new('RGB', (W, H), (128, 128, 128))
    cx, top = W // 2, int(H * 0.22)
    glow = Image.new('L', (W, H), 0)
    gd = ImageDraw.Draw(glow)
    gd.ellipse([cx - cw // 2 - 30, top - 30, cx + cw // 2 + 30, top + ch + 40], fill=150)
    glow = glow.filter(ImageFilter.GaussianBlur(28))
    im = Image.composite(Image.new('RGB', (W, H), (120, 200, 190)), im, glow)
    d = ImageDraw.Draw(im)
    # stalk: pale, slightly flared, off the bottom edge, darker toward the water
    for y in range(top + ch // 2, H):
        t = (y - top) / (H - top)
        half = sw // 2 + int(10 * t)
        c = (int(190 - 120 * t), int(225 - 130 * t), int(210 - 110 * t))
        d.line([cx - half, y, cx + half, y], fill=c)
    # cap: a low dome, flat-ish top, underside gills
    d.ellipse([cx - cw // 2, top + ch // 2, cx + cw // 2, top + ch + ch // 3], fill=(40, 110, 110))   # gills shadow
    d.chord([cx - cw // 2, top, cx + cw // 2, top + ch * 2], 180, 360, fill=(70, 190, 185))
    d.chord([cx - cw // 2 + 20, top + 8, cx + cw // 2 - 20, top + ch], 180, 360, fill=(130, 230, 215))
    for k in range(-3, 4):   # spots
        x = cx + k * cw // 8
        d.ellipse([x - 8, top + ch // 2 - 6, x + 8, top + ch // 2 + 6], fill=(200, 255, 240))
    im.save(OUT / f'{name}.png')
    print(name, im.size)
