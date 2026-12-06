"""ART-W3CAP-c (R-165.663): write (or rewrite) the trunk-top rows (part W3TRUNK) in reference/art/CATALOG-MASTER.csv, the cap rows'
template (tools/art/hfw3cap/catalog.py); then run `python3 tools/art/catalog_master.py --emit`.
    python3 -I tools/art/hfw3trunk/catalog.py"""
import csv, io, json, os, sys
from PIL import Image
sys.path.insert(0, 'tools/art')
from catalog_master import SCALE_RANGE
P = 'reference/art/CATALOG-MASTER.csv'; C = 'reference/art/hfw3trunk/cut/'; PU = 89.1
picks = json.load(open(C + 'picks.json'))
raw = open(P, newline='').read(); rows = list(csv.reader(io.StringIO(raw))); h = rows[0]; ix = {k: i for i, k in enumerate(h)}
rows = [r for r in rows if not r[0].startswith('w3-trunktop#')]
tl = next(r for r in rows if r[0] == 'w3-new#shelf-short')
SRC = ('ART-W3CAP-c 2026-12-02 (R-165.663; HF Qwen-Image-Edit-2511 img2img from paste-ups tools/art/hfw3trunk/starts.py built on World 3\'s '
       'kit trunk bark, spec-w3capc; cut tools/art/hfw3trunk/cuttop.py KIT=kits/w3.webp: bark colour matched to the kit trunk)')
WORLDS = {'topA': ('USED none | COULD 3 Glow Grotto: the snapped top of a climb trunk where it goes DOWN through a tower floor, its hole lit '
                   'teal (3-1\'s down tower, R-165.663); 6 Deep Mangrove: a broken mangrove trunk through a boardwalk; 1 home forest: a snapped '
                   'trunk through a forest floor (bark matches; the teal rim would be re-tinted warm)'),
          'topB': ('USED none | COULD 3 Glow Grotto: a hollow mossy climb-trunk top with a glowing rim where a climb goes DOWN (second '
                   'variant to topA); 6 Deep Mangrove: a hollow trunk in black swamp; 8 Twilight Treetops: a hollow lit trunk top at night'),
          'topC': ('USED none | COULD 3 Glow Grotto: a split climb-trunk top, two mossy points over a lit hole where a climb goes DOWN '
                   '(third variant to topA); 6 Deep Mangrove: a split mangrove trunk through a boardwalk; 1 home forest: a split trunk '
                   'through a forest floor (bark matches; the teal rim would be re-tinted warm)')}
NOFIT = ('2 sunlit river: no teal glow by day; 4 slate and mist: stone, no trunks through floors; 5 flower garden: flowers, not dead wood; '
         '7 sand-stone ruins: dry stone; 9 lava and ash: nothing wooden survives; 10 stone-and-iron fortress: made things')
KIND = {'topA': 'climb-down trunk top (snapped): a broken, jagged, hollow trunk top standing 0.6 Pokey out of a floor, roots gripping a lit hole round it',
        'topB': 'climb-down trunk top (hollow ring, second variant): a mossy hollow trunk top with a glowing rim, roots over the floor edge',
        'topC': 'climb-down trunk top (split, third variant): a trunk split into two mossy points, standing 0.6 Pokey out of a lit hole in the floor'}
new = []
for n, p in picks.items():
    r = list(tl); im = Image.open(C + p['file']); cpu = p['cpu']; W, H = im.width / cpu, im.height / cpu
    d = dict(id=f'w3-trunktop#{n}', source=SRC, file=f'origin/t-art-w3cap:{C}{p["file"]}', kind=KIND[n], w=im.width, h=im.height,
             walk_y='', walk_x0='', walk_x1='', flat='n', float_class='grounded (its floor line sits ON the floor top; the trunk goes on down under it)',
             world_best=3, worlds=WORLDS[n], no_fit=NOFIT, made_thing='n',
             engine_slot='decor at the TOP of a tree_climb that goes DOWN through a floor (gen2/tower.ts stopVines; not solid, not a platform)',
             layer='decor near',
             footing=(f'none: no one stands on it (a jagged / hollow top, not a platform). Lay its floor line (y {p["floor_y"]} cut px from the top, '
                      f'{cpu:g} cut px a world px) ON the floor top, its trunk centre (x {p["cx"]}) on the climb\'s x; it rises {p["rise_world"]} world px '
                      f'({p["rise_world"] / PU:.2f} Pokey) above the floor; the trunk is {p["trunk_w"]} world px wide at the floor (World 3\'s climb '
                      'trunk draws ~40). Draw it over the floor and under Pokey; the climb trunk the engine draws goes on below the floor'),
             on_screen_px=f'{W:.0f}x{H:.0f} (world px: {cpu:g} cut px a unit)', ship_px=im.height,
             file_kb=f'{os.path.getsize(C + p["file"]) / 1024:.1f}', file_kb_ship='', draw_cost='one drawImage (an atlas cell once the 3-1 kit packs it)',
             used_in='none (not placed)', status=('cut, not placed (ART-W3CAP-c): the 3-1 kit draws it at every climb-down top (R-165.663)' if n == 'topA'
                                               else 'cut, not placed (ART-W3CAP-c): second variant; topA is the pick (topB\'s dark slit reads as a door into a stump)' if n == 'topB'
                                               else 'cut, not placed (ART-W3CAP-c): third variant (variety across a route\'s 2-8 climb-downs); topA is the pick'),
             part='W3TRUNK', pokey_scale=f'{H / PU:.2f}', scale_ok='y' if H / PU <= 1.0 else 'n', scale_basis='drawn',
             notes=f'Take {p["take"]}. Stills: reference/qa-reports/ART-W3CAP/stills/trunktop-*.jpg (dark and under the glowworm sky, upright and sideways).')
    for k, v in d.items():
        if k in ix: r[ix[k]] = str(v)
    new.append(r)
last = max(i for i, r in enumerate(rows) if r[0].startswith('w3-cap#'))
rows = rows[:last + 1] + new + rows[last + 1:]
b = io.StringIO(); csv.writer(b, lineterminator='\r\n' if '\r\n' in raw[:2000] else '\n').writerows(rows)
open(P, 'w', newline='').write(b.getvalue()); print('rows written', len(new))
