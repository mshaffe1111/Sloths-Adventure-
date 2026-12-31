"""S-1's PICTURES ($0, all from our own paint; W8-PITCH-2, 12-29): Thornbark asleep, awake and content, with and without his far arm; that arm; his open paw; the hedge, green and dying; the old roots; the heap of bitten thorns.
One sheet, src/assets/bosses/thornhedge.webp, and its frames, src/game/thornhedgeFrames.ts. python3 tools/art/thornbark/sheet.py   (needs origin/art-director)"""
import io, json, math, os, random, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageOps
O = 'tools/art/thornbark/out/'; os.environ['IRIS'] = '0'; subprocess.run([sys.executable, 'tools/art/thornbark/parts.py'], check=True, env=os.environ)
def ours(n): return Image.open(io.BytesIO(subprocess.run(['git', 'show', f'origin/art-director:reference/art/cut/w1-{n}.png'], capture_output=True).stdout)).convert('RGBA')
def tone(i, lo, mid, hi, k, light=1.0): a = i.split()[3]; g = ImageOps.colorize(ImageOps.grayscale(i.convert('RGB')), lo, hi, mid=mid).convert('RGB'); o = ImageEnhance.Brightness(Image.blend(i.convert('RGB'), g, k)).enhance(light).convert('RGBA'); o.putalpha(a); return o
Q = 1.75; S = 3; L, R, T, B = 74, 90, 116, 14; W, H = int(154 * Q), 847; SZ = (L + W + R, T + H + B); INK = (15, 17, 15, 255); rnd = random.Random(7)
def thorn(d, x, y, turn, long, wide, dead=False):
    """a long one, a little bent, dark at its foot and pale at its tip"""
    c, s = math.cos(turn), math.sin(turn); bend = rnd.choice((-1, 1)) * rnd.uniform(0.1, 0.24) * long; at = lambda u, v: ((x + u * c - v * s) * S, (y + u * s + v * c) * S); mid = lambda u: bend * (u / long) ** 2; N = 10
    edge = [(u * long / N) for u in range(N + 1)]; half = lambda u: wide * (0.85 * (1 - u / long) + 0.6 * max(0, 1 - u / long * 3.2) ** 2); up = [at(u, mid(u) - half(u)) for u in edge]; dn = [at(u, mid(u) + half(u)) for u in edge]
    d.line(up + dn[::-1] + up[:1], fill=INK, width=int(4.4 * S), joint='curve'); a, b, e = ((70, 82, 54), (150, 148, 104), (250, 241, 208)) if not dead else ((122, 110, 74), (186, 170, 122), (250, 241, 208))
    for i in range(N): k = i / (N - 1); q = tuple(int(a[m] + (b[m] - a[m]) * k * 2) if k < 0.5 else int(b[m] + (e[m] - b[m]) * (k * 2 - 1)) for m in range(3)); d.polygon([up[i], up[i + 1], dn[i + 1], dn[i]], fill=q + (255,))
    d.line([at(u, mid(u) - half(u) * 0.35) for u in edge[:-1]], fill=tuple(min(255, v + 46) for v in b) + (150,), width=int(1.5 * S))
