"""THE HERON'S HEAD, MEASURED (ENG-W6HERD): the top line of its two pictures on the neighbours' sheet, px by px, written to src/game/heronTop.ts, where the floor on its
head follows it (neighbours.ts heronTop). Run it whenever the sheet changes (a painted head, too): neighbours.test.ts is red until then.
   python3 tools/art/neighbours/headTop.py [--check]
"""
import hashlib, os, re, sys
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
SHEET, DATA, OUT = (os.path.join(ROOT, p) for p in ('src/assets/w6/neighbours.webp', 'src/game/neighboursAtlasData.ts', 'src/game/heronTop.ts'))
data, im, STEP = open(DATA).read(), Image.open(SHEET).convert('RGBA').split()[3], 2
def top(name):
    x, y, w, h, gw, ax, ay = (float(v) for v in re.search(rf"'{name}': {{x: ([\d.]+), y: ([\d.]+), w: ([\d.]+), h: ([\d.]+), gw: ([\d.]+), ax: ([\d.]+), ay: ([\d.]+)", data).groups())
    k, pts = gw / w, []
    for dx in range(-int(ax), int(gw - ax) + 1, STEP):
        c = int((dx + ax) / k)
        ys = [r for r in range(int(h)) if 0 <= c < w and im.getpixel((int(x) + c, int(y) + r)) > 128]
        if ys: pts.append((dx, round(ys[0] * k - ay, 1)))
    return pts
rows = {n: top(f'heron-{n}') for n in ('calm', 'wide')}
text = f"""/** THE TOP LINE OF THE HERON'S HEAD, measured off the sheet by tools/art/neighbours/headTop.py (ENG-W6HERD), never by hand. From the middle of its floor, looking left as it is painted:
 *  `x0` the first px of paint (the bill's tip), then one number every `step` px: how far the paint's top lies under the crown (px). `sheet`: the picture it was measured on */
export const HERON_TOP = {{
  sheet: '{hashlib.sha256(open(SHEET, 'rb').read()).hexdigest()[:16]}', step: {STEP},
""" + ''.join(f"  {n}: {{ x0: {p[0][0]}, y: [{', '.join(f'{v:g}' for _, v in p)}] }},\n" for n, p in rows.items()) + "} as const;\n"
if '--check' in sys.argv:
    same = os.path.exists(OUT) and open(OUT).read() == text
    print('heronTop.ts is the sheet\'s' if same else 'heronTop.ts is NOT what the sheet shows: run this without --check'); sys.exit(0 if same else 1)
open(OUT, 'w').write(text); print(text)
