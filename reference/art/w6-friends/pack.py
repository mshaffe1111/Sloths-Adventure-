"""the friends' pictures -> friends69.webp + friends69.json: python3 pack.py <dir>"""
import sys, json, os
from PIL import Image
D = sys.argv[1]; N = {'turtle0': 'turtle0', 'turtle1': 'turtle1', 'turtlePull0': 'turtlePull', 'heron0': 'heron', 'heronPull0': 'heronPull', 'calf0': 'calf0', 'calf1': 'calf1', 'manatee0': 'manatee0', 'manatee1': 'manatee1', **{n + str(i): n + str(i) for n, k in (('lurk', 4), ('peep', 2), ('under', 2), ('spear', 1), ('warnRing', 6), ('hump', 1), ('crown', 1), ('hop', 1), ('wetUnder', 3), ('fish', 3), ('fruit', 1), ('stalk', 1), ('jackfruit', 1), ('springRoot', 1), ('nose', 1), ('wake', 1), ('bubble', 1), ('bones', 1), ('burp', 1)) for i in range(k)}}
I = [(k, Image.open(f'{D}/{f}.png')) for k, f in N.items() if os.path.exists(f'{D}/{f}.png')]; I.sort(key=lambda q: -q[1].height); W = 1024; x = y = h = 0; at = {}
for n, i in I:
    if x + i.width > W: x, y, h = 0, y + h + 4, 0
    at[n] = [x, y, i.width, i.height]; x += i.width + 4; h = max(h, i.height)
A = Image.new('RGBA', (W, y + h)); [A.paste(i, tuple(at[n][:2])) for n, i in I]; A.save('friends69.webp', quality=90, method=6, alpha_quality=96); json.dump(at, open('friends69.json', 'w'), separators=(',', ':')); print(A.size, os.path.getsize('friends69.webp') // 1024, 'KB', list(at))
