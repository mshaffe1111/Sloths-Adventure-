"""9-10's pictures into one sheet: python3 pack.py <folder of stack.py, lava.py> <repo or tree>   -> src/assets/w9/w9-drake.webp, src/game/drakeHoardData.ts. 2.5 dots a px of the world, the lava 1.5"""
import sys, json, os; from PIL import Image
f, repo = sys.argv[1:3]; D = 2.5; A = json.load(open(f + '/at.json')); P = []
for n, (ax, ay, w, h) in A.items(): i = Image.open(f'{f}/ho-{n}.png'); k = .75 if n == 'lava' else D / 3; P.append((n, i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS), ax, ay))
P.sort(key=lambda q: (q[0] != 'lava', -q[1].height)); L = P[0][1]; W = 1010; at = {'lava': (0, 0, *L.size, P[0][2], P[0][3])}; x = L.width + 6
for n, i, ax, ay in [q for q in P if q[0].startswith('shore')]: at[n] = (x, 0, i.width, i.height, ax, ay); x += i.width + 4
x, y, row = 0, L.height + 4, 0   # (the pile's things under the lava, the two shores beside them)
for n, i, ax, ay in [q for q in P[1:] if not q[0].startswith('shore')]:
    if x + i.width > L.width: x, y, row = 0, y + row + 4, 0
    at[n] = (x, y, i.width, i.height, ax, ay); x += i.width + 4; row = max(row, i.height)
S = Image.new('RGBA', (W, max(a[1] + a[3] for a in at.values()) + 2)); [S.paste(i, at[n][:2]) for n, i, _, _ in P]; S.save(repo + '/src/assets/w9/w9-drake.webp', quality=88, method=6)
rows = '\n'.join(f"  '{n}': [{a}, {b}, {c}, {d}, {ax:.2f}, {ay:.2f}]," for n, (a, b, c, d, ax, ay) in at.items())
open(repo + '/src/game/drakeHoardData.ts', 'w').write(f"/** made by reference/art/w9-drake/pack.py; never by hand: each picture's place in w9-drake.webp (x, y, w, h: dots, {D} a px of the world, the lava 1.5), and where its own 0, 0 lies in it (px of the world) */\nexport const DRAKE_DOTS = {D}, LAVA_DOTS = 1.5;\nexport const DRAKE_PAINT = {{\n{rows}\n}} as const satisfies Record<string, readonly [number, number, number, number, number, number]>;\n"); print(S.size, os.path.getsize(repo + '/src/assets/w9/w9-drake.webp') // 1024, 'KB')
