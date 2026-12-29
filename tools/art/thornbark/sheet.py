"""S-1's PICTURES ($0, all from our own paint; W8-PITCH-2, 12-29): Thornbark asleep, awake and content, with and without his far arm; that arm; his open paw; the hedge, green and dying; the old roots; the heap of bitten thorns.
One sheet, src/assets/bosses/thornhedge.webp, and its frames, src/game/thornhedgeFrames.ts. python3 tools/art/thornbark/sheet.py   (needs origin/art-director)"""
import io, math, os, random, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageOps
O = 'tools/art/thornbark/out/'; os.environ['IRIS'] = '0'; subprocess.run([sys.executable, 'tools/art/thornbark/parts.py'], check=True, env=os.environ)
def ours(n): return Image.open(io.BytesIO(subprocess.run(['git', 'show', f'origin/art-director:reference/art/cut/w1-{n}.png'], capture_output=True).stdout)).convert('RGBA')
def tone(i, lo, mid, hi, k, light=1.0): a = i.split()[3]; g = ImageOps.colorize(ImageOps.grayscale(i.convert('RGB')), lo, hi, mid=mid).convert('RGB'); o = ImageEnhance.Brightness(Image.blend(i.convert('RGB'), g, k)).enhance(light).convert('RGBA'); o.putalpha(a); return o
Q = 1.75; S = 3; L, R, T, B = 60, 77, 70, 14; W, H = int(154 * Q), 847; SZ = (L + W + R, T + H + B); INK = (15, 17, 15, 255); rnd = random.Random(7)
def thorn(d, x, y, turn, long, wide, dead=False):
    """a long one, a little bent, dark at its foot and pale at its tip"""
    c, s = math.cos(turn), math.sin(turn); bend = rnd.choice((-1, 1)) * rnd.uniform(0.1, 0.24) * long; at = lambda u, v: ((x + u * c - v * s) * S, (y + u * s + v * c) * S); mid = lambda u: bend * (u / long) ** 2; N = 10
    edge = [(u * long / N) for u in range(N + 1)]; half = lambda u: wide * (0.85 * (1 - u / long) + 0.6 * max(0, 1 - u / long * 3.2) ** 2); up = [at(u, mid(u) - half(u)) for u in edge]; dn = [at(u, mid(u) + half(u)) for u in edge]
    d.line(up + dn[::-1] + up[:1], fill=INK, width=int(4.4 * S), joint='curve'); a, b, e = ((70, 82, 54), (150, 148, 104), (250, 241, 208)) if not dead else ((122, 110, 74), (186, 170, 122), (250, 241, 208))
    for i in range(N): k = i / (N - 1); q = tuple(int(a[m] + (b[m] - a[m]) * k * 2) if k < 0.5 else int(b[m] + (e[m] - b[m]) * (k * 2 - 1)) for m in range(3)); d.polygon([up[i], up[i + 1], dn[i + 1], dn[i]], fill=q + (255,))
    d.line([at(u, mid(u) - half(u) * 0.35) for u in edge[:-1]], fill=tuple(min(255, v + 46) for v in b) + (150,), width=int(1.5 * S))
