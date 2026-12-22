"""ART-W5C create 2 (12-22): spec-web.json, 5-4 to 5-9's pieces at ENG-W5E's, F's, G's and H's sizes (sizes.json).
Gens on Qwen-Image + the style LoRA (gen789.py), then edits (gen2.py). ORDER = PRIORITY: what he stands on or must read first, so a run
that is cut short loses the dressing. tier 1 stand on / read, 2 the characters, 3 dressing."""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, '..', 'c1'))
import mkspec as c1  # the same style, backgrounds and negative as create 1, so both atlases match
ST, MINT, MAG, NEG, SOFT = c1.ST, c1.MINT, c1.MAG, c1.NEG, c1.SOFT
BLACK = ', centred, isolated on a pure solid black background'
items = []
S2, S3, S4 = (11, 23), (11, 23, 37), (11, 23, 37, 51)


def gen(tier, name, prompt, w, h, neg='', bg=MINT, seeds=S3):
    items.append({'tier': tier, 'name': name, 'prompt': ST + prompt + bg, 'neg': NEG + (', ' + neg if neg else ''), 'w': w, 'h': h, 'seeds': list(seeds)})


def edit(tier, name, src, prompt, w, h, neg='', margin=0, seeds=S2, **k):
    items.append({'tier': tier, 'name': name, 'src': src, 'prompt': prompt, 'neg': 'text, watermark, black outline, scenery, floor, shadow, different '
                  'background' + (', ' + neg if neg else ''), 'w': w, 'h': h, 'margin': margin, 'seeds': list(seeds), **k})


def same(what):
    return f'Keep exactly the same {what} in the same place at the same size, the same colours, the same painted style and the same plain background. Change only this: '


# 5-4 (ENG-W5E). One leaf across all the pad frames: the pick, edited.
gen(1, 'pad', 'one single long wide sturdy green leaf held out perfectly level like a small platform, three and a half times as wide as it is tall, firm and '
    'thick with a STRAIGHT FLAT top edge, pale rib veins along its side, a short stem tied with shining white silk thread at its middle underneath',
    1024, 448, 'flower, tree, branch, lily pond, water, drooping, spider, many leaves', MAG)
P = 'file:out/pick-pad.png'
edit(1, 'padbud', P, same('stem and silk thread') + 'the leaf is now rolled up into one fat plump pale green bud, about as tall as it is wide, in the middle, '
     'swollen and about to burst open.', 1024, 640, 'flat leaf, open leaf, flower')
edit(1, 'padshut', P, same('stem and silk thread') + 'the leaf is now rolled up tight into one small slim green rolled leaf in the middle, standing upright.',
     1024, 640, 'flat leaf, open leaf, flower')
edit(1, 'padfold1', P, same('leaf') + 'its left and right tips are starting to curl up and its rim is turning yellow. The top edge in the middle stays '
     'straight and flat.', 1024, 640)
edit(1, 'padfold2', P, same('leaf') + 'the leaf is now half folded shut, both sides curled up steeply like a cup, and it has turned warm golden yellow all '
     'over.', 1024, 640)
gen(1, 'silkend', 'one thick shining white silk thread hanging straight down from the top of the picture and ending in a big glossy round teardrop-shaped knot, '
    'pearly and bright', 448, 640, 'spider, web, bead necklace, water drop, two threads', MAG, seeds=S2)
gen(1, 'bellpull', 'one thick shining white silk thread hanging straight down from the top of the picture and ending in a glossy round pearly knot with a '
    'fine rose and gold silk tassel under it, like a grand old bell pull', 448, 640, 'spider, web, bell, two threads', MAG, seeds=S2)
# 5-5 (ENG-W5F)
gen(1, 'post', 'one slim old brown bark post with a little moss, and growing from its top one single big GOLDEN orchid flower, only half open, on a '
    'short green stem with two leaves', 640, 896, 'pink flower, many flowers, lantern, flag, door, ribbon')
Q = 'file:out/pick-post.png'
edit(1, 'postlit', Q, same('mossy bark post') + 'the golden orchid is now wide open, big and glowing softly, and a cream lace ribbon is tied in a bow '
     'round the post.', 640, 896)
edit(1, 'postbud', Q, same('mossy bark post') + 'the flower is only one small tight round golden bud.', 640, 896, 'open flower, petals')
edit(1, 'postwilt', Q, same('mossy bark post') + 'the flower has been picked and is gone. Only a bare green stalk is left, drooping over sadly, its two '
     'leaves limp and faded.', 640, 896, 'flower, orchid, gold, glow, bud')
