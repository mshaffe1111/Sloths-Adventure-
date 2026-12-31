"""CROCUS REX IN THE STORY, WHOLE AGAIN (ART-W6, 12-30; $0): when he was cut out, whatever was pale went with the paper: his belly, his chest, the root of his tail, his teeth, his eye, the inside of his crown.
python3 reference/art/guardian-heads/croc.py   (from src/guard-0-torn.webp, which is what paper.py left; no size, no place, no number changes; the Queen and the golem below him are left as they are)"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as N
D = Path(__file__).parent; R = D.resolve().parents[2]; Z = 3; INK = (16, 15, 13)
im = Image.open(D / 'src/guard-0-torn.webp').convert('RGBA'); a = np.asarray(im).astype(float).copy(); H, W = a.shape[:2]
def area(p, soft=0):
    x0, y0, x1, y1 = 0, 0, W, 1280; m = Image.new('L', (W * Z, y1 * Z), 0); ImageDraw.Draw(m).polygon([(x * Z, y * Z) for x, y in p], fill=255); m = m.resize((W, y1), Image.BOX)
    if soft: m = m.filter(ImageFilter.GaussianBlur(soft))
    o = np.zeros((H, W)); o[:y1] = np.asarray(m) / 255.; return o
def under(p, color, line=None, lw=5):
    """`color` (h,w,3) laid UNDER him within p; and its lower edge in ink, on it"""
    global a; m = area(p); al = a[..., 3] / 255; c = color.copy()
    if line is not None:
        l = Image.new('L', (W * Z, 1280 * Z), 0); ImageDraw.Draw(l).line([(x * Z, y * Z) for x, y in line], fill=255, width=int(lw * Z), joint='curve'); k = np.zeros((H, W)); k[:1280] = np.asarray(l.resize((W, 1280), Image.BOX)) / 255; c = c * (1 - k[..., None]) + np.array(INK) * k[..., None]; m = np.maximum(m, k)
    # (his own torn rim was inked and ragged: inside the new hide it melts into it)
    o = al + m * (1 - al); a[..., :3] = np.where(o[..., None] > 0, (a[..., :3] * al[..., None] + c * (m * (1 - al))[..., None]) / np.maximum(o, 1e-6)[..., None], a[..., :3]); a[..., 3] = o * 255
def rim(p, hole, wide=9):
    """the torn rim round a hole, `wide` px of it, taken off within p before the new hide goes under"""
    global a; g = N.binary_dilation(hole, iterations=wide) & (area(p) > .5); dark = a[..., :3].max(-1) < 62; k = N.gaussian_filter((g & (dark | hole)).astype(float), .8); a[..., 3] *= 1 - np.clip(k * 1.3, 0, 1)
def smooth(p, n=12):
    q = []
    for i in range(len(p) - 1):
        A, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        for k in range(n): t = k / n; q.append(tuple(.5 * (2 * b[m] + (c[m] - A[m]) * t + (2 * A[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - A[m] - 3 * c[m] + d[m]) * t ** 3) for m in (0, 1)))
    return q + [p[-1]]
yy, xx = np.mgrid[0:H, 0:W].astype(float)
def plates(top, bottom, step, rows, lean=0., pale=(142, 122, 84), low=(62, 55, 40), sides=None):
    """broad belly plates as on his throat: `top` and `bottom` are lines (points); the seams bend with them; darker below and beside his legs"""
    t = np.interp(xx, *zip(*top)); b = np.interp(xx, *zip(*bottom)); v = np.clip((yy - t) / np.maximum(b - t, 1), 0, 1); f = v ** 1.2; c = np.array(pale) * (1 - f[..., None]) + np.array(low) * f[..., None]
    s = (xx + lean * v * 40 - 10 * np.sin(v * 3.1)) / step; near = np.abs(s - np.round(s)) * step; g = np.clip(1 - near / 3.4, 0, 1)
    for r in rows: g = np.maximum(g, np.clip(1 - np.abs(yy - (t + (b - t) * r) - 2.5 * np.sin(xx / 17)) / 2.8, 0, 1))
    c = c * (1 - .82 * g[..., None]) + np.array(INK) * .82 * g[..., None]; n = N.gaussian_filter(np.random.default_rng(4).normal(size=(H, W)), 2.2) * 30; c += n[..., None]
    if sides: d = np.minimum(np.abs(xx - sides[0]), np.abs(xx - sides[1])); c *= (.55 + .45 * np.clip(d / 34, 0, 1))[..., None]
    return np.clip(c, 0, 255)
clear = a[..., 3] < 40
# CALM (y 678..): between his legs; his chest and what carries the far front leg; the root of his tail
def calm():
    P = [(612, 1100), (816, 1100), (820, 1190), (790, 1213), (690, 1209), (622, 1180)]; rim(P, clear, 11); bot = smooth([(630, 1180), (680, 1199), (740, 1208), (800, 1212), (830, 1212)]); under([(606, 1096), (822, 1096), (826, 1212)] + bot[::-1], plates([(600, 1100), (830, 1100)], [(600, 1172), (640, 1186), (700, 1204), (830, 1214)], 36, (.42,), pale=(74, 70, 50), low=(40, 36, 29), sides=(596, 822)), bot, 5)
    P = [(1006, 1080), (1240, 1070), (1244, 1130), (1200, 1160), (1150, 1200), (1050, 1206), (1010, 1150)]; rim(P, clear, 12); bot = smooth([(1052, 1202), (1080, 1204), (1112, 1202), (1146, 1194), (1172, 1184)]); under([(1000, 1084), (1040, 1074), (1120, 1066), (1200, 1072), (1232, 1118), (1210, 1142), (1176, 1172)] + bot[::-1] + [(1020, 1170)], plates([(1000, 1070), (1240, 1070)], [(1000, 1196), (1130, 1196), (1240, 1140)], 32, (.3, .62), lean=-1.2, pale=(98, 83, 57), low=(34, 31, 25), sides=(972, 1330)), bot, 5)
    P = [(284, 1120), (380, 1120), (382, 1215), (300, 1215), (276, 1190)]; rim(P, clear, 10); bot = smooth([(120, 1204), (200, 1208), (290, 1206), (350, 1209), (392, 1211), (410, 1206)]); hide = np.roll(a[..., :3], (0, 78), (0, 1)); al = np.roll(a[..., 3], 78, 1); c = np.where(al[..., None] > 240, hide, np.array((58, 54, 40))) * .92; under([(280, 1116), (384, 1130), (400, 1212), (350, 1208), (290, 1206), (276, 1180)], c, bot[14:], 5)
def roar():
    P = [(748, 460), (896, 466), (892, 580), (770, 606), (742, 590)]; rim(P, clear, 6); under([(744, 470), (820, 462), (896, 470), (892, 578), (800, 600), (744, 590)], plates([(740, 466), (900, 466)], [(740, 600), (900, 572)], 38, (.4, .8), pale=(62, 58, 42), low=(38, 34, 30), sides=(716, 900)))
    P = [(1026, 440), (1212, 460), (1206, 530), (1060, 575), (1030, 540)]; rim(P, clear, 6); under([(1026, 446), (1110, 440), (1210, 470), (1212, 520), (1130, 540), (1070, 570), (1028, 530)], plates([(1020, 440), (1220, 470)], [(1020, 568), (1100, 560), (1220, 516)], 34, (.35, .7), lean=-1.2, pale=(104, 84, 58), low=(36, 31, 27), sides=(1000, 1320)))
calm(); roar()
# (where old hide and new meet, a soft brush over it)
al = a[..., 3]; edge = N.binary_dilation(clear, iterations=13) & ~N.binary_erosion(clear, iterations=2) & (al > 250); edge[1278:] = False; big = np.zeros_like(edge)
for P in ([(596, 1080), (836, 1080), (836, 1206), (596, 1206)], [(990, 1060), (1236, 1060), (1236, 1194), (990, 1194)], [(270, 1100), (400, 1100), (400, 1202), (270, 1202)], [(730, 440), (906, 440), (906, 610), (730, 610)], [(1010, 420), (1220, 420), (1220, 590), (1010, 590)]): big |= area(P) > .5
w = N.gaussian_filter((edge & big).astype(float), 2.5)[..., None]; a[..., :3] = a[..., :3] * (1 - w) + N.gaussian_filter(a[..., :3], (3.2, 3.2, 0)) * w
# HIS TEETH AND WHAT ELSE WAS PALE: a small hole that is shut in all round is ivory near his mouth, and otherwise takes the color round it. Half-clear hide is hide
al = a[..., 3]; body = al > 235; solid = N.binary_closing(np.pad(al > 120, 4), iterations=3)[4:-4, 4:-4]; shut = N.binary_fill_holes(solid); shut[1278:] = False; pale = shut & ~body; mouth = area([(1200, 930), (1500, 900), (1500, 1010), (1200, 1020)]) + area([(1330, 180), (1440, 150), (1470, 30), (1625, 30), (1625, 450), (1330, 380)]) + area([(1330, 180), (1420, 150), (1500, 140), (1500, 240), (1330, 240)]) > .5
i = N.distance_transform_edt(~N.binary_erosion(body, iterations=1), return_distances=False, return_indices=True); near = N.gaussian_filter(a[..., :3][i[0], i[1]], (1.5, 1.5, 0)); f = (al / 255)[..., None]; bright = a[..., :3].min(-1) > 120
to = np.where(mouth[..., None], np.array((236, 226, 196.)), near); k = pale & ~(mouth & (a[..., :3].max(-1) < 90) & (al > 60)); a[..., :3][k] = (a[..., :3] * f + to * (1 - f))[k]; a[..., 3][pale] = 255
# (his eye, yellow with a slit, as in the level; and the inside of his crown)
def paint(draw):
    global a; l = Image.new('RGBA', (W * Z, 1280 * Z), (0, 0, 0, 0)); draw(ImageDraw.Draw(l), lambda *p: [(x * Z, y * Z) for x, y in p]); o = Image.fromarray(a.round().clip(0, 255).astype('uint8'), 'RGBA'); o.alpha_composite(l.resize((W, 1280), Image.LANCZOS)); a = np.asarray(o).astype(float).copy()
def eye(d, z): d.ellipse(z((1194, 893), (1226, 916)), fill=(240, 196, 48, 255), outline=INK + (255,), width=2 * Z); d.ellipse(z((1199, 902), (1221, 914)), fill=(252, 218, 92, 255)); d.ellipse(z((1210, 894), (1217, 915)), fill=INK + (255,)); d.ellipse(z((1205, 897), (1210, 902)), fill=(255, 252, 238, 255)); d.line(z((1190, 903), (1200, 893), (1213, 891), (1228, 900)), fill=INK + (255,), width=4 * Z, joint='curve')
paint(eye); before = a.copy(); paint(lambda d, z: d.polygon(z((1118, 836), (1140, 828), (1190, 834), (1236, 848), (1262, 866), (1230, 872), (1180, 862), (1130, 858)), fill=(74, 48, 26, 255))); m = np.asarray(im)[..., 3:] > 200; a = np.where(m, before, a)
a[..., 3] *= 1 - area([(90, 1196), (150, 1206), (190, 1212), (300, 1216), (300, 1245), (90, 1245)]) # (scraps of ground under his tail)
o = Image.fromarray(a.round().clip(0, 255).astype('uint8'), 'RGBA'); o.paste(im.crop((0, 1280, W, H)), (0, 1280)); o.save(R / 'src/assets/story/hd/guard-0.webp', quality=94, method=6, exact=True); print(o.size, (R / 'src/assets/story/hd/guard-0.webp').stat().st_size)
