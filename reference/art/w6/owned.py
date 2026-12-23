#!/usr/bin/env python3
"""ART-W6: what World 6 already owns, each piece at its size against Pokey (89 px), on one sheet. python3 -I owned.py <out.jpg>   (from the repo's root)
GREEN good as it is; BLUE ours, only cut, enlarged or re-lit (no paint); the red list (what must be painted) is in PLAN.md."""
import csv, json, re, sys, glob, os
from PIL import Image, ImageDraw, ImageFont
CAT = {}
for r in csv.DictReader(open('reference/art/CATALOG-MASTER.csv')):
    m = re.match(r'(src/\S+?)#(\S+) \((\d+),(\d+) (\d+)x(\d+)\)', r['file'])
    if m: CAT[(m[1], m[2])] = tuple(map(int, m.groups()[2:]))
TS = '\n'.join(open(f).read() for f in glob.glob('src/game/*Data.ts'))
def rect(f, n):
    if n is None: return None
    if isinstance(n, tuple): return n
    if (f, n) in CAT: return CAT[(f, n)]
    j = f[:-5] + '.json'
    if os.path.exists(j):
        d = json.load(open(j)); d = d.get('frames', d)
        if n in d: q = d[n]; return tuple(int(q[k]) for k in 'xywh')
    if 'kits/w6' in f:
        k = open('src/game/kitAtlasData.ts').read(); k = json.loads(re.search(r'KIT_FRAMES[^=]*= (\{.*?\n\})', k, re.S)[1].rstrip(';')) if False else k; b = k[k.index('"6":'):]; m = re.search(r'"' + n + r'": *\{([^{}]*)\}', b); q = dict(re.findall(r'"(\w+)": *([\d.]+)', m[1])); return tuple(int(float(q[c])) for c in 'xywh')
    if n == 'crab': m = json.load(open('src/assets/w6to10/creatures/crab.json')); q = next(v for k, v in (m.get('frames') or m['anim']).items() if k.startswith('attack_00')); return tuple(int(q[c]) for c in 'xywh')
    stem = {'heroStory': 'heroStoryData', 'turtle': 'turtleAnimData', 'cai': 'caimanAtlasData', 'dot-perch': 'dot'}
    src = next((open(f'src/game/{v}.ts').read() for k, v in stem.items() if k.lower() in f.replace('-', '').lower().replace('herostory', 'herostory') and os.path.exists(f'src/game/{v}.ts')), TS)
    m = re.search(r"['\"]?\b" + re.escape(n) + r"\b['\"]?: *\{([^{}]*)\}", src)
    assert m, (f, n); q = dict(re.findall(r"['\"]?(\w+)['\"]?: *(-?[\d.]+)", m[1])); return tuple(int(float(q[k])) for k in 'xywh')
