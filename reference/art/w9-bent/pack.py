"""9-7's pictures into one sheet: python3 pack.py <folder of trees.py, mount.py, smoke.py, day.py> <folder of ../w9-coat/cats.py: who sleeps here is 9-6's family> <repo or tree>   -> src/assets/w9/w9-bent.webp, src/game/bentPaintData.ts. 2.25 dots a px of the world"""
import sys, json, os; from PIL import Image
f, cats, repo = sys.argv[1:4]; D = 2.25; k = D / 3; P = []; A = json.load(open(f + '/at.json'))
def add(n, i, ax, ay): P.append((n, i.resize((max(1, round(i.width * k)), max(1, round(i.height * k))), Image.LANCZOS), ax, ay))
for n, (ox, oy, w, h) in A.items():
    if n.startswith('sm-'): P.append((n, Image.open(f'{f}/{n}.png'), ox, oy)); continue  # (smoke.py: already in the sheet's own dots)
    if n.startswith('day-'): i = Image.open(f'{f}/{n}.png'); P.append((n, i, i.width / 2 / D, 0 if n == 'day-slab' else i.height / 2 / D)); continue  # (day.py: 1.7 dots a px; bentPaint.ts paintDay draws it so much larger)
    i = Image.open(f'{f}/tr-{n}.png'); b = i.getchannel('A').point(lambda v: 255 if v > 5 else 0).getbbox(); b = (0, b[1], i.width, b[3]) if n in ('slim', 'old', 'crook') else b; add(n, i.crop(b), ox - b[0] / 3, oy - b[1] / 3)
C = json.load(open(cats + '/at.json'))
for n in ('asleep', 'ball'): add(n, Image.open(f'{cats}/body-{n}.png'), C[n][0] / 3, C[n][1] / 3)
for n, (ax, ay, _, _) in json.load(open(cats + '/long.json')).items(): add(n, Image.open(f'{cats}/{n}.png'), ax, ay)   # (long.py: at full length)
i = Image.open(f'{cats}/head-hood.png'); b = i.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox(); add('head', i.crop(b), (174 - b[0]) / 3, (198 - b[1]) / 3)
HALF = ('bank0', 'bank1', 'sm-light', 'sm-mist0', 'sm-mist1', 'lump')   # (soft or far things: half the dots, bentPaint.ts draws them twice as large)
P = [(n, i.resize((round(i.width / 2), round(i.height / 2)), Image.LANCZOS), ax / 2, ay / 2) if n in HALF else (n, i, ax, ay) for n, i, ax, ay in P]
P.sort(key=lambda q: -q[1].height); W = 2040; at = {}; sky = [[0, 0, W]]   # (each where it lies highest over what is packed already: x, how low there, how wide)
def lay(w, h):
    best = None
    for i in range(len(sky)):
        x = sky[i][0]; y = 0; q = w; k = i
        if x + w > W: break
        while q > 0: y = max(y, sky[k][1]); q -= sky[k][2]; k += 1
        if best is None or y < best[0]: best = (y, x)
    y, x = best; out = []
    for a, b, c in sky:
        if a + c <= x or a >= x + w: out.append([a, b, c]); continue
        if a < x: out.append([a, b, x - a])
        if a + c > x + w: out.append([x + w, b, a + c - x - w])
    out.append([x, y + h, w]); sky[:] = sorted(out); return x, y
for n, i, ax, ay in P: assert n not in at; x, y = lay(min(W, i.width + 4), i.height + 4); at[n] = (x, y, i.width, i.height, ax, ay)
y, h = 0, max(q[1] for q in sky)
S = Image.new('RGBA', (W, y + h)); [S.paste(i, at[n][:2]) for n, i, _, _ in P]; S.save(repo + '/src/assets/w9/w9-bent.webp', quality=90, method=6)
rows = '\n'.join(f"  '{n}': [{a}, {b}, {c}, {d}, {ax:.2f}, {ay:.2f}]," for n, (a, b, c, d, ax, ay) in sorted(at.items()))
open(repo + '/src/game/bentPaintData.ts', 'w').write(f"/** made by reference/art/w9-bent/pack.py; never by hand: each picture's place in w9-bent.webp (x, y, w, h: dots, {D} a px of the world), and where its own 0, 0 lies in it (px of the world) */\nexport const BENT_DOTS = {D};\nexport const BENT_PAINT = {{\n{rows}\n}} as const satisfies Record<string, readonly [number, number, number, number, number, number]>;\n"); print(S.size, os.path.getsize(repo + '/src/assets/w9/w9-bent.webp') // 1024, 'KB', len(P))
