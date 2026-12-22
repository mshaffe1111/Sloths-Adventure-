# DIRECT-49B: a contact sheet of stills, each labelled (python3 sheet.py out.png cols "label=path" ...)
import sys
from PIL import Image, ImageDraw
out, cols, items = sys.argv[1], int(sys.argv[2]), [a.split('=', 1) for a in sys.argv[3:]]
ims = [(l, Image.open(p).convert('RGB')) for l, p in items]
w = max(i.width for _, i in ims); h = max(i.height for _, i in ims)
sc = min(1.0, 1800 / (cols * w)); W, H = int(w * sc), int(h * sc)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * W, rows * (H + 28)), 'white'); d = ImageDraw.Draw(sheet)
for k, (l, im) in enumerate(ims):
    x, y = (k % cols) * W, (k // cols) * (H + 28)
    sheet.paste(im.resize((int(im.width * sc), int(im.height * sc))), (x, y + 28)); d.text((x + 4, y + 6), l, fill='black')
sheet.save(out); print(out, sheet.size)
