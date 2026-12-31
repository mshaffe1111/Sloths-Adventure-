#!/usr/bin/env python3
"""Settles src/game/stageFiles.json when it clashes at a join (ENG-W6LEAF): take the OTHER side's file, then, from the repo's root:
     python3 reference/qa-reports/ENG-W6LEAF/dead-kits/lists.py [--sheet-stays-in 2-1,2-4,2-8,2-9]
It takes out of the lists what the levels no longer ask for after the dead kits' commits (items 1 to 3, World 1's sheet) and touches nothing else. Safe to run twice. Afterwards:
     node tools/perf/recordfiles.mjs <build> --check       says if a list still misses something (a new level may hold a picture of World 1's sheet: then it names it)"""
import json, sys
W7 = [f'7-{i}' for i in range(1, 10)]; W8 = [f'8-{i}' for i in range(1, 11)]
stays = set((sys.argv[sys.argv.index('--sheet-stays-in') + 1] if '--sheet-stays-in' in sys.argv else '2-1,2-4,2-8,2-9,2-10').split(','))
DROP = {'props/puzzle-kit.webp': ['6-3', '6-6', '6-7', '8-2', '8-3', '8-5'], 'props/w6-water.webp': W7 + ['7-10'], 'props/w8-water.webp': W8, 'w7/crumble.webp': W7, 'w7/vine-anchors.webp': W7,
        'w6to10/gemini/w7a-puzzle-take2.webp': W7, 'w6to10/props-made/w7-plates.webp': W7}
SHEET, WITHOUT = 'proto/props-atlas.webp', ('2', '3', '4', '6', '7', '8', '9', '10')
P = 'src/game/stageFiles.json'; raw = open(P).read(); a = json.loads(raw); q = lambda x: json.dumps(x, separators=(',', ':'), ensure_ascii=False); n = {}
def out(level, f): return level in DROP.get(f, []) or (f == SHEET and level.split('-')[0] in WITHOUT and level not in stays)
L = {}
for k, v in a['levels'].items():
    L[k] = [[a['files'][i] for i in g] for g in v]
    for f in {f for g in L[k] for f in g if out(k, f)}: n[f] = n.get(f, 0) + 1
    L[k] = [[f for f in g if not out(k, f)] for g in L[k]]
files = list(dict.fromkeys(f for v in L.values() for g in v for f in g)); at = {f: i for i, f in enumerate(files)}
rest = {k: v for k, v in a.items() if k not in ('files', 'levels')}
if rest: sys.exit(f'this file has more in it than files and levels ({", ".join(rest)}): written by a newer recordfiles.mjs, record it again instead')
open(P, 'w').write('{"files":[\n' + ',\n'.join(q(f) for f in files) + '\n],"levels":{\n' + ',\n'.join(q(k) + ':' + q([[at[f] for f in g] for g in v]) for k, v in L.items()) + '\n}}\n')
print('taken out:', ', '.join(f'{f} of {c} levels' for f, c in n.items()) or 'nothing')
