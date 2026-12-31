"""White paper left between the Queen's legs and the Sovereign's feathers when they were cut out: it goes (ART-W6, 12-30). Webs, teeth, eggs, venom and her glow stay. No size, no place, no number changes.
python3 reference/art/guardian-heads/paper.py   (from src/*-before.webp; her fight's clips, queen-anim.webp, are left alone: 5-10's new game replaces them)"""
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as N
D = Path(__file__).parent; R = D.resolve().parents[2]; E = R / 'src/assets/enemies'
def frames(ts, var):
    s = (R / 'src/game' / ts).read_text(); s = s[s.index(var):]; s = s[s.index('{', s.index('=')):]; js = re.sub(r"([{,]\s*)'?([A-Za-z_][A-Za-z0-9_.]*)'?\s*:", r'\1"\2":', s); return json.JSONDecoder().raw_decode(re.sub(r",(\s*[}\]])", r"\1", js))[0]
def clean(sheet, F, keep=(), light=196, grow=150, hot=26, dark=255):
    im = Image.open(D / f'src/{sheet}-before.webp').convert('RGBA'); a = np.asarray(im).astype(np.int32).copy(); gone = 0
    for n, f in F.items():
        if n in keep: continue
        b = a[f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']]; lo, hi = b[..., :3].min(-1), b[..., :3].max(-1); solid = b[..., 3] > 60; w = (lo > light) & (hi - lo < 34) & solid; l, k = N.label(w, np.ones((3, 3)))
        for i, sl in enumerate(N.find_objects(l), 1):
            sl = tuple(slice(max(0, s.start - 6), s.stop + 6) for s in sl); m = l[sl] == i; ring = N.binary_dilation(m, iterations=2) & ~m & solid[sl]
            if m.sum() < 2: continue
            c = b[sl][ring]; 
            if len(c) and (c[:, 0] - c[:, 1]).mean() > hot: continue  # (teeth, in her red mouth)
            far = N.binary_dilation(m, iterations=4) & ~N.binary_dilation(m, iterations=1) & solid[sl]
            if far.any() and np.percentile(lo[sl][far], 60) > dark: continue  # (her white breast: light feathers round it, no dark ones)
            g = m | (N.binary_dilation(m, iterations=2) & (lo[sl] > grow) & (hi[sl] - lo[sl] < 40)); g |= N.binary_dilation(g) & (lo[sl] > 84) & (hi[sl] - lo[sl] < 40); b[sl][..., 3][g] = 0; gone += int(g.sum())
    return a, gone
def bare(a, f, eyes, small=26):
    """two of her frames had a whole slab of paper baked in (enrage: pink, with dashed cutting marks; summon: cream round her little ones): all that is light and not her fur goes, then what floats loose"""
    b = a[f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']]; lo, hi = b[..., :3].min(-1), b[..., :3].max(-1); own = np.zeros(lo.shape, bool)
    for x0, y0, x1, y1 in eyes: own[y0:y1, x0:x1] = True
    may = (lo > 92) & (b[..., 3] > 0) & ~own; l, k = N.label(may); far = np.bincount(l.ravel(), (lo > 150).ravel()); out = may & (far[l] >= 3)  # (truly pale somewhere: paper; else a light on her fur)
    out |= b[..., 3] == 0
    for _ in range(2): out |= N.binary_dilation(out) & ((lo > 70) | (hi - lo > 60) & (hi > 110) & (b[..., 2] > 60)) & ~own  # (the light left on her outline)
    l, k = N.label(~out & (b[..., 3] > 60), np.ones((3, 3))); n = np.bincount(l.ravel()); out |= (n[l] < small) & (l > 0)
    b[..., 3][out] = 0; return int(out.sum())
def disc(r): y, x = np.mgrid[-r:r + 1, -r:r + 1]; return x * x + y * y <= r * r
OWN = {'sovereign.alert': [(468, 22, 642, 359), (232, 14, 480, 150, 0), (630, 14, 800, 150, 0)], 'sovereign.dead': [(380, 30, 740, 262)], 'sovereign.glide': [(441, 30, 656, 285)], 'queen.idle': [(435, 170, 551, 262)]}  # (what is hers for certain: no paper there; with a 0: a loose edge there is closed, paper may go)
def story(a, f, white, fill, dark, bridge, own=()):
    """the story's own copies (story/hd/guard-*.webp, four times as large): the paper goes, and what was cut out of HER (her white feathers, her eyes: one saw the rock through them) is given back in `fill`"""
    b = a[f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']].astype(np.float32); al = b[..., 3]; lo, hi = b[..., :3].min(-1), b[..., :3].max(-1); solid = al > 90
    w = N.binary_opening((lo > white) & (hi - lo < 40) & solid, iterations=1); l, k = N.label(w, np.ones((3, 3))); paper = np.zeros(al.shape, bool)
    for i, sl in enumerate(N.find_objects(l), 1):
        sl = tuple(slice(max(0, s.start - 16), s.stop + 16) for s in sl); m = l[sl] == i; far = N.binary_dilation(m, iterations=14) & ~N.binary_dilation(m, iterations=4) & solid[sl]
        if m.sum() < 6 or (far.any() and np.percentile(lo[sl][far], 62) > dark): continue
        paper[sl] |= m
    mine = np.zeros(al.shape, bool); wide = mine.copy()
    for x0, y0, x1, y1, *z in own: wide[y0:y1, x0:x1] = True; mine[y0:y1, x0:x1] |= not z
    paper &= ~mine; near = N.binary_dilation(paper, disc(5)) & ~mine; gap = paper | (near & (lo > 96) & (hi - lo < 60)) | (near & (al < 200))
    body = solid & ~gap; close = lambda r: N.binary_fill_holes(N.binary_closing(np.pad(body, 30), disc(r)))[30:-30, 30:-30]; tight = N.binary_closing(np.pad(body, 30), disc(3))[30:-30, 30:-30]; hl, hk = N.label(N.binary_fill_holes(tight) & ~tight); hs = N.sum_labels(hl > 0, hl, range(1, hk + 1)); tight |= np.isin(hl, 1 + np.flatnonzero(np.array(hs) < 420)); whole = np.where(wide, close(bridge), tight if len(own) else close(2)) & ~gap; whole = N.binary_opening(whole, disc(3)); lb, k = N.label(whole); size = N.sum_labels(whole, lb, range(1, k + 1)); whole &= np.isin(lb, 1 + np.flatnonzero(np.array(size) > 900))
    y = np.linspace(0, 1, b.shape[0])[:, None, None]; c = np.array(fill, np.float32) * (1.05 - .2 * y); t = al[..., None] / 255; rgb = b[..., :3] * t + c * (1 - t); edge = N.gaussian_filter(whole.astype(np.float32), .8); depth = N.distance_transform_edt(whole); given = (al < 128) & (depth < 5); rgb = np.where(given[..., None], rgb * (.25 + .75 * np.clip(depth / 5, 0, 1))[..., None], rgb)
    out = np.dstack([rgb, np.maximum(np.where(gap | ~N.binary_dilation(whole, iterations=1), 0, al), np.where(whole, 255, edge * 255) * ~gap)]); a[f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']] = out.clip(0, 255); return int(gap.sum()), int((whole & (al < 90)).sum())
BARE = {'enrage': [(98, 48, 128, 64)], 'summon': []}
if __name__ == '__main__':
    for sheet, ts, var, keep, kw in (('queen-atlas', 'queenAtlasData.ts', 'FRAMES', ('enrage', 'summon', 'webslam', 'cocoon', 'venom', 'dizzy'), {}), ('sovereign-atlas', 'sovereignAtlasData.ts', 'FRAMES', ('launch', 'impact'), dict(light=200, grow=176, dark=88))):
        F = frames(ts, var); a, gone = clean(sheet, F, keep, **kw); gone += sum(bare(a, F[n], e) for n, e in BARE.items()) if sheet == 'queen-atlas' else 0; print(sheet, len(F), 'frames', gone, 'dots of paper out'); Image.fromarray(a.astype(np.uint8)).save(E / f'{sheet}.webp', quality=92, method=6, alpha_quality=100)
    F = frames('storyHdData_guard.ts', 'HD_GUARD_FRAMES'); A = [np.asarray(Image.open(D / f'src/guard-{i}-before.webp').convert('RGBA')).copy() for i in range(3)]
    for n, f in F.items():
        if n.startswith('queen'): print(n, story(A[f['p']], f, 190, (126, 88, 62), 110, 3, OWN.get(n, ())))
        if n.startswith('sovereign'): print(n, story(A[f['p']], f, 214, (214, 217, 219), 112, 9, OWN.get(n, ())))
    for i in range(3): Image.fromarray(A[i]).save(R / f'src/assets/story/hd/guard-{i}.webp', quality=88, method=6, alpha_quality=95)