edit(1, 'postasleep', Q, same('bark post, the same shape') + 'the post is asleep and waiting. All its colour has faded to soft dusty grey, its moss is pale, '
     'there is no plant on it at all, and in the middle of its flat top is one small round empty hollow filled with dark soil, like an empty '
     'nest or a flower pot waiting for a flower.', 640, 896, 'flower, orchid, stem, stalk, leaves, gold, bud, brown')
gen(1, 'basket', 'one wide shallow woven brown basket seen exactly side-on, hanging level from two ropes, with a thick hard flat straight wooden rim '
    'along its top, pink and lilac orchid blooms hanging down in trails from under it, nothing standing above the rim', 896, 896,
    'tall handle, bowl of fruit, flowers above the rim, tree, hook', seeds=S4)
gen(1, 'steampot', 'one giant round porcelain teapot sitting on a flat round brown cork mat, cream with painted lilac orchids and a gold rim, its short '
    'thick spout standing STRAIGHT UP from the middle of its top like a chimney, a curved handle at one side, no lid', 960, 768,
    'steam, smoke, cups, table, lid, side spout')
gen(1, 'potlid', 'one single round porcelain teapot lid, cream with painted lilac orchids, a gold rim and a small round gold knob on top, seen exactly '
    'side-on', 640, 448, 'teapot, cup, plate, bowl', seeds=S2)
gen(1, 'wisp', 'one soft curling wisp of warm white steam rising straight up, thin and airy with feathery fading edges, a hint of warm rose', 576, 768,
    'teapot, cup, fire, flame, glass, pillar, tube, ghost', BLACK)
gen(1, 'goldbloom', 'one single picked golden orchid flower, wide open, softly shimmering, seen straight from the front', 512, 512, 'stem, leaves, pot, many flowers', seeds=S2)
gen(1, 'rope', 'one single straight thick twisted brown rope hanging straight down through the whole height of the picture, even all along', 256, 1024,
    'knot, frayed end, two ropes, hook', seeds=S2)
# 5-6 (ENG-W5G)
gen(1, 'longcloth', 'one very long low dining table covered by a thick quilted soft cream tablecloth hanging in even plain straight folds almost down '
    'to the ground, running the whole width, a perfectly straight level puffy soft top, an even scalloped lace hem along the bottom', 1536, 448,
    'chairs, plates, cups, food, curtain, wood')
L = 'file:out/pick-longcloth.png'
edit(1, 'clothoff', L, same('long low table') + 'the tablecloth has been pulled right off. It is a bare solid brown wooden table: a thick flat straight '
     'plank top in the same place, and sturdy evenly spaced carved wooden legs with empty background between them.', 1536, 448, 'cloth, tablecloth, lace', seeds=S3)
gen(1, 'bough', 'one very long thick level brown tree bough in exact side view running the whole width, warm brown bark with deep grooves, a perfectly straight '
    'flat hard top edge to walk along, and a delicate cream lace runner draped along its front edge in small even scallops hanging just below the top, both '
    'ends rounded off with short broken twig stubs', 1536, 384, 'leaves, flowers, moss, trunk, table, legs, curved branch')
gen(1, 'chest', 'one tall narrow old bark brown wooden chest of drawers seen straight from the side, a flat top, one big shut drawer low down with a '
    'rose satin ribbon bow tied on its round knob', 640, 960, 'open drawer, mirror, person')
gen(1, 'drawerout', 'one single long shallow bark brown wooden drawer pulled out on its own, seen exactly side-on, a thick hard flat straight top edge, a '
    'round knob with a rose satin ribbon bow at its left end', 832, 448, 'cabinet, chest, clothes, two drawers', seeds=S2)
gen(1, 'tagpot', 'one round warm china teapot with a big blank cream paper luggage tag hanging on a string in front of its belly, the tag completely '
    'empty and plain, a painted lilac flower on the lid', 832, 704, 'writing, cups, table, steam', seeds=S2)
# 5-8 and 5-9 (ENG-W5H)
gen(1, 'moon', 'one tall moonflower wide open, facing us, broad smooth pale blue-white petals with a softly glowing golden heart, on a curved dark green '
    'stem with two leaves at its foot', 768, 1088, 'moon, sky, stars, small flowers, bud, vase, pink', MAG)
M = 'file:out/pick-moon.png'
edit(1, 'moonhalf', M, same('stem and leaves') + 'the flower is only half open, its petals raised into a deep cup, just a little golden glow showing inside.', 768, 1088)
edit(1, 'moonbud', M, same('stem and leaves') + 'the flower is completely shut into a slim pointed twisted bud, no glow at all.', 768, 1088, 'open petals, glow')
gen(1, 'petalstep', 'one wide flat open flower lying level like a stepping stone, seen from the side and very slightly from above, broad thick petals '
    'spread out sideways, pale glowing blue-white with a soft rose edge, a gently dipped middle, ' + SOFT, 896, 448, 'stem, leaf, water, boat, wood', MAG)
