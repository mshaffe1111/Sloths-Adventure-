"""The cross crab out of the mud (ENG-W6MUD): its walk and its snap at the size it is drawn, off the crab's own clip sheet
(src/assets/w6to10/creatures/crab-anim.webp, cut from Matt's painting), so a level with one crab does not hold the whole 2048 px sheet.
  python3 tools/art/w6mud/cut_crab.py   ->  src/assets/w6/mud-crab.webp (cells across: 7 walk, 4 snap), feet on each cell's foot"""
import json
from PIL import Image
D = 'src/assets/w6to10/creatures/'
j = json.load(open(D + 'crab.json'))
im = Image.open(D + 'crab-anim.webp').convert('RGBA')
names = j['seq']['walk'][:7] + [j['seq']['attack'][i] for i in (1, 3, 5, 7)]
CW, CH = 176, 150
walk = [j['frames'][n] for n in names[:7]]
k = min((CW - 8) / max(j['frames'][n]['w'] for n in names), (CH - 6) / max(j['frames'][n]['h'] for n in names))
out = Image.new('RGBA', (CW * len(names), CH))
for i, n in enumerate(names):
    f = j['frames'][n]
    c = im.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
    c = c.resize((round(f['w'] * k), round(f['h'] * k)), Image.LANCZOS)
    out.alpha_composite(c, (i * CW + (CW - c.width) // 2, CH - 3 - c.height))
out.save('src/assets/w6/mud-crab.webp', quality=88, method=6)
print(len(names), out.size, 'k', round(k, 3), 'walk w', round(max(f['w'] for f in walk) * k), 'h', round(max(f['h'] for f in walk) * k))
