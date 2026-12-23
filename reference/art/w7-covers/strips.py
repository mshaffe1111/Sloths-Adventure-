# What is covered in each strip (read by cover.py). Numbers are the strip's own pixels.
def dawnfar(im):
    """w7dawn-far: the great face in its slab. The frame stands, plain wall inside it"""
    src = im.copy(); ox = 200
    keep = [(ox + 508, 246), (ox + 512, 165), (ox + 545, 112), (ox + 620, 100), (ox + 690, 112), (ox + 738, 165), (ox + 752, 250), (ox + 782, 300), (ox + 792, 420), (ox + 797, 600), (ox + 803, 736), (ox + 538, 736), (ox + 522, 590), (ox + 512, 420)]
    stones(im, [(ox + 490, 90), (ox + 800, 90), (ox + 815, 745), (ox + 515, 745)], 6, ('#272b37', '#363843', '#282c38', '#333540'), seed=5, lw=5, inner=3.4, across=(1, 3), edge=False, keep=keep, moss=('#26352f', '#3a4f3f', [(2, .75, 18), (5, .25, 20)]))
    pen(im, keep + keep[:1], '#09090e', 5.6)
    lay(im, piece(src, (ox + 780, 0, ox + 840, 150), dark=(45, 120), scale=2.6, bright=.32), ox + 560, 96, keep)
    return im
def far(im):
    """w7-far: the great smiling face held in the tree's roots. The dawn set's own plain slab stands there now, in this strip's gray, gripped by roots"""
    src = im.copy(); ox = 330; d = dawnfar(Image.open(BD + 'w7dawn-far.webp').convert('RGBA'))
    P = [(440, 130), (470, 95), (540, 66), (640, 60), (700, 83), (747, 118), (774, 212), (793, 258), (801, 390), (802, 600), (802, 734), (806, 744), (807, 818), (780, 822), (585, 826), (540, 800), (480, 740), (446, 650), (430, 540), (414, 360), (414, 250)]
    s = piece(d, (600, 50, 1050, 885), poly=[(x + 200 - 600, y - 50) for x, y in P]); a = np.asarray(s, float); Y = a[..., :3] @ [.3, .59, .11]
    at = [4, 24, 44, 60, 100, 200]; C = ['#0a0d0d', '#262d2d', '#3c4545', '#4b5555', '#5b6665', '#6a7674']; g = np.stack([np.interp(Y, at, [hx(q)[c] for q in C]) for c in range(3)], -1)
    s = Image.fromarray(np.dstack([g, a[..., 3]]).astype('uint8')); s = s.resize((360, 640), Image.LANCZOS)
    q = lambda *a: [(ox + x, y) for x, y in a]
    # two more roots under its right side, so it is held up; the tree as it was painted stands in front of them
    roots(im, [(q((604, 606), (600, 660), (588, 740), (606, 860)), (50, 54, 60, 66), '#1f2523'), (q((556, 540), (552, 640), (540, 740), (524, 850)), (60, 62, 58, 50), '#232927')], seed=4, lw=4.5)
    lay(im, piece(src, (ox + 100, 596, ox + 700, 960), poly=[(0, 0), (411, 0), (420, 60), (428, 182), (446, 200), (470, 212), (520, 226), (545, 247), (560, 310), (600, 300), (600, 364), (0, 364)]), ox + 100, 596)
    lay(im, s, ox + 306, 44)
    pen(im, [(961, 574), (962, 604), (961, 634)], '#0a0d0d', 4)
    lay(im, piece(src, (ox + 200, 440, ox + 360, 600), poly=[(0, 0), (112, 0), (126, 60), (150, 72), (138, 100), (118, 118), (128, 160), (0, 160)]), ox + 200, 440)  # (the palm in front of it)
    return im
