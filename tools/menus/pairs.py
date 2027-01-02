"""Before and after, side by side: python3 tools/menus/pairs.py <tour before> <tour after> <out>     (one sheet a save and a way up; left = before, right = now; a menu that is new stands alone)"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
A, B, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
# what has another name on the tour now
NOW = {'about inspired by': 'about games', 'pause Sound': 'pause', 'pause Game': 'pause settings Game', 'pause Trophies': 'pause settings Trophies', 'creature last': 'friend last', 'creature first': 'creature first'}
SKIP = ('title',)
font = ImageFont.load_default(size=17)
def tour(d, s):
    p = f'{d}/{s}.json'
    return {x['name']: f"{d}/{s}/{x['file']}" for x in json.load(open(p))['list'] if x.get('file')} if os.path.exists(p) else {}
for s in [f'{v}-{w}' for v in ('new', 'w5', 'done') for w in ('up', 'side')]:
    a, b = tour(A, s), tour(B, s)
    if not a or not b: print(s, 'not there'); continue
    up = s.endswith('up'); cw, cols = (250, 4) if up else (460, 2)
    pairs = [(n, f, b.get(NOW.get(n, n))) for n, f in a.items() if n not in SKIP]; gone = [n for n, _, g in pairs if not g]; got = {NOW.get(n, n) for n in a}
    new = [(n, None, g) for n, g in b.items() if n not in got and n not in SKIP and ' page ' not in n and not (n.startswith('satchel') and 'World' in n)]
    im0 = Image.open(pairs[0][1]); ch = im0.height * cw // im0.width; W, H = 2 * cw + 18, ch + 30
    def sheet(rows, name):
        S = Image.new('RGB', (cols * W, H * -(-len(rows) // cols)), '#1c1c1c'); d = ImageDraw.Draw(S)
        for i, (n, x, y) in enumerate(rows):
            X, Y = i % cols * W, i // cols * H; d.text((X + 4, Y + 5), n + ('' if x else '   NEW') + ('' if y else '   NOT ON THE TOUR NOW'), fill='#ffe08a' if x and y else '#8fe08a', font=font)
            for k, f in enumerate((x, y)):
                if f and os.path.exists(f): S.paste(Image.open(f).convert('RGB').resize((cw, ch), Image.LANCZOS), (X + 2 + k * (cw + 4), Y + 28))
        S.save(f'{out}/{name}.webp', quality=74, method=4); print(name, S.size, len(rows))
    sheet(pairs, f'{s}-before-after'); print('  no picture now:', gone)
    if new: sheet(new, f'{s}-new')
