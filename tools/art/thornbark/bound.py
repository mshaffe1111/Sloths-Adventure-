"""Thornbark bound, for the story alone: his two sitting pictures (asleep, awake) side by side, and under them the thorn vine that is wound round him, cut out of his level's sheet (thornhedge.webp, 513 KB), nothing painted anew: src/assets/bosses/thornbark-bound.webp.
A story fetched the whole sheet for them, and on a poor line another creature stood there for twelve seconds (12-31).   python3 tools/art/thornbark/bound.py"""
import re, pathlib
from PIL import Image
R = pathlib.Path(__file__).resolve().parents[3]
F = (R / 'src/game/thornhedgeFrames.ts').read_text(); im = Image.open(R / 'src/assets/bosses/thornhedge.webp').convert('RGBA')
out = Image.new('RGBA', (1080, 614))
for i, n in enumerate(('sleeps', 'wakes')):
    x, y, w, h = map(int, re.search(rf'\b{n}: \{{ x: (\d+), y: (\d+), w: (\d+), h: (\d+)', F).groups()); assert (w, h) == (536, 500); out.paste(im.crop((x, y, x + w, y + h)), (i * 538, 0))
x, y, w, h = map(int, re.search(r'\brope: \{ x: (\d+), y: (\d+), w: (\d+), h: (\d+)', F).groups()); assert (w, h) == (1080, 112); out.paste(im.crop((x, y, x + w, y + h)), (0, 502))
p = R / 'src/assets/bosses/thornbark-bound.webp'; out.save(p, quality=84, method=6, alpha_quality=90); print(p.name, out.size, p.stat().st_size // 1024, 'KB')
