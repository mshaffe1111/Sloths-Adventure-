"""ART-33: write (or rewrite) 3-3's rows in reference/art/CATALOG-MASTER.csv from the cuts, the trunk-top rows' template
(tools/art/hfw3trunk/catalog.py); then `python3 tools/art/catalog_master.py --emit` and bump the inventory test's count.
DRAFT (12-05 10 AM): the text of every row is here; the numbers come from each cut's picks.json / giant.json. A piece with no cut yet
is SKIPPED and named (no row without its art).
    python3 -I tools/art/hf33/catalog.py
Parts: W33GIANT (w3-giant#<part> and #<part>-dark, #look, #sleep), W33MUD (w3-mud#print, #wall, #wallBroken), W33THREAD
(w3-thread#lit/dark/gold tiles + #knot*), W33EYES (w3-props#catEyesOpen/Half/Shut: the blink, clean edge), W33FROG
(frogcave-atlas#idle/prep/hop/hopl/high/land: the pale cave frog, the lead 10:25)."""
import csv, io, json, os, sys
from PIL import Image
P = 'reference/art/CATALOG-MASTER.csv'; PU = 89.1; BR = 'origin/t-art-33:'
SRC = ('ART-33 2026-12-05 (3-3 \'Walk When It Walks\'; HF Qwen-Image-Edit-2511 img2img from paste-ups tools/art/hf33/starts*.py built on '
       'the game\'s own art (Pokey\'s head hero-standard.webp, World 3\'s kit w3.webp and moss/fern ref-w3.png, w3-props#catEyes), '
       'spec-33a, ONE sandbox; cut tools/art/hf33/cut*.py)')
NOFIT_GROTTO = ('1 home forest: a blind giant of the dark belongs underground; 2 sunlit river: daylight; 4 slate and mist: stone heights, '
                'no mud caves; 5 flower garden: bright; 7 sand-stone ruins: dry; 9 lava and ash: nothing mossy lives; 10 fortress: made things')
