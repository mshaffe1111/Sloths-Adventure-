"""recut.py <tree> <crops.json> <ids...>: only these cards of journal-cards.webp cut again after their sheet changed; every other card and its place stays (the same cut as pack.py).
crops.json: node tools/art/journal/studio.mjs, then npx tsx tools/art/journal/frames.mts > crops.json"""
import sys, json, re, numpy as np
from PIL import Image
T, CJ, ids = sys.argv[1], sys.argv[2], sys.argv[3:]; J = T + '/src/assets/enemies/journal-cards.webp'; D = T + '/src/game/journalCardsData.ts'
C = {c['id']: c for c in json.load(open(CJ))}; t = open(D).read(); m = re.search(r'= (\{"[^;]*\});', t); F = json.loads(m.group(1)); s = Image.open(J).convert('RGBA'); before = np.asarray(s).copy(); boxes = []
for i in ids:
    c = C[i]; r = c['rect']; im = Image.open(T + '/src/assets/' + c['sheet']).convert('RGBA').crop((r['x'], r['y'], r['x'] + r['w'], r['y'] + r['h'])); im = im.crop(im.getbbox()); im = im.transpose(Image.FLIP_LEFT_RIGHT) if c['flip'] else im
    k = min(264 / im.width, 176 / im.height, c.get('own') or 1.); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS); f = F[i]
    s.paste((0, 0, 0, 0), (f['x'] - 2, f['y'] - 2, f['x'] + 266, f['y'] + 178)); s.paste(im, (f['x'], f['y'])); print(i, 'was', f, 'now', im.size); f['w'], f['h'] = im.size; boxes.append((f['x'] - 2, f['y'] - 2, f['x'] + 266, f['y'] + 178))
s.save(J, 'WEBP', quality=90, method=6); open(D, 'w').write(t.replace(m.group(1), json.dumps(F)))
a = np.asarray(Image.open(J).convert('RGBA')).astype(int); d = np.abs(a * (a[..., 3:] > 0) - before.astype(int) * (before[..., 3:] > 0)).max(2); 
for b in boxes: d[b[1]:b[3], b[0]:b[2]] = 0
v = d[before[..., 3] > 0]; print('other cards: colour difference median', np.median(v), '99%', np.percentile(v, 99), 'worst', v.max())
