"""THE SMALL SHADOW AT THE END OF 8-1, and its feather, from Dot's own paint (ENG-W5T): she sits, her wings up, her wings out, as a shadow that still has her shape, her tail and a breath of her light; her long
   beak is a short one here, for nobody says who it is. The feather is the pale one of her own flight. No picture is bought.
   python3 tools/art/w8/smallbird.py <out file>
   Four cells of 144 x 120 px for 72 x 60 world px, facing right; the foot of the bird is at (72, 112), the feather lies about (72, 60)."""
import re, sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
CW, CH, FX, FY = 144, 120, 72, 112
D = Image.open('src/assets/characters/dot-atlas.webp').convert('RGBA'); P = Image.open('src/assets/characters/dot-perch-atlas.webp').convert('RGBA'); R = Image.open('src/assets/props/dot-props.webp').convert('RGBA')
def cut(im, x, y, w, h): return im.crop((x, y, x + w, y + h))
def shade(im, root, tip):
    """`root`: the two ends of the beak's root; `tip`: where the short beak ends. All of the beak beyond it goes"""
    k = 4; m = Image.new('L', (im.width * k, im.height * k), 255); d = ImageDraw.Draw(m); rx = max(root[0][0], root[1][0]); d.rectangle([0, 0, rx * k, im.height * k], fill=0)
    d.polygon([(rx * k + k, root[0][1] * k), (tip[0] * k, tip[1] * k), (rx * k + k, root[1][1] * k)], fill=255); m = np.array(m.resize(im.size, Image.LANCZOS)) / 255
    a = np.array(im).astype(float); l = (a[..., :3] @ [0.3, 0.59, 0.11]) / 255; ink, light = np.array([20, 16, 40.]), np.array([74, 62, 120.]); t = np.clip(l * 0.9, 0, 1)[..., None] ** 1.3
    al = np.clip((a[..., 3] / 255 - 0.25) * 1.8, 0, 1) * m; return Image.fromarray(np.dstack([ink * (1 - t) + light * t, al * 255]).astype('uint8')).transpose(Image.FLIP_LEFT_RIGHT)
def put(sheet, i, im, k, foot):
    w, h = round(im.width * k), round(im.height * k); im = im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'); c = Image.new('RGBA', (CW, CH)); c.alpha_composite(im, (FX - round(foot[0] * k), FY - round(foot[1] * k)))
    # the last of the light is behind it: a thin warm rim, strongest above, and a breath of glow
    a = c.getchannel('A'); wide = np.array(a.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(0.8))) / 255; soft = np.array(a.filter(ImageFilter.GaussianBlur(9))) / 255; up = np.clip(1.25 - np.arange(CH)[:, None] / CH * 0.8, 0.45, 1)
    al = np.clip(np.maximum(wide * up * 0.95, soft * 0.3), 0, 1); rim = Image.fromarray(np.dstack([np.full((CH, CW, 3), (255, 206, 140.)), al * 255]).astype('uint8')); rim.alpha_composite(c); sheet.alpha_composite(rim, (i * CW, 0))
if __name__ == '__main__':
    s = Image.new('RGBA', (CW * 4, CH))
    sit = cut(P, 266, 208, 253, 196); put(s, 0, shade(sit, [(74, 26), (74, 48)], (46, 30)), 0.52, (253 - 147, 193))
    up = cut(D, 366, 0, 130, 106); put(s, 1, shade(up, [(38, 27), (38, 40)], (22, 31)), 0.9, (130 - 80, 99))
    out = cut(D, 0, 122, 121, 103); put(s, 2, shade(out, [(35, 24), (35, 37)], (19, 28)), 0.9, (121 - 76, 95))
    f = cut(R, 836, 529, 215, 212).rotate(-38, Image.BICUBIC, expand=True); f = f.crop(f.getchannel('A').getbbox()); k = 96 / f.width; f = f.convert('RGBa').resize((96, round(f.height * k)), Image.LANCZOS).convert('RGBA'); s.alpha_composite(f, (3 * CW + 72 - 48, 60 - f.height // 2))
    s.save(sys.argv[1], quality=90, method=6); print(s.size)
