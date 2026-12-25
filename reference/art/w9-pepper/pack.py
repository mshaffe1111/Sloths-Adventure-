"""packs the pictures of set.py, wood.py and rest.py into the game's two sheets.   python3 pack.py <dir with the pngs> <repo>   -> src/assets/w9/w9-ground.webp, w9-pepper.webp, and src/game/w9PaintData.ts"""
import sys
from PIL import Image
src, repo = sys.argv[1:3]
SETS = {'ground': ['hot', 'hot-l', 'hot-r', 'wave', 'earth', 'earth-l', 'earth-r', 'shade', 'alive', 'crust', 'crust-cracked', 'crust-broken-l', 'crust-broken-r', 'lava', 'bubble'], 'pepper': ['stick', 'burnt', 'peg', 'leaf', 'tree', 'tree-b', 'jag-back', 'jag-belly', 'jag-legs', 'bowl', 'wet', 'pot']}
import os; os.makedirs(repo + '/src/assets/w9', exist_ok=True); rows = []
for k, names in SETS.items():
    W = 1600 if k == 'pepper' else 1024; x = y = row = 0; o = Image.new('RGBA', (W, 2048)); ims = sorted(((Image.open(f'{src}/{n}.png').convert('RGBA'), n) for n in names), key=lambda q: -q[0].height)
    for i, n in ims:
        if x + i.width > W: x, y, row = 0, y + row + 4, 0
        o.paste(i, (x, y)); rows.append(f"  '{n}': ['{k}', {x}, {y}, {i.width}, {i.height}],"); x += i.width + 4; row = max(row, i.height)
    o = o.crop((0, 0, W, y + row)); p = f'{repo}/src/assets/w9/w9-{k}.webp'; o.save(p, quality=88, method=6); print(p, o.size, os.path.getsize(p))
open(repo + '/src/game/w9PaintData.ts', 'w').write("/** made by reference/art/w9-pepper/pack.py; never by hand: each picture's sheet and its place in it (x, y, w, h). Three dots are one px of the world, but two for the lava */\nexport const W9_PAINT = {\n" + '\n'.join(rows) + "\n} as const satisfies Record<string, readonly ['ground' | 'pepper', number, number, number, number]>;\n")
