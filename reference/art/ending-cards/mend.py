"""Five more of the ending's cards mended: a wrong or unknown figure goes, ours takes the place (ART-W6, 12-30; which and why: sheet.png).
python3 reference/art/ending-cards/mend.py <squirrels|flicker|pell|magma-drake|crocus-rex> <out.webp>     (from src/<card>-before.webp and our own paint)"""
import sys, json
from pathlib import Path
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage as N
D = Path(__file__).resolve().parent; R = D.parents[2]; A = R / 'src/assets'; sys.path[:0] = [str(R / 'tools/art/storyart')]
import cards as K
W, H = 1920, 1080; LAN = Image.LANCZOS; g = N.gaussian_filter
rgba = lambda p: Image.open(p).convert('RGBA'); arr = lambda im: np.asarray(im.convert('RGB')).astype(np.float32); back = lambda a: Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert('RGBA')

def poly(pts, soft=0.0, at=(0, 0), k=1.0):
    """a shape, its points read off an enlargement (`at` its corner on the card, `k` how much larger)"""
    m = Image.new('L', (W * 2, H * 2), 0); ImageDraw.Draw(m).polygon([((at[0] + x / k) * 2, (at[1] + y / k) * 2) for x, y in pts], fill=255); m = np.asarray(m.resize((W, H), LAN)).astype(np.float32) / 255; return g(m, soft) if soft else m
mix = lambda a, b, m: a * (1 - m[..., None]) + b * m[..., None]
fillin = lambda a, m, r=6: cv2.inpaint(a.clip(0, 255).astype(np.uint8), ((N.binary_dilation(m > .05, iterations=2)) * 255).astype(np.uint8), r, cv2.INPAINT_TELEA).astype(np.float32)

def squirrels(im):
    """the little girl behind the tree goes: the sky, the sea and the shore go on behind her"""
    a = arr(im); q = dict(at=(1560, 340), k=4)
    her = poly([(428, 400), (462, 350), (560, 330), (640, 320), (660, 290), (730, 310), (735, 380), (735, 430), (765, 400), (800, 405), (806, 440), (778, 470), (775, 500), (738, 500), (715, 520), (735, 580), (768, 640), (790, 690), (720, 672), (650, 700), (600, 715), (596, 660), (640, 625), (625, 565), (540, 572), (508, 540), (515, 500), (465, 445), (436, 430)], .5, **q)
    x0 = 1560 + 430 // 4; row = g(a[:, x0 - 6:x0 + 1].mean(1), (1, 0)); wide = np.repeat(row[:, None], W, 1); trunk = poly([(752, 0), (770, 420), (778, 560), (1000, 560), (1000, 0)], .6, **q)
    a = mix(a, wide, her * (1 - trunk)); edge = poly([(744, 392), (800, 392), (812, 512), (744, 512)], .5, **q); a = mix(a, np.roll(a, (29, 1), (0, 1)), edge * (1 - poly([(715, 500), (760, 488), (800, 520), (800, 600), (715, 600)], .4, **q)))  # (the trunk's own edge goes on down where her hand held it)
    leaf = poly([(700, 495), (790, 495), (840, 700), (640, 720), (600, 700), (690, 660), (760, 670)], 1, **q); warm = leaf * np.clip((a[..., 0] - a[..., 1]) / 10, 0, 1); return mix(a, np.stack([a[..., 1] * .62, a[..., 1] * .86, a[..., 1] * .72], -1), warm)  # (and her colour goes from the leaves' rims)

