"""THE SIDE OF A ROCK THAT HANGS OVER THE WAY (World 9), in the ground's own basalt columns: python3 columnside.py <ground/w9.webp> <out ground/w9side.webp> <out folder>
Six columns cut whole out of the ground's own fills (nothing bought), stood one before the other down the side, the lower one in front, each its own way out: the side breaks off column by column, as the
underside does. One strip that meets itself (720 px of the sheet, 422 of the world), and two feet for its lower end. They have a small sheet of their own (the ground's stays as it is: no pixel of a live level moves);
their outline goes to src/game/columnSideData.ts (written into <out folder>)."""
import sys, json
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
src, out, folder = sys.argv[1:4]
im = Image.open(src).convert('RGBA'); A = im.crop((0, 0, 1024, 1024)); B = im.crop((0, 1024, 1024, 2048))
# each: the fill, its outline (px of the fill)
C = {
 'a1': (A, [(519,490),(524,466),(538,452),(574,443),(612,451),(621,468),(626,488),(626,604),(519,604)]),
 'a2': (A, [(239,466),(246,444),(260,430),(312,421),(350,436),(361,456),(357,512),(357,598),(239,598)]),
 'a3': (A, [(745,462),(750,440),(758,424),(800,412),(832,426),(843,446),(842,590),(745,590)]),
 'a5': (A, [(713,152),(714,128),(718,110),(762,97),(808,117),(812,140),(806,170),(806,246),(713,246)]),
 'b1': (B, [(127,655),(140,628),(152,614),(196,604),(248,616),(255,642),(255,756),(196,768),(127,742)]),
 'b2': (B, [(841,436),(848,412),(897,396),(924,411),(936,442),(936,586),(841,586)]),
 'b3': (B, [(741,452),(746,434),(761,424),(797,409),(838,425),(842,456),(841,590),(741,590)]),
}
W, H, LOW = 176, 720, 60
# down the side: which column, how far in its edge stands, where its top is, how tall
ROW = [('b2', 4, 6, 182), ('a2', 26, 132, 170), ('b1', 8, 248, 164), ('a3', 40, 372, 172), ('a1', 16, 486, 165), ('b3', 0, 604, 178)]
SS = 3
def column(name, tall, foot):
    f, P = C[name]; x0 = min(p[0] for p in P); y0 = min(p[1] for p in P); x1 = max(p[0] for p in P); y1 = max(p[1] for p in P)
    pic = np.asarray(f.crop((x0, y0, x1, y1)).convert('RGB')).astype(float); h0 = y1 - y0
    # (taller than it was painted: its plain lower half is drawn out, its top stays)
    keep = int(h0 * 0.55); low = Image.fromarray(pic[keep:].astype('uint8')).resize((x1 - x0, tall - keep), Image.LANCZOS) if tall != h0 else Image.fromarray(pic[keep:].astype('uint8'))
    q = Image.new('RGB', (x1 - x0, tall)); q.paste(Image.fromarray(pic[:keep].astype('uint8')), (0, 0)); q.paste(low, (0, keep))
    P2 = [(px - x0, (py - y0) if py - y0 < keep else keep + (py - y0 - keep) * (tall - keep) / max(1, h0 - keep)) for px, py in P]
    w = x1 - x0; ys = tall
    body = [p for p in P2 if p[1] < tall - 34]
    # (its foot: broken off, both corners cut)
    P2 = body + [(w, ys - 15), (w - 17, ys - 1), (int(w * 0.45), ys - 5), (15, ys), (0, ys - 17)]
    m = Image.new('L', (w * SS, ys * SS), 0); ImageDraw.Draw(m).polygon([(a * SS, b * SS) for a, b in P2], fill=255); m = m.resize((w, ys), Image.LANCZOS)
    # (a drawn edge all round, as the painting's own: dark, a little thinner than the outline outside)
    e = Image.new('L', (w * SS, ys * SS), 0); d = ImageDraw.Draw(e); d.line([(a * SS, b * SS) for a, b in P2 + P2[:2]], fill=255, width=int(3.4 * SS), joint='curve'); e = np.asarray(e.resize((w, ys), Image.LANCZOS)).astype(float) / 255
    a = np.asarray(q).astype(float)
    # (a side in the open takes a little more light on the tops, and grows dark to its foot where the next one stands before it)
    v = np.linspace(0, 1, ys)[:, None, None]; a = a * (1.10 - 0.34 * np.clip((v - 0.45) / 0.55, 0, 1))
    a = a * (1 - 0.8 * e[..., None]) + np.array([16, 17, 18]) * 0.8 * e[..., None]
    o = np.dstack([a.clip(0, 255), np.asarray(m).astype(float)]).astype('uint8'); return Image.fromarray(o, 'RGBA')
