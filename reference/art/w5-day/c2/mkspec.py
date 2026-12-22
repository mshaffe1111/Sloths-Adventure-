"""ART-W5C create 2 (12-22, DRAFT until the lanes' sizes and the lead's butler and soldier answers are in): spec-web.json, 5-4 to 5-9's pieces.
Gens on Qwen-Image + the style LoRA (gen789.py), then edits (gen2.py: takes a second picture and any LoRA by name)."""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, '..', 'c1'))
import mkspec as c1  # the same style, backgrounds and negative as create 1, so both atlases match
ST, MINT, MAG, NEG, SOFT = c1.ST, c1.MINT, c1.MAG, c1.NEG, c1.SOFT
items = []
S3 = (11, 23, 37)


def gen(name, prompt, w, h, neg='', bg=MINT, seeds=S3):
    items.append({'name': name, 'prompt': ST + prompt + bg, 'neg': NEG + (', ' + neg if neg else ''), 'w': w, 'h': h, 'seeds': list(seeds)})


def edit(name, src, prompt, w, h, neg='', margin=0, seeds=S3, **k):
    items.append({'name': name, 'src': src, 'prompt': prompt, 'neg': 'text, watermark, black outline, scenery, floor, shadow, different '
                  'background' + (', ' + neg if neg else ''), 'w': w, 'h': h, 'margin': margin, 'seeds': list(seeds), **k})


def keep(what):
    return f'Keep exactly the same {what} in the same place at the same size, the same colours, the same painted style and the same plain background. Change only this: '


# 5-4
gen('pad', 'one broad flat sturdy green leaf held level like a small platform, firm and thick with a straight nearly flat top, pale rib '
    'veins along its side, tied at both ends by two thin shining white silk threads going straight up', 1280, 768,
    'flower, tree, branch, lily pond, water, drooping, spider', MAG)
P = 'file:out/pick-pad.png'
edit('padbud', P, keep('two silk threads') + 'the leaf is now shut tight as a small plump rolled up green bud hanging in the middle between '
     'the threads, about a third as wide, a pale pink glow at its tip.', 1280, 768, 'flat leaf, open leaf')
edit('padhalf', P, keep('leaf and two silk threads') + 'the leaf is only half open, its two sides curled steeply upward like a deep cup.', 1280, 768)
edit('padclose', P, keep('leaf and two silk threads') + 'the leaf is starting to fold shut: its two ends curl up and inward and its rim has '
     'turned warm golden yellow as a warning.', 1280, 768)
# 5-5
gen('post', 'one old brown bark stump post as a resting place, plain rough bark, and growing on its top one single big glowing GOLDEN orchid '
    'flower on a short green stem with two leaves', 768, 1152, 'pink flower, many flowers, lantern, flag, door')
edit('posttaken', 'file:out/pick-post.png', keep('bark stump post') + 'the golden flower has been picked and is gone. Only a short bare cut '
     'green stem is left and the two leaves hang down limp and faded.', 768, 1152, 'flower, orchid, gold, glow')
gen('basket', 'one wide shallow round woven brown basket hanging level from three ropes that meet far above it, packed full to the brim with firm '
    'moss so its top is flat and level, small pink orchids trailing over its rim at both sides only', 1024, 1152,
    'tall handle, bowl of fruit, flowers standing up in the middle, tree, hook', MINT)
gen('steampot', 'one giant round china teapot sitting on the ground, cream with painted lilac orchids and a gold rim, its short thick spout '
    'standing straight up from the middle of its top like a chimney, a curved handle at one side, no lid', 1152, 1024,
    'steam, smoke, cups, table, lid, side spout')
gen('lid', 'one single round china teapot lid, cream with painted lilac orchids, a gold rim and a small round gold knob on top, seen exactly '
    'side-on', 768, 512, 'teapot, cup, plate, bowl')
# 5-6
gen('longcloth', 'one very long low dining table covered by a cream linen tablecloth hanging in even folds all the way down to the ground, '
    'running the whole width, a perfectly straight flat level table top, an even scalloped lace hem along the ground, small rose and lilac '
    'orchid embroidery', 1792, 640, 'table legs, chairs, plates, cups, food, curtain')
L = 'file:out/pick-longcloth.png'
edit('clothbump', L, keep('long table and tablecloth') + 'someone small is creeping along under the tablecloth, so one soft rounded bump pushes '
     'the cloth outward low down in the middle, and the hem is lifted a little there.', 1792, 640, 'person, animal, face, paws, bump on top of the table')
edit('clothoff', L, keep('long low table') + 'the tablecloth has been pulled right off. It is a bare solid brown wooden table: a thick flat '
     'plank top in the same place, and sturdy evenly spaced carved wooden legs with empty background between them.', 1792, 640, 'cloth, tablecloth, lace')
