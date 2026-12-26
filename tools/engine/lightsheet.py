# A phone-size contact sheet of lightshoot.mjs's stills: python3 tools/engine/lightsheet.py <dir> <out prefix> <name glob>
import glob, os, sys
from PIL import Image, ImageDraw
d, out, pat = sys.argv[1:4]
for shape, size, cols in (('upright', (390, 844), 6), ('sideways', (844, 390), 2)):
    fs = sorted(glob.glob(f'{d}/{pat}-{shape}.png'))
    if not fs: continue
    w, h = size; rows = (len(fs) + cols - 1) // cols
    s = Image.new('RGB', (w * min(cols, len(fs)) , (h + 18) * rows), (10, 10, 10))
    for i, f in enumerate(fs):
        x, y = (i % cols) * w, (i // cols) * (h + 18)
        s.paste(Image.open(f).convert('RGB').resize(size, Image.LANCZOS), (x, y + 18))
        ImageDraw.Draw(s).text((x + 4, y + 3), os.path.basename(f)[:-4], fill='white')
    s.save(f'{out}-{shape}.jpg', quality=88)
