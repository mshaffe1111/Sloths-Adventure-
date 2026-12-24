"""World 7's two little sloth statues (ART-W6, 12-23), carved out of Matt's own pictures (props-made/w7c.webp and w7c-b.webp, `sloth-statue`): his drawing stays, line for line. His lines become cuts
in the stone, every part between them gets its own roundness, the light and the skin of the wall's stone; old chips, a little moss. python3 statues.py <out dir>  -> w7c.webp, w7c-b.webp, same places. The urn, the column, the archway and the
brazier beside them go the same way (`mixed`): his roots, moss and leaves keep their colour. (The green family of props/dressnew-w7.webp is no work for it: it is shaded already, and carving
it twice is mush. Its monkey gets quieter colours only.)"""
from sculpt import *
import sys, json
P = ROOT + '/src/assets/w6to10/props-made/'
# (where each one's moss hangs, in the picture's own px; its cracks; the chips out of its edge)
LOOK = {'w7c': dict(moss=[([(84, 58), (104, 44), (128, 40), (146, 44)], .42, .7), ([(40, 196), (52, 180), (70, 172)], .55, 1.), ([(196, 176), (212, 186), (226, 206)], .45, .9), ([(8, 446), (40, 440), (74, 442)], .6, .8), ([(176, 440), (214, 440), (246, 444)], .5, .7)], cracks=['M70 60 L82 74 L78 90 L92 102', 'M206 236 L192 250 L198 268 L184 282', 'M60 330 L76 342 L72 360', 'M150 452 L160 440 L156 430'], chips=[(236, 222, 7), (30, 300, 6), (252, 452, 7), (60, 92, 5)]),
        'w7c-b': dict(moss=[([(66, 84), (84, 56), (104, 40)], .5, .9), ([(26, 186), (40, 178), (54, 184)], .45, .9), ([(2, 390), (40, 380), (90, 382)], .55, .7), ([(168, 380), (206, 380), (238, 390)], .5, .8)], cracks=['M150 44 L140 60 L150 74 L142 88', 'M54 214 L68 228 L62 246 L76 258', 'M100 402 L112 414 L106 428'], chips=[(224, 262, 7), (10, 120, 6), (240, 414, 7), (30, 330, 6)])}
def carved(im, look, seed, mixed=False, sat=.82):
    """`mixed`: there are roots, moss and leaves on it: what he painted in colour keeps its colour, what he painted gray is stone"""
    h, w = im.shape[:2]; o = Sheet(0, 0, w / 2, h / 2, seed); K = 2 * S // 2; up = cv2.resize(im.astype(np.float32), (o.W, o.H), interpolation=cv2.INTER_CUBIC); a = np.clip(up[..., 3] / 255, 0, 1); rgb = up[..., :3]; lum = rgb @ np.array((.3, .59, .11), np.float32); m = (a > .5).astype(np.float32)
    edge = o.noise(9, 5) * .5; inside = nd.distance_transform_edt(m > .5) / S
    # his lines: thin dark strokes, darker than what lies round them (so a dark patch, his eye mask, is no line)
    big = cv2.GaussianBlur(np.where(m > 0, lum, 120).astype(np.float32), (0, 0), 3.2 * S); line = smooth(12, 34, big - lum) * m; close = cv2.morphologyEx(lum.astype(np.float32), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(5.4 * S) | 1,) * 2)); line = np.maximum(line * .6, smooth(16, 44, close - lum)) * m; rim = smooth(3.2, 1.6, inside)
    # the parts between them: each one round by itself, the whole statue round as well
    part = ((line < .42) & (m > .5) & (rim < .5)); part = nd.binary_opening(part, iterations=2); d = nd.distance_transform_edt(part) / S; H = 7.5 * np.sqrt(np.clip(1 - (1 - np.clip(d / 9, 0, 1)) ** 2, 0, 1)) + dome(o, m, 15, 26, 3)
    # his colours, half way to stone; what he painted light or dark stays lighter or darker
    flat = cv2.inpaint(np.clip(cv2.resize(rgb, (w, h), interpolation=cv2.INTER_AREA), 0, 255).astype(np.uint8), (cv2.resize(np.maximum(line, 1 - m), (w, h), interpolation=cv2.INTER_AREA) > .2).astype(np.uint8), 5, cv2.INPAINT_TELEA); flat = cv2.resize(cv2.GaussianBlur(flat, (0, 0), 1.2).astype(np.float32), (o.W, o.H), interpolation=cv2.INTER_CUBIC); g = flat.mean(2, keepdims=True)
    tone = np.clip(g / (146 if mixed else 118), .5, 1.62); stone = np.array((132, 128, 115), np.float32) * tone ** .82; col = lerp(stone, flat, .22)
    if mixed:  # (the purple that runs along his roots' edges is the painter's slip, not his: it goes brown)
        f = flat.copy(); pur = smooth(2, 16, np.minimum(f[..., 0], f[..., 2]) - f[..., 1])[..., None]; f = lerp(f, f @ np.array((.3, .59, .11), np.float32)[:, None] * np.array((1.12, .94, .78), np.float32), pur); c = smooth(16, 40, f.max(2) - f.min(2))[..., None]; g2 = f.mean(2, keepdims=True); col = lerp(col, (g2 + (f - g2) * sat) * lerp(1., 1.04, (sat - .5) * 2), c)
    M = m.copy()
    for x, y, q in look['chips']: M *= o.mask(f'M-9 -9 L{o.w + 9} -9 L{o.w + 9} {o.h + 9} L-9 {o.h + 9} Z', 0, [(x / 2, y / 2, q / 2)])
    G = lambda s: o.groove(' '.join('M' + ' L'.join(f'{x / 2:.1f} {y / 2:.1f}' for x, y in p) for p in points(s)), 1.7, .5); cut = cv2.GaussianBlur((line * (1 - rim)).astype(np.float32), (0, 0), .25 * S); t = Sheet(0, 0, w / 2, h / 2, seed)
    carve(t, M, H, (132, 128, 115), seed, cuts=[(np.clip(cut, 0, 1), 2.6)] + [(G(c), 3.6) for c in look['cracks']], planes=.5, line=1., grain=1.1, light=(-.46, -.66, .62), soft=.9)
    shade = t.rgb / np.array((132, 128, 115), np.float32); o.rgb = np.clip(col * shade, 0, 250); o.a = t.a
    dark = smooth(.75, .95, np.clip(cut, 0, 1)); o.rgb = lerp(o.rgb, np.array((30, 26, 24), np.float32), (dark * .55)[..., None])
    for L, q, k in look['moss']: hang(o, [(x / 2, y / 2) for x, y in L], seed + int(L[0][0]), q, k, 1.2, inside=cv2.dilate(M, np.ones((3, 3)), iterations=int(1.2 * S)))
    return o
