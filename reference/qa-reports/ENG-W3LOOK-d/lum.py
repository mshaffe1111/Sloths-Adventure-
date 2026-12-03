import sys, json
from PIL import Image
def lum(f, box=None):
    im = Image.open(f).convert('L'); w, h = im.size
    if box is None: box = (0, h // 3, w, h)
    c = im.crop(box); px = list(c.getdata()); return sum(px) / len(px) / 255
p1, p2 = sys.argv[1], sys.argv[2]
for o in ['upright', 'sideways']:
    for sh in ['c-pulled-2s', 'd-held-3.5s']:
        a = lum(f'{p1}/{sh}-normal-{o}.jpg'); b = lum(f'{p2}/{sh}-normal-{o}.jpg')
        print(f'{sh} {o}: lower 2/3 mean luma pass1 {a:.4f} pass2 {b:.4f} ratio {b/a:.3f}')
# footings: each standable footing's top strip (world -> screen, dpr 2), pass 2 held vs pass 2 a-lip his own footing (lit by his own glow)
rows = json.load(open(f'{p2}/shots.json'))
for r in rows:
    if 'shot' not in r or not any(k in r['shot'] for k in ['d-held', 'f-shelf', 'g-shelf', 'a-lip']): continue
    vx, vy, vw, vh = r['view']; k = 2 * r['zoom']
    im = f"{p2}/{r['shot']}.jpg"; W, H = Image.open(im).size; out = []
    for (x, y, w) in r['foot']:
        x0 = max(0, (x - vx) * k); x1 = min(W, (x + w - vx) * k); y0 = (y - vy) * k; y1 = y0 + 14 * k
        if x1 - x0 < 20 or y0 < 0 or y1 > H: continue
        out.append((round(lum(im, (int(x0), int(y0), int(x1), int(y1))), 3), x, y))
    out.sort()
    print(r['shot'], 'footings (luma, x, y) dimmest 4:', out[:4], 'n', len(out))