def stack(upto=None):
    L = Image.new('RGBA', (W, H * 3), (0, 0, 0, 0)); n = 0
    for k in range(-1, 4):
        for i, (c, e, y, t) in enumerate(ROW):
            if upto is not None and (k > 1 or (k == 1 and i > upto)): continue
            p = column(c, t, False); yy = H * k + y
            if yy + t < 0 or yy >= H * 3: continue
            T = Image.new('RGBA', L.size, (0, 0, 0, 0)); T.paste(p, (e, yy)); L.alpha_composite(T)
    return L
def edge(pic):
    a = np.asarray(pic)[..., 3]; line = []
    for y in range(a.shape[0]):
        r = np.nonzero(a[y] > 127)[0]; line.append((int(r[0]) if len(r) else None, y))
    return line
def simple(P, tol=1.0):
    if len(P) < 3: return P
    (ax, ay), (bx, by) = P[0], P[-1]; L = ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5 or 1; d = [abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / L for x, y in P]; i = max(range(len(P)), key=lambda k: d[k])
    return [P[0], P[-1]] if d[i] <= tol else simple(P[:i + 1], tol)[:-1] + simple(P[i:], tol)
def rgbbleed(pic):
    # (colour under the clear px beside the edge, so that no pale line is drawn when it is scaled)
    a = np.asarray(pic).copy(); al = a[..., 3]; pm = a.astype(float); pm[..., :3] *= al[..., None] / 255; b = np.asarray(Image.fromarray(pm.clip(0, 255).astype('uint8'), 'RGBA').filter(ImageFilter.BoxBlur(3))).astype(float)
    k = al == 0; a[k, :3] = (b[..., :3] * 255 / np.maximum(b[..., 3:], 1)).clip(0, 255)[k]; return Image.fromarray(a, 'RGBA')
full = stack(); strip = full.crop((0, H, W, 2 * H)); data = {'side': {'at': [0, 0], 'edge': simple(edge(strip))}}
new = Image.new('RGBA', (560, 720), (0, 0, 0, 0)); new.paste(rgbbleed(strip), (0, 0))
for n, upto, x in (('footA', 1, 192), ('footB', 4, 384)):
    s = stack(upto); c, e, y, t = ROW[upto]; top, end = H + ROW[upto - 1][2] - 40, H + y + t; f = s.crop((0, top, W, end)); new.paste(rgbbleed(f), (x, 0)); E = [q for q in edge(f) if q[0] is not None]
    data[n] = {'at': [x, 0], 'h': f.height, 'phase': top - H, 'in': e, 'wide': column(c, t, False).width, 'edge': simple(E)}
new.save(out, quality=90, method=6, exact=True); json.dump(data, open(folder + '/columnside.json', 'w')); print(json.dumps(data))
rows = '\n'.join("    { x: %d, y: %d, h: %d, phase: %d, in: %d, wide: %d, edge: %s }," % (*data[n]['at'], data[n]['h'], data[n]['phase'] % H, data[n]['in'], data[n]['wide'], json.dumps(data[n]['edge'])) for n in ('footA', 'footB'))
open(folder + '/columnSideData.ts', 'w').write('''/** made by reference/art/w9-pepper/columnside.py, never by hand: the side of World 9's hanging rock, in basalt columns (src/assets/ground/w9side.webp, px of it; the left side, the right one is its mirror
 *  image). `edge`: how far in the rock begins at each height (in, down). `strip` meets itself; a foot takes over from it at `phase` px down it; `in`, `wide`: its last column */
export const COLUMN_SIDE = {
  w: %d, scale: 600 / 1024,
  strip: { x: 0, y: 0, h: %d, edge: %s },
  feet: [
%s
  ],
} as const;
''' % (W, H, json.dumps(data['side']['edge']), rows))
look = Image.new('RGB', (900, 1500), (240, 170, 185)); look.paste(full.crop((0, 100, W, 1500)), (30, 0), full.crop((0, 100, W, 1500)))
for k, n in enumerate(('footA', 'footB')): at = data[n]['at']; f = new.crop((at[0], at[1], at[0] + W, at[1] + data[n]['h'])); look.paste(f, (300 + 220 * k, 40), f)
look.save(folder + '/columnside-look.png')
