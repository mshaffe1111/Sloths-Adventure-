"""9-6's pictures into one sheet: python3 pack.py <folder of cats.py and things.py> <repo or tree>   -> src/assets/w9/w9-coat.webp, src/game/coatPaintData.ts. 2.25 dots a px of the world"""
import sys, json, os; from PIL import Image
f, repo = sys.argv[1:3]; D = 2.25; k = D / 3; P = []
def add(n, i, ax, ay, z=k): P.append((n, i.resize((max(1, round(i.width * z)), max(1, round(i.height * z))), Image.LANCZOS), ax * z / D, ay * z / D))
A = json.load(open(f + '/at.json')); [add(n, Image.open(f'{f}/body-{n}.png'), *A[n][:2]) for n in A]
for n in ('aside', 'hot', 'sad', 'smile', 'wants', 'sleep', 'tired', 'hood'): i = Image.open(f'{f}/head-{n}.png'); b = i.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox(); add('head-' + n, i.crop(b), 174 - b[0], 198 - b[1])
T = json.load(open(f + '/things.json'))
for n in T:
    i = Image.open(f'{f}/thing-{n}.png'); ax, ay = T[n][:2]
    if n.startswith('tail'): i = i.transpose(Image.ROTATE_90); ax, ay = 0, T[n][0]   # (lying: its top at the left)
    add(n, i, ax, ay, 1.0 if n == 'tile' else k) if n != 'tile' else P.append((n, i.resize((300, 264), Image.LANCZOS), 0, 0))
c = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cloud.webp')).convert('RGBA'); c = Image.merge('RGBA', [b.point(lambda v, k=k: round(v * k)) for b, k in zip(c.split()[:3], (1., .955, .90))] + [c.getchannel('A')]); add('cloud', c, c.width / 2, c.height * .62)   # (9-2's cloud, ../w9-rise/smoke.py)
P.sort(key=lambda q: -q[1].height); W = 2048; x = y = h = 0; at = {}
for n, i, ax, ay in P:
    if x + i.width + 4 > W: x, y, h = 0, y + h + 4, 0
    assert n not in at, n
    at[n] = (x, y, i.width, i.height, ax, ay); x += i.width + 4; h = max(h, i.height)
S = Image.new('RGBA', (W, y + h)); [S.paste(i, at[n][:2]) for n, i, _, _ in P]; S.save(repo + '/src/assets/w9/w9-coat.webp', quality=90, method=6)
rows = '\n'.join(f"  '{n}': [{a}, {b}, {c}, {d}, {ax:.2f}, {ay:.2f}]," for n, (a, b, c, d, ax, ay) in sorted(at.items()))
open(repo + '/src/game/coatPaintData.ts', 'w').write(f"/** made by reference/art/w9-coat/pack.py; never by hand: each picture's place in w9-coat.webp (x, y, w, h: dots, {D} a px of the world), and where its own 0, 0 lies in it (px of the world): the feet of a body, the middle of a head */\nexport const COAT_DOTS = {D};\nexport const COAT_PAINT = {{\n{rows}\n}} as const satisfies Record<string, readonly [number, number, number, number, number, number]>;\n"); print(S.size, os.path.getsize(repo + '/src/assets/w9/w9-coat.webp') // 1024, 'KB', len(P))