A = 'src/assets/'; W6C, D2, D6, WR = A + 'w6to10/props-made/w6c.webp', A + 'props/dressnew-w2.webp', A + 'props/dressnew-w6.webp', A + 'w6to10/gemini/w6b-water-room-take2.webp'
G, B = '#2f9e54', '#2f6fc0'
P = [  # label, file, frame, drawn height (game px), class
 ('Pokey, 89', A + 'hero/hero-story.webp', 'look_a', 89, G),
 ('CUT: his basket faces', 'reference/art/w6/free/basket-pokey-look.webp', None, 46, B), ('CUT', 'reference/art/w6/free/basket-pokey-glee.webp', None, 46, B), ('CUT', 'reference/art/w6/free/basket-pokey-squeeze.webp', None, 46, B),
 ('Dot sits', A + 'characters/dot-perch-atlas.webp', (264, 210, 264, 210), 46, G),
 ('turtle asleep', A + 'enemies/turtle-atlas.webp', None, 0, G), ('crab (Matt)', A + 'w6to10/creatures/crab-anim.webp', 'crab', 75, G),
 ('otter rises', A + 'w6/rings-otter.webp', (0, 0, 256, 256), 118, G), ('otter pops up', A + 'w6/rings-otter.webp', (256, 0, 256, 256), 100, G),
 ('otters (Matt, 16 poses)', 'reference/prop-sheets/w6/runners.jpg', (0, 256, 1024, 256), 105, G), ('two more rows', 'reference/prop-sheets/w6/runners.jpg', (0, 768, 1024, 256), 105, G),
 ('canoe', W6C, 'canoe', 84, G), ('raft', WR, (0, 0, 286, 101), 50, G), ('barrel', A + 'w1to4art/w2-new.webp', 'barrel-up', 60, G), ('mail boat (a wreck, re-lit)', A + 'w2-next/w2-next.webp', 'mailBoat', 130, B),
 ('mooring post', W6C, 'mooring-post', 130, G), ('stake lantern', D6, 'w6StakeLantern', 128, G), ('lantern flower: Flicker\'s pod', W6C, 'lantern-flower', 120, B),
 ('wheel he turns', WR, (290, 0, 194, 276), 130, G), ('great wheel (re-lit)', A + 'props/w2-wheel.webp', 'noria', 250, B), ('bucket', A + 'props/w2-wheel.webp', 'bucket', 44, G), ('water channel', A + 'props/w2-wheel.webp', 'lip', 60, G),
 ('hollow log: the pipe', A + 'w6to10/gemini/w6-hides-arches.webp', 'log-hide', 90, B), ('CUT: the pale claw root', 'reference/art/w6/free/claw-root.webp', None, 38, B), ('CUT: caiman, 4x', 'reference/art/w6/free/caiman-calm.webp', None, 80, B), ('CUT: 6-1 black gate', 'reference/art/w6/free/black-gate.webp', None, 200, B), ('CUT: the far tall stilts', 'reference/art/w6/free/far-stilts.webp', None, 300, B), ('CUT: the roof\'s vine', 'reference/art/w6/free/roof-vine.webp', None, 200, B),
 ('nest basket', D6, 'w6NestBasket', 70, G), ('snail rock', D6, 'w6SnailRock', 70, G), ('mudskipper', D6, 'w6Mudskipper', 50, G), ('wet leaves', D6, 'w6SwampFerns', 80, G),
 ('root gate', A + 'props/gates/w6.webp', 'shut', 190, G), ('root wall', A + 'kits/w6.webp', 'wall', 150, G), ('stump', A + 'kits/w6.webp', 'stump', 60, G),
 ('breaking limb', A + 'kits/w6.webp', 'branchCreak', 60, G), ('root arch', 'src/assets/w6to10/props-made/w6d.webp', (0, 0, 469, 305), 120, G), ('ledges', A + 'w6/ledges.webp', (0, 0, 600, 200), 90, G), ('ledges, boards', A + 'w6/ledges.webp', (1220, 0, 600, 200), 90, G),
 ('heron', D2, 'w2Heron', 150, B), ('Matt\'s kit: arch, roots, mud', 'reference/prop-sheets/w6/kit.jpg', (0, 0, 1024, 512), 170, G), ('Matt\'s water: wave, splash, dam, dam broken', 'reference/prop-sheets/w6/water.jpg', (0, 0, 1024, 512), 170, G),
 ('Matt\'s caimans: the yawn', 'reference/prop-sheets/w6/caiman-items.jpg', (0, 256, 1024, 256), 90, B),
]
TUR = (288, 412, 234, 161)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15); K = 1.5; W = 1500
im = Image.new('RGB', (W, 4000), (106, 128, 120)); d = ImageDraw.Draw(im); x, y, rh = 10, 10, 0
def key(a):
    a = a.convert('RGBA'); px = a.load()
    import numpy as np
    n = np.asarray(a).astype(int).copy(); pink = np.minimum(n[..., 0], n[..., 2]) - n[..., 1]; al = np.clip((90 - pink) * 6, 0, 255); n[..., 0] = np.where(pink > 0, n[..., 0] - pink, n[..., 0]); n[..., 2] = np.where(pink > 0, n[..., 2] - pink, n[..., 2]); n[..., 3] = al
    return Image.fromarray(n.clip(0, 255).astype('uint8'))
for t, f, n, h, c in P:
    a = Image.open(f)
    if t == 'turtle asleep': a = Image.open(A + 'enemies/turtle-atlas.webp'); r = TUR; h = 110
    else: r = rect(f, n)
    a = a.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])) if r else a
    a = key(a) if f.endswith('.jpg') else a.convert('RGBA'); bb = a.getbbox(); a = a.crop(bb)
    s = h * K / a.height; a = a.resize((max(1, round(a.width * s)), max(1, round(a.height * s))), 1); w = max(a.width, int(d.textlength(t, font=F)) + 12)
    if x + w > W - 10: x, y, rh = 10, y + rh + 36, 0
    d.rectangle((x, y, x + w, y + 20), fill=c); d.text((x + 5, y + 1), t, font=F, fill='white'); im.paste(a, (x, y + 24), a); x += w + 14; rh = max(rh, a.height + 24)
im.crop((0, 0, W, y + rh + 12)).save(sys.argv[1], quality=88)