edit(1, 'petalhalf', 'file:out/pick-petalstep.png', same('flower') + 'the flower is only half open, its petals curled up and inward, its glow faint.', 896, 448)
gen(1, 'barkstep', 'one tall straight brown tree trunk post cut off flat at the top, a wide level hard flat cut top, rough deep vertical bark grooves, plain '
    'and sturdy', 448, 1152, 'branches, leaves, moss, flowers, roots, face, door', seeds=S2)
gen(1, 'walkstep', 'one long straight level strip of brown tree bark running the whole width, a hard flat straight top, and all along its side small '
    'pale blue flowers glowing brightly', 1024, 384, 'log end, tree, big flowers, gaps', seeds=S3)
edit(1, 'walkdark', 'file:out/pick-walkstep.png', same('strip of bark') + 'the small flowers are all shut and dark grey-blue, with no glow at all.', 1024, 384, 'light, glow')
gen(1, 'door', 'one narrow arched door of dark bark brown wood in a carved wooden arch frame hung with cream lace, a small round gold knob, straight '
    'front view, shut', 704, 1024, 'open door, window, number, sign, stairs')
edit(1, 'dooropen', 'file:out/pick-door.png', same('carved arch frame and lace') + 'the door stands wide open, swung inward, and warm soft golden light '
     'fills the empty doorway.', 704, 1024, 'person, room, furniture')
# protected by the lead: the loveliest thing in the game
gen(1, 'greatmoon', 'one enormous magnificent moonflower in full bloom, facing us, layer upon layer of broad smooth luminous pale blue-white petals with '
    'lilac shadows and a deep softly glowing golden heart with fine long stamens, drifting specks of golden pollen, on a thick curved dark green stem with '
    'large leaves, breathtaking and gentle', 896, 1152, 'moon, sky, stars, small flowers, bud, vase, pink', MAG, seeds=S4)
# the characters
BK = ('The same butler as in the picture: the same pale lilac fur, big dark eyes, black bow tie, purple striped waistcoat, white lace apron and '
      'thin dark spider legs behind his back, the whole body, facing right, soft painted shading, on the same flat plain grey background. '
      'No tray and no cake. ')
POT = 'a cream china teapot'
for n, p, x in (('lift', f'He lifts {POT} high up in one hand, held level, politely looking down past it.', ''),
                ('tip', f'He holds {POT} out in front of him in one hand, tipped halfway forward, just about to pour, nothing coming out yet.', ''),
                ('pour', f'He holds {POT} out in front of him, tipped steeply forward, its spout pointing straight down, nothing coming out.', ''),
                ('rest', f'He stands straight and still and holds {POT} level against his waistcoat in both hands, waiting patiently.', ''),
                ('cup', 'He holds out a small full teacup on a saucer in front of him, offering it kindly with a little smile.', ', teapot'),
                ('tuck', 'He stands straight, tucking a small teacup away behind his back with one hand, his other hand on his waistcoat.', ', teapot'),
                ('bow', 'He makes a deep polite bow, bent far forward from the waist, eyes shut, one hand on his chest, nothing in his hands.', ', teapot, cup')):
    edit(2, 'butler' + n, 'file:refs/butler.png', BK + p, 832, 832, 'tray, cake, angry, teeth, second character, tea stream' + x, margin=0.16,
         repo='mshaffe111/butler-qwen-lora', lora=0.4)
edit(2, 'sleeper', 'file:refs/soldier.png', 'Picture 1 is a sloth soldier in an olive uniform and cap. Picture 2 is a soft rose armchair. Draw the '
     'soldier from picture 1 fast asleep sitting deep in the armchair from picture 2, eyes shut, breathing softly, his cheek resting on '
     'his own shoulder, his cap tipped over his brow, a small teacup held halfway up in one hand, sweet, cosy and a little sad. No backpack, no lantern. The same '
     'painted style, soft thin warm dark brown outline, on the same flat plain grey background.', 1024, 1024,
     'open eyes, lantern, backpack, crying, hurt, dead, limp, crossed eyes, two sloths', margin=0.14, src2='file:refs/armchair.png', seeds=S3)
SP = ('The same spider as in the picture: the same teal and orange striped fuzzy body, the same big round dark friendly eyes, cream furry cheeks and '
      'striped legs, facing right, the same painted style, on the same flat plain grey background. It hangs in the air by one thin white silk thread from '
      'above, legs loosely tucked. ')
