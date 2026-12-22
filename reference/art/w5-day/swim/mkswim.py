"""Pokey's World 6 swim frames (ENG-SWIM's list, 12-22, sheet scale 200 px = his 89): refs/ and ../c2/spec-swim.json. Every picture starts from his own
painted frame ALREADY TURNED to the angle wanted (pokey-swim.webp, t-eng-swim d827cb7ba), so the edit keeps the tilt; picture 2 is his idle (face, colours).
python mkswim.py <pokey-swim.webp> <hero-standard.webp>. Not painted, made at the cut: back's four breaths, shake's fourth, glide's second, leap up and
down (kick and dive turned 10 degrees)."""
import json, os, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, 'refs')
if len(sys.argv) > 2:
    sw, he = (Image.open(p).convert('RGBA') for p in sys.argv[1:3])
    idle = he.crop((674, 478, 801, 687)); under = sw.crop((0, 357, 363, 497)); kickleg = sw.crop((365, 357, 728, 497)); surf = sw.crop((0, 0, 344, 140))
    up = lambda im: im.resize((im.width * 3, im.height * 3), Image.LANCZOS)
    tr = lambda im: im.crop(im.getbbox())
    for n, im in {'idle': idle, 'back': up(idle).transpose(Image.Transpose.FLIP_LEFT_RIGHT).rotate(-90, expand=True), 'level': up(under), 'surf': up(surf),
                  'dive': up(under).rotate(-40, Image.BICUBIC, expand=True), 'dive2': up(kickleg).rotate(-40, Image.BICUBIC, expand=True),
                  'kick': up(under).rotate(65, Image.BICUBIC, expand=True)}.items():
        tr(im).save(os.path.join(R, n + '.png'))
ST = ('Pokey, the same cartoon sloth as in both pictures, exactly: a soft thin WARM BROWN outline (never black), soft painted shading, the same face, the same '
      'fur colours, bandage wraps on both forearms, the small brown leather satchel on its strap. The whole body in the picture, on the same flat plain grey '
      'background, nothing else at all. ')
NEG = ('water, waves, splash, drops, bubbles, ring, shadow, ground, whiskers, motion lines, black outline, thick lines, flat colours, teeth, extra limbs, extra '
       'arms, two sloths, missing satchel, missing wrist bandages, unwinding bandages, scenery, text, watermark, blurry')
items = []


def e(name, ref, p, seeds=(11, 23), neg=''):
    items.append({'name': name, 'src': f'file:refs/swim-{ref}.png', 'src2': 'file:refs/swim-idle.png', 'prompt': ST + p, 'neg': NEG + neg, 'w': 896, 'h': 896,
                  'margin': 0.12, 'seeds': list(seeds), 'loras': [0.3, 0.2, 0.1][:len(seeds)], 'repo': 'mshaffe111/pokey-qwen-lora'})


KEEP = 'Keep his body turned at exactly the angle it has in picture 1. '
e('swimback', 'back', 'He is fast asleep floating flat on his BACK, lying perfectly level as in picture 1: his head at the right, his feet at the left, belly up, face to '
  'the sky, eyes shut, a small happy smile, both paws folded together on his belly, legs stretched out and loose.', (11, 23, 37), ', standing, open eyes, belly down')
e('swimleap', 'level', 'He leaps over the top of a jump like a small dolphin: his body level but arched in a smooth curve, back up, head and stretched arms ahead at the '
  'right bending a little down, legs together behind at the left, eyes bright, a happy closed smile.')
SH = 'He stands on both feet, feet in the same place as in picture 1, shaking himself dry like a wet dog: all his fur puffed out and fluffy, eyes squeezed shut, '
e('shakel', 'idle', SH + 'head and body twisted hard to the LEFT, arms swinging out.')
e('shakem', 'idle', SH + 'head and body straight in the middle of the shake, facing us, arms a little out.')
e('shaker', 'idle', SH + 'head and body twisted hard to the RIGHT, arms swinging out.')
e('swimglide', 'surf', 'He glides forward level on his belly as in picture 1, resting after a stroke: both arms laid straight BACK along his sides, chin just lifted, legs '
  'together and relaxed, eyes open and calm.', neg=', arms ahead')
e('swimdive', 'dive', KEEP + 'He dives down to the lower right, both arms stretched straight ahead past his head, one foot kicked up behind him.')
e('swimdiveb', 'dive2', KEEP + 'He dives down to the lower right, both arms stretched straight ahead past his head, the other foot kicked up behind him.')
e('swimkick', 'kick', KEEP + 'He kicks up towards the surface, nose up, both arms stretched straight up over his head, legs pressed together, looking up.')
json.dump({'items': items}, open(os.path.join(H, '..', 'c2', 'spec-swim.json'), 'w'), indent=1)
n = sum(len(i['seeds']) for i in items); print(len(items), 'poses', n, 'takes, about', round(n * 896 * 896 / 1.048e6 * 62 / 60), 'min')