def hedge(dead, shade=False):
    """it has grown: a round, ragged top, sides that bulge, a wide foot. Its near side is straight only where he bites (the lowest four rows)"""
    o = Image.new('RGBA', SZ, (0, 0, 0, 0)); rnd.seed(7)
    lo, mid, hi = ((10, 14, 12), (54, 72, 48), (132, 150, 96)) if not dead else ((34, 28, 20), (140, 124, 82), (222, 206, 150)); fill = (22, 30, 24, 255) if not dead else (78, 68, 46, 255)
    hump = lambda v, at, w: math.exp(-((v - at) / w) ** 2); top = lambda v: max(0, (0.12 - v) / 0.12) ** 1.7; foot = lambda v: max(0, (v - 0.84) / 0.16) ** 1.7
    near = lambda y: (lambda v: L + 3 - 24 * hump(v, 0.36, 0.13) + 9 * hump(v, 0.18, 0.05) + 7 * hump(v, 0.56, 0.05) + 74 * top(v) - 40 * foot(v))((y - T) / H)
    far = lambda y: (lambda v: L + W + 4 + 30 * hump(v, 0.26, 0.11) - 8 * hump(v, 0.5, 0.08) + 12 * hump(v, 0.72, 0.06) - 96 * top(v) + 62 * foot(v))((y - T) / H)
    m = Image.new('L', (SZ[0] * 2, SZ[1] * 2), 0); d = ImageDraw.Draw(m); ys = list(range(T + 6, T + H + 9, 4)); d.polygon([(near(y) * 2 + 3 * math.sin(y * 0.21), y * 2) for y in ys] + [(far(y) * 2 + 3 * math.sin(y * 0.17), y * 2) for y in ys[::-1]], fill=255)
    crown = ((0.13, 66, 40), (0.33, 22, 46), (0.56, 34, 42), (0.8, 12, 44), (0.97, 74, 40), (0.6, -10, 26))
    for u, y, q in crown: d.ellipse(((L + W * u - q) * 2, (T + y - q) * 2, (L + W * u + q) * 2, (T + y + q) * 2), fill=255)
    m = m.resize(SZ, Image.LANCZOS); o.paste(Image.new('RGBA', SZ, fill), (0, 0), m)
    # the thorn branches themselves, over each other, never the same way round
    t = ours('thorn-tangle-big').rotate(90, expand=True); inside = m.filter(ImageFilter.MaxFilter(11))
    for i, (y, h, w, dx) in enumerate(((-52, 300, 1.3, 6), (150, 310, 1.36, 2), (346, 310, 1.2, 4), (548, 300, 1.24, 6), (680, 250, 1.75, 12))):
        q = t.resize((int(W * w), h), Image.LANCZOS); q = q if i % 2 else ImageOps.mirror(ImageOps.flip(q)); q = tone(q, lo, mid, hi, 0.86, 0.92 + 0.06 * (i % 3)); z = Image.new('RGBA', SZ, (0, 0, 0, 0)); z.alpha_composite(q, (max(0, int(L + W / 2 - q.width / 2 + dx)), T + y)); z.putalpha(ImageChops.multiply(z.split()[3], inside)); o.alpha_composite(z)
    sh = Image.new('L', SZ, 0); ImageDraw.Draw(sh).rectangle((L + W * 0.35, T + 30, L + W * 0.75, T + H), fill=70); sh = ImageChops.multiply(sh.filter(ImageFilter.GaussianBlur(46)), o.split()[3]); o.alpha_composite(Image.merge('RGBA', [Image.new('L', SZ, v) for v in (8, 12, 10)] + [sh]))
    # over it the painted briar column, turned a little each time; sprays of it lean out over the edges; and at the foot the wide tangle: it grows out of the ground
    c = ours('thorn-vine-column'); hang = ours('thorn-hang-b')
    def up(q, x, y, k, light, turn=0, only=True):
        q = tone(q.resize((int(q.width * k), int(q.height * k)), Image.LANCZOS), lo, mid, hi, 0.72, light).rotate(turn, resample=Image.BICUBIC, expand=True); z = Image.new('RGBA', SZ, (0, 0, 0, 0)); x, y = int(x), int(y); q = q.crop((max(0, -x), max(0, -y), q.width, q.height)); z.alpha_composite(q, (max(0, x), max(0, y)))
        if only: z.putalpha(ImageChops.multiply(z.split()[3], inside))
        o.alpha_composite(z)
    for x, y, k, flip, light, turn in ((L + 70, T - 10, 1.05, 1, 0.92, -6), (L + 66, T + 410, 1.05, 0, 0.92, 4), (L - 44, T - 4, 1.05, 0, 1.12, 5), (L - 34, T + 398, 1.02, 1, 1.12, -3)): up(ImageOps.mirror(c) if flip else c, x, y, k, light, turn)
    for x, y, k, light, turn in ((L + W * 0.7, T - 66, 0.5, 1.0, 58), (L - 34, T - 40, 0.46, 1.1, -52), (L + W * 0.2, T - 86, 0.42, 1.0, -24)): up(hang, x, y, k, light, turn, False)
    f = ours('thorn-row'); up(f, 0, T + H - 214, 1.12, 1.05, 0, False)
    # and long pale-tipped thorns: at both edges, over the crown, and a few great ones in the middle of it, none like the next
    l = Image.new('RGBA', (SZ[0] * S, SZ[1] * S), (0, 0, 0, 0)); d = ImageDraw.Draw(l)
    for u, v, a, n in ((0.34, 92, -2.35, 70), (0.64, 178, -0.7, 78), (0.30, 268, 2.8, 66), (0.76, 322, 0.5, 62), (0.44, 428, -2.0, 84), (0.70, 520, -0.35, 72), (0.26, 604, 2.5, 74), (0.62, 676, -1.1, 80)): thorn(d, L + W * u, T + v, a, n, 12, dead)
    y = T + 90
    while y < T + H - 40: thorn(d, near(y) + 10, y, math.pi + rnd.uniform(-0.6, 0.6), rnd.uniform(38, 62), rnd.uniform(8, 11), dead); y += rnd.uniform(26, 62)
    y = T + 100
    while y < T + H - 40: thorn(d, far(y) - 12, y, rnd.uniform(-0.65, 0.5), rnd.uniform(40, 64), rnd.uniform(8, 11), dead); y += rnd.uniform(28, 64)
    for k, (u, yy, q) in enumerate(crown[:5]):
        for w in ((-1.9, -1.25) if k % 2 else (-1.5, -0.8 if k > 2 else -2.3)): w += rnd.uniform(-0.2, 0.2); thorn(d, L + W * u + math.cos(w) * (q - 8), T + yy + math.sin(w) * (q - 8), w, rnd.uniform(42, 66), 9, dead)
    o.alpha_composite(l.resize(SZ, Image.LANCZOS))
    if shade: a = o.split()[3]; g = ImageOps.colorize(ImageOps.grayscale(o.convert('RGB')), (9, 12, 11), (84, 100, 74)).convert('RGBA'); g.putalpha(a); return g
    return o
