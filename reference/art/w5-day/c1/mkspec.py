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


# 5-2 (ENG-W5C's sizes). The chair is first: its takes are looked at while the rest paint, and its pick feeds the poses.
WOODBACK = 'thick carved brown wood with a broad perfectly flat polished top rail like a little shelf'
gen('chair', 'one plump old-fashioned little armchair in exact side profile, facing RIGHT: on the left a tall upright straight wooden back that is very thick, about two fifths of the whole width, made of ' + WOODBACK +
    ', on the right a low deep puffy dusty rose velvet seat cushion sticking far out in front, squashy and soft, one small low rolled rose '
    'arm, four short curled brown wooden legs, brass studs, a little cream lace, polite and charming', 832, 960,
    'sofa, two chairs, stool, table, person sitting, facing left', seeds=(11, 23, 37, 51))
gen('back', 'one tall narrow straight upright dining chair back standing on its own like a post, ' + WOODBACK + ', the same width all the way '
    'down, simple carved orchid leaves down its front, solid wood, hard', 512, 1216, 'seat, cushion, fabric, legs, whole chair, gaps, spindles, tree')
gen('trapseat', 'one small deep plump dusty rose velvet seat cushion lying flat, about twice as wide as it is tall, puffy and button tufted, cream lace '
    'round its foot, ' + SOFT, 832, 576, 'chair, back, arms, legs, wood, second cushion')
gen('table', 'one very long dining table in exact side view running the whole width, a thick perfectly flat straight bare brown wooden table '
    'top, and hanging below the wooden edge a cream linen cloth in plain straight even vertical folds down to an even scalloped lace hem, '
    'nothing standing on the table top', 1536, 640, 'chairs, plates, cups, food, flowers, legs, round table, cloth on top of the wood')
gen('bounce', 'one round very fat springy cushion lying on the ground, lilac velvet with a cream piped edge and one button in the middle of its high '
    'domed top, tight and bouncy like a trampoline', 896, 576, 'chair, back, arms, legs, stool, rose pink, second cushion')
# 5-3 (ENG-W5D's sizes). The feast at bug size.
gen('cube', 'one single big sugar cube, a hard solid square block with crisp straight edges and slightly rounded corners, flat level top, '
    'sparkling white sugar grains with faint warm gold and pale lilac glints', 768, 768,
    'bowl, spoon, two cubes, stack, ice, marshmallow, soft, melting, dice, dots')
gen('cream', 'one long low bed of whipped cream lying on the ground, thick pillowy ivory swirls with soft pale rose shadows, a nearly level '
    'billowy top, gently rounded ends, ' + SOFT, 1664, 384, 'plate, cake, cherry, fruit, sugar cubes, cloud, snow, ice, bowl')
gen('jelly', 'one plump wobbly moulded jelly dessert, glossy grape purple, a broad dome a little wider than it is tall with soft fluted sides and a wide gently '
    'rounded top, shiny highlights, bouncy', 1024, 640, 'plate, dish, spoon, fruit, cream, cake, gelatin cubes, slime, monster', seeds=(11, 23, 37, 51))
gen('jellybig', 'one very big wide wobbly moulded jelly dessert sitting flat on its base, glossy grape purple, two and a half times as wide as it is tall, soft fluted sides, '
    'a very broad smooth nearly level top across almost its whole width with no point, one soft highlight running along the top, bouncy', 1280, 576,
    'plate, dish, spoon, fruit, cream, cake, gelatin cubes, slime, monster, tall dome, peak, two jellies', seeds=(11, 23))
# (the lead: it must say "I will crack" at a glance, so even the whole one shows hairline cracks)
gen('cookie', 'one long golden brown biscuit lying flat like a ledge, a straight level top, very dry, brittle and crumbly, ragged crumbling ends, several fine dark '
    'hairline cracks running down from its top edge, baked chocolate chips along its side, clearly about to break, a little over three times as wide as it is tall', 1280, 448,
    'plate, stack, round cookie seen from above, bite, milk, soft, broken in two, wood, log, bread', seeds=(11, 23, 37, 51))
gen('icing', 'one long straight horizontal strip of thick smooth glossy lilac icing seen from the side running the whole width, a perfectly '
    'straight level slippery shining top and short even rounded drips along its lower edge', 1536, 384,
    'plate, cherries, candles, cake slice, sponge, round cake, swirls, bumps, curved top')