def flicker(im):
    """the flower fairy goes; Flicker is there, round and brown, his own light holding steady over the counter"""
    a = arr(im); q = dict(at=(600, 200), k=1200 / 560)
    up = poly([(480, 285), (520, 262), (590, 280), (596, 215), (622, 190), (645, 205), (625, 270), (700, 330), (775, 285), (800, 310), (780, 400), (720, 460), (470, 474), (472, 410), (505, 350), (560, 360), (575, 320)], 0, **q)
    a = mix(a, fillin(a, up, 9), g((up > .05).astype(np.float32), 1.2)); a = mix(a, np.clip(a + N.zoom(np.random.default_rng(3).normal(0, 2.2, (H // 4, W // 4, 1)), (4, 4, 1), order=1), 0, 255), up)
    pane = poly([(388, 600), (398, 545), (430, 500), (480, 474), (560, 462), (640, 462), (690, 480), (718, 520), (724, 600), (724, 700), (724, 770), (388, 770)], .8, **q); her = poly([(480, 480), (520, 455), (690, 455), (735, 520), (735, 705), (650, 725), (560, 745), (500, 735), (470, 680)], 1.2, **q)
    yy, xx = np.mgrid[:H, :W].astype(np.float32); y = np.clip((yy - 415) / 140, 0, 1)[..., None]; near = lambda x0, x1, y0, y1: a[y0:y1, x0:x1].reshape(-1, 3).mean(0)
    sky = near(790, 806, 440, 460) * (1 - y) + near(795, 830, 540, 560) * y; whole = pane * np.clip((575 - yy) / 45, 0, 1); a = mix(a, sky, np.maximum(whole * .82, g(her, 2) * pane)); rest = her * (1 - pane); a = mix(a, fillin(a, rest, 8), rest)
    # his light: on the wall and the counter, then he before it
    f = K.flicker('glow_20'); s = 1.55; f = f.resize((round(f.width * s), round(f.height * s)), LAN); X, Y = 768, 330; t = np.asarray(f).astype(np.float32).copy(); v = np.mgrid[:f.height, :f.width]; lamp = np.clip((f.width * .29 - v[1]) / 8, 0, 1) * np.clip((v[0] - f.height * .68) / 8, 0, 1); L = t[..., :3].max(-1); t[..., :3] = mix(t[..., :3], np.stack([L, L * .95, L * .5], -1), lamp) * np.array([1, .97, .87]); f = Image.fromarray(t.astype(np.uint8)); bx, by = X + 28, Y + f.height - 28; d = np.hypot(xx - bx, yy - by)
    glow = (.95 * np.exp(-(d / 34) ** 2) + .5 * np.exp(-(d / 95) ** 2) + .22 * np.exp(-(d / 240) ** 2))[..., None]; a = 255 - (255 - a) * (1 - glow * np.array([1.0, .93, .5]))
    e = back(a); e.alpha_composite(f, (X, Y)); b = arr(e); core = (.75 * np.exp(-(d / 20) ** 2) + .25 * np.exp(-(d / 46) ** 2))[..., None]; return 255 - (255 - b) * (1 - core * np.array([1.0, .97, .62]))

def stand(e, f, x, foot, h, tint=(1, 1, 1), shade=.55, wide=.7, ink=0, flip=False, turn=0):
    """one of ours in the picture: `h` high, the middle of the feet at (x, foot), a shadow under them; `ink`: a dark line round, as the card's own figures have it"""
    f = f.crop(f.getbbox()); f = f.transpose(Image.FLIP_LEFT_RIGHT) if flip else f; s = h / f.height; f = f.resize((round(f.width * s), round(h)), LAN); f = f.rotate(turn, Image.BICUBIC, expand=True) if turn else f; pad = Image.new('RGBA', (f.width + 16, f.height + 16)); pad.paste(f, (8, 8)); t = np.asarray(pad).astype(np.float32).copy(); t[..., :3] *= np.array(tint)
    if ink:
        k = g((t[..., 3] > 120).astype(np.float32), 1.2) > .5; w = g((N.distance_transform_edt(k) < ink).astype(np.float32), .7)[..., None]; t[..., :3] = t[..., :3] * (1 - w) + np.array([20, 14, 12]) * w; t[..., 3] = g(N.binary_dilation(k, iterations=1).astype(np.float32), .7) * 255
    yy, xx = np.mgrid[:H, :W].astype(np.float32); a = arr(e); a *= 1 - (shade * np.exp(-(((xx - x) / (f.width * wide / 2)) ** 2 + ((yy - foot + 2) / 9) ** 2) ** 2))[..., None]; e = back(a); e.alpha_composite(Image.fromarray(t.clip(0, 255).astype(np.uint8)), (round(x - pad.width / 2), round(foot - pad.height + 8))); return e

def pell(im):
    """the human baby in the pink suit goes; the little one from the village with the bow waits for her turn"""
    a = arr(im); q = dict(at=(1240, 560), k=530 / 480)
    her = poly([(180, 180), (215, 145), (262, 126), (300, 124), (352, 145), (380, 195), (378, 240), (404, 240), (420, 300), (420, 360), (385, 412), (300, 418), (240, 398), (242, 380), (190, 350), (186, 300), (190, 270)], 1, **q)
    x0 = 1240 + 166; row = g(a[:, x0 - 5:x0 + 1].mean(1), (1.2, 0)); wide = np.repeat(row[:, None], W, 1); post = poly([(381, 0), (440, 0), (440, 430), (383, 430)], 1, **q); a = mix(a, wide * .94, her * (1 - post)); p = np.roll(a, (150, 0), (0, 1)); a = mix(a, p * .62, g(her * post, 2))
    return stand(back(a), K.cel('mb.idle'), 1500, 934, 292, tint=(.96, .86, .74), ink=2.6)

def drake(im):
    """the old Drake without a head goes; today's sits there, his cup in both claws as the story has it, and the second one stands before Pokey"""
    a = arr(im); q = dict(at=(800, 400), k=1.5); yy, xx = np.mgrid[:H, :W].astype(np.float32)
    old = poly([(120, 150), (230, 112), (330, 88), (440, 60), (468, 90), (565, 85), (650, 130), (735, 215), (790, 320), (830, 410), (925, 415), (990, 330), (940, 240), (935, 200), (1000, 130), (1032, 126), (1040, 150), (1030, 270), (1120, 330), (1200, 380), (1200, 480), (1160, 560), (1050, 600), (860, 590), (740, 600), (560, 700), (380, 720), (330, 610), (250, 560), (110, 540), (90, 300)], 1, **q)
    old = np.where(xx > 1450, np.maximum(old, g(N.grey_dilation(old, 25), 9)), old)
    pokey = poly([(0, 50), (60, 55), (130, 110), (163, 180), (160, 230), (120, 280), (92, 290), (150, 372), (172, 275), (200, 262), (246, 310), (242, 375), (205, 425), (178, 470), (125, 474), (104, 450), (106, 545), (140, 620), (110, 690), (156, 712), (0, 730)], .8, **q)
    t = np.clip((yy - 440) / 285, 0, 1)[..., None]; top = g(np.repeat(a[436:442, :].mean(0)[None], 1, 0), (0, 30, 0)); sky = top * (1 - t) + np.array([196, 138, 52], np.float32) * t
    low = g(a[:, 1604:1640].mean(1), (3, 0))[:, None]; rock = low * (1 + .10 * np.sin(xx / 41 + yy / 23))[..., None]; line = np.exp(-((yy - 727 - 2 * np.sin(xx / 60)) / 1.5) ** 2)[..., None]; ground = rock * (1 - line) + np.array([16, 12, 14]) * line
    land = np.clip(yy - 726, 0, 1)[..., None]; a = mix(a, sky * (1 - land) + ground * land, old * (1 - pokey))
    for c, by in ((poly([(465, 740), (545, 690), (540, 600), (590, 560), (590, 530), (740, 530), (780, 590), (825, 640), (820, 710), (845, 745), (780, 800), (560, 810), (480, 780)], 1.5, **q), 230), (poly([(815, 740), (860, 700), (850, 600), (880, 540), (980, 540), (1012, 600), (1030, 800), (1020, 826), (930, 830), (800, 818), (800, 770)], 1.5, **q), 230)): a = mix(a, np.roll(a, by, 1), c)
    e = stand(back(a), rgba(A / 'story/drake/drake-cup.webp'), 1300, 918, 470, tint=(1.06, .97, .86), shade=.6, wide=.95, flip=True)
    return stand(e, rgba(A / 'story/drake/tea-cup0.webp'), 985, 922, 66, tint=(1.0, .93, .82), shade=.55, wide=1.1)

def rex(_):
    """he swims, as his line has it: the story's own river and its village on the far side (plate raft), Crocus Rex as the game has him, crooked petal crown and all, and the crier, the mail sloth and the little one with the bow on his back"""
    v = 2560 / 1800; plate = rgba(A / 'story/plates/raft.webp').crop((round(150 * v), round(900 + 100 * v), 2560, round(900 + 1028 * v))).resize((W, H), LAN); a = arr(plate); yy, xx = np.mgrid[:H, :W].astype(np.float32); c = W / 1650; q = dict(at=(-150 * c, -100 * c), k=1 / c)
    was = a.copy()  # (the logs of the raft, the smoke and the tools: open water instead)
    # the river keeps its own light: from the clear water above to the brown before the bank, the small waves of what was laid in stay
    y = np.clip((yy - 900) / 125, 0, 1)[..., None]; y = y * y * (3 - 2 * y); tone = was[880:900, 1010:1240].reshape(-1, 3).mean(0) * (1 - y) + was[1035:1075, 850:925].reshape(-1, 3).mean(0) * y; side = np.clip((xx - 1225) / 30, 0, 1)[..., None]; src = np.roll(was, 200, 0) * side + np.roll(was, (200, -300), (0, 1)) * (1 - side); fine = src - g(src, (14, 60, 0)); pond = g(np.where((yy > 885) & (xx > 962 + 26 * np.sin(yy / 17)) & (xx < 1790), 1.0, 0.0).astype(np.float32), (14, 16)); a = mix(a, tone + fine.clip(-3, 99), np.maximum(pond, g(poly([(955, 860), (965, 780), (1100, 780), (1130, 860)], 0, **q), 10)))
    f = K.frames('crocAnimData.ts', 'CROC_ANIM_FRAMES')['idle_009']; r = rgba(A / 'enemies/croc-anim.webp').crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])).transpose(Image.FLIP_LEFT_RIGHT); Z = 1.98
    r = r.resize((round(r.width * Z), round(r.height * Z)), Image.BICUBIC); t = np.asarray(r).astype(np.float32).copy(); t[..., :3] += .8 * (t[..., :3] - g(t[..., :3], (2, 2, 0))); hole = N.binary_fill_holes(N.binary_closing(np.pad(t[..., 3] > 100, 20), iterations=9))[20:-20, 20:-20] & (t[..., 3] < 200); t[..., :3][hole] = (44, 44, 30); t[..., 3][hole] = 255; r = Image.fromarray(t.clip(0, 255).astype(np.uint8))
    x0, y0, line = 900, 884 - 178, 884; e = back(a); lay = Image.new('RGBA', (W, H)); lay.paste(r, (x0, y0))
    for key, x, foot, h in (('tc.hat_stand', 1208, 782, 212), ('po.carry_stand', 1310, 786, 212), ('mb.idle', 1412, 803, 158)):
        z = stand(Image.new('RGBA', (W, H), (0, 0, 0, 255)), K.cel(key), x, foot, h, shade=0, ink=1.8, flip=key != 'mb.idle'); m = stand(Image.new('RGBA', (W, H), (255, 255, 255, 255)), K.cel(key), x, foot, h, shade=0, ink=1.8, flip=key != 'mb.idle')
        al = 1 - (arr(m) - arr(z)).mean(-1) / 255; b = np.dstack([np.where(al[..., None] > .02, arr(z) / np.maximum(al, .02)[..., None], 0), al * 255]); lay.alpha_composite(Image.fromarray(b.clip(0, 255).astype(np.uint8)))
    l = np.asarray(lay).astype(np.float32); al = l[..., 3] / 255; wave = line + 3 * np.sin(xx / 23) + 2 * np.sin(xx / 9.5 + 1); deep = np.clip((yy - wave) / 5, 0, 1) * .62 + np.clip((yy - wave) / 40, 0, 1) * .38
    b = mix(a, (l[..., :3] * np.array([1.05, .97, .84])), al * (1 - deep)); cols = al.max(0); inx = g(cols, 14)[None]
    mir = np.zeros_like(al); n = 110; src = al[line - n:line][::-1]; mir[line:line + n] = src; b *= 1 - (g(mir, (6, 9)) * .30 * np.clip(1 - (yy - line) / n, 0, 1))[..., None]  # (his shade on the water)
    foam = np.zeros((H, W), np.float32)
    for dy, w0, s0, ph in ((0, 2.0, .85, 0), (13, 1.5, .5, 2.1), (27, 1.3, .32, 4.0)): foam += s0 * np.exp(-((yy - wave - dy - 2.5 * np.sin(xx / 37 + ph)) / w0) ** 2) * inx * (.55 + .45 * np.sin(xx / 29 + ph * 3)).clip(0, 1)
    bow = np.exp(-((np.hypot((xx - (x0 + 6)) / 2.6, yy - line - 4) - 17) / 2.0) ** 2) * (xx < x0 + 14) * .7; foam = np.clip(foam + bow, 0, 1); return mix(b, np.array([250, 236, 206], np.float32) * np.ones_like(b), foam * .9)

CARDS = {'squirrels': squirrels, 'flicker': flicker, 'pell': pell, 'magma-drake': drake, 'crocus-rex': rex}
if __name__ == '__main__':
    k, out = sys.argv[1:3]; e = CARDS[k](rgba(D / f'src/{k}-before.webp')); (back(e) if isinstance(e, np.ndarray) else e).convert('RGB').save(out, quality=88, method=6)