for n, p in (('spiderbow1', 'It looks forward politely, head just starting to dip, one front leg folded across its chest.'),
             ('spiderbow2', 'It makes a deep polite bow in the air, head dipped right down, eyes shut, one front leg folded across its chest.')):
    edit(2, n, 'file:refs/spider.png', SP + p, 832, 832, 'fangs, teeth, angry, web, second spider, ground, extra eyes', margin=0.2)
# dressing
gen(3, 'web', 'one large pale quiet spider web of fine soft white threads, wide and gently sagging, faint and delicate, a few tiny dew drops', 960, 832,
    'spider, insect, leaves, branches, frame, bright, thick ropes', BLACK, seeds=S2)
gen(3, 'bloom', 'one small round china flower pot, cream with painted lilac flowers and a gold rim, and in it one very wide open pink orchid flower standing up '
    'on a short thick green stem, its broad petals spread out level like a landing cushion, two leaves', 640, 832,
    'many flowers, table', seeds=S2)
edit(3, 'bloomwilt', 'file:out/pick-bloom.png', same('china pot') + 'the flower is thirsty and wilted, its stem bent right over, the faded pink '
     'petals hanging down limp over the rim of the pot, the leaves drooping.', 640, 832, 'standing flower')
gen(3, 'heap', 'one low crumpled heap of cream linen tablecloth with a lace edge lying on the ground', 832, 384, 'table, person, basket', seeds=S2)
gen(3, 'stream', 'one thin straight stream of warm amber tea falling straight down through the whole height of the picture, even all along', 256, 768,
    'teapot, cup, splash, drops, glass', seeds=S2)
gen(3, 'splash', 'one small low wide splash of warm amber tea with a few round drops', 640, 320, 'cup, saucer, teapot, puddle seen from above', seeds=S2)
gen(3, 'bow', 'one small neat rose satin ribbon bow with two short tails', 448, 512, 'gift box, long ribbon, flower', seeds=S2)
gen(3, 'lightpool', 'one soft wide shaft of pale blue-white moonlight falling straight down and spreading into a gentle pool of light, very soft '
    'feathered edges, tiny drifting specks', 896, 784, 'moon, window, spotlight lamp, stage, flower, tree, hard edges', BLACK, seeds=S2)
edit(3, 'dotpouch', 'file:refs/dot.png', 'The same small emerald green and magenta hummingbird, exactly the same bird, perched, facing left, the same painted '
     'style. Change only this: she wears a tiny brown leather pouch on a thin strap across her chest and rests the tip of one folded wing gently on it, her '
     'eyes lowered, quiet and thoughtful. On the same flat plain grey background.', 896, 896, 'open beak, flying, spread wings, tears, two birds', margin=0.18)
gen(3, 'hedge', 'one thick clipped dark green hedge with a round low archway tunnel mouth cut through its middle, solid black-green shade inside, small '
    'pink orchids round the arch', 1024, 832, 'gate, door, path, tree trunk, person', MAG, seeds=S2)
# 5-9's candles (STRIPS-HALL-CANDLES.md), unlit; the flame its own piece, the game adds the glow
gen(3, 'candle', 'one short thick ivory wax candle standing in a small brass saucer with a ring handle, a few wax drips, a black wick, not lit, no flame', 512, 512,
    'fire, flame, glow, two candles', seeds=S2)
gen(3, 'candelabra', 'one old candelabra with three arms of dark carved red-violet walnut wood, three ivory wax candles with a few drips, not lit, no flames', 640, 768,
    'fire, flame, glow, gold, metal', seeds=S2)
gen(3, 'flame', 'one single small soft honey-gold candle flame, a simple teardrop shape', 448, 512, 'candle, wax, fire, smoke, sparks', BLACK, seeds=S2)
# the lead's most wanted World 6 frame rides at the head of the edits; the rest of the swim list (../swim/mkswim.py) runs last and skips it
SW = os.path.join(H, 'spec-swim.json')
if os.path.exists(SW):
    back = next(i for i in json.load(open(SW))['items'] if i['name'] == 'swimback')
    items.insert(next(n for n, i in enumerate(items) if 'src' in i), {'tier': 1, **back})
if __name__ == '__main__':
    json.dump({'items': items}, open(os.path.join(H, 'spec-web.json'), 'w'), indent=1)
    mp = lambda t, e: sum(i['w'] * i['h'] * len(i['seeds']) / 1.048e6 for i in items if i['tier'] == t and ('src' in i) == e)
    for t in (1, 2, 3):
        print('tier', t, sum(len(i['seeds']) for i in items if i['tier'] == t), 'takes, about', round((mp(t, False) * 32 + mp(t, True) * 62) / 60), 'min')
    print(sum('src' not in i for i in items), 'gens', sum('src' in i for i in items), 'edits', sum(len(i['seeds']) for i in items), 'takes')