def hedge(dead):
    o = Image.new('RGBA', SZ, (0, 0, 0, 0)); d = ImageDraw.Draw(o); rnd.seed(7)
    lo, mid, hi = ((10, 14, 12), (54, 72, 48), (132, 150, 96)) if not dead else ((34, 28, 20), (140, 124, 82), (222, 206, 150)); fill = (22, 30, 24, 255) if not dead else (78, 68, 46, 255)
    # its body: a straight near side (he bites there), a ragged far side, and a foot that spreads into the ground
    far = lambda y: L + W + 6 + 9 * math.sin(y * 0.031) + 60 * max(0, (y - (T + H - 200)) / 200) ** 2.2; near = lambda y: L + 2 - 30 * max(0, (y - (T + H - 90)) / 90) ** 2.4
    ys = list(range(T + 26, T + H + 9, 6)); d.polygon([(near(y), y) for y in ys] + [(far(y), y) for y in ys[::-1]] + [(L + W * 0.78, T + 4), (L + W * 0.4, T - 8), (L + W * 0.12, T + 8)], fill=fill)
    # the thorn branches themselves, five times over each other, never the same way round
    t = ours('thorn-tangle-big').rotate(90, expand=True); inside = o.split()[3].filter(ImageFilter.MaxFilter(9))
    for i, (y, h, w) in enumerate(((-34, 300, 1.12), (160, 310, 1.14), (352, 310, 1.14), (548, 300, 1.2), (690, 236, 1.5))):
        q = t.resize((int(W * w), h), Image.LANCZOS); q = q if i % 2 else ImageOps.mirror(ImageOps.flip(q)); q = tone(q, lo, mid, hi, 0.86, 0.92 + 0.06 * (i % 3)); z = Image.new('RGBA', SZ, (0, 0, 0, 0)); z.alpha_composite(q, (int(L + W / 2 - q.width / 2 + (14 if i == 4 else 0)), T + y)); z.putalpha(ImageChops.multiply(z.split()[3], inside)); o.alpha_composite(z)
    # deeper in it is darker
    sh = Image.new('L', SZ, 0); ImageDraw.Draw(sh).rectangle((L + W * 0.35, T + 30, L + W * 0.75, T + H), fill=70); sh = ImageChops.multiply(sh.filter(ImageFilter.GaussianBlur(46)), o.split()[3]); o.alpha_composite(Image.merge('RGBA', [Image.new('L', SZ, v) for v in (8, 12, 10)] + [sh]))
    # over it the painted briar column, two beside each other and two over each other, and at the foot the wide tangle: it grows out of the ground
    c = ours('thorn-vine-column'); up = lambda q, x, y, k, light: o.alpha_composite(tone(q.resize((int(q.width * k), int(q.height * k)), Image.LANCZOS), lo, mid, hi, 0.72, light), (int(x), int(y)))
    for x, y, k, flip, light in ((L + 74, T - 6, 1.02, 1, 0.92), (L + 70, T + 420, 1.02, 0, 0.92), (L - 30, T - 10, 1.0, 0, 1.12), (L - 32, T + 408, 1.0, 1, 1.12)): up(ImageOps.mirror(c) if flip else c, x, y, k, light)
    f = ours('thorn-row'); up(f, 6, T + H - 214, 1.04, 1.05)
    # and long pale-tipped thorns: at both edges, over the crown, and a few great ones in the middle of it, none like the next
    l = Image.new('RGBA', (SZ[0] * S, SZ[1] * S), (0, 0, 0, 0)); d = ImageDraw.Draw(l)
    for u, v, a, n in ((0.34, 92, -2.35, 70), (0.64, 178, -0.7, 78), (0.30, 268, 2.8, 66), (0.76, 322, 0.5, 62), (0.44, 428, -2.0, 84), (0.70, 520, -0.35, 72), (0.26, 604, 2.5, 74), (0.62, 676, -1.1, 80)): thorn(d, L + W * u, T + v, a, n, 12, dead)
    y = T + 26
    while y < T + H - 40: thorn(d, L + 12, y, math.pi + rnd.uniform(-0.6, 0.6), rnd.uniform(40, 68), rnd.uniform(8, 11), dead); y += rnd.uniform(26, 58)
    y = T + 40
    while y < T + H - 40: thorn(d, far(y) - 14, y, rnd.uniform(-0.65, 0.5), rnd.uniform(42, 70), rnd.uniform(8, 11), dead); y += rnd.uniform(28, 60)
    for k, u in enumerate((0.04, 0.17, 0.33, 0.44, 0.6, 0.77, 0.92)): thorn(d, L + W * u, T + 12, -math.pi / 2 + (u - 0.5) * 1.5 + rnd.uniform(-0.2, 0.2), (44, 70, 50, 74, 48, 64, 46)[k], 10, dead)
    o.alpha_composite(l.resize(SZ, Image.LANCZOS)); return o
