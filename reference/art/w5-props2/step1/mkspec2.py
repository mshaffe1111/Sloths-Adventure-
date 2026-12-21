"""Write spec-w5p2.json (ART-W5PROPS step 2, the lead's rulings 12-21 4:27 PM): repaints A1-A3, B2 (edits of B1 s23/s37 + the seat as
its own piece), D1 bare stump; the keeps (B1 s23/s37, B3 s11, C1 s23, C2 s23/s37, C3 s11) regenerated at their seeds for the cut."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
P1 = {it['name']: it for it in json.load(open(os.path.join(H, 'spec-w5p1.json')))['items']}
ST = ('slothadv style, painted storybook illustration, hand-painted 2D storybook platformer game asset, painterly detail, '
      'clean dark cartoon outline, soft rounded shading, pastel orchid sanctuary colours, ')
MINT = ', seen flat from the side, the whole thing inside the picture, isolated on a flat plain pale mint green background'
MAG = ', seen flat from the side, the whole thing inside the picture, isolated on a flat plain solid bright magenta background'
NEG = P1['a1-cushion']['neg']
NOBEAST = ', animal, creature, beast, sleeping animal, face, eyes, mouth, nose, ears, paws, paw pads, claws, legs, tail, head, body'
S3 = [11, 23, 37]
items = []


def gen(name, prompt, w, h, neg=NEG, bg=MINT, seeds=S3):
    items.append({'name': name, 'prompt': ST + prompt + bg, 'neg': neg, 'w': w, 'h': h, 'seeds': seeds})


def keep(name, seeds):
    it = dict(P1[name]); it['seeds'] = seeds; items.append(it)


# keeps first (cheap, needed for the cut)
keep('b1-trolley', [23, 37]); keep('b3-wheel', [11]); keep('c1-pot', [23]); keep('c2-rug', [23, 37]); keep('c3-cup', [11])
gen('a1-flat', 'one wide flat floor cushion lying on the ground, very wide and low like a thick mattress pad, three and a half '
    'times as wide as it is tall, dusty rose pink velvet like an old armchair, softly puffed rounded edges, one deep button dimple in '
    'the middle of its top, a little cream lace trim along its side, a broad flat top, squashy, soft enough to sink into', 1792, 512,
    NEG + ', round pouf, tall, stool, legs')
gen('a2-roll', 'one long plain soft bolster cushion lying flat on the ground, a very long low padded roll like a rolled mattress, '
    'dusty rose velvet with thin lilac piping, button tufting in a row along it, softly rounded ends, a long flat top edge to walk '
    'along, squashy, soft enough to sink into', 1792, 384,
    NEG + ', sofa, chaise longue, couch, day bed frame, furniture, legs, feet, arms, armrest, backrest, scroll ends, wood')
gen('a3-moss', 'one long low flat mound of soft pale silvery sage green moss lying on the ground like a mattress, plush and deep, '
    'an even nearly flat top, gently rounded ends, tiny white and pale pink flowers dotted over the top, a few dew drops',
    1792, 384, NEG + ', rock, stone, dirt, soil, grass blades, tree' + NOBEAST, MAG)
gen('b4-seat', 'one small round dusty rose cushioned seat on a little folding brass bracket arm, the bracket sticking out sideways '
    'from a short brass hinge plate on its left edge, cream lace trim on the cushion, a tiny tea-trolley part', 1024, 768,
    NEG + ', chair, stool, legs, wheels, trolley, table')
gen('d1-stump', 'one short plain cut tree stump, bare brown bark all round with vertical bark grooves, a flat clean cut top showing '
    'pale wood rings, a few short roots at its foot, sturdy, a little shorter than it is tall', 1024, 1152,
    NEG + ', fern, moss, moss cap, flowers, leaves, mushrooms, grass, door, window, face, carving')
EP = ('Keep the picture exactly the same: the same tea trolley in the same place at the same size, the same colours, teapot, cups, '
      'lace and plain pale mint green background. Change only this: the little round pink cushioned seat now sits OUT TO THE SIDE of '
      'the trolley on a small brass fold-down arm, sticking straight out sideways from the trolley\'s left end at sitting height, '
      'clearly separate from the trolley, offered like an invitation to sit.')
for s in (23, 37):
    items.append({'name': f'b2-side-from{s}', 'src': f'file:out/b1-trolley-s{s}.png', 'prompt': EP,
                  'neg': 'text, watermark, wheels, face, eyes, mouth, monster, different background', 'w': 1328, 'h': 800,
                  'margin': 0, 'seeds': [11, 23]})
json.dump({'items': items}, open(os.path.join(H, 'spec-w5p2.json'), 'w'), indent=1)
print(len(items), 'items', sum(len(i['seeds']) for i in items), 'takes')
