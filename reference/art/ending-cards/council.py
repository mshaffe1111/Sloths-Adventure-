"""The Golem's card of the ending (src/assets/story/cards/stone-golem.webp): the council of the ten, as the game shows them today, in the story's own ruins (ART-W6, 12-30).
python3 reference/art/ending-cards/council.py <out.webp>     (all from our own paint; the snake of 1-10 and the hostess of 5-10 as they are in their levels: venom.py, queen.py; the cat's two layers: cat.html)"""
import sys, json
from pathlib import Path
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage as N
D = Path(__file__).resolve().parent; R = D.parents[2]; A = R / 'src/assets'; sys.path[:0] = [str(R / 'tools/art/storyart'), str(R / 'tools/art/w8')]
import cards as K, monarch_story as MS
W, H = 1920, 1080; LAN = Image.LANCZOS; rgba = lambda p: Image.open(p).convert('RGBA'); g = N.gaussian_filter

def tidy(im, fill=None, cold=False, pale=0, down=.86, gray=False):
    """`fill`: what was cut out of the inside of him (white fur taken for paper) is given back in this colour; `pale`: crumbs of paper at his edge go; `cold`: the light line round the cat goes, ink comes"""
    a = np.asarray(im).astype(np.float32).copy(); al = a[..., 3] / 255
    if fill is not None:
        whole = N.binary_fill_holes(N.binary_closing(np.pad(al > .4, 12), iterations=7))[12:-12, 12:-12]; whole = N.binary_erosion(whole, iterations=1); whole[int(whole.shape[0] * down):] = False; w = g(whole.astype(np.float32), .7); na = np.maximum(al, w); lift = 1 - al
        a[..., :3] = a[..., :3] * (1 - lift[..., None]) + np.array(fill) * lift[..., None]; al = na; a[..., 3] = al * 255
    lo = int(a.shape[0] * down); a[lo:, :, 3] *= (a[lo:, :, 3] > 225)  # (the floor shadow of his old picture)
    if gray:  # (the gray floor he lay on in his old picture)
        flat = (a[..., :3].max(-1) - a[..., :3].min(-1) < 26) & (a[..., :3].max(-1) > 70) & (a[..., :3].max(-1) < 165); flat[:int(a.shape[0] * .78)] = False; lab, n = N.label(flat); out = np.unique(lab[N.binary_dilation(a[..., 3] < 30, iterations=3) & flat]); a[..., 3][N.binary_dilation(np.isin(lab, out[out > 0]), iterations=1)] = 0
    if pale:
        dist = N.distance_transform_edt(np.pad(al > .5, 1))[1:-1, 1:-1]; p = (a[..., :3].min(-1) > 170) & (dist < pale) & (al > 0); a[..., 3][N.binary_dilation(p, iterations=1) & (dist < pale + 1)] = 0
    if cold:
        dist = N.distance_transform_edt(al > .5); c = (a[..., 2] > 112) & (a[..., 2] - a[..., 0] > 34) & (a[..., 1] - a[..., 0] > 16) & (dist < 13); c = N.binary_dilation(c, iterations=2) & (dist < 13); a[..., 3][c] = 0
        m = g(N.binary_opening(a[..., 3] > 128, iterations=2).astype(np.float32), 3) > .5; d2 = N.distance_transform_edt(m); w = g((d2 < 3).astype(np.float32), .8)[..., None]; a[..., :3] = a[..., :3] * (1 - w) + np.array([10, 10, 19]) * w; a[..., 3] = g(N.binary_dilation(m, iterations=2).astype(np.float32), .8) * 255
    out = Image.fromarray(a.clip(0, 255).astype(np.uint8)); return out.crop(out.getbbox())

free = json.loads((A / 'w6to10/props/guardiansfree.json').read_text())['_atlas']['frames']; fs = rgba(A / 'w6to10/props/guardiansfree.webp')
cut = lambda im, f: im.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
croc = K.frames('crocAnimData.ts', 'CROC_ANIM_FRAMES')
cat = rgba(D / 'src/cat-body.png'); cat.alpha_composite(rgba(D / 'src/cat-head.png').transform(cat.size, Image.AFFINE, (1, 0, 72, 0, 1, -30)))  # (his head down on his shoulders, where the collar was)
WHO = {
    'golem': rgba(A / 'w7/golem-small.webp'), 'drake': rgba(A / 'story/drake/drake-sit.webp'), 'cat': tidy(cat, cold=True),
    'venom': rgba(D / 'src/venom-free.png'), 'eagle': tidy(cut(fs, free['free-sovereign']), (226, 230, 232), pale=7), 'otter': tidy(cut(fs, free['free-reaver']), (196, 184, 178)),
    'queen': rgba(D / 'src/queen-calm.png'), 'croc': tidy(cut(rgba(A / 'enemies/croc-anim.webp'), croc['idle_009']), (50, 49, 33), pale=5, down=.95), 'monarch': MS.her(True, 0)[0]}
