"""Which edges of each world's soil fills the lossy sheet bled into (ENG-SOILSEAM, 2026-12-20), written to src/game/groundTrimData.ts.

The fills are brick-periodic: laid on the exact 1024 px = 600 unit lattice, a crack runs on across a tile's edge into the next row. The
game used to cut FILL_INSET (3) px off EVERY edge and stretch the 1018 px left over across the 600 units: the next brick row then landed
~6 rows down and ~1.8 units sideways from where the art carries on, and every soil row seam showed as one straight line of jogged cracks
(4-7's first bank, world y 1200). Now only an edge that the WebP bled a neighbouring piece into is cut; every other edge is drawn whole.

An edge is cut when (a) it touches another piece in the sheet (a sheet border has nothing to bleed from), (b) its last 3 px rows
(columns) differ from the soil's tone 8-16 px in by more than BLEED (6.5/255): the lip strip under fills 2 and 3 pulls their last rows
down 15-28 in most worlds; a fill's darker or lighter edge that is in the art stays under it (World 4: every fill's last 5 columns ~4-5
darker, its sheet-border edges too; World 2: its tops 5-6 off, on the sheet's border as well as inside it), and (c) where the piece
across is another soil fill, that fill's facing edge is off too (more than BLEED / 2): two fills bleed into each other; one fill's edge
off alone is its own paint (World 7: fills 0 and 1 end 7 lighter over fills 2 and 3, whose tops are clean). Cut by DEPTH px (the bleed is 3 rows deep, R-165.146), or deeper where the tone is still off further in. groundPaint.ts fillParts keeps
every fill's columns on the lattice: a cut top or bottom is stretched over (a row moves at most ~2 units), a cut side's columns are drawn
from a fill whose same side is whole (the fills share their edge strips).

  python3 tools/art/hfground/filltrim.py           (writes src/game/groundTrimData.ts, prints each sheet's cut edges and why)
  python3 tools/art/hfground/filltrim.py --check   (exit 1 when the committed table differs from what the sheets say)
"""
import json
import os
import re
import sys

import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
OUT = os.path.join(ROOT, 'src', 'game', 'groundTrimData.ts')
BLEED = 6.5
DEPTH = 3
SIDES = ('top', 'right', 'bottom', 'left')


def frames():
    src = open(os.path.join(ROOT, 'src', 'game', 'groundAtlasData.ts')).read()
    return json.loads(re.search(r'GROUND_FRAMES: Record<number, GroundSheet> = (\{.*\});', src).group(1))


def pieces(g):
    out = list(g['fills']) + list(g.get('lips') or [g['lip']]) + list(g.get('ends') or [g['end']])
    return [(p['x'], p['y'], p['w'], p['h']) for p in out]


def neighbour(f, side, others, W, H):
    """the piece across that edge in the sheet, or None on the sheet's border"""
    x, y, w, h = f
    for o in others:
        ox, oy, ow, oh = o
        if side == 'top' and y > 0 and oy + oh == y and ox < x + w and ox + ow > x:
            return o
        if side == 'bottom' and y + h < H and oy == y + h and ox < x + w and ox + ow > x:
            return o
        if side == 'left' and x > 0 and ox + ow == x and oy < y + h and oy + oh > y:
            return o
        if side == 'right' and x + w < W and ox == x + w and oy < y + h and oy + oh > y:
            return o
    return None


OPPOSITE = {'top': 'bottom', 'bottom': 'top', 'left': 'right', 'right': 'left'}


def edge_profile(a, f, side):
    """the tone of each line in from that edge (0 = the edge line), as a mean across the edge"""
    x, y, w, h = f
    t = a[y:y + h, x:x + w].mean(axis=2)
    if side == 'top':
        return t.mean(axis=1)
    if side == 'bottom':
        return t.mean(axis=1)[::-1]
    if side == 'left':
        return t.mean(axis=0)
    return t.mean(axis=0)[::-1]


def measure():
    G = frames()
    table, why = {}, {}
    for w in sorted(G, key=int):
        img = Image.open(os.path.join(ROOT, 'src', 'assets', 'ground', f'w{w}.webp')).convert('RGB')
        a = np.asarray(img).astype(float)
        H, W = a.shape[:2]
        g = G[w]
        ps = pieces(g)
        rows, notes = [], []
        fills = [(fr['x'], fr['y'], fr['w'], fr['h']) for fr in g['fills']]

        def dev_of(f, side):
            prof = edge_profile(a, f, side)
            ref = prof[8:16].mean()
            return prof, ref, max(abs(prof[k] - ref) for k in range(3))

        for i, f in enumerate(fills):
            others = [p for p in ps if p != f]
            cut = []
            for side in SIDES:
                prof, ref, dev = dev_of(f, side)
                nb = neighbour(f, side, others, W, H)
                # (two soil fills side by side bleed into each other: both edges show it. One fill's edge off alone is its own paint)
                mutual = nb is None or nb not in fills or dev_of(nb, OPPOSITE[side])[2] > BLEED / 2
                if nb is not None and dev > BLEED and mutual:
                    d = DEPTH
                    while d < 6 and abs(prof[d] - ref) > BLEED / 2:
                        d += 1
                    cut.append(d)
                    notes.append(f'fill {i} {side} cut {d} (its last rows {dev:.0f}/255 off the soil: bled from the ' + ('soil fill' if nb in fills else 'lip or end') + ' beside it)')
                else:
                    cut.append(0)
                    if dev > BLEED / 2:
                        reason = 'a sheet border' if nb is None else (f'under {BLEED:g}' if dev <= BLEED else 'the fill beside it is clean')
                        notes.append(f'fill {i} {side} whole ({dev:.0f}/255 off, {reason}: the art)')
            rows.append(cut)
        table[int(w)] = rows
        why[int(w)] = notes
    return table, why


def render(table):
    lines = [
        '/**',
        ' * Generated by tools/art/hfground/filltrim.py (ENG-SOILSEAM, 2026-12-20). Do not edit by hand: run it again after a ground sheet changes',
        ' * (`--check` fails when this table and the sheets disagree). Per world, per soil fill (GROUND_FRAMES[w].fills, in order): how many sheet',
        ' * px are cut off its [top, right, bottom, left] edge where the lossy sheet bled the neighbouring piece into it. Every other edge is',
        ' * drawn whole, so the fills lie on their exact brick lattice and a crack runs on across each soil row (groundPaint.ts fillSrc).',
        ' */',
        'export const FILL_TRIM: Record<number, ReadonlyArray<readonly [number, number, number, number]>> = {',
    ]
    for w in sorted(table):
        lines.append(f'  {w}: [{", ".join("[" + ", ".join(str(v) for v in r) + "]" for r in table[w])}],')
    lines.append('};')
    return '\n'.join(lines) + '\n'


if __name__ == '__main__':
    table, why = measure()
    text = render(table)
    for w in sorted(why):
        print(f'w{w}: ' + ('; '.join(why[w]) if why[w] else 'every edge whole'))
    if '--check' in sys.argv:
        have = open(OUT).read() if os.path.exists(OUT) else ''
        if have != text:
            print('groundTrimData.ts differs from the sheets: run tools/art/hfground/filltrim.py')
            sys.exit(1)
        print('groundTrimData.ts matches the sheets')
    else:
        open(OUT, 'w').write(text)
        print('wrote', os.path.relpath(OUT, ROOT))
