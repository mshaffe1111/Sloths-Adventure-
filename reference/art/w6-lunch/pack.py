"""pack.py (ART-W6, 12-31): python3 pack.py <folder of him.py's and things.py's pictures> <tree>   -> src/assets/w6/lunch-him.webp (his faces, himself in the gray, his arms), lunch-noon.webp (all of him at noon and what
stands there) and src/game/lunchPaintData.ts. A picture's place is said in ITS OWN units (him.py: his head 200 wide, its middle 0,0; things.py: the game's px); `q`: pictures to such a unit."""
import sys, os
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import him, things
D, T = sys.argv[1:3]
H = {**{f'head-{f}': him.HEAD for f in ('up', 'aim', 'put', 'glad', 'blink')}, 'body-gray': (-130, 10), 'arm-up': (-166, -80), 'arm-low': (-140, 66)}
N = {'body-noon': (-130, 10), 'hang-0': (-176, -216), 'hang-1': (-176, -216), 'sit': (-142, 10), 'fists': (-108, 104), 'napkin': (-80, 38), **things.BOX}
out = []
for sheet, group, wide, qual in (('him', H, 1640, 84), ('noon', N, 2040, 84)):
    P = []
    for n, box in group.items():
        i = Image.open(f'{D}/{n}.png').convert('RGBA'); q = 2.
        if sheet == 'noon' and n not in things.BOX: q = 1.5; a = i.convert('RGBa').resize((round(i.width * .75), round(i.height * .75)), Image.LANCZOS); i = a.convert('RGBA')
        b = i.getchannel('A').point(lambda v: 255 if v > 5 else 0).getbbox(); P.append((n, i.crop(b), box[0] + b[0] / q, box[1] + b[1] / q, q))
    P.sort(key=lambda p: -p[1].height); x = y = 0; row = 0; at = []; free = []  # (shelves, the tallest first; small ones into what is left over a shelf's lower ones)
    for n, i, u, v, q in P:
        w, h = i.width + 4, i.height + 4; k = next((f for f in sorted(free, key=lambda f: f[2] * f[3]) if f[2] >= w and f[3] >= h), None)
        if k: free.remove(k); at.append((n, i, k[0], k[1], u, v, q)); free += [(k[0] + w, k[1], k[2] - w, h), (k[0], k[1] + h, k[2], k[3] - h)]; continue
        if x + w > wide: free.append((x, y, wide - x, row)); y += row; x = 0; row = 0
        row = max(row, h); at.append((n, i, x, y, u, v, q)); 
        if h < row: free.append((x, y + h, w, row - h))
        x += w
    s = Image.new('RGBA', (wide, y + row)); [s.paste(i, (X + 2, Y + 2)) for n, i, X, Y, *_ in at]; f = f'{T}/src/assets/w6/lunch-{sheet}.webp'; s.save(f, quality=qual, method=6, alpha_quality=90); print(f, s.size, os.path.getsize(f))
    out += [f"  '{n}': {{ s: '{sheet}', x: {X + 2}, y: {Y + 2}, w: {i.width}, h: {i.height}, u: {round(u, 2):g}, v: {round(v, 2):g}, q: {q:g} }}," for n, i, X, Y, u, v, q in at]
names = [l.split("'")[1] for l in out]
open(f'{T}/src/game/lunchPaintData.ts', 'w').write("// made by reference/art/w6-lunch/pack.py (ART-W6): where 6-10's pictures lie on their two sheets; u, v: a picture's corner in its own units, q: pictures to a unit\nexport type LunchPic = " + ' | '.join(f"'{n}'" for n in names) + ";\nexport const LUNCH_PICS: Record<LunchPic, { s: 'him' | 'noon'; x: number; y: number; w: number; h: number; u: number; v: number; q: number }> = {\n" + '\n'.join(out) + '\n};\n')
