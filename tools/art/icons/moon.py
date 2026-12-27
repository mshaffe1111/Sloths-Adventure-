"""the moon among the painted icons ($0): the warm one of World 8's own picture (src/assets/w8/moon.webp), its disc alone, with the dark rim the other icons have. For 8-8's line on the map.
     python3 tools/art/icons/moon.py   -> src/assets/icons/moon.webp"""
from PIL import Image, ImageDraw, ImageEnhance
s = Image.open('src/assets/w8/moon.webp').convert('RGBA'); cx, cy, r = 678, 224, 77; K = 8; N = 64 * K
d = s.crop((cx - r, cy - r, cx + r, cy + r)).resize((N - 8 * K, N - 8 * K), Image.LANCZOS); b = Image.new('RGBA', d.size, (244, 226, 160, 255)); b.alpha_composite(d); b = ImageEnhance.Contrast(ImageEnhance.Brightness(b.convert('RGB')).enhance(1.08)).enhance(1.15)
o = Image.new('RGBA', (N, N)); g = ImageDraw.Draw(o); g.ellipse((K, K, N - K, N - K), fill=(58, 36, 20, 255)); m = Image.new('L', b.size, 0); ImageDraw.Draw(m).ellipse((0, 0, b.width - 1, b.height - 1), fill=255); o.paste(b, (4 * K, 4 * K), m)
o.resize((64, 64), Image.LANCZOS).save('src/assets/icons/moon.webp', quality=90, method=6)
