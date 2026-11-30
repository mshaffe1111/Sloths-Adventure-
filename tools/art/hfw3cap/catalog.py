"""ART-W3CAP (R-165.636): write (or rewrite) the cap rows (part W3CAP: 3-1 beat 3's glowing fungus caps) in
reference/art/CATALOG-MASTER.csv, modelled on tools/art/hfw3/catalog3.py (World 3's shelf w3-new#shelf-short as the template row);
then run `python3 tools/art/catalog_master.py --emit`.
    python3 -I tools/art/hfw3cap/catalog.py
Reads reference/art/hfw3cap/cut/picks.json (file, cpu = cut px a world px, walk). The cuts are not packed: the 3-1 kit packs and wires
them into w3-shelf-hops. Sizes against Pokey's DRAWN 89.1 px.
"""
import csv, io, json, os, sys
from PIL import Image
sys.path.insert(0, 'tools/art')
from catalog_master import SCALE_RANGE
P = 'reference/art/CATALOG-MASTER.csv'
C = 'reference/art/hfw3cap/cut/'
PU = 89.1
picks = json.load(open(C + 'picks.json'))
raw = open(P, newline='').read()
rows = list(csv.reader(io.StringIO(raw)))
h = rows[0]; ix = {k: i for i, k in enumerate(h)}
rows = [r for r in rows if not r[0].startswith('w3-cap#')]
tl = next(r for r in rows if r[0] == 'w3-new#shelf-short')
SRC = ('ART-W3CAP 2026-11-30 (R-165.636; HF Qwen-Image-Edit-2511 from paste-ups, tools/art/hfw3cap/starts.py, spec-w3cap, ref '
       'reference/art/hfnext/starts2/ref-w3.png; cut tools/art/hfw3cap/cutcap.py)')
WORLDS = ('USED none | COULD 3 Glow Grotto: a glowing cap over dark water, the light you hop to (3-1 beat 3 "Follow the glow", w3-shelf-hops); '
          '8 Twilight Treetops: a blue-night glowing fungus pad; 6 Deep Mangrove: a pale cap standing in black swamp water')
NOFIT = ('1 home forest: daylight, its fungus is brown shelf fungus (w1-fungus-shelf-big); 2 sunlit river: no glow by day; 4 slate and mist: '
         'stone and cloud; 5 flower garden: flowers, not fungus; 7 sand-stone ruins: dry stone; 9 lava and ash: nothing soft grows; '
         '10 stone-and-iron fortress: made things')
# the lead 11-30: each cap stands in 1:1 for a w3-shelf-hops shelf (origin/t-kit-w3a a406a4462, src/game/gen2/worlds/w3.ts:315-330;
# Easy widens a landing by EASY_LANDING 48 px, types.ts:1026), its footing the width laid, stretched no more than 1.08x
MAPS = {'capS': "w3-shelf-hops a (124-134, both settings) and b, c on Normal (136-140): footing 130, stretch 0.95-1.08",
        'capM': "w3-shelf-hops b, c on Easy (184-188, 136-140 + the 48 px pad) and d on Normal (190-200): footing 192, stretch 0.96-1.04",
        'capW': "w3-shelf-hops d on Easy (238-248, 190-200 + the 48 px pad): footing 243, stretch 0.98-1.02"}
KIND = {'capS': 'glowing grotto cap (small, 130 to stand on): a teal domed fungus cap glowing from within, a pale stalk sinking into dark water',
        'capM': 'glowing grotto cap (medium, 192 to stand on): a teal domed fungus cap glowing from within, a pale stalk sinking into dark water',
        'capW': 'glowing grotto cap (wide, 243 to stand on): a broad teal fungus cap glowing from within, a pale stalk sinking into dark water'}


def row(n, p):
    r = list(tl); im = Image.open(C + p['file']); cpu = p['cpu']; W, H = im.width / cpu, im.height / cpu
    wy, x0, x1 = p['walk']
    sc = H / PU; lo, hi = SCALE_RANGE['platform']
    d = dict(id=f'w3-cap#{n}', source=SRC, file=f'origin/t-art-w3cap:{C}{p["file"]}', kind=KIND[n], w=im.width, h=im.height,
             walk_y=wy, walk_x0=x0, walk_x1=x1, flat='y', float_class='grounded (its stalk stands in water; the foot fades into the water line)',
             world_best=3, worlds=WORLDS, no_fit=NOFIT, made_thing='n',
             engine_slot='landing/platforms solid fungus_shelf', layer='platform',
             footing=(f'the cap\'s top line: walk line y {wy} from x {x0} to {x1} (cut px; {wy / cpu:.0f} world px under the top of the box, '
                      f'{(x1 - x0) / cpu:.0f} units to stand on). STANDS IN FOR {MAPS[n]}. Lay the box\'s bottom at or below the water line: the stalk fades out there'),
             on_screen_px=f'{W:.0f}x{H:.0f} (world px: {cpu:g} cut px a unit)', ship_px=im.height,
             file_kb=f'{os.path.getsize(C + p["file"]) / 1024:.1f}', file_kb_ship='',
             draw_cost='one drawImage (an atlas cell once the 3-1 kit packs it)', used_in='none (not placed)',
             status='cut, not placed (ART-W3CAP): the 3-1 kit packs it and wires it into w3-shelf-hops', part='W3CAP',
             pokey_scale=f'{sc:.2f}', scale_ok='y' if (lo is None or sc >= lo) and (hi is None or sc <= hi) else 'n', scale_basis='drawn',
             notes=(f'Take {p["take"]} (ART-W3CAP picked it by eye at phone size against 3-1\'s stills: reference/qa-reports/ART-W3CAP/stills/). '
                    'The glow is painted on the cap (a light in the dark level); the engine\'s light is separate. The box is cut to 0.95 Pokey '
                    'tall (the platform cap 1.0): the stalk\'s lower part fades to clear so it reads as sinking into the engine\'s water.'))
    for k, val in d.items():
        if k in ix: r[ix[k]] = str(val)
    return r


new = [row(n, p) for n, p in picks.items()]
last = max(i for i, r in enumerate(rows) if r[0].startswith(('w3-next#', 'w3-new#')))
rows = rows[:last + 1] + new + rows[last + 1:]
b = io.StringIO(); csv.writer(b, lineterminator='\r\n' if '\r\n' in raw[:2000] else '\n').writerows(rows)
open(P, 'w', newline='').write(b.getvalue())
print('rows written', len(new))
