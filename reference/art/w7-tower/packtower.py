"""python3 packtower.py <parts dir> <out dir>: tower.webp + tower.json ({part: [x, y, w, h in the picture, its box in the game's px]}), 1.5 px a px of the game (a phone shows 1.2 upright, 1.35 sideways), and tower-sky.webp"""
import sys, json, os
from PIL import Image
D, O = sys.argv[1:3]; K = 1.5
BOX = {'beam': (-16, -26), 'corbela': (-20, -4), 'corbelb': (-20, -4), 'gfaceW': (-72, -12), 'gfaceC': (-72, -12), 'holeWr': (-2, -5), 'holeCr': (-2, -5), 'holeWl': (-12, -5), 'holeCl': (-12, -5), 'sill': (-9, -6), 'lintel': (-9, -6), 'cap': (-9, -6), 'lamp': (-20, -8), 'flame': (-10, -24), 'arch': (-62, -166), 'leaf': (-42, -136), 'crown': (0, -70), 'nest': (-50, -86), 'crack': (-76, -52), 'marks': (-14, -176), 'flag': (-4, -6), 'leaf1': (-13, -10), 'leaf2': (-13, -10), 'leaf3': (-13, -10), 'gust': (-4, -8)}
import tower as T
I = []
for n in [q for q in T.FN if q not in ('ground', 'leaves', 'hole', 'greatface', 'corbel')] + ['corbela', 'corbelb', 'gfaceW', 'gfaceC', 'holeWr', 'holeWl', 'holeCr', 'holeCl', 'leaf1', 'leaf2', 'leaf3', 'groundW', 'groundC', 'groundJ', 'groundK', 'postFar']:
    i = Image.open(f'{D}/{n}.png'); w, h = i.width / 2, i.height / 2; x, y = BOX.get(n, (-6, -6) if n[1].isdigit() else (0, 0)); I.append((n, i.convert('RGBA').resize((round(w * K), round(h * K)), Image.LANCZOS), (x, y, w, h)))
I.sort(key=lambda q: (-q[1].height, -q[1].width)); W = 1600; x = y = h = 0; at = {}
for n, i, b in I:
    if x + i.width > W: x, y, h = 0, y + h + 3, 0
    at[n] = [x, y, i.width, i.height, *b]; x += i.width + 3; h = max(h, i.height)
A = Image.new('RGBA', (W, y + h)); [A.paste(i, tuple(at[n][:2])) for n, i, _ in I]
A.save(f'{O}/tower.webp', quality=84, method=6, alpha_quality=92); json.dump(at, open(f'{O}/tower.json', 'w'), separators=(',', ':')); s = Image.open(f'{D}/sky.png').convert('RGB').resize((1000, 2160), Image.LANCZOS); s.save(f'{O}/tower-sky.webp', quality=82, method=6)
print(A.size, os.path.getsize(f'{O}/tower.webp') // 1024, 'KB; sky', s.size, os.path.getsize(f'{O}/tower-sky.webp') // 1024, 'KB')
