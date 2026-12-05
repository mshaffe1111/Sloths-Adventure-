"""ART-33 (the lead 10:25): the pale cave frog start: the six frog-atlas poses frogLineArt draws (idle, prep, hop, hopl, high, land;
src/game/frogAtlasData.ts FROG_FRAMES boxes and anchors) at 3x on the grey, in one picture, so ONE take paints all six as the same frog.
Writes reference/art/hf33/starts/frog.png (1536x1024) and frog-layout.json (each pose's box in the start; the cut maps it back to the
frog-atlas box and anchor, so a cave-frog sheet with the same frames drops in for frog-atlas.webp).
    python3 -I tools/art/hf33/startsfrog.py
"""
import json, re
from pathlib import Path
from PIL import Image

R = Path(__file__).resolve().parents[3]
FR = json.loads(re.search(r'FROG_FRAMES[^=]*=\s*(\{.*\});', (R / 'src/game/frogAtlasData.ts').read_text()).group(1))
atlas = Image.open(R / 'src/assets/enemies/frog-atlas.webp').convert('RGBA')
S = 3
rows = [['idle', 'prep', 'hop'], ['hopl', 'high', 'land']]
im = Image.new('RGBA', (1536, 1024), (128, 128, 128, 255))
lay = {'scale': S, 'poses': {}}
y = 70
for row in rows:
    x = 70
    rh = max(FR[n]['h'] for n in row) * S
    for n in row:
        f = FR[n]
        c = atlas.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])).resize((f['w'] * S, f['h'] * S), Image.LANCZOS)
        py = y + rh - c.height  # feet on one line per row
        im.alpha_composite(c, (x, py))
        lay['poses'][n] = {'box': [x, py, c.width, c.height], 'frame': f}
        x += c.width + 90
    y += rh + 110
im.convert('RGB').save(R / 'reference/art/hf33/starts/frog.png')
json.dump(lay, open(R / 'reference/art/hf33/starts/frog-layout.json', 'w'), indent=1)
print('wrote frog.png', {k: v['box'] for k, v in lay['poses'].items()})
