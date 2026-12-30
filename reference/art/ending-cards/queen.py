"""THE ENDING'S CARD OF THE QUEEN (ART-W6, 12-30; $0): the hostess of 5-10, her lace on her head, her true smile and her cup in her hand, and without the General's collar, for this is weeks after. Before, it showed another spider.
python3 reference/art/ending-cards/queen.py   (from src/tarantula-queen-before.webp; src/queen-free.png is her own parts put together by 5-10's drawing (teaArt.ts drawQueen, face `true`), her throat bare: w5-queen/coat.py neck() before its band)"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as N
D = Path(__file__).parent; R = Path(__file__).resolve().parents[3]; OX, OY = 400, 380
old = np.asarray(Image.open(D / 'src/tarantula-queen-before.webp').convert('RGB')).astype(float); H, W = old.shape[:2]
def area(p, soft=0):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([(x + OX, y + OY) for x, y in p], fill=255); return np.asarray(m.filter(ImageFilter.GaussianBlur(soft)) if soft else m) / 255.
# THE OLD ONE, exactly: dark, and what lies shut in between; the forest seen between her legs stays
box = area([(546, 470), (590, 330), (606, 250), (650, 190), (740, 148), (860, 165), (905, 200), (960, 205), (1060, 240), (1130, 280), (1170, 360), (1205, 520), (1150, 535), (870, 505), (830, 540), (600, 535), (546, 520)]) > .5
table = area([(350, 372), (616, 372), (617, 384), (636, 386), (654, 398), (654, 414), (606, 434), (534, 434), (548, 470), (548, 540), (350, 540)]) > .5
dark = (old.max(-1) < 128) & box & ~table; crown = area([(884, 222), (1000, 222), (1004, 300), (884, 300)]) > .5
gone = N.binary_closing(np.pad(dark, 9), iterations=8)[9:-9, 9:-9] | (crown & box); gone |= area([(900, 250), (1010, 250), (1010, 380), (880, 380)]) > .5; gone = N.binary_dilation(gone, iterations=15) & ~table & ~(area([(440, 200), (530, 200), (560, 372), (430, 372)]) > .5)
fl = area([(870, 125), (960, 120), (1000, 170), (994, 226), (930, 210), (915, 196), (866, 190)]) > .5; gone &= ~fl; bg = old.copy()
def lay(where, dx, dy=0, soft=10, k=.8):
    """the picture itself, moved, into `where`; only from what is not her"""
    global bg
    s = np.roll(old, (dy, dx), (0, 1)); bad = np.roll(gone | table | (pale if dy else False), (dy, dx), (0, 1)); m = area(where, soft) * (1 - np.asarray(Image.fromarray((N.binary_dilation(bad, iterations=4) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(4))) / 255.); ring = (m > .5) & ~gone & ~table; off = np.median((old - s)[ring], 0) * k if ring.sum() > 200 else 0
    bg = bg * (1 - m[..., None]) + np.clip(s + off, 0, 255) * m[..., None]; done[m > .6] = True
done = ~gone; pale = (old.min(-1) > 176) & area([(860, -100), (1100, -100), (1100, 260), (860, 260)]).astype(bool)
lay([(520, 100), (930, 100), (930, 500), (520, 500)], -640); lay([(740, 380), (930, 380), (930, 500), (740, 500)], -530); lay([(1030, 180), (1260, 180), (1260, 500), (1030, 500)], -190); lay([(1030, 180), (1130, 180), (1130, 500), (1030, 500)], -300)
lay([(500, 440), (625, 440), (625, 500), (500, 500)], -790, 0, 6); lay([(615, 440), (705, 440), (705, 500), (615, 500)], -700, 0, 6)
for y in (150, 290): lay([(906, y + 40), (1058, y + 40), (1058, y + 200), (906, y + 200)], 0, y, 6, .3)
lay([(890, 420), (972, 420), (972, 500), (890, 500)], -460, 0, 8); lay([(890, 420), (972, 420), (972, 500), (890, 500)], -420, 0, 8)
# (what is left over, and her feet on the moss, small spots: the color round them)
rest = (gone & ~done) | (gone & (area([(540, 478), (1210, 478), (1210, 545), (540, 545)]) > .5)); g = np.asarray(Image.fromarray((gone * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))) / 255.; g = np.maximum(g, gone); bg = old * (1 - g[..., None]) + bg * g[..., None]
print('left over', (gone & ~done).sum()); bg = cv2.inpaint(bg.round().clip(0, 255).astype('uint8'), (rest * 255).astype('uint8'), 7, cv2.INPAINT_TELEA).astype(float)
# (her table's right end was under her leg: it is its left end, turned round)
ax = OX + 501; e = area([(355, 405), (366, 394), (384, 387), (384, 372), (430, 372), (431, 384), (470, 382), (470, 429), (430, 428), (390, 421), (364, 413)], .8); fl = np.zeros_like(old); em = np.zeros((H, W)); xs = np.arange(ax - 160, ax); em[:, 2 * ax - xs] = e[:, xs]; fl[:, 2 * ax - xs] = old[:, xs]; old_t = area([(560, 366), (690, 366), (690, 446), (560, 446)], 2)
bg = cv2.inpaint(bg.round().clip(0, 255).astype('uint8'), ((area([(606, 368), (672, 368), (672, 444), (540, 444), (540, 421), (606, 421)]) > .5) & (bg.max(-1) < 175)).astype('uint8') * 255 | (N.binary_dilation((area([(606, 368), (672, 368), (672, 444), (540, 444), (540, 422), (606, 422)]) > .5) & (bg.max(-1) < 165), iterations=4)).astype('uint8') * 255, 5, cv2.INPAINT_TELEA).astype(float); bg = bg * (1 - em[..., None]) + fl * em[..., None]
if (D / 'src/queen-free.png').exists():
    q = Image.open(D / 'src/queen-free.png').convert('RGBA'); a = np.asarray(q).astype(float).copy(); al = a[..., 3]; a[(al < 215) & (a[..., :3].max(-1) < 80)] = 0; q = Image.fromarray(a.astype('uint8'), 'RGBA'); k = 1.86 / 4; FX, FY = 200 * 1.86, 180 * 1.86; q = q.resize((round(q.width * k), round(q.height * k)), Image.LANCZOS)
    X, Y = 1336, 704; o = Image.fromarray(bg.round().clip(0, 255).astype('uint8')).convert('RGBA'); sh = Image.new('L', (W, H)); d = ImageDraw.Draw(sh)
    for x in (-92, 100): d.ellipse((X + x - 70, 894, X + x + 70, 922), fill=140)
    for x in (-215, 215): d.ellipse((X + x - 46, 884, X + x + 46, 904), fill=60)
    c = Image.new('RGBA', (W, H), (52, 44, 20, 0)); c.putalpha(sh.filter(ImageFilter.GaussianBlur(7))); o.alpha_composite(c); b = np.asarray(q).astype(float); b[..., :3] = np.clip(b[..., :3] * np.array((1.08, 1.0, .92)), 0, 255); o.alpha_composite(Image.fromarray(b.astype('uint8'), 'RGBA'), (round(X - FX), round(Y - FY))); bg = np.asarray(o.convert('RGB')).astype(float)
C = R / 'src/assets/story/cards/tarantula-queen.webp'; Image.fromarray(bg.round().clip(0, 255).astype('uint8')).save(C, quality=90, method=6); print(C.stat().st_size)
