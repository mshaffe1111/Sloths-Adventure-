#!/usr/bin/env python3
"""World 7's SHORT carved slabs (src/assets/w7/short-slab.webp, .json; shortSlab.ts): the kit's one carved ledge (kits/w7.webp `branch`) was pressed whole into every short plank and foothold, its
carving a gray scribble (ENG-LIGHT's picture, the lead, 12-24). Here each length is laid out of that same painting at its own size: both ends, and between them WHOLE motifs, small triangles and the two
trapezoids, on the plain stone they stand on; the moss joined where its two edges lie at one height. No generation, $0.
  python3 tools/art/w7/shortslab.py <sheet to look at.png>"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

FRAME = (1362, 902, 585, 95)  # kitAtlasData.ts KIT_FRAMES[7].branch
K = 30 / 95  # a short ledge is drawn 30 px tall (protoArt.ts drawBranchArt)
PLANKS = [40, 44, 48, 52, 57, 62, 67, 72, 80, 86, 90, 96, 102, 109, 116, 122, 128, 137, 146, 151, 160, 169]  # world px, no two neighbours further apart than one in eleven
P0, P1 = 41, 74  # the carved band, between its two ink lines
im = Image.open('src/assets/kits/w7.webp').convert('RGBA').crop((FRAME[0], FRAME[1], FRAME[0] + FRAME[2], FRAME[1] + FRAME[3]))
A = np.asarray(im).astype(float)
CAP_L, CAP_R = 45, 540
# the stone the carving stands on, row by row: what is neither ink nor moss
band = A[P0:P1, 100:480, :3]; lum = band.mean(-1); gray = (band.max(-1) - band.min(-1)) < 22
rows = np.stack([np.median(band[y][(lum[y] > 105) & gray[y]], axis=0) for y in range(P1 - P0)])
rows = np.stack([np.convolve(np.pad(rows[:, c], 3, 'edge'), np.ones(7) / 7, 'valid') for c in range(3)], -1)
MOTIF = {  # its outline in the painting, ink and all
    't': [(65, 45.5), (43.5, 75), (86.5, 75)], 'u': [(518.5, 45.5), (495.5, 75), (539.5, 75)],
    'Z': [(130, 75), (153, 40.5), (217, 40.5), (238.5, 75)], 'Y': [(343.5, 75), (366, 40.5), (428, 40.5), (450.5, 75)],
}
def motif(k):
    m = Image.new('L', (585 * 4, 95 * 4)); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in MOTIF[k]], fill=255)
    x0, x1 = int(min(x for x, _ in MOTIF[k])), int(max(x for x, _ in MOTIF[k])) + 2
    rgb = A[:, x0:x1, :3]
    if k in 'tu': g = rgb.mean(-1, keepdims=True); tone = rows.mean(0); rgb = g * (tone / tone.mean()) * 1.0  # (the moss beside it had tinted its lines)
    return rgb, np.asarray(m.resize((585, 95), Image.LANCZOS)).astype(float)[:, x0:x1] / 255
def row(m):  # which motifs fill `m` px best: small triangles alone, or between the two trapezoids; the air between them even, never tight
    best = None
    for n in range(0, 9):
        for z in (0, 1):
            seq = (['Z'] if z else []) + ['t' if i < n / 2 else 'u' for i in range(n)] + (['Y'] if z else [])
            if not seq: continue
            wide = sum(motif(k)[0].shape[1] for k in seq); gap = (m - wide) / (len(seq) + 1)
            if gap < 0.5: continue
            cost = abs(gap - 5) + (0 if z or n < 5 else 8)
            if best is None or cost < best[0]: best = (cost, seq, gap)
    return (best[1], best[2]) if best else ([], 0)
def over(out, src, x, y0, y1, soft=0):  # src's rows y0..y1 on out from x, its left side coming in over `soft` px
    src = src[:, :out.shape[1] - x]; w = src.shape[1]; a = np.ones(w)
    if soft: a[:soft] = (np.arange(soft) + 0.5) / soft
    a = a[None, :, None]; out[y0:y1, x:x + w] = out[y0:y1, x:x + w] * (1 - a) + src[y0:y1] * a
def slab(W):
    out = np.zeros((95, W, 4)); rng = np.random.default_rng(W)
    # the rails and the foot: the left half from the left, the right from the right
    half = W // 2; over(out, A[:, :half + 8], 0, 27, 95); over(out, A[:, 585 - (W - half + 8):], half - 8, 27, 95, 16)
    # the walked top with its moss
    if W <= 163: a = W - 52; over(out, A[:, :a + 3], 0, 0, 28); over(out, A[:, 530:], a - 3, 0, 28, 6)
    else:
        right = 450 if W >= 131 + 16 + 135 else 572; r = 585 - right; over(out, A[:, :140], 0, 0, 28)
        x, end = 131, W - r + 4
        while x < end: s = A[:, 226:min(330, 226 + end - x + 12)]; over(out, s, x, 0, 28, 9); x += s.shape[1] - 12
        over(out, A[:, right:], W - r, 0, 28, 4 if right == 572 else 9)
    # the carved band: its two ends, the plain stone, the motifs
    m0, m1 = CAP_L, W - (585 - CAP_R); wash = np.asarray(Image.fromarray((rng.random((8, 24)) * 255).astype('uint8')).resize((m1 - m0, P1 - P0), Image.BICUBIC)).astype(float) / 255 - 0.5
    out[P0:P1, :m0] = A[P0:P1, :m0]; out[P0:P1, m1:] = A[P0:P1, CAP_R:]
    out[P0:P1, m0:m1, :3] = rows[:, None, :] + wash[..., None] * 13; out[P0:P1, m0:m1, 3] = 255
    out[38:P0, m0:m1] = A[38:P0, 380:381]; out[P1:78, m0:m1] = A[P1:78, 380:381]
    seq, gap = row(m1 - m0); x = m0 + gap
    for k in seq:
        s, a = motif(k); X = round(x); w = s.shape[1]; a = a[P0 - 1:P1 + 1, :, None]; out[P0 - 1:P1 + 1, X:X + w, :3] = out[P0 - 1:P1 + 1, X:X + w, :3] * (1 - a) + s[P0 - 1:P1 + 1] * a; x += w + gap
    pic = Image.fromarray(out.clip(0, 255).round().astype('uint8')); firm = pic.convert('RGB').filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2)); firm.putalpha(pic.getchannel('A'))
    return firm, ''.join(seq), gap  # (its ink a little firmer: it is drawn at a third of its size, beside longer ones drawn at half)
made = [(w, *slab(round(w / K))) for w in PLANKS]
sheet_w, x, y, at = 1100, 0, 0, []
for w, pic, seq, gap in made:
    if x + pic.width > sheet_w: x, y = 0, y + 97
    at.append([x, y, pic.width]); x += pic.width + 2
S = Image.new('RGBA', (sheet_w, y + 95))
for (w, pic, *_), (px, py, _) in zip(made, at): S.paste(pic, (px, py))
S.save('src/assets/w7/short-slab.webp', 'WEBP', quality=84, method=6, exact=False); json.dump(at, open('src/assets/w7/short-slab.json', 'w'), separators=(',', ':'))
for (w, pic, seq, gap) in made: print(w, pic.width, seq, round(gap, 1))
if len(sys.argv) > 1:
    c = Image.new('RGB', (sheet_w + 20, S.height + 20), (78, 80, 76)); c.paste(S, (10, 10), S); c.resize((c.width * 3 // 2, c.height * 3 // 2), Image.LANCZOS).save(sys.argv[1])
