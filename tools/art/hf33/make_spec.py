"""ART-33: writes tools/art/hfnext/spec-33a.json (run.sh reads specs from tools/art/hfnext/): batch 1 = the giant's first takes
(lit, two prompts x two seeds, each relit dark in the same run), the glowworm thread (lit plain / knotted, then dark and gold relit
from s11), the eye blink (half, shut from w3-props#catEyes).   python3 -I tools/art/hf33/make_spec.py"""
import json
from pathlib import Path
R = Path(__file__).resolve().parents[3]
G = 'gh:COMMIT:reference/art/hf33/starts/'
REF_W3 = 'gh:COMMIT:reference/art/hfnext/starts2/ref-w3.png'
STYLE = ('in exactly the hand-painted storybook style of the cute brown sloth in the second image: the same soft brown fur, the same '
         'cream face with dark brown eye stripes, fine thin dark linework, soft painterly gouache shading, muted colours')
BODY = ('It is NOT a big version of the little sloth: it is his enormous, very old, gentle cousin, an ancient giant GROUND sloth, a '
        'prehistoric megatherium: a huge heavy shaggy body with massive rounded hips higher than its shoulders, long thick shaggy fur '
        'hanging down in ragged locks under its belly and flanks, a thick heavy tail resting on the ground behind. Four long, thick, '
        'pillar-like legs, the belly held high with open space under it between the legs. It walks on the SIDES of its feet with its '
        'big, long, curved pale claws turned inward: three big curved claws on each front foot, gentle but clearly there. The head is '
        'long and low, held forward and down on a thick neck, a long greying muzzle, with the same gentle face as the little sloth (cream '
        'face, dark brown eye stripes), its eyes gently closed (it is blind), a calm kind expression. Greyer, older brown fur than the little '
        'sloth. All four legs clearly visible and separate: the two near-side legs in front, the two far-side legs a little darker behind them.')
GIANT_NEG = ('photo, 3d render, blurry, text, letters, watermark, frame, border, scenery, cave, ground plane, grass field, sky, background, '
             'cast shadow, extra animals, people, baby, small, chibi, big eyes, open eyes, shiny eyes, bag, satchel, strap, bandages, '
             'wristbands, clothes, standing upright, on two legs, bear, dog, horse, dinosaur, teeth, fangs, angry, scary, horns, spikes, '
             'cropped, cut off, short legs, stubby legs, belly touching the ground, tiny claws, missing legs, extra legs, five legs, thick black outline, flat vector, clip art')
LIT = 'Even, soft, fully lit, warm light. Keep the flat plain grey background around it.'
spec = {'tag': '33a', 'edits': []}
E = spec['edits']
MOSS = ('Its back and hips are covered in a thick blanket of soft green moss like a little green hill, with a few small ferns, and strands '
        'of moss hanging down its flanks, in the style of the moss and ferns in the third image.')
E.append({'name': 'giantA', 'src': G + 'giant.png', 'refs': [G + 'ref-pokey.png', REF_W3], 'w': 1536, 'h': 1024, 'seeds': [11, 23, 37],
          'prompt': f'Repaint the first image as one enormous ancient giant ground sloth, seen exactly side-on, facing right, walking slowly on all fours, {STYLE}. {BODY} {MOSS} {LIT}',
          'neg': GIANT_NEG})
DARK = ('Relight the first image as night in a pitch-dark glowworm cave. Keep the animal EXACTLY the same: the same pose, outline, size, '
        'position, moss and fur. Make the whole animal very dark, deep blue-black, its fur and face only just readable, with a thin bright '
        'blue-green rim of glowworm light catching only its top edges: along its mossy back, the top of its head and muzzle, the fronts of its '
        'legs and the tips of its claws, as if lit from above and behind by blue-green glowworms. Keep the flat plain grey background.')
for name in ('giantA',):
    for s in (11, 23):
        E.append({'name': f'dark{name[-1]}{s}', 'src': f'b:hfpokey/edits/{name}-s{s}.png', 'w': 1536, 'h': 1024, 'seeds': [5],
                  'prompt': DARK, 'neg': 'daylight, bright, warm light, orange, changed pose, different animal, extra animals, background scenery, cave walls, ground, text'})
MUDSTYLE = ('in exactly the hand-painted storybook style of the second image: soft painterly gouache shading, fine thin dark linework, muted '
            'colours')
E.append({'name': 'print', 'src': G + 'print.png', 'refs': [REF_W3], 'w': 1536, 'h': 512, 'seeds': [11, 23],
          'prompt': f'Repaint the first image {MUDSTYLE}: a flat floor of soft wet brown cave mud seen from a low angle, with ONE huge footprint '
                    'pressed deep into it exactly where the dark oval is: the print of a giant ground sloth walking on the side of its foot, a long '
                    'smooth hollow with a squeezed-up rim of mud round its back edge and three long deep curved claw gouges dragged forward out of '
                    'its front, wet and glistening a little in the hollows. Keep the flat plain grey background above the mud.',
          'neg': 'photo, 3d render, text, watermark, frame, border, animal, sloth, foot, paw, toes, five toes, human footprint, shoe print, tyre track, '
                 'water puddle, rocks, plants, grass, moss, mushrooms, sky, cave walls'})
