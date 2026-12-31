"""sheets.py (ART-W6, 12-31): the marked pictures of list.py on contact sheets, to be gone through by eye. Each picture: whole (left, on magenta) and its two places with most marks, twice as big
(holes framed yellow, paper framed cyan). python3 tools/art/cutout/sheets.py <list-raw.txt> <out folder> [a page, 24]"""
import sys, os, re, numpy as np
from multiprocessing import Pool
from PIL import Image, ImageDraw
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import holes
WIN = 120
def cell(r):
    i, p = r; im = Image.open('src/assets/' + p).convert('RGBA'); a = np.asarray(im); H, W = a.shape[:2]; hm = np.zeros((H, W), np.float32); pm = np.zeros((H, W), np.float32)
    for y in range(0, H, 1500):
        q = a[y:y + 1500]
        if q.shape[0] < 24: continue
        lab, good = holes.find(q, 4, 140, 2600, 8); hm[y:y + 1500] = np.isin(lab, list(good)) if good else 0
        mn = q[..., :3].min(2).astype(int); mx = q[..., :3].max(2).astype(int); core = (q[..., 3] > 60) & (mn > 212) & (mx - mn < 30); l, n = nd.label(core, holes.E8); z = np.bincount(l.ravel()); t = [k for k in np.unique(l[nd.binary_dilation(q[..., 3] < 16, iterations=2) & core]) if k and 6 <= z[k] <= 900]; pm[y:y + 1500] = np.isin(l, t) if t else 0
    c = Image.new('RGB', (600, 256), (40, 40, 40)); d = ImageDraw.Draw(c); bg = Image.new('RGBA', im.size, (230, 0, 200, 255)); bg.alpha_composite(im); th = bg.copy(); th.thumbnail((112, 236)); c.paste(th.convert('RGB'), (0, 18)); d.text((2, 2), f'{i} {p}  holes {int(hm.sum())} paper {int(pm.sum())}', fill='white')
    for k, (m, col) in enumerate(((hm, 'yellow'), (pm, 'cyan'))):
        if m.sum() < 6: continue
        s = nd.uniform_filter(m, WIN, mode='constant'); y, x = np.unravel_index(s.argmax(), s.shape); x0 = int(np.clip(x - WIN // 2, 0, max(0, W - WIN))); y0 = int(np.clip(y - WIN // 2, 0, max(0, H - WIN))); w = bg.crop((x0, y0, min(W, x0 + WIN), min(H, y0 + WIN))); w = w.resize((w.width * 2, w.height * 2), Image.LANCZOS); X = 116 + k * 243; c.paste(w.convert('RGB'), (X, 16)); d.rectangle((X, 16, X + w.width - 1, 16 + w.height - 1), outline=col)
    return i, c
if __name__ == '__main__':
    P = [re.split(r'\s{2,}', l.split('|')[2].strip())[0] for l in open(sys.argv[1]) if l.count('|') == 2 and '.webp' in l]; n = int(sys.argv[3]) if len(sys.argv) > 3 else 24
    with Pool(4) as W: C = dict(W.imap_unordered(cell, list(enumerate(P, 1)), chunksize=2))
    for k in range(0, len(P), n):
        s = Image.new('RGB', (1812, 260 * ((n + 2) // 3)), (0, 0, 0))
        for j in range(k, min(k + n, len(P))): s.paste(C[j + 1], ((j - k) % 3 * 606, (j - k) // 3 * 260))
        s.save(f'{sys.argv[2]}/sheet-{k // n + 1:02d}.jpg', quality=88)
    print(len(P), 'pictures')
