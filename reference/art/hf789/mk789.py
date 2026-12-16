"""Write spec-789a.json (the lead, 12-15): 4-7 (ENG-47A), 4-8 (ENG-48A) and 4-9 (ENG-49A)'s art list. python mk789.py"""
import json
C = '2983ecb7cd796f6304fe6486f6868257f64bea78'
ST = 'slothadv style, painted storybook illustration, hand-painted 2D storybook platformer game asset, painterly detail, '
MAG = ', the whole thing inside the picture, isolated on a flat plain solid bright magenta background'
NEG = ('text, letters, numbers, watermark, signature, frame, border, photo, 3d render, people, animal, sloth, monkey, bird, '
       'sky, clouds, cropped, cut off, gradient background, scenery behind')
TEX_NEG = ('text, letters, watermark, signature, frame, border, photo, 3d render, people, animal, sky, horizon, perspective, '
           'vanishing point, shadow, strong light from one side, vignette, dark corners')
S3 = [11, 23, 37]
items = []


def gen(name, prompt, w, h, neg=NEG, seeds=S3):
    items.append({'name': name, 'prompt': ST + prompt, 'neg': neg, 'w': w, 'h': h, 'seeds': seeds})


# ---- 4-7 Off the Edge (moss slide) ----
gen('moss-tex', 'a flat seamless texture seen straight from the side: a thick even carpet of wet bright green moss on top, with a glossy '
    'wet shine along its top edge, lying over dark blue-grey cliff stone below, moss tufts hanging down over the stone, the band of moss '
    'running level and straight across the whole picture from the left edge to the right edge, flat even light', 1664, 928, TEX_NEG)
gen('moss-top', 'a rounded edge of mossy rock where flat ground tips over into a steep slope going down to the right, thick wet green '
    'moss carpet on top with a wet shine, dark stone under it, side view' + MAG, 1328, 800)
gen('moss-dip', 'a shallow wide hollow in a mossy rock slope, thick wet green moss with a little puddle of standing water shining in the '
    'bottom, dark stone under it, side view, long and low' + MAG, 1664, 576)
gen('moss-lip', 'a mossy rock ramp curving upward to the right and ending in a cut stone face, thick wet green moss on top, water '
    'drops dripping off its front edge, dark stone body, side view' + MAG, 1328, 800)

# ---- 4-8 Her Cliff, Floor by Floor ----
gen('gate', 'a tall very narrow gate made of rough straight wooden poles standing side by side, lashed together with rope bands near '
    'the top and near the bottom, each pole cut to a sharp point at its bottom end, a rope ring tied at the top centre, front view, '
    'standing upright' + MAG, 640, 1664)
gen('horn', 'a small curved brown animal horn bugle lying on its side, a narrow brass mouthpiece at its LEFT end, the wide open bell at '
    'its RIGHT end, a thin cord loop tied around it near the mouthpiece, side view' + MAG, 1328, 800)
gen('collar', 'a thick dark hammered iron collar band seen straight from the front, a short curved ring of iron with rivets, a small red '
    'cloth tag hanging from the middle of its bottom edge' + MAG, 1328, 800)

# ---- 4-9 The Spire (round tower; R 160, rings of 270, one turn C 1005 world) ----
gen('spire-tex', 'a flat seamless texture of an old round stone tower wall seen straight on: even courses of weathered grey-green stone '
    'blocks, green moss in the joints, a few small ferns and hanging roots, flat even light, no shadows, the stone courses running level '
    'across the whole picture from the left edge to the right edge', 1664, 928, TEX_NEG)
gen('door-open', 'an arched doorway in an old mossy grey-green stone wall, a dark passage going in, the carved stone arch frame around '
    'it, front view, taller than wide' + MAG, 928, 1440)
gen('door-dead', 'a shallow arched alcove in an old mossy grey-green stone wall, blocked by fallen stones close behind the arch, the '
    'carved stone arch frame around it, front view, taller than wide' + MAG, 928, 1440)
gen('her-ledge', 'a wide flat stone ledge sticking out from the side of a high tower, a huge untidy eagle nest of sticks, grey feathers '
    'and bones on it, side view, long and low' + MAG, 1664, 576)
gen('crown', 'the broken top of an old round stone tower: a ring of jagged broken stones, roots and hanging vines, moss, side view' + MAG,
    1328, 1328)