E.append({'name': 'wall', 'src': G + 'wall.png', 'refs': [REF_W3], 'w': 768, 'h': 1152, 'seeds': [11, 23],
          'prompt': f'Repaint the first image {MUDSTYLE}: a tall wall of hard PACKED brown mud plugging a cave tunnel, seen exactly side-on, '
                    'dried in rough layers and slabs with cracks, a few grey stones and old dead roots packed into it, a thin crust of moss on its '
                    'top, solid, heavy, too hard to dig by paw. Keep the flat plain grey background around it.',
          'neg': 'photo, 3d render, text, watermark, frame, border, brick, bricks, masonry, man-made, door, gate, wood planks, house, animals, '
                 'people, sloth, water, waterfall, glow, lights, sky, background scenery'})
E.append({'name': 'wallX', 'src': 'b:hfpokey/edits/wall-s11.png', 'w': 768, 'h': 1152, 'seeds': [5, 17],
          'prompt': 'Keep the first image EXACTLY the same style, colours and size, but the packed mud wall has been SMASHED by a giant stamp: '
                    'its middle and top are broken away and gone, leaving only a low, ragged, broken stub of packed mud at the bottom, lower than a '
                    'third of its old height, with broken slabs and lumps of mud fallen on the ground around it and a little dust, the old roots '
                    'snapped. The way through is open. Keep the flat plain grey background where the wall was.',
          'neg': 'whole wall, intact wall, tall wall, door, hole through a standing wall, bricks, photo, 3d render, text, animals, people, glow, background scenery'})
TH = ('Repaint the first image as one long hanging thread of glowworms in a cave, seen side-on, in exactly the hand-painted storybook style of '
      'the glowing hanging threads in the second image: soft painterly gouache, fine thin dark linework, muted colours. A thin silky strand '
      'hangs perfectly straight down the whole height of the picture, from the top edge to the bottom edge, beaded along its whole length '
      'with small soft glowing blue-green glowworm beads exactly where the beads are in the first image, evenly spaced, each with a soft cyan '
      'halo, tiny clear droplets of silk between them.')
KN = ' Where the first image has a clump, a little knot of several glowworms bunched together on the thread, glowing.'
TNEG = ('photo, 3d render, text, watermark, frame, border, cave walls, rocks, ground, background scenery, plants, leaves, vine, rope, chain, '
        'necklace, pearls, jewels, beads on a string, lamp, LED, christmas lights, bulbs, wires, many threads, branching, curled, curved')
E.append({'name': 'thread', 'src': G + 'thread.png', 'refs': [REF_W3], 'w': 512, 'h': 1536, 'seeds': [11, 23],
          'prompt': TH + ' Keep the flat plain grey background.', 'neg': TNEG})
E.append({'name': 'threadK', 'src': G + 'thread-knot.png', 'refs': [REF_W3], 'w': 512, 'h': 1536, 'seeds': [11, 23],
          'prompt': TH + KN + ' Keep the flat plain grey background.', 'neg': TNEG})
for n in ('thread', 'threadK'):
    E.append({'name': f'tdark{n[6:]}', 'src': f'b:hfpokey/edits/{n}-s11.png', 'w': 512, 'h': 1536, 'seeds': [5],
              'prompt': 'Keep the first image EXACTLY the same thread, the same beads in the same places, but the glowworms are asleep and unlit: dull dark grey-blue beads with no glow and no halo, the silk strand dim. Keep the flat plain grey background.',
              'neg': 'glow, halo, bright, light, changed layout, moved beads, extra beads, background, text'})
    E.append({'name': f'tgold{n[6:]}', 'src': f'b:hfpokey/edits/{n}-s11.png', 'w': 512, 'h': 1536, 'seeds': [5],
              'prompt': 'Keep the first image EXACTLY the same thread, the same beads in the same places, but every glowworm glows a warm rich GOLD instead of blue-green: golden beads with a soft warm golden halo, the silk catching golden light. Keep the flat plain grey background.',
              'neg': 'blue, green, cyan, teal, changed layout, moved beads, extra beads, background, text'})
EYES = ('Keep the first image EXACTLY the same: the same two amber cat eyes in the dark, the same dark fur round them, the same '
        'size and position, the same hand-painted style, but remove the purple smear: the dark fur fades softly and evenly into plain flat '
        'black at its edges, no purple, no ragged brush edge. ')
