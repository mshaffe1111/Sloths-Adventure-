"""Write spec-w5p1.json (ART-W5PROPS, 12-21): 5-1's missing pieces, step 1 (3 takes each). python mkspec.py
Gen items run through reference/art/hf789/gen789.py (Qwen-Image + style LoRA 0.8); the B2 items are Qwen-Image-Edit-2511 edits of
each B1 take (margin 0, same size, so the edit keeps the frame and lines up)."""
import json, os
ST = ('slothadv style, painted storybook illustration, hand-painted 2D storybook platformer game asset, painterly detail, '
      'clean dark cartoon outline, soft rounded shading, pastel orchid sanctuary colours, ')
MINT = ', seen flat from the side, the whole thing inside the picture, isolated on a flat plain pale mint green background'
MAG = ', seen flat from the side, the whole thing inside the picture, isolated on a flat plain solid bright magenta background'
NEG = ('text, letters, numbers, watermark, signature, frame, border, photo, 3d render, people, animal, sloth, bird, sky, clouds, '
       'cropped, cut off, gradient background, scenery behind, room, wall, floor, table, cast shadow, face, eyes, mouth')
S3 = [11, 23, 37]
items = []


def gen(name, prompt, w, h, neg=NEG, bg=MINT):
    items.append({'name': name, 'prompt': ST + prompt + bg, 'neg': neg, 'w': w, 'h': h, 'seeds': S3})


# A: soft ground he walks across (its top is where his feet go)
gen('a1-cushion', 'one plump round floor cushion pouf, wide and low, dusty rose pink velvet like an old armchair, puffy bulging rounded '
    'sides, one deep button dimple in the middle of its top, soft tufting, a little cream lace trim round its side, a broad nearly flat '
    'gently domed top, squashy, soft enough to sink into', 1664, 640)
gen('a2-bolster', 'one long soft bolster day-bed cushion, very long and low, dusty rose velvet with lilac piping like an old armchair, '
    'puffy and plump, button tufting in a row along it, round tasselled ends, a cream lace frill along its bottom edge, a long nearly '
    'flat top edge, squashy, soft enough to sink into', 1792, 576)
gen('a3-mossbed', 'one long low thick mound of soft sleepy moss like a pillow, very pale silvery sage green moss, fluffy and deep and '
    'plush, puffy rounded ends, tiny white and pale pink flowers dotted over it, a few dew drops, a long nearly flat gently rounded top '
    'edge, cosy, soft enough to sink into', 1792, 576, NEG + ', rock, stone, dirt, soil, grass blades, tree', MAG)
# B: the polite tea trolley (body without wheels; the wheel is its own cut)
TNEG = NEG + ', wheel, wheels, castors, monster, teeth, claws, arms, legs walking'
gen('b1-trolley', 'a small polite antique tea trolley cart, low and long, a carved wooden frame painted cream with brass rails and brass '
    'corner knobs, two shelves, a white lace cloth on the top shelf, a little china teapot with lilac flowers and two teacups on top, '
    'a small round dusty rose cushioned seat folded flat up against its front end on brass hinges, short legs ending in small round '
    'brass axle hubs, no wheels, charming and a little too eager, leaning slightly forward', 1328, 800, TNEG)
gen('b3-wheel', 'one single round cart wheel seen straight face-on, a perfect circle, cream painted wooden spokes, a brass rim and a '
    'round brass hub in the middle, a tiny lace ribbon tied to one spoke, flat front view, centered', 1024, 1024,
    NEG + ', perspective, tilted, angled, oval, cart, two wheels, bicycle')
# C: three small hard things to hop
gen('c1-pot', 'one small terracotta flower pot fallen over on its side, a little spill of dark soil and a pink orchid stem with two '
    'blooms lying out of its mouth, the pot solid hard clay', 1024, 864)
gen('c2-rug', 'one rolled-up woven rug lying on its side, a tight firm long roll of thick carpet tied with two cords, deep plum and '
    'rose patterned weave, a fringe of tassels at both ends, its spiral end showing, solid and firm', 1408, 672)
gen('c3-cup', 'one white china teacup lying tipped over on its side, a lilac flower pattern and a gold rim, its handle sticking up, '
    'solid hard porcelain, no saucer', 1024, 864, NEG + ', saucer, spilled tea, liquid')
# B2: each B1 take with the seat held OUT (edit, same frame)
EP = ('Keep the picture exactly the same: the same tea trolley in the same place at the same size, the same colours, the same teapot, '
      'cups and lace, the same flat plain pale mint green background. Change only one thing: the small round rose cushioned seat at '
      'its front end swings down on its brass hinges and is held straight out in front of the trolley, level, offered like an '
      'invitation to sit.')
for s in S3:
    items.append({'name': f'b2-offer-from{s}', 'src': f'file:out/b1-trolley-s{s}.png', 'prompt': EP,
                  'neg': 'text, watermark, wheels, face, eyes, mouth, monster, different background', 'w': 1328, 'h': 800,
                  'margin': 0, 'seeds': [11]})
json.dump({'items': items}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'spec-w5p1.json'), 'w'), indent=1)
print(len(items), 'items', sum(len(i['seeds']) for i in items), 'takes')
