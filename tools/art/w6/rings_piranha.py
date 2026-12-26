"""THE PIRANHA THAT COMES UP OUT OF THE GRAY (ringsArt.ts 'piranha'; ruled for 6-4 by the lead, 12-23: dark, long, a warm belly, no cut-out edge): three cells cut from
the sheet the game ships already (src/assets/w6to10/creatures/piranha-anim.webp), turned as it goes up, hangs and falls, darker and a little warmer.
Nothing newly painted.   python3 tools/art/w6/rings_piranha.py"""
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

D = 'src/assets/w6to10/creatures/'
FR = json.load(open(D + 'piranha.json'))['frames']
SHEET = Image.open(D + 'piranha-anim.webp').convert('RGBA')
CELL, TALL = 256, 228  # px a cell; how tall it stands in it (114 in the game)


def cell(name, turn, dark, tall=TALL):
    f = FR[name]
    im = SHEET.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
    # (turned in colours laid over their own alpha, so no pale fringe comes in at its edge)
    a = np.asarray(im).astype(float)
    # (its cut's pale rim off; what the cut ate out of its nose filled with its own dark; and the white scraps left on its back fin and tail: only the teeth are white)
    solid = np.asarray(im.getchannel('A')) > 60
    out = Image.fromarray(np.where(np.pad(solid, 6), 0, 255).astype('uint8')).copy()
    ImageDraw.floodfill(out, (0, 0), 128)
    shut = np.asarray(out)[6:-6, 6:-6] == 255
    grown = np.asarray(Image.fromarray(((solid | shut) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))) > 0
    nose = grown & ~solid & (np.arange(a.shape[1])[None, :] > a.shape[1] * 0.8) & (np.arange(a.shape[0])[:, None] < a.shape[0] * 0.5)
    a[nose, :3] = (58, 54, 44)
    a[nose, 3] = 255
    a[..., 3] = np.asarray(Image.fromarray(a[..., 3].astype('uint8')).filter(ImageFilter.MinFilter(3)))
    edge = np.asarray(Image.fromarray((solid * 255).astype('uint8')).filter(ImageFilter.MinFilter(17))) == 0
    back = np.arange(a.shape[1])[None, :] < a.shape[1] * 0.62
    pale = (a[..., :3].min(axis=2) > 130) & (a[..., :3].max(axis=2) - a[..., :3].min(axis=2) < 40) & back & edge
    near = np.asarray(Image.fromarray((pale * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))) > 0
    a[near & back & edge, :3] = (52, 50, 44)
    a[..., :3] *= a[..., 3:] / 255
    big = Image.fromarray(a.round().astype('uint8'), 'RGBA').rotate(turn, Image.BICUBIC, expand=True)
    big = big.crop(big.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    k = tall / big.height
    big = big.resize((round(big.width * k), tall), Image.LANCZOS)
    b = np.asarray(big).astype(float)
    al = b[..., 3:] / 255
    rgb = np.where(al > 0, b[..., :3] / np.maximum(al, 1e-3), 0)
    rgb = np.clip(rgb * np.array([dark * 1.06, dark * 0.98, dark * 0.9]), 0, 255)
    out = Image.new('RGBA', (CELL, CELL))
    out.paste(Image.fromarray(np.dstack([rgb, b[..., 3:]]).round().astype('uint8'), 'RGBA'), ((CELL - big.width) // 2, 0))
    return out


strip = Image.new('RGBA', (CELL * 3, CELL))
for i, (name, turn) in enumerate([('hurt_01', 62), ('idle_00', 30), ('hurt_01', -96)]):
    strip.paste(cell(name, turn, 0.74), (CELL * i, 0))
strip.save('src/assets/w6/rings-piranha.webp', quality=88, method=6, exact=False)
print(strip.size)