gen('drawer', 'one small old brown wooden cabinet seen straight from the side, one wide shut drawer across its middle with a rose satin '
    'ribbon bow tied on its round knob, carved bark brown wood, a flat top', 1024, 1024, 'open drawer, many drawers, mirror, legs of a person')
edit('drawerout', 'file:out/pick-drawer.png', keep('wooden cabinet') + 'the drawer is pulled a long way out to the left side, sticking straight '
     'out sideways from the cabinet as a solid flat brown wooden step, the ribbon bow on its front end.', 1280, 1024)
BK = ('The same butler as in the picture: the same pale lilac fur, big dark eyes, black bow tie, purple striped waistcoat, white lace apron and '
      'thin dark spider legs behind his back, the whole body, facing right, soft painted shading, on the same flat plain grey background. '
      'No tray and no cake. ')
for n, p in (('lift', 'He lifts a cream china teapot high up in one hand, held level, politely looking down past it.'),
             ('tip', 'He holds a cream china teapot out in front of him in one hand, tipped halfway forward, just about to pour, nothing coming out yet.'),
             ('pour', 'He holds a cream china teapot out in front of him, tipped steeply forward, its spout pointing straight down, nothing coming out.'),
             ('bow', 'He makes a deep polite bow, bent far forward from the waist, eyes shut, one hand on his chest, the other arm behind him, no teapot.')):
    edit('butler' + n, 'file:refs/butler.png', BK + p, 1024, 1024, 'tray, cake, angry, teeth, second character, tea stream' +
         ('' if n != 'bow' else ', teapot'), margin=0.16, repo='mshaffe111/butler-qwen-lora', lora=0.4)
# 5-7
edit('sleeper', 'file:refs/soldier.png', 'Picture 1 is a sloth soldier in an olive uniform and cap. Picture 2 is a soft rose armchair. Draw the '
     'soldier from picture 1 fast asleep sitting deep in the armchair from picture 2, eyes shut, his head dropped to one side, his cap tipped '
     'over his brow, a small teacup held halfway up in one hand, his boots off the ground, calm and cosy. No backpack, no lantern. The same '
     'painted style, soft thin warm dark brown outline, on the same flat plain grey background.', 1024, 1024,
     'open eyes, lantern, backpack, sad, hurt, two sloths', margin=0.14, src2='file:refs/armchair.png')
# 5-8
gen('moon', 'one huge moonflower wide open, facing us and slightly down, broad smooth pale blue-white petals with a softly glowing golden heart, on '
    'a thick curved dark green stem with two leaves', 1024, 1152, 'moon, sky, stars, small flowers, bud, vase, pink', MAG)
M = 'file:out/pick-moon.png'
edit('moonhalf', M, keep('stem and leaves') + 'the flower is only half open, its petals raised into a deep cup, just a little golden glow showing inside.', 1024, 1152)
edit('moonshut', M, keep('stem and leaves') + 'the flower is completely shut into a slim pointed twisted bud hanging its head, no glow at all.', 1024, 1152, 'open petals, glow')
gen('petalstep', 'one single large thick curved flower petal floating flat like a stepping stone, pale glowing blue-white with a soft rose edge, a '
    'gently dipped top, ' + SOFT, 1024, 512, 'whole flower, stem, leaf, feather, boat, wood', MAG)
gen('barkstep', 'one short thick slab of rough brown tree bark lying flat like a stepping stone, a straight level top, hard and solid, deep '
    'grooves along its side', 1024, 512, 'moss, leaves, flowers, whole tree, log end')
# 5-9 and the dressing
gen('door', 'one narrow old arched door of dark bark brown wood in a carved bark frame, a small round gold knob, a lace trim across its top, '
    'straight front view, shut', 768, 1152, 'open door, window, number, sign, stairs', MINT)
gen('orchid', 'one pink orchid flower half closed, its petals folded gently inward, on one slim curved green stem with two leaves at its foot', 768, 1152,
    'pot, vase, many flowers, wide open flower', MAG)
gen('hedge', 'one thick clipped dark green hedge with a round low archway tunnel mouth cut through its middle, solid black-green shade inside, small '
    'pink orchids round the arch', 1280, 1024, 'gate, door, path, tree trunk, person', MAG)
edit('dotpouch', 'file:refs/dot.png', 'The same small emerald and magenta hummingbird, perched, facing left, the same painted style. Change only this: she '
     'wears a tiny brown leather pouch on a thin strap across her chest and rests the tip of one folded wing gently on it, her eyes '
     'lowered, quiet and thoughtful. On the same flat plain grey background.', 1024, 896, 'open beak, flying, spread wings, tears, two birds', margin=0.16)
json.dump({'items': items}, open(os.path.join(H, 'spec-web.json'), 'w'), indent=1)
g = [i for i in items if 'src' not in i]; e = [i for i in items if 'src' in i]
print(len(g), 'gens', sum(len(i['seeds']) for i in g), 'takes;', len(e), 'edits', sum(len(i['seeds']) for i in e), 'takes')