WHO = {k: v.crop(v.getbbox()) for k, v in WHO.items()}
plate = K.backdrop('ruins').convert('RGBA'); pic = plate.copy()
r2 = lambda pts: [(330 + x * .7526, 300 + y * .7526) for x, y in pts]

def seat(k, x, foot, h, flip=False, shade=.5, wide=.8, light=1.0, lie=0):
    """him, `h` high, the middle of his foot at (x, foot), with his shadow on what is under him"""
    global pic
    q = WHO[k]; s = h / q.height; q = q.resize((round(q.width * s), round(h)), LAN); q = q.transpose(Image.FLIP_LEFT_RIGHT) if flip else q
    if shade:
        sh = Image.new('L', (W, H), 0); w = q.width * wide / 2; ImageDraw.Draw(sh).ellipse([x - w, foot - 9 - lie, x + w, foot + 9 - lie], fill=255); m = g(np.asarray(sh).astype(np.float32) / 255, 5) * shade; b = np.asarray(pic).astype(np.float32).copy(); b[..., :3] *= 1 - m[..., None]; pic = Image.fromarray(b.astype(np.uint8))
    a = np.asarray(q).astype(np.float32).copy(); a[..., :3] = a[..., :3] * np.array([.95, 1.0, .9]) * light + np.array([3, 7, 0]); pic.alpha_composite(Image.fromarray(a.clip(0, 255).astype(np.uint8)), (round(x - q.width / 2), round(foot - q.height)))

def front(pts):
    """a stone of the painting that stands before somebody: laid over him again"""
    m = Image.new('L', (W * 2, H * 2), 0); ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in r2(pts)], fill=255); p = plate.copy(); p.putalpha(m.resize((W, H), LAN)); pic.alpha_composite(p)

# (the carved snake of his chair goes behind the Snake King himself: only its coil stays, under him)
m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(r2([(238, 330), (246, 200), (300, 150), (380, 160), (412, 215), (410, 262), (385, 262), (392, 330), (470, 340), (470, 400), (240, 400)]), fill=255)
a = np.asarray(pic.convert('RGB')).astype(np.float32); bg = np.roll(a, 113, 0); w = g(np.asarray(m).astype(np.float32) / 255, 2.5)[..., None]  # (the temple's wall and the root over it go on down)
pic = Image.fromarray((a * (1 - w) + bg * w * .84).astype(np.uint8)).convert('RGBA')
seat('monarch', 792, 431, 172, shade=0)
seat('golem', 981, 612, 352, shade=.6, wide=.95)
# (the two chairs at his sides stand before him)
front([(490, 422), (500, 350), (490, 320), (500, 288), (518, 240), (570, 188), (612, 203), (658, 235), (666, 290), (702, 300), (714, 335), (702, 370), (712, 427), (680, 427), (655, 388), (592, 398), (588, 440), (550, 437), (540, 418)])
front([(983, 425), (1004, 413), (1030, 399), (1049, 379), (1056, 352), (1045, 348), (1018, 332), (1028, 308), (1065, 303), (1080, 288), (1070, 240), (1068, 190), (1090, 163), (1130, 178), (1160, 158), (1182, 178), (1217, 183), (1227, 250), (1197, 300), (1202, 330), (1187, 380), (1207, 410), (1232, 427), (1190, 462), (1168, 440), (1158, 402), (1130, 387), (1092, 387), (1062, 432), (1040, 442), (1030, 422)])
seat('cat', 1186, 576, 170, flip=True, wide=.45)
seat('otter', 446, 676, 200, flip=True)
seat('venom', 612, 650, 214)
seat('eagle', 1392, 470, 200, flip=True)
seat('drake', 1482, 800, 290, flip=True)
seat('queen', 802, 584, 124, wide=.5)
seat('croc', 1000, 862, 118, lie=9, shade=.62)
# below the floor's lip the card goes to dark, as its sisters do
yy = np.mgrid[:H, :W][0]; t = np.clip((yy - 880) / 60, 0, 1)[..., None]; end = np.asarray(pic.convert('RGB')).astype(np.float32); end = end * (1 - t) + np.array([13, 24, 17]) * t
# a step closer: the bare strip under the floor halves (upright shows the middle 1440: the otter's tail and the Drake's are both in it)
Image.fromarray(end.clip(0, 255).astype(np.uint8)).crop((90, 0, 1850, 990)).resize((W, H), LAN).save(sys.argv[1], quality=86, method=6)