def heap():
    m = ours('thorn-mound'); m = tone(m, (10, 14, 12), (62, 78, 50), (150, 160, 104), 0.8); o = Image.new('RGBA', (m.width + 40, m.height + 50), (0, 0, 0, 0)); o.alpha_composite(m, (20, 50)); l = Image.new('RGBA', (o.width * S, o.height * S), (0, 0, 0, 0)); d = ImageDraw.Draw(l); rnd.seed(3)
    for k in range(11): w = -math.pi * (0.06 + 0.088 * k); thorn(d, o.width / 2 - math.cos(w) * -128, 50 + m.height * 0.62 + math.sin(w) * 92, w + rnd.uniform(-0.3, 0.3), (52, 38, 60)[k % 3], 8)
    o.alpha_composite(l.resize(o.size, Image.LANCZOS)); return o
def warm(i): a = i.split()[3]; o = ImageEnhance.Brightness(ImageEnhance.Color(i.convert('RGB')).enhance(1.25)).enhance(1.12).convert('RGBA'); o.putalpha(a); return o
def out(n): i = Image.open(O + n + '.png').convert('RGBA'); return ImageOps.mirror(i)
# he looks to the left in the game: every picture of him is turned here once; the ground is at y 594, his seat at x 372 of the turned one
P = {n: (out(f).crop((52, 104, 588, 604)), 372 - 52, 594 - 104) for n, f in (('sleeps', 'asleep'), ('sleepsArm', 'asleep-armless'), ('wakes', 'awake'), ('wakesArm', 'awake-armless'), ('gladArm', 'content-armless'))}
arm = out('arm-claws'); arm = arm.crop((arm.split()[3].point(lambda v: 255 if v > 120 else 0).getbbox()[0], 0, arm.width, arm.height)); P['arm'] = (arm, arm.width - 40, arm.height // 2)
g, dd, sd, m = hedge(False), hedge(True), hedge(False, True), heap(); P['shade'] = (sd, L, T + H); P['hedge'] = (g, L, T + H); P['dead'] = (dd, L, T + H); P['heap'] = (m, m.width // 2, m.height - 6)
def strand(long, core, lo, mid, hi, light, seed):
    """THE THORN BRANCHES THAT MOVE (ART-W6, 12-30: they were smooth tubes drawn in code beside a hedge painted leaf by leaf): the painted hanging one, pulled straight along its own middle, as thick all along, lying; its end goes on into its beginning"""
    q = ours('thorn-hang-b').crop((0, 26, 72, 336)); body = q.split()[3].filter(ImageFilter.MinFilter(7)); mids, wide = [], []
    for y in range(q.height):
        xs = [x for x in range(q.width) if body.getpixel((x, y)) > 110]; mids.append((xs[0] + xs[-1]) / 2 if xs else mids[-1]); wide.append(xs[-1] - xs[0] + 6 if xs else wide[-1])
    soft = lambda v, n: [sum(v[max(0, i - n):i + n + 1]) / len(v[max(0, i - n):i + n + 1]) for i in range(len(v))]; mids, wide = soft(mids, 5), soft(wide, 16); Hh = int(core * 3.9); o = Image.new('RGBA', (q.height, Hh), (0, 0, 0, 0))
    for y in range(q.height):
        row = q.crop((0, y, q.width, y + 1)).rotate(90, expand=True); k = core / wide[y]; row = row.resize((1, max(1, int(q.width * k))), Image.LANCZOS); o.paste(row, (y, int(Hh / 2 - (q.width - mids[y]) * k)))
    k = core / 11; o = o.resize((int(o.width * k), Hh), Image.LANCZOS); two = Image.new('RGBA', (o.width * 2, Hh), (0, 0, 0, 0)); two.paste(o, (0, 0)); two.paste(ImageOps.mirror(o), (o.width, 0)); w = Image.new('RGBA', (long, Hh), (0, 0, 0, 0)); n = max(1, round(long / two.width)); two = two.resize((long // n, Hh), Image.LANCZOS)
    for i in range(n): w.paste(two, (i * two.width, 0))
    w = ImageChops.offset(w, seed, 0); return tone(w, lo, mid, hi, 0.8, light)
def inked(i, r):
    a = i.split()[3]; wide = Image.new('L', (i.width * 3, i.height)); [wide.paste(a, (k * i.width, 0)) for k in range(3)]; b = wide.filter(ImageFilter.MaxFilter(r * 2 + 1)).filter(ImageFilter.GaussianBlur(0.7)).crop((i.width, 0, i.width * 2, i.height)); o = Image.new('RGBA', i.size, INK); o.putalpha(b); o.alpha_composite(i); return o
def rope(long, high):
    """three of them wound round each other, and long pale thorns on it: what holds him, and what comes for Pokey"""
    o = Image.new('RGBA', (long, high), (0, 0, 0, 0)); T3 = [inked(strand(long, 21, (12, 17, 13), m, h, l, s), 2) for m, h, l, s in (((56, 74, 46), (134, 152, 96), 0.92, 0), ((70, 86, 52), (158, 168, 112), 1.0, 170), ((48, 66, 44), (120, 142, 92), 0.88, 330))]; turns = 5; T3 = [q.crop((0, q.height // 2 - 17, long, q.height // 2 + 17)) for q in T3] # (their own thorns go: they were cut where one goes under the next)
    for x in range(long):
        z = sorted(range(3), key=lambda k: math.cos(2 * math.pi * (x * turns / long + k / 3)))
        for k in z: w = 2 * math.pi * (x * turns / long + k / 3); col = T3[k].crop((x, 0, x + 1, T3[k].height)); d = math.cos(w); col = ImageEnhance.Brightness(col).enhance(0.8 + 0.2 * d); o.alpha_composite(col, (x, int(high / 2 - T3[k].height / 2 + 13 * math.sin(w))))
    rnd.seed(12); l = Image.new('RGBA', (long * S, high * S), (0, 0, 0, 0)); d = ImageDraw.Draw(l); x, side = 30, 1
    while x < long - 40: thorn(d, x, high / 2 + side * 17, side * math.pi / 2 + rnd.uniform(-0.6, 0.6), rnd.uniform(24, 36), rnd.uniform(5, 7.5)); x += rnd.uniform(38, 74); side = -side if rnd.random() < 0.8 else side
    o.alpha_composite(l.resize(o.size, Image.LANCZOS)); return o
P['rope'] = (rope(1080, 112), 0, 56); P['strand'] = (inked(strand(510, 19, (12, 17, 13), (64, 80, 50), (150, 162, 106), 1.0, 0), 2), 0, 37)
r = warm(ours('hide-root-arch').crop((172, 0, 345, 180))); P['roots'] = (r, 0, r.height - 4)
at, place = {}, [('sleeps', 0, 0), ('sleepsArm', 540, 0), ('wakes', 1080, 0), ('wakesArm', 0, 504), ('gladArm', 540, 504), ('arm', 1080, 504), ('paw', 1080, 680), ('hedge', 1630, 0), ('dead', 1630, 0), ('heap', 0, 0), ('roots', 0, 0)]
x = y = 0; sheet = Image.new('RGBA', (2048, 2040), (0, 0, 0, 0))
# the arm he lays down for Pokey, step by step, and its claws, that go before Pokey (reach.py, ART-W6): they look to the left already
subprocess.run([sys.executable, 'tools/art/thornbark/reach.py'], check=True); J = json.load(open(O + 'reach.json')); more, X, Y, high, cx = {}, 0, 1432, 0, 1076
for n, i, (px, py) in [(f'reach{k}', Image.open(f'{O}reach-{k}.png'), J['shoulder']) for k in range(len(J['reach']))] + [(f'claws{k}', Image.open(f'{O}claws-{k}.png'), q['palm']) for k, q in enumerate(J['claws'])]:
    b = i.getbbox(); i = i.crop(b)
    if n[0] == 'c': P[n] = (i, px - b[0], py - b[1]); more[n] = (cx, 680); cx += i.width + 2; continue
    if X + i.width > 2048: X, Y, high = 0, Y + high + 2, 0
    P[n] = (i, px - b[0], py - b[1]); more[n] = (X, Y); X += i.width + 2; high = max(high, i.height)

spot = {'sleeps': (0, 0), 'sleepsArm': (538, 0), 'wakes': (1076, 0), 'wakesArm': (0, 502), 'gladArm': (538, 502), 'arm': (1076, 502), 'hedge': (1612, 0), 'heap': (0, 1006), 'roots': (440, 1006), 'rope': (0, 1300), 'strand': (630, 1200)}
for n, q in {**spot, **more}.items(): i, ax, ay = P[n]; assert q[0] + i.width <= 2048 and q[1] + i.height <= (2040 if n in more else 1430), (n, q, i.size); sheet.alpha_composite(i, q); at[n] = (*q, *i.size, ax, ay)
for n, q in (('dead', (1376, 880)), ('shade', (1150, 880))): i, ax, ay = P[n]; k = 0.5; i = i.resize((int(i.width * k), int(i.height * k)), Image.LANCZOS); assert q[1] + i.height <= 1430 and q[0] + i.width <= 1600, i.size; sheet.alpha_composite(i, q); at[n] = (*q, *i.size, ax * k, ay * k)
sheet.save('src/assets/bosses/thornhedge.webp', quality=88, method=6)
PAL, SHO, TUR, REA = 'palm', 'shoulder', 'turn', 'reach'; rows = ', '.join(f"{n}: {{ x: {v[0]}, y: {v[1]}, w: {v[2]}, h: {v[3]}, ax: {v[4]:g}, ay: {v[5]:g} }}" for n, v in at.items())
open('src/game/thornhedgeFrames.ts', 'w').write(f"/** GENERATED by tools/art/thornbark/sheet.py: where each of S-1's pictures lies in thornhedge.webp, and the point of it that stands on the ground (the hedge: its near side's foot; the arm, and `reach`: the shoulder; `claws`: the palm) */\nexport const HEDGE_FRAMES = {{ {rows} }} as const;\nexport const HEDGE_SHEET = {{ w: {sheet.width}, h: {sheet.height} }} as const;\n/** his palm in each `reach`, from his shoulder (world px), and how his hand is turned (0 tucked, 5 on the floor, 13 lifted) */\nexport const REACH: ReadonlyArray<readonly [number, number, number]> = [{', '.join(f'[{(q[PAL][0] - J[SHO][0]) / Q:.1f}, {(q[PAL][1] - J[SHO][1]) / Q:.1f}, {q[TUR]:.3f}]' for q in J[REA])}];\n")
print(at, os.path.getsize('src/assets/bosses/thornhedge.webp') // 1024, 'KB')
