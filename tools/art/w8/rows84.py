#!/usr/bin/env python3
"""The catalog's rows for 8-4's paint (DIRECT-68): every part of src/assets/w8/home.webp, read from its own table, and its sky's two strips. Run again after home84.py; it takes its own old rows
out first (part W84).   python3 tools/art/w8/rows84.py && python3 tools/art/catalog_master.py --emit
"""
import csv, json, os
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
CSV, PART, POKEY = 'reference/art/CATALOG-MASTER.csv', 'W84', 89.1
NO = '1 to 7, 9 and 10: tinted for one night in the treetops, 8-4'
WHAT = {
    'open': ('the moonflower open, a light warm in its throat', 'decor near', 'n'), 'front': ('its two front petals alone, laid over his lap as he sits in it', 'decor near', 'n'), 'double': ('the orange petals behind a double one, which throws him twice', 'decor near', 'n'),
    'shut': ('its bud hung head down, dusky: one whose light he took', 'decor near', 'n'), 'cold': ('its bud hung head down, pale blue: a cold one, which wants a light', 'decor near', 'n'), 'ember': ('its bud, a dim light asleep in it: a tall one nobody can reach, on the way out', 'decor near', 'n'), 'leaf': ("a leaf at a stalk's foot", 'decor near', 'n'),
    'jarBig': ('his jar as he holds it up at the end, to look into', 'decor near', 'y'), 'jar': ('his jar, empty: its lights are drawn alive', 'decor near', 'y'), 'moth': ('the first moth, in the last picture', 'decor near', 'n'), 'foot': ("the great trunk's foot and roots", 'decor mid', 'n'), 'wood': ('its wood, to go on up for ever', 'decor mid', 'n'),
    'afar': ('the same tree far off, its trunk going down behind the wood', 'backdrop', 'n'),
    'post': ('the trunk he climbs, its wood to go on for ever', 'climb', 'n'), 'postFoot': ('its foot', 'climb', 'n'), 'below': ('the other crowns far below him, dim', 'backdrop', 'n'),
    'tuft': ('a clump of leaves on the end of a trunk he climbs', 'decor mid', 'n'), 'crown': ("the tree's crown, where the lights go to bed", 'decor mid', 'n'), 'gate': ("World 8's gate, tied shut", 'decor mid', 'y'), 'gateOpen': ("World 8's gate, open", 'decor mid', 'y')}
rows = []
for n, (_, _, w, h, _, _, gw, gh) in json.load(open('src/assets/w8/home.json')).items():
    what, layer, made = WHAT[n]
    rows.append({'id': f'w8/home#{n}', 'source': 'DIRECT-68 2026-12-25 ($0, no generation): cut and tinted from art the game owned by tools/art/w8/home84.py', 'file': f'src/assets/w8/home.webp#{n}', 'kind': what, 'w': w, 'h': h, 'float_class': 'grounded', 'world_best': 8,
                 'worlds': 'USED 8 its own (8-4)', 'no_fit': NO, 'made_thing': made, 'engine_slot': 'homeFlowersArt.ts HOME_ART (pieces/homeFlowersPiece.ts)', 'footing': 'none (his floor is the bough beside it)', 'layer': layer, 'on_screen_px': f'{gw:g}x{gh:g} (game px)', 'ship_px': f'{w}x{h}',
                 'draw_cost': '1 blit, cut once as the sheet comes in (partSheet.ts)', 'used_in': '8-4 (toy 8-54)', 'status': 'in game', 'part': PART, 'pokey_scale': f'{gh / POKEY:.2f}', 'scale_basis': 'drawn'})
for q, what in (('sky', 'sky strip'), ('far', 'far strip')):
    f = f'src/assets/backdrops/w8deep-{q}.webp'; w, h = Image.open(f).size; kb = round(os.path.getsize(f) / 1024)
    rows.append({'id': f'B3-w8deep-{q}', 'source': "DIRECT-68 2026-12-25 ($0): World 6's night, its moon and the moon's light on the water taken out by tools/art/w8/home84.py", 'file': f, 'kind': f'backdrop {what} (stage set): still water under a sleeping wood, no moon', 'w': w, 'h': h, 'float_class': 'backdrop (no collision)', 'world_best': 8,
                 'worlds': '8 8-4 alone', 'no_fit': NO, 'made_thing': 'n', 'engine_slot': 'paintedBackdrops.ts set w8deep (its trees and near bank are w6night\'s own: TREES_OF)', 'footing': 'none (backdrop)', 'layer': 'backdrop', 'ship_px': f'{w}x{h}', 'file_kb': kb, 'file_kb_ship': kb, 'draw_cost': 'one blit per repeat', 'used_in': '8-4 (toy 8-54)', 'status': 'in game', 'part': PART, 'scale_basis': 'drawn'})
raw = open(CSV, newline='', encoding='utf8').read(); eol = '\r\n' if '\r\n' in raw[:4000] else '\n'
cols = next(csv.reader([raw.split(eol, 1)[0]])); kept = [l for l in raw.rstrip(eol).split(eol) if f',{PART},' not in l]
with open(CSV, 'w', newline='', encoding='utf8') as f: f.write(eol.join(kept) + eol); csv.DictWriter(f, cols, restval='', lineterminator=eol).writerows(rows)
print(len(rows), 'rows,', len(kept) - 1, 'others kept')