def near(im):
    """w7-near: the fallen holy head (a real one's topknot, curls and long ears). Two fallen blocks of the dawn set lie there, in this strip's green"""
    src = im.copy(); dn = Image.open(BD + 'w7dawn-near.webp').convert('RGBA'); own = (2880, 1030, 3230, 1300)
    head = [(2060, 1000), (2100, 940), (2200, 938), (2330, 935), (2440, 990), (2470, 1000), (2530, 1040), (2606, 1140), (2604, 1190), (2640, 1210), (2600, 1300), (2520, 1352), (2430, 1352), (2300, 1320), (2190, 1260), (2112, 1190), (2095, 1130), (2064, 1070)]
    im = rub(im, head, 1)
    # what lay behind and under it: this strip's own low bank, twice, the second mirrored
    moss = (2624, 1128, 2676, 1180)
    bank(im, src, [(2060, 1175), (2110, 1150), (2200, 1140), (2330, 1150), (2380, 1160), (2440, 1138), (2500, 1120), (2560, 1104), (2606, 1100), (2622, 1130), (2640, 1330), (2610, 1392), (2300, 1392), (2130, 1330), (2060, 1230)], moss, [(2380, 1160), (2440, 1138), (2500, 1120), (2560, 1104), (2612, 1100)])
    P = [(2046, 1148), (2105, 1118), (2310, 1093), (2331, 1098), (2354, 1160), (2383, 1250), (2440, 1239), (2500, 1241), (2560, 1247), (2631, 1266), (2633, 1360), (2520, 1396), (2345, 1444), (2146, 1416), (2140, 1402), (2098, 1386), (2070, 1340), (2055, 1240)]
    s = like(piece(dn, (2030, 1080, 2650, 1460), poly=[(x - 2030, y - 1080) for x, y in P]), src, own); lay(im, s.resize((640, 392), Image.LANCZOS), 2046, 992)
    # its own moss and leaves lie in front again
    lay(im, piece(src, (2090, 1290, 2700, 1420), poly=[(0, 50), (30, 10), (70, 4), (130, 6), (170, 30), (200, 62), (300, 66), (420, 60), (500, 44), (610, 20), (610, 130), (0, 130)]), 2090, 1290)
    return im
def ring(cx, cy, rx, ry, n=28): return [(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)]
def mid(im):
    """w7-mid: a crouched figure in the small shrine's arch, an angry guardian's face over the temple door"""
    src = im.copy()
    K = [(183, 944), (187, 931), (201, 913), (211, 896), (215, 885), (226, 871), (241, 862), (262, 857.5), (284, 861), (303, 875), (315, 897), (330, 912), (342, 929), (350, 944)]
    stones(im, [(176, 852), (356, 852), (356, 946), (176, 946)], 4, tones(src, (190, 872, 338, 940)), seed=7, ink='#0b100f', lw=3, inner=1.7, across=(2, 4), edge=False, keep=K); pen(im, spl(K), '#0b1211', 2)
    A = [(687, 716), (690, 692), (699, 667), (711, 650), (727, 636), (746, 630.5), (766, 633), (784, 645), (796, 662), (805, 689), (811, 712), (813, 732)]
    stones(im, [(680, 626), (818, 626), (818, 736), (680, 719)], 5, tones(src, (704, 640, 800, 715)), seed=5, ink='#0b100f', lw=2.4, inner=1.5, across=(2, 4), edge=False, keep=A, cracks=.3); pen(im, spl(A), '#101a18', 1.8); pen(im, [(684, 715.6), (750, 724), (816, 733)], '#0b1211', 2)
    return im
def spl(P): return [tuple(q) for q in spline(P, 90)]
def calm(p, k=.35):
    """the odd tints of the set a piece came from, drawn in to its new strip's one tint"""
    import cv2
    a = np.asarray(p); L = cv2.cvtColor(a[..., :3].astype(np.float32) / 255, cv2.COLOR_RGB2LAB); m = a[..., 3] > 200; c = L[m].mean(0)[1:]; L[..., 1:] = c + (L[..., 1:] - c) * k; return Image.fromarray(np.dstack([np.clip(cv2.cvtColor(L, cv2.COLOR_LAB2RGB), 0, 1) * 255, a[..., 3]]).astype('uint8'))
def edge(im, pts, ink, lw=4, seed=4):
    rnd = np.random.RandomState(seed); L = sum([wob(a, b, rnd, 1.6, max(2, int(math.dist(a, b) / 14))) for a, b in zip(pts, pts[1:])], []); return pen(im, L, ink, lw * .8)
def dawnmid(im):
    """w7dawn-mid: the robed holy statue at its left. The ruined wall beside it runs on there, its own paint mirrored, the stub broken lower"""
    src = im.copy(); im = rub(im, [(36, 1000), (38, 930), (44, 860), (60, 835), (92, 832), (122, 848), (128, 905), (136, 990), (142, 1024), (142, 1040), (36, 1040)], 1)
    P = [(150, 1024), (204, 1022), (206, 972), (216, 966), (226, 974), (235, 980), (236, 986), (250, 988), (290, 984), (276, 1010), (264, 1060), (262, 1112), (176, 1116), (176, 1050), (150, 1046)]
    w = piece(src, (150, 920, 292, 1124), poly=[(x - 150, y - 920) for x, y in P], flip=True); al = w.getchannel('A'); w.putalpha(al)
    lay(im, w, 12, 922); q = piece(src, (208, 1026, 262, 1106)); m = Image.new('L', q.size, 0); ImageDraw.Draw(m).rectangle((9, 9, 44, 70), fill=255)
    q = like(q, im, (150, 1040, 176, 1064)); q.putalpha(m.filter(ImageFilter.GaussianBlur(5))); lay(im, q, 110, 1026)
    f = lambda x: 12 + 292 - x
    return edge(im, [(f(235), 982), (f(226), 976), (f(216), 968), (f(206), 974), (f(205), 1022)], '#0c0a0f', 3)