E.append({'name': 'eyeO', 'src': G + 'eyes.png', 'w': 1024, 'h': 512, 'seeds': [11, 23],
          'prompt': EYES + 'Both eyes stay WIDE OPEN exactly as they are, the same amber irises, slit pupils and highlights.',
          'neg': 'purple, magenta, violet, haze, smear, ragged edge, closed eyes, changed eyes, nose, mouth, whole face, cat face, ears, teeth, background, text'})
E.append({'name': 'eyeH', 'src': G + 'eyes.png', 'w': 1024, 'h': 512, 'seeds': [11, 23],
          'prompt': EYES + 'Only change the eyelids: both eyes are HALF CLOSED, sleepy: the dark furry upper lids have come down over the top half of each eye, so only the lower half of each amber eye shows, a narrower glowing slit.',
          'neg': 'purple, magenta, haze, smear, open eyes, wide eyes, round eyes, changed face, nose, mouth, whole face, cat face, ears, teeth, background, text'})
E.append({'name': 'eyeS', 'src': G + 'eyes.png', 'w': 1024, 'h': 512, 'seeds': [11, 23],
          'prompt': EYES + 'Only change the eyelids: both eyes are FULLY SHUT: the dark furry lids are closed, only two thin curved closed-eye lines where the eyes were, with the faintest amber glow along the lash line.',
          'neg': 'purple, magenta, haze, smear, open eyes, half open, amber iris, pupil, changed face, nose, mouth, whole face, cat face, ears, teeth, background, text'})
# the lead 10:25: a small pale CAVE FROG for 3-3's frog line (K7), all six frog-atlas poses frogLineArt draws in ONE picture (startsfrog.py),
# so each take is one consistent frog; cut back to frog-atlas's boxes and anchors (frogAtlasData.ts), drawn 30x22 sitting (a quarter of Pokey)
E.append({'name': 'frog', 'src': G + 'frog.png', 'w': 1536, 'h': 1024, 'seeds': [11, 23],
          'prompt': 'Repaint the first image keeping EXACTLY the same six frogs: the same six poses, outlines, sizes and positions, the same '
                    'hand-painted storybook style with fine dark linework, but each one is now a small PALE CAVE FROG that has lived its whole '
                    'life in the dark: milky white skin with the faintest pink and grey, soft and almost translucent, faint pale grey mottling '
                    'instead of spots, a slightly lighter belly, small pale milky eyes. No bright colour anywhere. All six are the same frog. '
                    'Keep the flat plain grey background.',
          'neg': 'blue, bright blue, poison dart frog, black spots, green, yellow, orange, red, bright colours, extra frogs, merged frogs, '
                 'changed poses, background scenery, ground, water, text, photo, 3d render'})
# LAST (after every other take, so the lead can stop them before they run if the giant's first takes fail): the giant's extra paintings,
# chained from its lit takes s11 and s23: the look-back (head turned to the viewer), asleep lying down, and the body plate (near legs
# taken away, the flank painted where they were) that the near legs are cut over.
KEEP = ('Keep the animal EXACTLY the same: the same ancient giant ground sloth, the same size, fur, colours, moss, claws, face and style. ')
for sd in (11, 23):
    src = f'b:hfpokey/edits/giantA-s{sd}.png'
    E.append({'name': f'look{sd}', 'src': src, 'w': 1536, 'h': 1024, 'seeds': [7],
              'prompt': KEEP + 'Its body, legs and tail stay exactly where they are, side-on, facing right; only its head and neck turn round toward the viewer, '
                        'so we see its old gentle face from the front: cream face, dark brown eye stripes, eyes closed (it is blind), long muzzle, calm and '
                        'kind. Keep the flat plain grey background.',
              'neg': GIANT_NEG + ', open eyes, side view of the head, profile head'})
    E.append({'name': f'sleep{sd}', 'src': src, 'w': 1536, 'h': 1024, 'seeds': [7],
              'prompt': KEEP + 'Now it is lying down ASLEEP on its belly on the ground, side-on, facing right, its legs folded under it and its big claws '
                        'tucked in, its long head resting low on its front paws, its thick tail curled along the ground, eyes closed, peaceful, its mossy back '
                        'a long low hill. Keep the flat plain grey background.',
              'neg': GIANT_NEG + ', standing, walking, on its back, belly up'})
    E.append({'name': f'plate{sd}', 'src': src, 'w': 1536, 'h': 1024, 'seeds': [7],
              'prompt': KEEP + 'Take away ONLY its two near-side legs (the two front-most legs, nearest the viewer): where they were, paint its shaggy '
                        'flank and belly fur, continuing naturally. The two far-side legs, the head, the tail and everything else stay exactly the same and '
                        'in exactly the same place. Keep the flat plain grey background.',
              'neg': GIANT_NEG.replace('missing legs, ', '') + ', changed pose, moved head, new legs'})
out = R / 'tools/art/hfnext/spec-33a.json'
out.write_text(json.dumps(spec, indent=1))
print(out, len(E), 'items', sum(len(e['seeds']) for e in E), 'takes')