gen('ledge-lip', 'a long narrow thick slab of mossy grey-green stone sticking out of a wall like a shelf, its front face and mossy top '
    'edge, seen from the front, long and low' + MAG, 1664, 576)

# ---- edits: Pokey's slide (from his standing reference, the Pokey LoRA) ----
PK = ('Picture 1 shows a cartoon sloth. Draw the same sloth, the same face and eyes, the same fur colours, the same bandage wrist '
      'wraps, the same brown leather satchel on its strap, the same thin dark outline and soft painted cartoon style, the whole body '
      'in the picture, side view facing RIGHT, on the same flat plain grey background, with no ground, no shadow and no dust, in a new '
      'pose: ')
PKN = ('extra limbs, extra arms, extra legs, extra paws, two sloths, changed face, different eyes, missing satchel, ground, floor, '
       'slope, shadow, dust, snow, water, background scenery, photo, 3d render, text, watermark, blurry, facing left')
POKEY = 'gh:' + C + ':tools/art/hfpokey/starts/ref-stand-satchel.png'


def edit(name, src, prompt, neg, w=1024, h=1024, lora=0, crop=None, seeds=(1, 2, 3)):
    it = {'name': name, 'src': src, 'prompt': prompt, 'neg': neg, 'w': w, 'h': h, 'seeds': list(seeds)}
    if lora: it['lora'] = lora
    if crop: it['crop'] = crop
    items.append(it)


edit('pk-slide', POKEY, PK + 'sliding down a slope sitting on his bottom, leaning back a little, both legs stretched straight out in '
     'front of him, both arms held out wide to the sides for balance, a big happy grin', PKN, lora=0.7)
edit('pk-slideb', POKEY, PK + 'sliding on his bottom and wobbling, tipped a little forward, one arm up high and one arm down low for '
     'balance, legs stretched out in front, mouth open in a happy shout', PKN, lora=0.7)
edit('pk-lean', POKEY, PK + 'sitting on his bottom leaning far back, legs lifting up in front of him, both arms reaching back behind '
     'him, as if riding up a ramp, eyes wide with excitement', PKN, lora=0.7)
edit('pk-flung', POKEY, PK + 'flying through the air stretched out level, both arms thrown up over his head, both legs trailing out '
     'behind him, mouth wide open in a joyful shout', PKN, lora=0.7)

# ---- edits: the collared capuchin (from the World 4 props sheet's capWorried) ----
MK = ('Picture 1 shows a cartoon capuchin monkey. Draw the same monkey, the same face, the same dark brown and cream fur, the same pink '
      'ears and paws, the same thin dark outline and soft painted cartoon style, the whole body in the picture, side view facing RIGHT, '
      'on the same flat plain grey background, with no ground and no shadow. He now wears a thick dark iron collar around his neck with '
      'a small red cloth tag hanging from it. New pose: ')
MKN = ('extra limbs, extra arms, extra tails, two monkeys, changed face, human, clothes, hat, ground, floor, shadow, background scenery, '
       'photo, 3d render, text, watermark, blurry, facing left')
CAP = 'gh:' + C + ':src/assets/props/w4-props.webp'
CW = [829, 1186, 829 + 108, 1186 + 128]
edit('mk-bristle', CAP, MK + 'standing on his hind legs, every hair of his fur standing on end, his tail stiff and puffed up, eyes wide '
     'and staring hard to the right, teeth bared in alarm', MKN, crop=CW)
edit('mk-dazed', CAP, MK + 'sitting slumped on his bottom with his legs splayed out, head tilted and wobbling, dizzy spiral eyes, '
     'tongue poking out a little, as if he has just rolled down a hill', MKN, crop=CW)
edit('mk-hornsit', CAP, MK + 'sitting upright on his haunches like a lookout, a small curved brown horn hanging on a cord from his '
     'collar against his chest, alert eyes looking to the right', MKN, crop=CW)
edit('mk-hornblow', CAP, MK + 'standing on his hind legs holding a small curved brown horn to his lips with both paws, the horn\'s '
     'wide bell pointing up and to the right, cheeks puffed out, blowing hard', MKN, crop=CW)
edit('mk-fumble', CAP, MK + 'leaning forward, a small curved brown horn slipping out of his paws and tumbling away in front of him, '
     'both paws grabbing after it, eyes wide in panic, mouth open', MKN, crop=CW)

json.dump({'items': items}, open('spec-789a.json', 'w'), indent=1)
print(len(items), 'items', sum(len(i['seeds']) for i in items), 'takes')
