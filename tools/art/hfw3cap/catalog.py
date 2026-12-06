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
    d = dict(id=f'w3-cap#{n}', file=f'origin/t-art-w3cap:{C}{p["file"]}', kind=KIND[n], w=im.width, h=im.height,
             walk_y=wy, walk_x0=x0, walk_x1=x1, flat='y',
             world_best=3, worlds=WORLDS, no_fit=NOFIT, made_thing='n',
             engine_slot='landing/platforms solid fungus_shelf', layer='platform',
             footing=(f'the cap\'s top line: walk line y {wy} from x {x0} to {x1} (cut px; {wy / cpu:.0f} world px under the top of the box, '
                      f'{(x1 - x0) / cpu:.0f} units to stand on). STANDS IN FOR {MAPS[n]}. ' + ("Its stalk piece w3-cap#" + n + "-stalk is drawn under the box down to the surface below" if 'stalk' in p else "Lay the box\'s bottom at or below the water line: the stalk fades out there")),
             on_screen_px=f'{W:.0f}x{H:.0f} (world px: {cpu:g} cut px a unit)', ship_px=im.height,
             file_kb=f'{os.path.getsize(C + p["file"]) / 1024:.1f}', file_kb_ship='',
             draw_cost='one drawImage (an atlas cell once the 3-1 kit packs it)', used_in='none (not placed)',
             status='cut, not placed (ART-W3CAP): the 3-1 kit packs it and wires it into w3-shelf-hops', part='W3CAP',
             pokey_scale=f'{sc:.2f}', scale_ok='y' if (lo is None or sc >= lo) and (hi is None or sc <= hi) else 'n', scale_basis='drawn',
             source=SRC3 if p.get('take') == 'growW-s11.webp' else SRC2 if 'stalk' in p else SRC,
             float_class=('grounded (it grows on its stalk piece from the water)' if 'stalk' in p else 'grounded (its stalk stands in water; the foot fades into the water line)'),
             notes=(f'Take {p["take"]} (ART-W3CAP picked it by eye at phone size against 3-1\'s stills: reference/qa-reports/ART-W3CAP/stills/). '
                    'The glow is painted on the cap (a light in the dark level); the engine\'s light is separate. The box is cut to 0.95 Pokey '
                    'tall (the platform cap 1.0): the stalk\'s lower part fades to clear so it reads as sinking into the engine\'s water.'
                    if 'stalk' not in p else ' Pass 2 (ART-W3CAP-b): organic irregular spots (the even rim row of dots gone), no bright band under the gills; '
                    'cut at 0.90 Pokey with NO fade: its stalk piece carries on below.'))
    for k, val in d.items():
        if k in ix: r[ix[k]] = str(val)
    return r


SRC3 = ('ART-W3CAP-c 2026-12-02 (R-165.636 pass 3: capW from growW-s11, spec-w3capc; cut tools/art/hfw3cap/cutcap.py GROW=1, then '
        'polish.py (the square dabs on its face smoothed, the frayed halo edge blurred and re-coloured), stalk3.py (3-slice stalk))')
SRC2 = ('ART-W3CAP-b 2026-12-01 (R-165.636 pass 2; HF Qwen-Image-Edit-2511 img2img of the chosen takes from paste-ups '
        'tools/art/hfw3cap/starts3.py, spec-w3cap3; cut tools/art/hfw3cap/cutcap.py GROW=1)')


def stalk(n, p):
    s = p['stalk']; r = list(tl); src = SRC3 if p.get('take') == 'growW-s11.webp' else SRC2; im = Image.open(C + s['file']); cpu = p['cpu']; W, H = im.width / cpu, im.height / cpu
    d = dict(id=f'w3-cap#{n}-stalk', source=src, file=f'origin/t-art-w3cap:{C}{s["file"]}',
             kind=f'glowing grotto cap stalk (under w3-cap#{n}): a pale fungus stalk, lit at its top by the cap, darkening down to the surface it grows from',
             w=im.width, h=im.height, walk_y='', walk_x0='', walk_x1='', flat='n',
             float_class='grounded (its foot stands on the surface below: water, ground or a shelf; drawn under its cap)',
             world_best=3, worlds=WORLDS.replace('a glowing cap over dark water', 'the stalk a glowing cap grows on, out of dark water'), no_fit=NOFIT, made_thing='n',
             engine_slot='decor/support under w3-cap (not solid)', layer='support',
             footing=(f'none (no one stands on it). Its top row meets the bottom row of w3-cap#{n}\'s box, its centre {s.get("cx", "?")} cut px in '
                      f'from the cap box\'s left (dx {s["dx"]}). It grows to WHATEVER surface is below (water, ground or a shelf; the lead 12-02): a '
                      f'3-SLICE piece, slices {s.get("slices")} cut px (head | tile | foot; {cpu:g} cut px a world px): draw the head, then the tile '
                      f'repeated (the last one cropped) to fill, then the foot on the surface; a drop shorter than head + foot draws head and foot '
                      f'squashed together to the drop. Every join is seam-checked (tools/art/hfw3cap/stalk3.py prints dL 0.0, dwidth 0)'),
             on_screen_px=f'{W:.0f} wide; {H:.0f} long as cut, any length by its tile', ship_px=im.height,
             file_kb=f'{os.path.getsize(C + s["file"]) / 1024:.1f}', file_kb_ship='',
             draw_cost='2 + n drawImage (head, n tiles, foot; atlas cells once the 3-1 kit packs it)', used_in='none (not placed)',
             status='cut, not placed (ART-W3CAP-b): the 3-1 kit packs it and draws it under its cap', part='W3CAP',
             pokey_scale=f'{H / PU:.2f}', scale_ok='y', scale_basis='drawn',
             notes=f'From the same take as its cap ({p["take"]}), so the join is the take\'s own paint. Graded dimmer than the cap (the light is the cap\'s, not a beam). Pass 3 (ART-W3CAP-c): straightened, the shaft matched in hue and tone, the painted water cut off, a foot built from the shaft\'s own texture.')
    for k, val in d.items():
        if k in ix: r[ix[k]] = str(val)
    return r


new = []
for n, p in picks.items():
    new.append(row(n, p))
    if 'stalk' in p: new.append(stalk(n, p))
last = max(i for i, r in enumerate(rows) if r[0].startswith(('w3-next#', 'w3-new#')))
rows = rows[:last + 1] + new + rows[last + 1:]
b = io.StringIO(); csv.writer(b, lineterminator='\r\n' if '\r\n' in raw[:2000] else '\n').writerows(rows)
open(P, 'w', newline='').write(b.getvalue())
print('rows written', len(new))
