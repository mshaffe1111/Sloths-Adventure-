"""ART-W5C create 1 (12-22): spec-feast.json, 5-2 and 5-3's pieces for gen789.py. Gens on Qwen-Image + the style LoRA, then edits of the
picked takes (run.sh copies each pick to out/pick-<piece>.png; seed 23 stands in when picks.txt names none)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
ST = ('slothadv style, painted storybook illustration, hand-painted 2D storybook platformer game asset, painterly detail, '
      'soft thin warm dark brown outline, soft rounded shading, one soft light from the upper left, pastel orchid sanctuary colours, ')
FLAT = ', seen flat from the side, the whole thing inside the picture with empty space all round it, isolated on a flat plain '
MINT, MAG = FLAT + 'pale mint green background', FLAT + 'solid bright magenta background'
NEG = ('text, letters, numbers, watermark, signature, frame, border, photo, 3d render, people, animal, sloth, bird, sky, clouds, cropped, '
       'cut off, gradient background, scenery behind, room, wall, floor, cast shadow, face, eyes, mouth, black outline, thick black lines, '
       'three-quarter view, perspective, top view')
SOFT = 'squashy, plump, soft enough to sink into'
items = []


def gen(name, prompt, w, h, neg='', bg=MINT, seeds=(11, 23, 37)):
    items.append({'name': name, 'prompt': ST + prompt + bg, 'neg': NEG + (', ' + neg if neg else ''), 'w': w, 'h': h, 'seeds': list(seeds)})


def edit(name, src, prompt, neg, w, h, seeds=(11, 23, 37), margin=0, **k):
    items.append({'name': name, 'src': src, 'prompt': prompt, 'neg': neg, 'w': w, 'h': h, 'margin': margin, 'seeds': list(seeds), **k})


# 5-2. The chair is first: its takes are looked at while the rest paint, and its pick feeds the poses.
gen('chair', 'one plump old-fashioned dusty rose velvet armchair in exact side profile, facing left, its deep soft puffy seat cushion on the '
    'left half standing out clearly in front, one low rolled arm, and on the right a tall upright straight BACK framed in thick carved '
    'brown wood with a broad flat polished brown wooden top rail like a little shelf, four short curled brown wooden legs, brass studs, '
    'a little cream lace on the arm, polite and charming', 1024, 1152, 'sofa, two chairs, stool, table, person sitting', seeds=(11, 23, 37, 51))
gen('table', 'one very long low wooden dining table in exact side view, a thick perfectly flat straight brown wooden table top running the '
    'whole width, a short cream lace runner hanging just below its edge in even scallops, sturdy evenly spaced carved brown wooden legs, '
    'nothing standing on the table top', 1792, 512, 'chairs, plates, cups, food, flowers, tablecloth to the floor, round table')
gen('cushion', 'one wide flat tufted floor cushion lying on the ground, seen exactly side-on with no top surface visible beyond a thin edge, '
    'three and a half times as wide as it is tall, dusty rose velvet, softly puffed rounded edges, one button dimple, cream lace trim '
    'along its side, ' + SOFT + ', the only object in the picture', 1792, 512,
    'chair, armchair, sofa, chaise, back, backrest, arms, armrest, legs, feet, second object, furniture')
# 5-3. The feast at bug size.
gen('sugar', 'one single big sugar cube, a hard solid square block with crisp straight edges and slightly rounded corners, flat level top, '
    'sparkling white sugar grains with faint warm gold and pale lilac glints', 1024, 1024,
    'bowl, spoon, two cubes, stack, ice, marshmallow, soft, melting, dice, dots')
gen('jelly', 'one plump wobbly moulded jelly dessert, glossy grape purple, a low broad dome with soft fluted sides and a wide gently '
    'rounded top, shiny highlights, bouncy', 1024, 768, 'plate, dish, spoon, fruit, cream, cake, gelatin cubes, slime, monster')
gen('cookie', 'one long thick golden brown biscuit lying flat like a ledge, a straight level top, rounded crumbly ends, baked chocolate chips '
    'along its side, dry and crunchy, about three times as wide as it is tall', 1536, 512, 'plate, stack, round cookie seen from above, bite, milk, cracks')
gen('crumbs', 'six separate chunky broken pieces of a golden brown chocolate chip biscuit and a few small crumbs, spread out apart from each '
    'other in a row, nothing else', 1536, 512, 'plate, whole cookie, pile, bowl')
gen('cream', 'one long low bed of whipped cream lying on the ground, thick pillowy ivory swirls with soft pale rose shadows, a nearly level '
    'billowy top, gently rounded ends, ' + SOFT, 1792, 384, 'plate, cake, cherry, fruit, sugar cubes, cloud, snow, ice, bowl')
gen('icing', 'one long straight horizontal strip of cake seen from the side running the whole width, a thick smooth glossy lilac icing layer '
    'on top with a perfectly straight level slippery shining surface and short even rounded drips, a golden sponge layer below, even all '
    'along', 1792, 384, 'plate, cherries, candles, cake slice, round cake, swirls, bumps, curved top')
gen('cloth', 'one long straight horizontal edge of a giant tablecloth seen from the side running the whole width, crisp cream linen with a '
    'perfectly straight level flat top edge, rose and lilac orchid embroidery along it, even gentle folds, an even scalloped lace hem at '
    'the bottom', 1792, 512, 'table legs, plates, cups, curtain rod, curtain, chairs')
gen('hill', 'one broad low hill made of layered cake, three wide flat steps going up to a flat top in the middle, golden sponge layers, '
    'smooth cream and rose icing on each flat step, short drips, a few berries tucked at its foot', 1536, 1024,
    'plate, cake stand, candles, cherry on top, slice, pointed top, table')
gen('fork', 'one giant ornate old silver dessert fork standing perfectly upright like a tall tree, prongs at the top, the handle at the '
    'bottom, dim dusky lilac silver, simple and soft with little contrast', 640, 1600, 'spoon, knife, hand, food, plate')
gen('spoon', 'one giant ornate old silver teaspoon standing perfectly upright like a tall tree, the round bowl at the top, the handle at the '
    'bottom, dim dusky lilac silver, simple and soft with little contrast', 640, 1600, 'fork, knife, hand, food, plate')
gen('teapot', 'one giant tall china teapot standing like a tower, dim dusky lilac and faded cream with faint painted orchids, a curved '
    'spout and a domed lid, simple and soft with little contrast', 1024, 1152, 'cups, steam, table, hand')
gen('ribbon', 'one long wide satin ribbon hanging straight down, deep rose with thin gold edges, evenly rippling from side to side all the '
    'way, a neat swallow-tail end at the bottom', 512, 1792, 'bow, knot, gift box, curl, two ribbons, rope, hand')
# Edits of the picks.
KEEP = ('Keep exactly the same armchair: the same rose velvet, the same carved brown wooden back with its flat wooden top rail, the same lace, '
        'studs and legs, the same size, the same side view facing left, the same painted style and the same plain background. ')
CN = 'text, watermark, face, eyes, mouth, hands, arms of a person, shoes, second chair, different colour, floor, shadow, black outline, motion lines'
P = 'file:out/pick-chair.png'
edit('chairbow', P, KEEP + 'Change only its pose: the whole armchair politely BOWS, tipping forward to the left on its two front legs, its '
     'back legs lifted off the ground, the tall back leaning far forward.', CN, 1024, 1152)
edit('chairhop', P, KEEP + 'Change only its pose: the whole armchair is in the middle of a little HOP, up in the air, all four legs tucked '
     'up and bent under it, the seat cushion bouncing up a little.', CN, 1024, 1152)
edit('chairsilly', P, KEEP + 'Change only its pose: caught sneaking and pretending to be furniture, the armchair is frozen on tiptoe, '
     'leaning back to the right, one front leg stretched out forward in mid step and lifted off the ground.', CN, 1024, 1152)
edit('cookiecrack', 'file:out/pick-cookie.png', 'Keep exactly the same biscuit in the same place at the same size, the same painted style and '
     'the same plain background. Change only this: the biscuit is now badly cracked, with three deep dark jagged cracks running from top to '
     'bottom through it and small crumbs falling just below it, still in one piece with a level top.', 'text, watermark, plate, bite, black '
     'outline, different background, face', 1536, 512)
edit('beetle', 'file:refs/beetle-asleep.png', 'Repaint this same sleeping blue-green beetle large and finely detailed: the same smooth round '
     'domed shell with its golden sheen, broad and low, the same sleepy head tucked down on its paws with eyes shut and the same tiny gold '
     'bow tie, no bubble, the same side view facing right, soft thin warm dark brown outline, soft painted shading, on the same flat plain '
     'background.', 'text, watermark, open eyes, bubble, standing, black outline, scenery, floor, shadow, two beetles, spots',
     1536, 1024, margin=0.12, pad=[232, 60, 200])
json.dump({'items': items}, open(os.path.join(H, 'spec-feast.json'), 'w'), indent=1)
g = [i for i in items if 'src' not in i]; e = [i for i in items if 'src' in i]
print(len(g), 'gens', sum(len(i['seeds']) for i in g), 'takes;', len(e), 'edits', sum(len(i['seeds']) for i in e), 'takes')
