"""9-9's things into one sheet: python3 pack.py <out of things.py, room.py> <repo or tree>   -> src/assets/w9/w9-hoard.webp, src/game/hoardPaintData.ts. 2.25 dots a px of the world"""
import sys, json, os; from PIL import Image
f, repo = sys.argv[1:3]; D = 2.25; k = D / 3; A = json.load(open(f + '/at.json')); P = []
for n, (ax, ay, w, h) in A.items(): i = Image.open(f'{f}/ho-{n}.png'); t = n in ('rope', 'pipe'); P.append((n, i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS), ax, ay))
P.sort(key=lambda q: -q[1].height); W = 1200; sky = [[0, 0, W]]; at = {}
def lay(w, h):
    best = None
    for i in range(len(sky)):
        x = sky[i][0]; y = 0; q = w; j = i
        if x + w > W: break
        while q > 0: y = max(y, sky[j][1]); q -= sky[j][2]; j += 1
        if best is None or y < best[0]: best = (y, x)
    y, x = best; out = []
    for a, b, c in sky:
        if a + c <= x or a >= x + w: out.append([a, b, c]); continue
        if a < x: out.append([a, b, x - a])
        if a + c > x + w: out.append([x + w, b, a + c - x - w])
    out.append([x, y + h, w]); sky[:] = sorted(out); return x, y
for n, i, ax, ay in P: x, y = lay(i.width + 4, i.height + 4); at[n] = (x, y, i.width, i.height, ax, ay)
S = Image.new('RGBA', (W, max(q[1] for q in sky))); [S.paste(i, at[n][:2]) for n, i, _, _ in P]; S.save(repo + '/src/assets/w9/w9-hoard.webp', quality=90, method=6)
rows = '\n'.join(f"  '{n}': [{a}, {b}, {c}, {d}, {ax:.2f}, {ay:.2f}]," for n, (a, b, c, d, ax, ay) in sorted(at.items()))
open(repo + '/src/game/hoardPaintData.ts', 'w').write(f"/** made by reference/art/w9-hoard/pack.py; never by hand: each picture's place in w9-hoard.webp (x, y, w, h: dots, {D} a px of the world), and where its own 0, 0 lies in it (px of the world) */\nexport const HOARD_DOTS = {D};\nexport const HOARD_PAINT = {{\n{rows}\n}} as const satisfies Record<string, readonly [number, number, number, number, number, number]>;\n"); print(S.size, os.path.getsize(repo + '/src/assets/w9/w9-hoard.webp') // 1024, 'KB', len(P))
