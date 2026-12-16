"""Contact sheets for spec-789a (the lead, 12-15): python sheet789.py <out dir> <spec.json> -> sheet-gen.jpg, sheet-edit.jpg, and their
base64 text (for bringing back by cat). One row per item, its takes left to right, each labelled."""
import base64, json, os, sys
from PIL import Image, ImageDraw
OUT, SPEC = sys.argv[1], json.load(open(sys.argv[2]))
H = 170
for kind, pick in (('gen', lambda it: 'src' not in it), ('edit', lambda it: 'src' in it)):
    items = [it for it in SPEC['items'] if pick(it)]
    rows = []
    for it in items:
        ims = []
        for s in it['seeds']:
            p = os.path.join(OUT, f"{it['name']}-s{s}.png")
            if os.path.exists(p):
                im = Image.open(p).convert('RGB'); im.thumbnail((10000, H)); ims.append((f"{it['name']}-s{s}", im))
        rows.append(ims)
    W = max((sum(im.width + 6 for _, im in r) for r in rows if r), default=100)
    S = Image.new('RGB', (W, len(rows) * (H + 16)), (40, 40, 40)); d = ImageDraw.Draw(S)
    for i, r in enumerate(rows):
        x = 0
        for name, im in r:
            S.paste(im, (x, i * (H + 16) + 16)); d.text((x + 3, i * (H + 16) + 2), name, fill=(255, 255, 0)); x += im.width + 6
    f = os.path.join(OUT, f'sheet-{kind}.jpg'); S.save(f, quality=68)
    open(f + '.b64', 'w').write(base64.b64encode(open(f, 'rb').read()).decode())
    print(kind, S.size, os.path.getsize(f))