def keep(A, b, o, path):
    w, h = b[2] - b[0], b[3] - b[1]; pre = np.dstack([o.rgb * o.a[..., None], o.a * 255]); s = cv2.resize(pre, (w, h), interpolation=cv2.INTER_AREA); z = s[..., 3:] / 255; out = Image.fromarray(np.dstack([np.clip(np.where(z > .004, s[..., :3] / np.maximum(z, .004), 0), 0, 255), np.clip(s[..., 3:], 0, 255)]).round().astype(np.uint8), 'RGBA'); out.save(path); A.paste(out, b[:2])
if __name__ == '__main__':
    for n, k in LOOK.items():
        A = Image.open(P + n + '.webp').convert('RGBA')
        for z, (f, q) in enumerate(json.load(open(P + n + '.json'))['frames'].items()):
            if f in ('sloth-statue', 'fig-roots'): continue
            b = (q['x'], q['y'], q['x'] + q['w'], q['y'] + q['h']); keep(A, b, carved(np.asarray(A.crop(b)), dict(moss=[], cracks=[], chips=[]), 61 + z * 7 + len(n), True), f'{sys.argv[1]}/{n}-{f}.png')
        q = json.load(open(P + n + '.json'))['frames']['sloth-statue']; b = (q['x'], q['y'], q['x'] + q['w'], q['y'] + q['h']); im = np.asarray(A.crop(b)); o = carved(im, k, 41 + len(n)); keep(A, b, o, f'{sys.argv[1]}/{n}-statue.png'); A.save(f'{sys.argv[1]}/{n}.webp', quality=90, method=6, alpha_quality=95); print(n, os.path.getsize(P + n + '.webp') // 1024, '->', os.path.getsize(f'{sys.argv[1]}/{n}.webp') // 1024, 'KB')
    # the green monkey (props/dressnew-w7.webp, `w7MonkeyStatue`): shaded well already, so nothing is cut; only his colours come down to the ruin's: the blue out of his stone, his moss like the wall's
    f = ROOT + '/src/assets/props/dressnew-w7.webp'; A = Image.open(f).convert('RGBA'); b = (0, 508, 250, 849); a = np.asarray(A.crop(b)).astype(np.float32); c = a[..., :3]; g = (c @ np.array((.3, .59, .11), np.float32))[..., None]
    green = smooth(18, 60, c[..., 1] - np.maximum(c[..., 0] * .86, c[..., 2]))[..., None]; q = lerp(g * np.array((1.05, 1., .89)) * .84 + (c - g) * np.array((.3, .3, .18)), g * np.array((.98, .99, .84)) * .8 + (c - g) * np.array((.6, .6, .5)), green); warm = smooth(4, 26, c[..., 0] - c[..., 2])[..., None] * (1 - green); q = lerp(q, g * np.array((1.04, 1., .88)) * .9 + (c - g) * .5, warm)
    # (and the family he comes from: wherever their stone and their puddles are blue they go the ruin's gray; what lives, burns or is ripe keeps its colours)
    w = np.asarray(A).astype(np.float32); e = w[..., :3]; hi, lo = e.max(2), e.min(2); sat = (hi - lo) / np.maximum(hi, 1); hue = np.degrees(np.arctan2(np.sqrt(3) * (e[..., 1] - e[..., 2]), 2 * e[..., 0] - e[..., 1] - e[..., 2])) % 360; G = (e @ np.array((.3, .59, .11), np.float32))[..., None]
    blue = np.maximum(smooth(142, 160, hue) * smooth(212, 200, hue) * smooth(.03, .09, sat), smooth(118, 140, hue) * smooth(.34, .24, sat) * smooth(.03, .09, sat))[..., None]; A = Image.fromarray(np.dstack([np.clip(lerp(e, G * np.array((1.05, 1., .89)) * .88 + (e - G) * np.array((.32, .32, .2)), blue), 0, 255), w[..., 3]]).astype(np.uint8), 'RGBA')
    out = Image.fromarray(np.dstack([np.clip(q, 0, 255), a[..., 3]]).astype(np.uint8), 'RGBA'); out.save(sys.argv[1] + '/monkey.png'); A.paste(out, b[:2]); A.save(f'{sys.argv[1]}/dressnew-w7.webp', quality=90, method=6, alpha_quality=95); print('dressnew-w7', os.path.getsize(f) // 1024, '->', os.path.getsize(f'{sys.argv[1]}/dressnew-w7.webp') // 1024, 'KB')