def duskmid(im):
    """w7dusk-mid: a man's great carved head on a plinth: two mossy blocks of the court set, in this strip's dark green, stand on it. A face with ear discs over the temple's window: masonry"""
    src = im.copy(); cn = Image.open(BD + 'w7court-near.webp').convert('RGBA')
    im = rub(im, [(142, 960), (150, 880), (178, 800), (222, 742), (262, 712), (300, 704), (346, 738), (372, 770), (300, 800), (200, 960)], 1)
    # the two roots and the wall that the hat hid, carried on from their own paint
    R = piece(src, (250, 648, 312, 698), poly=[(25, 0), (56, 0), (42, 50), (7, 50)]); lay(im, R, 235, 696); lay(im, R, 220, 744)
    W = [(334, 728), (338, 776), (420, 820), (404, 780), (380, 742), (360, 726)]; lay(im, piece(src, (396, 838, 482, 932), poly=[(x - 334, y - 726) for x, y in W]), 334, 726); edge(im, [(332, 724), (337, 750), (340, 780)], '#0a0d0e', 4)
    roots(im, [([(350, 716), (362, 742), (386, 768), (398, 800), (396, 830)], (30, 26, 20, 14, 10), '#2b1c16')], ink='#0a0a0b', lw=3.4)
    P = [(2, 1178), (60, 1170), (110, 1164), (150, 1170), (190, 1192), (260, 1212), (351, 1244), (340, 1270), (334, 1320), (316, 1343), (331, 1356), (330, 1456), (2, 1456)]
    s = like(piece(cn, (0, 1160, 356, 1458), poly=[(x, y - 1160) for x, y in P]), src, (160, 720, 390, 1000)); s = calm(s); w, h = 284, 262; x0, y0 = 138, 740; lay(im, s.resize((w, h), Image.LANCZOS), x0, y0)
    g = lambda x, y: (x0 + x * w / 356, y0 + (y - 1160) * h / 298)
    edge(im, [g(2, 1178), g(2, 1310), g(3, 1456)], '#0e1311', 3); edge(im, [g(2, 1456), g(330, 1456)], '#0e1311', 3)
    K = [(790, 674), (785, 630), (800, 588), (830, 560), (868, 548), (905, 560), (932, 592), (941, 640), (938, 674)]
    stones(im, [(778, 540), (948, 540), (948, 682), (778, 682)], 3, tones(src, (790, 560, 938, 670)), seed=2, ink='#0a0d0e', lw=3, inner=2.4, across=(2, 3), edge=False, keep=K); pen(im, spl(K) + K[:1], '#0a0d0e', 2.8); return im
def courtmid(im):
    """w7court-mid: a kneeling figure and a great open hand on their plinths: a boulder of the dawn set and one of the dusk set, in this strip's light"""
    src = im.copy(); dm = Image.open(BD + 'w7dawn-mid.webp').convert('RGBA'); du = Image.open(BD + 'w7dusk-mid.webp').convert('RGBA')
    lay(im, piece(src, (1594, 1062, 1628, 1096), flip=True), 1560, 1062)  # (the ledge behind it, where the fingers were)
    P = [(1552, 976), (1545, 948), (1545, 915), (1534, 902), (1548, 868), (1566, 855), (1597, 845), (1612, 862), (1628, 885), (1683, 914), (1668, 942), (1655, 976)]
    s = like(piece(du, (1528, 842, 1690, 977), poly=[(x - 1528, y - 842) for x, y in P]), src, (1480, 1080, 1600, 1160)); w, h = 180, 134; lay(im, s.resize((w, h), Image.LANCZOS), 1449, 1029); g = lambda x, y: (1449 + (x - 1528) * w / 162, 1029 + (y - 842) * h / 135)
    edge(im, [g(x, y) for x, y in P], '#3a3a2e', 2.6); pen(im, [(1470, 1162), (1540, 1162.6), (1592, 1162)], '#3a3a2e', 2)
    P = [(1367, 962), (1385, 968), (1404, 972), (1420, 962), (1447, 950), (1448, 1060), (1456, 1072), (1456, 1096), (1364, 1096), (1364, 1072), (1370, 1060)]
    q = calm(like(piece(du, (1360, 946, 1460, 1098), poly=[(x - 1360, y - 946) for x, y in P]), src, (850, 1000, 940, 1150))); k = 1.3; lay(im, q.resize((130, 198), Image.LANCZOS), 822, 966)
    return edge(im, [(822 + (x - 1360) * k, 966 + (y - 946) * k) for x, y in P[:5]], '#3a3a2e', 3)
STRIPS = {'w7-mid': mid, 'w7dawn-mid': dawnmid, 'w7dusk-mid': duskmid, 'w7court-mid': courtmid, 'w7-near': near, 'w7-far': far, 'w7dawn-far': dawnfar}
