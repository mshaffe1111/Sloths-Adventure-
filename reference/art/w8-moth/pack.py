"""packs 8-5's pieces into the game's sheets: src/assets/w8/moth5.webp + .json (3 dots for one px of the world) and greatmoth.webp (her body 300 across, 1.4 dots).   python3 pack.py <pieces dir> <w8-moonmoth/cut> <game tree>"""
import sys, json
from PIL import Image
src, big, g = sys.argv[1:4]; HI = 3
at = {'body': (50, 46), 'back': (50, 46), 'wing-up': (20, 54), 'wing-low': (3, 3), 'feeler': (3, 17), 'foot': (8, 3), 'petal': (22, 62), 'petal-far': (22, 62), 'petal-open': (22, 62), 'petal-spent': (22, 62), 'petal-his': (22, 62), 'cup': (24, 16), 'shut': (62, 88), 'bulge': (22, 20)}
def pack(ims, W, path, hi):
    x = y = row = 0; box = {}
    for n, (im, (ax, ay)) in sorted(ims.items(), key=lambda q: -q[1][0].height):
        if x + im.width > W: x, y, row = 0, y + row + 2, 0
        box[n] = [x, y, im.width, im.height, round(ax * hi, 1), round(ay * hi, 1)]; x += im.width + 2; row = max(row, im.height)
    o = Image.new('RGBA', (W, y + row)); [o.paste(ims[n][0], tuple(b[:2])) for n, b in box.items()]; o.save(path + '.webp', quality=90, method=6); print(path, o.size); return {'hi': hi, 'at': box}
jars = Image.open(g + '/src/assets/w8/lantern.webp').convert('RGBA')  # (8-4's own jar of fireflies, awake and asleep)
fit = lambda im, k: im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
D = pack({n: (fit(Image.open(f'{src}/{n}.webp').convert('RGBA'), HI / 4), a) for n, a in at.items()} | {n: ((lambda j: (fit(j, 66 * HI / j.height), (66 * j.width / j.height / 2, 38)))(jars.crop(b).crop(jars.crop(b).getbbox()))) for n, b in {'jar-lit': (0, 0, 63, 110), 'jar-dark': (67, 0, 129, 110)}.items()}, 1024, g + '/src/assets/w8/moth5', HI)
k = 420 / 599; b = {n: Image.open(f'{big}/{n}.webp').convert('RGBA') for n in ('body-shut', 'body-open', 'wing-up', 'wing-low', 'feeler')}
B = pack({n: (fit(im, k), {'body-shut': (150, 150), 'body-open': (150, 150), 'wing-up': (im.width * k / 2.8, im.height * k / 1.4 - 6), 'wing-low': (6, 6), 'feeler': (5, im.height * k / 1.4 - 4)}[n]) for n, im in b.items()}, 1024, g + '/src/assets/w8/greatmoth', 1.4)
json.dump({'moth': D, 'great': B}, open(g + '/src/assets/w8/moth5.json', 'w')); print({n: v[2:] for n, v in D['at'].items()})
