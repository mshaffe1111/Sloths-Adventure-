"""python3 tools/menus/mapsheet.py <maps> <out.jpg> [412x785]   ten maps on one sheet, and under them the same at a third of the size (what is told apart there is told apart at arm's length)"""
import sys
from PIL import Image
d, out = sys.argv[1:3]; s = sys.argv[3] if len(sys.argv) > 3 else '412x785'; I = [Image.open(f'{d}/{s}-{w}.png').convert('RGB') for w in range(1, 11)]; w, h = I[0].size; n = 5; k = .62 if w < h else .45
W, H = int(w * k), int(h * k); t = (w // 3, h // 3); cols = 10 if w < h else 5; S = Image.new('RGB', (n * (W + 6), 2 * (H + 6) + -(-10 // cols) * (t[1] + 6)), '#1c1c1c')
for i, im in enumerate(I): S.paste(im.resize((W, H), Image.LANCZOS), (i % n * (W + 6), i // n * (H + 6))); S.paste(im.resize(t, Image.LANCZOS), (i % cols * (t[0] + 6), 2 * (H + 6) + i // cols * (t[1] + 6)))
S.save(out, quality=86)