def face(name, prompt, neg):  # a wall that fills the picture edge to edge (ENG-W5D: one big picture, joined to itself on all four sides at the cut)
    items.append({'name': name, 'prompt': ST + prompt, 'neg': NEG + ', corner, vignette, tiles, wallpaper, ' + neg, 'w': 1152, 'h': 1088, 'seeds': [11, 23]})


face('clothface', 'a white linen tablecloth hanging in long soft vertical folds of uneven widths, filling the whole picture edge to edge, plain cloth, flat even light',
     'lace, pattern, embroidery, hem, table, curtain rod, window')
CAKE = ', a flat level top, small and dainty, delicious, on its own'
CN2 = 'plate, stand, candle, tall, slice, spoon, second cake, pointed top'
gen('cakea', 'one small round golden sponge cake with thick rose icing and soft drips and three little berries set low round its foot' + CAKE, 832, 704, CN2, seeds=(11, 23))
gen('cakeb', 'one small round lilac iced cake with a cream swirl border round its foot and tiny sugar petals on its side' + CAKE, 832, 704, CN2, seeds=(11, 23))
gen('cakec', 'one small round honey cake with golden glaze running down and a lace pattern of white icing on its side' + CAKE, 832, 704, CN2, seeds=(11, 23))
gen('ribbon', 'one long satin ribbon hanging straight down, a neat big bow at the very top, then one single narrow straight flat band all the way down, '
    'a swallow-tail end at the bottom, deep rose with thin gold edges', 448, 1536, 'gift box, two bands, two ribbons, rope, hand, curls')
gen('cloth', 'the side of a giant cream linen tablecloth hanging down from a perfectly straight level flat table edge that runs the whole width at the '
    'top, even gentle straight vertical folds, plain linen in the middle, and along the bottom a band of rose and lilac orchid embroidery and an '
    'even scalloped lace hem', 1024, 640, 'table legs, plates, cups, curtain rod, curtain, chairs, wood')
PLAIN = ', painted solid in its own plain natural colours, simple big shapes with little small detail, not see-through'  # (the game tints the far layer itself, ENG-W5D 24902ea51)
gen('farfork', 'one giant ornate silver dessert fork standing perfectly upright like a tall tower, prongs at the top' + PLAIN, 448, 1536, 'spoon, knife, hand, food, plate', seeds=(11, 23))
gen('farspoon', 'one giant ornate silver teaspoon standing perfectly upright like a tall tower, the round bowl at the top' + PLAIN, 448, 1536, 'fork, knife, hand, food, plate', seeds=(11, 23))
gen('farteapot', 'one giant round cream china teapot with painted lilac orchids standing like a castle, a curved spout and a domed lid' + PLAIN, 1024, 832, 'cups, steam, table, hand', seeds=(11, 23))
gen('farcup', 'one giant round cream china teacup with painted lilac orchids on its saucer standing like a tower, one curled handle' + PLAIN, 896, 704, 'steam, tea spilling, spoon, table, hand', seeds=(11, 23))
gen('farcakes', 'one giant stack of three round cakes with rose and cream icing, each smaller than the one below, standing like a far-off castle' + PLAIN, 896, 832,
    'candles, plate, table, hand, mist, haze, blue', seeds=(11, 23))
# 5-1's last thing (the lead, 12-22)
gen('broadstump', 'one very low and very wide old cut tree stump, more than six times as wide as it is tall, a long perfectly level flat cut top edge, warm brown '
    'bark with deep grooves, thick roots spreading out low at both ends, warm golden afternoon light on its top, hard and solid', 1536, 384,
    'tall trunk, fern, moss, flowers, leaves, mushrooms, axe, door, log lying down, branches', seeds=(11, 23))
# Edits. The picks first, so a short run still brings the poses home.
KEEP = ('Keep exactly the same armchair: the same rose velvet seat, the same carved brown wooden back with its flat wooden top rail at the left, the '
        'same lace, studs and legs, the same size, the same side view facing right, the same painted style and the same plain background. ')
