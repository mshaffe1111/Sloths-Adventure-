"""
THE GREAT MOONFLOWER, LARGE AND WHOLE (ENG-W5T 12-23). The only painting of it is one cell of the 5-M sheet (meeca-props.jpg, 256 px): the
bloom is 178 px wide, and 5-8 shows it at up to 1100. Enlarged it was soft, its cut torn, with scraps of the glow ring round it. Here the
SAME flower is drawn again from that cell: every line of it as a curve, snapped to the painter's own ink, and every part (petal, leaf,
stem) filled with its own painted light, the lines and the ring taken out of it first. No new design, no model, no Hugging Face.
  python3 tools/art/w5moonflower/moonflower.py [out folder]     (writes moonflower.webp: open and bud side by side; needs numpy, PIL)
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = os.environ.get('SHEET', os.path.join(HERE, '..', '..', '..', 'reference', 'prop-sheets', 'w5puzzle', 'meeca-props.jpg'))
OUT = sys.argv[1] if len(sys.argv) > 1 else HERE
K = 5           # one sheet px is this many px of the drawing
SS = 2          # drawn this much larger, then brought down
sheet = Image.open(SHEET).convert('RGB')

def spline(p, n=14, closed=False):
    """a smooth curve through the points (centripetal Catmull-Rom)"""
    p = np.array(p, float)
    q = np.vstack([p[-1], p, p[0], p[1]]) if closed else np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1:i + 3]
        t0 = 0; t1 = t0 + max(1e-6, np.linalg.norm(b - a) ** .5); t2 = t1 + max(1e-6, np.linalg.norm(c - b) ** .5); t3 = t2 + max(1e-6, np.linalg.norm(d - c) ** .5)
        t = np.linspace(t1, t2, n, endpoint=False)[:, None]
        A1 = (t1 - t) / (t1 - t0) * a + (t - t0) / (t1 - t0) * b; A2 = (t2 - t) / (t2 - t1) * b + (t - t1) / (t2 - t1) * c; A3 = (t3 - t) / (t3 - t2) * c + (t - t2) / (t3 - t2) * d
        B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2; B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3
        out.append((t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2)
    out.append(p[:1] if closed else p[-1:])
    return np.vstack(out)

class Drawing:
    def __init__(self, box):
        self.src = sheet.crop(box)
        self.w, self.h = self.src.width * K, self.src.height * K
        self.up = np.asarray(self.src.resize((self.w, self.h), Image.BICUBIC)).astype(np.float32)
        lum = self.up.min(axis=2)  # (magenta is dark only in green: on ink all three are)
        g = self.up[..., 0] * .45 + self.up[..., 1] * .1 + self.up[..., 2] * .45
        im = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8))
        self.dark = np.asarray(im.filter(ImageFilter.GaussianBlur(14))).astype(np.float32) - np.asarray(im.filter(ImageFilter.GaussianBlur(2))).astype(np.float32)
        self.canvas = np.zeros((self.h * SS, self.w * SS, 4), np.float32)
        self.lines = {}
        self.inkmask = Image.new('L', (self.w, self.h), 0)
    def line(self, name, pts, reach=9):
        """the curve through `pts`, each point of it moved on to the ink nearest it"""
        c = spline(pts)
        d = np.gradient(c, axis=0); d /= np.maximum(1e-6, np.linalg.norm(d, axis=1))[:, None]
        nrm = np.stack([-d[:, 1], d[:, 0]], 1)
        off = np.arange(-reach, reach + 1)
        score = np.empty((len(c), len(off)))
        for j, o in enumerate(off):
            q = c + nrm * o
            x = np.clip(q[:, 0].round().astype(int), 0, self.w - 1); y = np.clip(q[:, 1].round().astype(int), 0, self.h - 1)
            score[:, j] = self.dark[y, x] - 0.05 * o * o
        # (the path of offsets with the most ink under it that never jumps)
        best = score.copy(); back = np.zeros(score.shape, int)
        for i in range(1, len(c)):
            for j in range(len(off)):
                a, b = max(0, j - 1), min(len(off), j + 2)
                k = a + int(np.argmax(best[i - 1, a:b])); best[i, j] += best[i - 1, k]; back[i, j] = k
        j = int(np.argmax(best[-1])); path = [j]
        for i in range(len(c) - 1, 0, -1): j = back[i, j]; path.append(j)
        o = off[np.array(path[::-1])].astype(float)
        ker = np.hanning(17); ker /= ker.sum()
        o = np.convolve(np.pad(o, 8, mode='edge'), ker, 'valid')
        r = c + nrm * o[:, None]
        self.lines[name] = r
        ImageDraw.Draw(self.inkmask).line([tuple(q) for q in r], fill=255, width=15, joint='curve')
        return r
    def poly(self, *parts):
        """the outline made of these lines, end to end ('-name': backwards; or points)"""
        pts = []
        for q in parts:
            if isinstance(q, str): pts.append(self.lines[q[1:]][::-1] if q[0] == '-' else self.lines[q])
            else: pts.append(np.array(q, float))
        return np.vstack(pts)
    def fill(self, shape, keep=6, blur=3.0, green=False, grey=False):
        """a part, in its own painted light: what is painted inside it, away from every line, spread out to its edge"""
        m = Image.new('L', (self.w, self.h), 0); ImageDraw.Draw(m).polygon([tuple(q) for q in shape], fill=255)
        ink = np.asarray(self.inkmask) > 0
        core = np.asarray(m.filter(ImageFilter.GaussianBlur(keep))).astype(np.float32) > 245
        know = (core & ~ink & (self.dark < 9)).astype(np.float32)
        if know.sum() < 50: know = (core & ~ink).astype(np.float32)
        paint = spread(self.up, know)
        # (the sheet's magenta, bled into the paint: taken out)
        lim = paint[..., 1] * (.96 if green else 1.03) + (0 if green else 10)
        if grey: lim = paint[..., 1] + 1
        paint[..., 0] = np.minimum(paint[..., 0], lim); paint[..., 2] = np.minimum(paint[..., 2], paint[..., 1] * .68 if green else lim + 10)
        paint = np.stack([np.asarray(Image.fromarray(np.clip(paint[..., i], 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(blur))) for i in range(3)], -1).astype(np.float32)
        big = np.asarray(Image.fromarray(paint.astype(np.uint8)).resize((self.w * SS, self.h * SS), Image.BICUBIC)).astype(np.float32)
        a = Image.new('L', (self.w * SS * 2, self.h * SS * 2), 0); ImageDraw.Draw(a).polygon([tuple(q * SS * 2) for q in shape], fill=255)
        a = np.asarray(a.resize((self.w * SS, self.h * SS), Image.BOX)).astype(np.float32) / 255
        self.over(big, a)
    def over(self, rgb, a):
        c = self.canvas; ca = c[..., 3]; o = a + ca * (1 - a); n = np.maximum(o, 1e-6)
        for i in range(3): c[..., i] = (rgb[..., i] * a + c[..., i] * ca * (1 - a)) / n
        c[..., 3] = o
    def ink(self, name, wide, colour, ends=(0.35, 0.35), alpha=1.0, cut=(0, 1)):
        """a line of ink `wide` at its widest (px of the drawing), thinning to a share of that at its ends"""
        r = self.lines[name] if isinstance(name, str) else np.array(name, float)
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(r, axis=0), axis=1))]; L = s[-1]
        t = np.linspace(cut[0] * L, cut[1] * L, int(L * 1.6)); x = np.interp(t, s, r[:, 0]); y = np.interp(t, s, r[:, 1]); u = (t - t[0]) / (t[-1] - t[0])
        e = np.minimum(1, np.minimum(ends[0] + (1 - ends[0]) * u / .22, ends[1] + (1 - ends[1]) * (1 - u) / .22))
        w = wide * e * (1 + .10 * np.sin(u * 9 + L))
        m = Image.new('L', (self.w * SS * 2, self.h * SS * 2), 0); d = ImageDraw.Draw(m); f = SS * 2
        for a, b, k in zip(x * f, y * f, w * f / 2): d.ellipse([a - k, b - k, a + k, b + k], fill=255)
        a = np.asarray(m.resize((self.w * SS, self.h * SS), Image.BOX)).astype(np.float32) / 255 * alpha
        self.over(np.broadcast_to(np.array(colour, np.float32), a.shape + (3,)), a)
    def shine(self, x, y, rx, ry, a, turn=0.0):
        """a dab of light, its edge soft"""
        yy, xx = np.mgrid[0:self.h * SS, 0:self.w * SS].astype(np.float32) / SS
        c, s = np.cos(turn), np.sin(turn); u = ((xx - x) * c + (yy - y) * s) / rx; v = (-(xx - x) * s + (yy - y) * c) / ry
        d = np.sqrt(u * u + v * v)
        self.over(np.full(d.shape + (3,), 255, np.float32), np.clip((1.12 - d) / .32, 0, 1) * a * (self.canvas[..., 3] > .5))
    def save(self, name, crop=None):
        c = self.canvas; a = c[..., 3:4]
        pm = np.concatenate([c[..., :3] * a, a * 255], -1)
        lo = np.stack([np.asarray(Image.fromarray(pm[..., i]).resize((self.w, self.h), Image.BOX)) for i in range(4)], -1)
        al = lo[..., 3:4] / 255; rgb = np.where(al > 0, lo[..., :3] / np.maximum(al, 1e-6), 0)
        im = Image.fromarray(np.clip(np.concatenate([rgb, lo[..., 3:4]], -1) + .5, 0, 255).astype(np.uint8), 'RGBA')
        if crop: im = im.crop(crop)
        im.save(os.path.join(OUT, name)); return im

def spread(img, know):
    """push-pull: what is known, spread smoothly over what is not"""
    levels = [(img * know[..., None], know)]
    while min(levels[-1][1].shape) > 2:
        c, k = levels[-1]; h, w = k.shape; H, W = (h + 1) // 2, (w + 1) // 2
        c = np.pad(c, ((0, H * 2 - h), (0, W * 2 - w), (0, 0))); k = np.pad(k, ((0, H * 2 - h), (0, W * 2 - w)))
        c2 = c.reshape(H, 2, W, 2, 3).sum((1, 3)); k2 = k.reshape(H, 2, W, 2).sum((1, 3))
        n = np.maximum(1, k2); levels.append((c2 / n[..., None], np.minimum(1, k2)))
    c, k = levels[-1]; mean = c[k > 0].mean(axis=0) if (k > 0).any() else np.full(3, 200.); acc = np.where(k[..., None] > 0, c, mean).astype(np.float32)
    for c, k in levels[-2::-1]:
        h, w = k.shape
        up = np.stack([np.asarray(Image.fromarray(acc[..., i].astype(np.float32)).resize((w, h), Image.BILINEAR)) for i in range(3)], -1)
        acc = c + up * (1 - k)[..., None]
    return acc


# ───────────── the open flower ─────────────
f = Drawing((30, 798, 226, 1004)); L = f.line
L('topL', [(345,275),(342,230),(352,185),(385,140),(430,105),(470,75),(493,58)]); L('topR', [(493,58),(520,80),(560,108),(605,145),(633,190),(643,235),(637,283)])
L('topMid', [(487,175),(484,230),(487,285)], 5)
L('leftUp', [(62,348),(85,325),(130,290),(180,265),(235,253),(290,258),(335,272),(370,295),(400,330),(425,365)]); L('leftLow', [(62,348),(75,360),(105,378),(125,405),(150,445),(185,475),(215,485),(243,485)])
L('leftMid', [(258,338),(310,352),(360,380),(400,425),(425,470),(437,485)], 6)
L('rightUp', [(922,347),(895,325),(850,295),(800,270),(750,257),(700,258),(660,272),(625,295),(590,330),(565,362)]); L('rightLow', [(922,347),(905,365),(880,380),(860,405),(835,445),(800,475),(768,487)])
L('rightMid', [(810,332),(750,335),(690,355),(630,390),(590,430),(565,470)], 6)
L('llTop', [(243,485),(280,462),(325,452),(365,455),(400,468),(430,488)], 6); L('llOut', [(243,485),(215,505),(193,540),(185,585),(185,630),(192,675),(205,710),(213,727)]); L('llLow', [(213,727),(235,718),(260,700),(300,688),(350,687),(400,680),(440,660),(470,630),(487,595),(492,560),(493,525)])
L('llMid', [(258,590),(290,550),(335,515),(385,495),(435,490),(470,500),(493,525)], 6)
L('lrTop', [(768,487),(730,465),(690,454),(640,453),(600,465),(555,490)], 6); L('lrOut', [(766,488),(786,508),(799,540),(805,580),(805,615),(803,650),(796,690),(785,718),(773,728)], 5); L('lrLow', [(773,728),(745,705),(700,690),(640,688),(590,680),(550,660),(520,628),(500,590),(493,550),(493,525)])
L('lrMid', [(493,525),(515,500),(560,490),(610,498),(660,520),(695,548),(715,578)], 6)
# (each lower petal's rim begins where its top edge does)
for a, b in (('llTop', 'llOut'), ('lrTop', 'lrOut')): f.lines[b] = spline(np.vstack([f.lines[a][:1], f.lines[b][12::6], f.lines[b][-1:]]), 6)
L('vee', [(442,662),(470,690),(503,720),(530,690),(552,664)], 6)
L('calL', [(430,672),(435,705),(450,740),(480,768),(495,775)]); L('calR', [(578,685),(570,720),(555,750),(530,772)])
L('stemL', [(495,775),(497,810),(487,840),(467,880),(450,910),(430,945),(418,975),(425,990),(445,997),(465,995)]); L('stemR', [(530,772),(528,830),(520,862),(500,900),(480,935),(470,970),(465,995)])
L('lfUp', [(260,765),(300,752),(350,750),(400,765),(435,800),(455,840),(467,880)]); L('lfLow', [(260,765),(290,785),(315,815),(340,845),(380,860),(420,858),(450,868),(467,880)]); L('lfMid', [(290,765),(350,775),(410,800),(435,830)], 5)
L('rfUp', [(522,858),(545,820),(590,785),(640,768),(690,775),(730,800),(752,835),(758,880)]); L('rfLow', [(758,880),(740,860),(715,843),(680,840),(640,855),(600,870),(560,872),(522,866)]); L('rfMid', [(535,845),(580,815),(640,798),(690,797)], 5)
# the stamens: each filament two fine lines, each anther a small closed bean
L('f1', [(496,346),(497,410),(492,490)], 3); L('f2', [(505,346),(505,410),(500,490)], 3)
L('f3', [(430,403),(462,430),(487,497)], 3); L('f4', [(458,392),(478,432),(492,490)], 3); L('f5', [(552,404),(528,440),(506,497)], 3)
def bean(cx, cy, rx, ry, turn, n=40):
    t = np.linspace(0, 2 * np.pi, n); c, s = np.cos(turn), np.sin(turn); r = 1 - .16 * np.sin(t)
    x, y = rx * np.cos(t) * r, ry * np.sin(t); return np.stack([cx + x * c - y * s, cy + x * s + y * c], 1)
beans = [bean(496, 316, 18, 28, 0), bean(453, 376, 12, 17, -.35), bean(415, 390, 12, 20, -1.05), bean(567, 389, 13, 24, .95)]
for b in beans: ImageDraw.Draw(f.inkmask).line([tuple(q) for q in b], fill=255, width=11)
P = f.poly
f.fill(P('stemL', '-stemR', [(530,740),(495,740)]), keep=3, blur=2, green=True)
f.fill(P('lfUp', '-lfLow'), keep=3, blur=1.6, green=True); f.fill(P('rfUp', 'rfLow'), keep=3, blur=1.6, green=True)
f.fill(P('calL', '-calR', [(560,650),(500,620),(440,650)]), keep=3, blur=2, green=True)
f.fill(P('vee', [(520,620),(493,560),(470,620)]), keep=3, blur=2)
# (the throat under the petals' inner ends, so no two of them leave a gap)
f.fill(np.array([(345,275),(640,283),(600,480),(493,560),(400,480)], float))
f.fill(P('topL', 'topR', [(565,362),(530,470),(493,520),(455,470),(425,365)]))
f.fill(P('-leftUp', 'leftLow', [(330,500),(430,505),(493,525),(470,470)]))
f.fill(P('-rightUp', 'rightLow', [(660,500),(560,505),(493,525),(520,470)]))
f.fill(P('-llTop', 'llOut', 'llLow', [(470,503)]))
f.fill(P('-lrTop', 'lrOut', 'lrLow', [(518,503)]))
RIM, VEIN, STEM = (88,98,108), (126,136,130), (56,60,46)
for n in ('stemL', 'stemR'): f.ink(n, 8, STEM, (.6, .8))
f.ink('calL', 6.5, STEM, (.5, .7)); f.ink('calR', 6.5, STEM, (.5, .7))
for n in ('lfUp', 'lfLow', 'rfUp', 'rfLow'): f.ink(n, 7.5, STEM, (.6, .6))
f.ink('lfMid', 3.2, (92,100,66), (.2, .2)); f.ink('rfMid', 3.2, (92,100,66), (.2, .2))
f.ink('vee', 4.5, (96,108,104), (.6, .6))
f.ink('topL', 9, RIM, (.7, .8)); f.ink('topR', 9, RIM, (.8, .7)); f.ink('topMid', 3, VEIN, (.2, .2), .9)
for a, b, c in (('leftUp', 'leftLow', 'leftMid'), ('rightUp', 'rightLow', 'rightMid')):
    f.ink(a, 9, RIM, (.85, .22)); f.ink(b, 9.5, RIM, (.85, .6)); f.ink(c, 3.2, VEIN, (.15, .3), .95)
for a, b, c, d in (('llTop', 'llOut', 'llLow', 'llMid'), ('lrTop', 'lrOut', 'lrLow', 'lrMid')):
    f.ink(a, 4.6, (108,118,116), (1, .2)); f.ink(b, 9.5, RIM, (.6, .85)); f.ink(c, 7, RIM, (1, .35)); f.ink(d, 3.6, VEIN, (.25, .4) if a == 'llTop' else (.4, .25), .95)
for n in ('f1', 'f2', 'f3', 'f4', 'f5'): f.ink(n, 3.2, (150,158,138), (.9, .15), .9)
for b in beans:
    f.fill(b, keep=1, blur=1); f.over(np.full(f.canvas.shape[:2] + (3,), (246,250,238), np.float32), (lambda m: np.asarray(m).astype(np.float32) / 255 * .75)((lambda m: (ImageDraw.Draw(m).polygon([tuple(q * SS) for q in b], fill=255), m)[1])(Image.new('L', (f.w * SS, f.h * SS), 0))))
    f.ink(b, 3.4, (128,138,122), (1, 1))
for x, y, rx, ry, a, t in ((230,344,30,17,.85,.1), (420,219,19,24,.8,.2), (400,590,20,21,.95,0), (362,586,7,7,.8,0), (597,591,24,18,.85,.2), (807,372,9,10,.9,0), (708,527,11,14,.8,.3), (784,292,6,6,.7,0)): f.shine(x, y, rx, ry, a, t)
opened = f.save('open.png', (52, 50, 934, 1002))


# ───────────── the bud ─────────────
f = Drawing((863, 542, 933, 742)); Q = lambda p: [((x / 3 - 95) * 5, (y / 3 - 30) * 5) for x, y in p]
def L(n, p, reach=6): return f.line(n, Q(p), reach)
L('outL', [(388,110),(368,125),(350,155),(322,205),(305,260),(303,310),(318,355),(340,395)]); L('outR', [(388,110),(402,118),(418,122),(435,150),(462,205),(480,265),(480,320),(465,365),(446,395)])
L('frL', [(395,148),(378,195),(352,240),(342,290),(350,345),(365,395),(376,418)]); L('frR', [(395,148),(410,185),(432,235),(448,290),(445,345),(432,392)])
L('inL', [(384,118),(362,158),(346,205),(344,240),(347,266)], 4); L('inR', [(396,116),(412,150),(421,182),(420,206)], 4); L('fold', [(347,268),(358,310),(382,345)], 4)
L('seLi', [(308,386),(332,393),(354,404),(372,424)], 4); L('seLo', [(308,386),(335,410),(345,440),(358,475),(386,500)])
L('seRi', [(473,380),(450,392),(432,406),(420,428)], 4); L('seRo', [(473,380),(455,405),(447,440),(440,470),(416,500)])
L('ceL', [(398,380),(382,405),(373,435),(378,470),(397,490)], 4); L('ceR', [(398,380),(415,410),(422,440),(418,470),(397,490)], 4)
L('stL', [(387,500),(385,530),(370,565),(355,600),(350,640),(350,668),(366,671)]); L('stR', [(416,500),(414,540),(398,575),(385,615),(383,650),(383,668),(366,671)])
# (the front petal's two sides meet in one point)
tip = (f.lines['frL'][0] + f.lines['frR'][0]) / 2 - [0, 14]
for n in ('frL', 'frR'): f.lines[n] = spline(np.vstack([tip, f.lines[n][10::8], f.lines[n][-1:]]), 6)
P = f.poly
f.fill(P('stL', '-stR', Q([(412,480),(390,480)])), keep=3, blur=2, green=True)
f.fill(P('-outL', 'outR', Q([(420,440),(375,440)])), keep=4, blur=2, grey=True)
f.fill(P('-frL', 'frR', Q([(420,440),(385,440)])), keep=4, blur=2, grey=True)
f.fill(P('seLo', Q([(400,495),(390,450)]), '-seLi'), keep=2, blur=1.6, green=True); f.fill(P('seRo', Q([(400,495),(405,450)]), '-seRi'), keep=2, blur=1.6, green=True)
f.fill(P('ceL', '-ceR'), keep=2, blur=1.6, green=True)
RIM, VEIN, STEM = (72,82,92), (92,104,108), (56,60,46)
f.ink('stL', 8, STEM, (.7, 1)); f.ink('stR', 8, STEM, (.7, 1))
f.ink('outL', 8.5, RIM, (.8, .8)); f.ink('outR', 8.5, RIM, (.8, .8)); f.ink('inL', 4, VEIN, (.6, .3)); f.ink('inR', 4, VEIN, (.6, .3)); f.ink('fold', 3.4, VEIN, (.7, .15))
f.ink('frL', 5, VEIN, (.5, .8)); f.ink('frR', 5, VEIN, (.5, .8))
f.fill(P('seLo', Q([(400,495),(390,450)]), '-seLi'), keep=2, blur=1.6, green=True); f.fill(P('seRo', Q([(400,495),(405,450)]), '-seRi'), keep=2, blur=1.6, green=True)
for n in ('seLo', 'seRo'): f.ink(n, 7.5, STEM, (.6, .8))
for n in ('seLi', 'seRi'): f.ink(n, 5, STEM, (.6, .4))
f.fill(P('ceL', '-ceR'), keep=2, blur=1.6, green=True)
f.ink('ceL', 4.6, STEM, (.5, .4)); f.ink('ceR', 4.6, STEM, (.5, .4))
shut = f.save('bud.png', (24, 26, 334, 976))

# both on one sheet, nothing round them (what is all but clear is cleared: no grey scraps)
out = Image.new('RGBA', (opened.width + 8 + shut.width, max(opened.height, shut.height)), (0, 0, 0, 0))
out.paste(opened, (0, 0)); out.paste(shut, (opened.width + 8, 0))
a = np.asarray(out).copy()
# (the stem goes into the moss: its last px fade, no cut end stands on the soil)
for x0, w, h in ((0, opened.width, opened.height), (opened.width + 8, shut.width, shut.height)):
    y = np.arange(h - 46, h); k = np.clip((h - 8 - y) / 38, 0, 1)[:, None]
    a[h - 46:h, x0:x0 + w, 3] = (a[h - 46:h, x0:x0 + w, 3] * k).astype(np.uint8)
a[a[..., 3] < 6] = 0
out = Image.fromarray(a, 'RGBA'); out.save(os.path.join(OUT, 'moonflower.webp'), quality=90, alpha_quality=100, method=6)
print('moonflower.webp', out.size, 'open 0,0', opened.size, 'bud', opened.width + 8, shut.size, os.path.getsize(os.path.join(OUT, 'moonflower.webp')) // 1024, 'KB')
