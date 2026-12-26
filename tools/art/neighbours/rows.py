#!/usr/bin/env python3
"""The catalog's rows for World 6's painted friends (DIRECT-69): every frame of src/assets/w6/friends69.webp and neighbours.webp, read from the places and the
words the game itself has, so nothing is typed twice. Run it again after a repaint; it takes its own old rows out first (part W6FR).

  python3 tools/art/neighbours/rows.py && python3 tools/art/catalog_master.py --emit
"""
import csv, json, os, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
CSV = os.path.join(ROOT, 'reference/art/CATALOG-MASTER.csv')
PART, POKEY = 'W6FR', 89.1
read = lambda p: open(os.path.join(ROOT, p), encoding='utf8').read()
WHAT = r"what: '((?:[^'\\]|\\.)*)'"
NO = ('1 no gray flood there; 2 the riverbank has its own animals; 3 dark grotto; 4 slate and mist; 5 a tended garden; 7 dry ruins; 8 treetops; 9 basalt and heat; 10 grey stone and wind')

def row(sheet, name, w, h, gw, gh, what, who, used, note):
    """one frame: w, h on the sheet, gw, gh as drawn (game px, Pokey stands 89.1)"""
    return {'id': f'game/w6/{sheet}#{name}', 'source': 'ART-W6 2026-12-23 (reference/art/w6-friends/WIRING.md)', 'file': f'src/assets/w6/{sheet}.webp#{name}', 'kind': what,
            'w': w, 'h': h, 'float_class': 'in or on the water', 'world_best': 6, 'worlds': f'USED 6 its own animals and its own water ({used})', 'no_fit': NO, 'made_thing': 'n',
            'engine_slot': who, 'footing': "none of the picture's own: the piece that draws it lays its floor", 'layer': 'actor', 'on_screen_px': f'{gw:g}x{gh:g} (game px)',
            'ship_px': h, 'draw_cost': note, 'used_in': used, 'status': 'in game', 'part': PART, 'pokey_scale': f'{gh / POKEY:.2f}', 'scale_ok': 'y', 'scale_basis': 'drawn'}

rows = []
# (which level lays what: read off the nine levels as they are built, 2026-12-23. No level sends up the plain fish)
ONLY = {'spear': '6-5, 6-9', 'fish': 'none (the rings toy)'}
# friends69: by the stand-ins' own names; whose they are says which level lays them
names = {}
for path, who, used in (('src/game/ringsArt.ts', 'ringsArt.ts pic', '6-1, 6-3, 6-4, 6-5, 6-9'), ('src/game/theVArt.ts', 'theVArt.ts pic', '6-2, 6-6, 6-9'),
                        ('src/game/pieces/jackfruitPiece.ts', 'jackfruitPiece.ts jackPic', '6-2, 6-9'), ('src/game/roofLeafArt.ts', 'roofLeafArt.ts pic', '6-9')):
    for m in re.finditer(r"^  (\w+): \{ w: [^\n]*?" + WHAT, read(path), re.M): names.setdefault(m[1], (m[2].replace("\\'", "'"), who, used))
for key, (_, _, w, h) in json.loads(read('src/game/friends69.json')).items():
    name, i = re.match(r'(.*?)(\d)$', key).groups()
    what, who, used = names[name]
    used = ONLY.get(name, used)
    rows.append(row('friends69', key, w, h, w / 2, h / 2, what + (f' (state {i})' if i != '0' else ''), who, used, 'baked once as the stage starts, then 1 blit'))
# neighbours: its own table says all of it
for m in re.finditer(r"'([\w-]+)': \{x: \d+, y: \d+, w: (\d+), h: (\d+), gw: ([\d.]+), [^\n]*?" + WHAT, read('src/game/neighboursAtlasData.ts')):
    w, h, gw = int(m[2]), int(m[3]), float(m[4])
    rows.append(row('neighbours', m[1], w, h, gw, h * gw / w, f"{m[1].replace('-', ', ')}: {m[5]}".replace("\\'", "'"), 'neighboursArt.ts put', '6-3, 6-9', '1 blit of the sheet; the heron: his neck in 40 slices more'))

raw = open(CSV, newline='', encoding='utf8').read()
eol = '\r\n' if '\r\n' in raw[:4000] else '\n'
cols = next(csv.reader([raw.split(eol, 1)[0]]))
# (the other rows stay to the byte: only this script's own lines are taken out and laid at the end)
kept = [l for l in raw.rstrip(eol).split(eol) if f',{PART},' not in l]
with open(CSV, 'w', newline='', encoding='utf8') as f:
    f.write(eol.join(kept) + eol)
    csv.DictWriter(f, cols, restval='', lineterminator=eol).writerows(rows)
print(f'{len(rows)} rows, {len(kept) - 1} others kept')