PIECES = {
    # the giant: one row per part (lit) and its -dark twin; layer from giant.json (far / back / body / front / near)
    'giant': dict(dir='reference/art/hf33/cut/giant/', part='W33GIANT', idp='w3-giant#',
                  kind='giant ground sloth part ({name}): 3-3\'s ancient, mossy, blind giant, 5x Pokey standing, drawn in parts (K6)',
                  worlds=('USED none | COULD 3 Glow Grotto: 3-3\'s giant (walks, stops and listens; Pokey walks under it, beat 7; the reveal, beat 8); '
                          '6 Deep Mangrove: a mossy giant wading the black swamp; 8 Twilight Treetops: a sleeping giant as a far silhouette'),
                  nofit=NOFIT_GROTTO,
                  slot='creature parts (ENG-33B K6): draw order far, back, body, front, [Pokey], near; each part turns at its pivot (giant.json)',
                  footing='none: no one stands on it; its feet stand on the floor line (giant.json at_world y 0); Pokey walks UNDER the belly between the legs',
                  layer_map={'far': 'creature behind', 'back': 'creature behind', 'body': 'creature behind', 'front': 'creature behind',
                             'near': 'creature FRONT (over Pokey)'}),
    'mud': dict(dir='reference/art/hf33/cut/mud/', part='W33MUD', idp='w3-mud#',
                kinds={'print': 'giant 3-claw mud print: a long hollow with a squeezed rim and three claw gouges, as wide as Pokey is tall',
                       'wall': 'packed mud wall (whole): a tunnel plug of hard layered mud, stones and old roots, ~1.8 Pokey tall',
                       'wallBroken': 'packed mud wall (broken by the giant\'s stamp): a low ragged stub and fallen lumps, the way open'},
                worlds=('USED none | COULD 3 Glow Grotto: 3-3\'s giant prints (each stop lands on one; a firm print is a respawn) and its exit wall '
                        '(beat 8, the last stamp breaks it); 6 Deep Mangrove: prints in swamp mud; 1 home forest: a big creature\'s track (mud re-tinted)'),
                nofit=NOFIT_GROTTO.replace('1 home forest: a blind giant of the dark belongs underground; ', ''),
                slots={'print': 'floor decal on the floor top (ENG-33B: the giant\'s old prints; a firm print is a respawn point)',
                       'wall': 'solid gate (puzzleKit gate: closed) at 3-3\'s exit', 'wallBroken': 'the same gate, open (drawn after the stamp)'},
                footing={'print': 'none: drawn ON the floor top, its rim line on the floor line; flat, walked over',
                         'wall': 'solid while whole: a wall, not a platform (rough top, no footing)', 'wallBroken': 'walked over: the stub is under 0.3 Pokey'}),
    'thread': dict(dir='reference/art/hf33/cut/thread/', part='W33THREAD', idp='w3-thread#',
                   kinds={'lit': 'glowworm thread tile (lit): a silk strand with glowworms, one side then the other, repeating down (24 world px wide)',
                          'dark': 'glowworm thread tile (dark): the worms asleep, unlit', 'gold': 'glowworm thread tile (gold): the worms glowing gold',
                          'knot': 'glowworm thread knot: a paw-wide wad of silk and bunched glowworms (12 world px)'},
                   worlds=('USED none | COULD 3 Glow Grotto: 3-3\'s threads (swing on the giant\'s steps, still in its stops), 3-4 and 3-8\'s fuse threads '
                           '(K3); 8 Twilight Treetops: glowworm threads at night; 6 Deep Mangrove: glowworms over black water'),
                   nofit=NOFIT_GROTTO.replace('1 home forest: a blind giant of the dark belongs underground', '1 home forest: daylight'),
                   slot='K3 thread (ENG-33A threadArt.ts drawThread): a tile repeated down the thread, 34 world px a repeat (two worms 17 apart)',
                   footing='none: climbed as a vine (rope.ts), not stood on'),
    'eyes': dict(dir='reference/art/hf33/cut/eyes/', part='W33EYES', idp='w3-props#catEyes',
                 kinds={'Open': 'the Prowler\'s amber eye pair, open (clean edge, no purple smear)', 'Half': 'the amber eye pair, half shut (blink)',
                        'Shut': 'the amber eye pair, shut (blink)'},
                 worlds=('USED none | COULD 3 Glow Grotto: far back in the dark, the Prowler watching (3-3\'s end, 3-8, 3-9; K4); 8 Twilight Treetops: '
                         'eyes in the night canopy'),
                 nofit=NOFIT_GROTTO.replace('1 home forest: a blind giant of the dark belongs underground', '1 home forest: daylight'),
                 slot='K4 eyes (ENG-33A eyesPiece.ts): scenery far back, open / half / shut, no hit box', footing='none: scenery far back'),
    'frog': dict(dir='reference/art/hf33/cut/frog/', part='W33FROG', idp='frogcave-atlas#',
                 kind='pale cave frog ({name}): frog-atlas\'s pose repainted milky white, same box and anchor (frogAtlasData.ts), drawn 30x22 sitting',
                 worlds=('USED none | COULD 3 Glow Grotto: 3-3\'s frog line (K7: hops one print on with each of the giant\'s steps, bounced by its stamp); '
                         '6 Deep Mangrove: pale frogs in black water'),
                 nofit=NOFIT_GROTTO.replace('1 home forest: a blind giant of the dark belongs underground', '1 home forest: a cave animal, not a forest one'),
                 slot='K7 frog line (ENG-33A frogLineArt.ts): the same frames as frog-atlas (idle, prep, hop, hopl, high, land), so the sheet swaps in',
                 footing='none: a small animal, not stood on'),
}


def main():
    raw = open(P, newline='').read(); rows = list(csv.reader(io.StringIO(raw))); h = rows[0]; ix = {k: i for i, k in enumerate(h)}
    tl = next(r for r in rows if r[0] == 'w3-trunktop#topA')
    rows = [r for r in rows if not any(r[0].startswith(p['idp']) and r[ix['part']] == p['part'] for p in PIECES.values())]
    new = []
    for key, p in PIECES.items():
        pj = p['dir'] + ('giant.json' if key == 'giant' else 'picks.json')
        if not os.path.exists(pj):
            print('SKIP', key, '(not cut yet:', pj, 'missing)'); continue
        print('TODO', key, ': rows from', pj)  # filled when the cut lands (the cut decides names, sizes, cpu)
    if not new:
        print('no rows written (nothing cut yet)'); return
    # (write: as tools/art/hfw3trunk/catalog.py, after the last w3-trunktop# row)


main()