def heap():
    m = ours('thorn-mound'); m = tone(m, (10, 14, 12), (62, 78, 50), (150, 160, 104), 0.8); o = Image.new('RGBA', (m.width + 40, m.height + 50), (0, 0, 0, 0)); o.alpha_composite(m, (20, 50)); l = Image.new('RGBA', (o.width * S, o.height * S), (0, 0, 0, 0)); d = ImageDraw.Draw(l); rnd.seed(3)
    for k in range(11): w = -math.pi * (0.06 + 0.088 * k); thorn(d, o.width / 2 - math.cos(w) * -128, 50 + m.height * 0.62 + math.sin(w) * 92, w + rnd.uniform(-0.3, 0.3), (52, 38, 60)[k % 3], 8)
    o.alpha_composite(l.resize(o.size, Image.LANCZOS)); return o
def warm(i): a = i.split()[3]; o = ImageEnhance.Brightness(ImageEnhance.Color(i.convert('RGB')).enhance(1.25)).enhance(1.12).convert('RGBA'); o.putalpha(a); return o
def out(n): i = Image.open(O + n + '.png').convert('RGBA'); return ImageOps.mirror(i)
# he looks to the left in the game: every picture of him is turned here once; the ground is at y 594, his seat at x 372 of the turned one
P = {n: (out(f).crop((52, 104, 588, 604)), 372 - 52, 594 - 104) for n, f in (('sleeps', 'asleep'), ('sleepsArm', 'asleep-armless'), ('wakes', 'awake'), ('wakesArm', 'awake-armless'), ('gladArm', 'content-armless'))}
arm = out('arm-claws'); paw = out('paw'); P['arm'] = (arm, arm.width - 40, arm.height // 2); P['paw'] = (paw, paw.width - 40, paw.height // 2 + 5)
g, dd, m = hedge(False), hedge(True), heap(); P['hedge'] = (g, L, T + H); P['dead'] = (dd, L, T + H); P['heap'] = (m, m.width // 2, m.height - 6)
r = warm(ours('hide-root-arch').crop((172, 0, 345, 180))); P['roots'] = (r, 0, r.height - 4)
at, place = {}, [('sleeps', 0, 0), ('sleepsArm', 540, 0), ('wakes', 1080, 0), ('wakesArm', 0, 504), ('gladArm', 540, 504), ('arm', 1080, 504), ('paw', 1080, 680), ('hedge', 1630, 0), ('dead', 1630, 0), ('heap', 0, 0), ('roots', 0, 0)]
x = y = 0; sheet = Image.new('RGBA', (2048, 1430), (0, 0, 0, 0))
spot = {'sleeps': (0, 0), 'sleepsArm': (538, 0), 'wakes': (1076, 0), 'wakesArm': (0, 502), 'gladArm': (538, 502), 'arm': (1076, 502), 'paw': (1076, 676), 'hedge': (1630, 0), 'heap': (0, 1006), 'roots': (440, 1006)}
for n, q in spot.items(): i, ax, ay = P[n]; assert q[0] + i.width <= 2048 and q[1] + i.height <= 1430, (n, q, i.size); sheet.alpha_composite(i, q); at[n] = (*q, *i.size, ax, ay)
i, ax, ay = P['dead']; k = 0.5; i = i.resize((int(i.width * k), int(i.height * k)), Image.LANCZOS); q = (1420, 880); assert q[1] + i.height <= 1430 and q[0] + i.width <= 1630, i.size; sheet.alpha_composite(i, q); at['dead'] = (*q, *i.size, ax * k, ay * k)
sheet.save('src/assets/bosses/thornhedge.webp', quality=88, method=6)
rows = ', '.join(f"{n}: {{ x: {v[0]}, y: {v[1]}, w: {v[2]}, h: {v[3]}, ax: {v[4]:g}, ay: {v[5]:g} }}" for n, v in at.items())
open('src/game/thornhedgeFrames.ts', 'w').write(f"/** GENERATED by tools/art/thornbark/sheet.py: where each of S-1's pictures lies in thornhedge.webp, and the point of it that stands on the ground (the hedge: its near side's foot; the arm and the paw: the shoulder) */\nexport const HEDGE_FRAMES = {{ {rows} }} as const;\nexport const HEDGE_SHEET = {{ w: {sheet.width}, h: {sheet.height} }} as const;\n")
print(at, os.path.getsize('src/assets/bosses/thornhedge.webp') // 1024, 'KB')
