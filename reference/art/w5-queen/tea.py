"""The Queen at tea at four, in the ending, her collar gone (ART-W6, 12-30; $0). Three steps, from the repo:
python3 reference/art/w5-queen/tea.py throat        -> src/throat.png: coat.py neck() before the iron goes on
node reference/art/w5-queen/tea.cjs <pic.png>       (see there)
python3 reference/art/w5-queen/tea.py <pic.png>     -> src/assets/w5-510/queen-tea.webp; prints the numbers for src/game/storySmall.ts and storySmallWho.ts"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
D = Path(__file__).resolve().parent; R = D.parents[2]
if sys.argv[1] == 'throat':
    g = {'__file__': str(D / 'coat.py'), '__name__': 'coat'}; exec(compile((D / 'coat.py').read_text(), 'coat', 'exec'), g); g['band'] = lambda b, *a, **k: b; b, _ = g['neck'](None); b = np.asarray(b).astype(float); Image.fromarray(b.clip(0, 255).round().astype('uint8'), 'RGBA').resize((600, 336), Image.LANCZOS).save(D / 'src/throat.png')
else:
    im = Image.open(sys.argv[1]).convert('RGBA'); W = im.width // 3; K = .5; x = 0; out = []
    for n, i in (('queenBow', 0), ('queen', 1), ('queenWave', 2)):
        q = im.crop((i * W, 0, (i + 1) * W, im.height)); b = q.getbbox(); q = q.crop(b); f = (800 - b[0]) * K; q = q.resize((round(q.width * K), round(q.height * K)), Image.LANCZOS); out.append((x, q)); print(f'  {n}: [{x}, 0, {q.width}, {q.height}, {round(f)}],'); x += q.width + 6
    s = Image.new('RGBA', (x - 6, max(q.height for _, q in out)))
    for X, q in out: s.paste(q, (X, 0))
    p = R / 'src/assets/w5-510/queen-tea.webp'; s.save(p, quality=88, method=6, alpha_quality=92); print(s.size, p.stat().st_size)
