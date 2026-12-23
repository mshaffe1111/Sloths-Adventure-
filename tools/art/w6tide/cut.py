"""The tide's floats, STAND-INS cut from pictures already in the game (ENG-W6TIDE): src/assets/w6/tide-floats.webp and its frames, printed for tideArt.ts.
   python3 tools/art/w6tide/cut.py"""
import json, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'src', 'assets')
# name: sheet, box, turned by (degrees, clockwise), width in the atlas (px, twice what it is drawn at)
CUT = {
    'raft': ('w6to10/gemini/w6b-water-room-take2.webp', (0, 0, 286, 101), 0, 286),
    'canoe': ('w6to10/props-made/w6c.webp', (1068, 0, 428, 257), 13, 400),
    'barrel': ('w1to4art/w2-new.webp', (574, 1000, 129, 132), 0, 129),
    'boat': ('props/w2-wheel.webp', (1260, 0, 369, 158), 0, 369),
    'mast': ('w2-1115/w2-loglong.webp', (0, 0, 1350, 149), 0, 760),
}
ims = {}
for n, (f, (x, y, w, h), deg, wide) in CUT.items():
    im = Image.open(os.path.join(R, f)).convert('RGBA').crop((x, y, x + w, y + h))
    if deg:
        im = im.rotate(-deg, resample=Image.BICUBIC, expand=True)
    im = im.crop(im.getbbox())
    ims[n] = im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS)
W = max(i.width for i in ims.values()); y = 0; frames = {}
for n, i in ims.items():
    frames[n] = dict(x=0, y=y, w=i.width, h=i.height); y += i.height + 4
S = Image.new('RGBA', (W, y))
for n, i in ims.items():
    S.paste(i, (0, frames[n]['y']))
S.save(os.path.join(R, 'w6', 'tide-floats.webp'), quality=88, method=6)
print(S.size, os.path.getsize(os.path.join(R, 'w6', 'tide-floats.webp')), json.dumps(frames))