CN = 'text, watermark, face, eyes, mouth, human hands, shoes, second chair, different colour, floor, shadow, black outline, motion lines'
P = 'file:out/pick-chair.png'
for n, p in (('chairbow', 'the whole armchair politely BOWS to the right, tipped forward on its two front legs, its back legs lifted off the ground, '
              'the wooden back leaning far forward.'),
             ('chairhop', 'the whole armchair is in the middle of a little HOP, up in the air, all four legs tucked up and bent under it.'),
             ('freezea', 'the armchair is frozen in mid step like a statue, standing on its back legs with one front leg lifted high and stretched out '
              'forward to the right.'),
             ('freezeb', 'the armchair leans far BACK to the left on its two back legs, its front legs off the ground, trying to look innocent.'),
             ('freezec', 'the armchair is stuck halfway through a bow, tipped a little forward to the right and twisted, one back leg lifted off the ground.'),
             ('chaircard', 'the armchair bows a little forward to the right, and its small rolled arm holds out a folded white napkin card in front of '
              'the seat. The card is completely blank.')):
    edit(n, P, KEEP + 'Change only its pose: ' + p, CN, 832, 960, seeds=(11, 23))
HERO = 'gh:c5c433d56f36ddcdee1966c2099bbcf21e76e4c4:src/assets/hero/hero-standard.webp'
PK = ('Picture 1 shows Pokey, a cartoon sloth. Draw the same sloth in exactly the style of picture 1: a soft thin WARM BROWN outline (never black), soft '
      'painted shading with gentle gradients, the same face, the same fur colours, his bandage wraps on both forearms, the brown leather satchel on its '
      'strap at the same hip, facing RIGHT, the whole body in the picture, both feet flat on the same line, on the same flat plain grey background, no '
      'ground, no shadow. ')
PN = ('black outline, thick lines, ink lines, flat colours, hard cel shading, teeth, tongue, eating, food, cake, extra limbs, extra arms, two sloths, '
      'facing left, missing satchel, missing wrist bandages, ribbons, ground, shadow, scenery, text, watermark, blurry')
for n, p in (('sniffa', 'He leans forward from the waist to the right, his neck stretched out and his nose pointing forward, smelling something nice, eyes '
              'half closed, a small happy closed smile, arms held back a little behind him.'),
             ('sniffb', 'He leans very far forward to the right on his toes, his nose stretched out as far as it goes, eyes shut in bliss, cheeks round, a '
              'dreamy closed smile, both arms trailing behind him.')):
    edit(n, HERO, PK + p, PN, 1024, 1024, crop=[674, 478, 801, 687], margin=0.14, repo='mshaffe111/pokey-qwen-lora', loras=[0.3, 0.2, 0.1])
edit('dottug', 'file:refs/dot.png', 'The same small emerald green and magenta hummingbird, exactly the same bird: the same colours, the same long thin beak, '
     'the same size of head and eye, the same painted style, facing left, on the same flat plain grey background. Change only her pose: she is in the '
     'air, PULLING hard backwards to the right, both little feet stretched out to the left gripping, her body leaning far back, wings spread up '
     'and beating, eyes squeezed shut with effort.', 'rope, string, cloth, second bird, open beak, text, watermark, black outline, ground, shadow, '
     'different bird, thick beak', 896, 896, margin=0.2)
edit('beetle', 'file:refs/beetle-asleep.png', 'Repaint this same sleeping blue-green beetle large and finely detailed: the same smooth round '
     'domed shell with its golden sheen, broad and low, the same sleepy head tucked down on its paws with eyes shut and the same tiny gold '
     'bow tie, no bubble, the same side view facing right, soft thin warm dark brown outline, soft painted shading, on the same flat plain '
     'background.', 'text, watermark, open eyes, bubble, standing, black outline, scenery, floor, shadow, two beetles, spots',
     1152, 768, margin=0.12, pad=[232, 60, 200])
edit('cookiecrack', 'file:out/pick-cookie.png', 'Keep exactly the same biscuit in the same place at the same size, the same painted style and '
     'the same plain background. Change only this: the biscuit is now badly cracked, with three deep dark jagged cracks running from top to '
     'bottom through it, wide open, one at the left, one in the middle, one at the right, still in one piece with a level top.', 'text, watermark, plate, '
     'bite, black outline, different background, face, crumbs', 1280, 448)
if __name__ == '__main__':
    json.dump({'items': items}, open(os.path.join(H, 'spec-feast.json'), 'w'), indent=1)
    g = [i for i in items if 'src' not in i]; e = [i for i in items if 'src' in i]
    print(len(g), 'gens', sum(len(i['seeds']) for i in g), 'takes;', len(e), 'edits', sum(len(i['seeds']) for i in e), 'takes')
