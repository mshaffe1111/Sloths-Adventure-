#!/usr/bin/env python3
"""ART-W6: the nine skies of World 6, re-lit from what we own. No Hugging Face, no spend.
  python3 -I reference/art/w6/relight.py <out dir> [look ...]      (run from the repo's root)
Each look takes a far strip with its sky, a middle and a near strip (each may come from another set, or mirrored), and lays new light on them:
the sky is told from the trees by its brightness and gets its own top-to-bottom colours; trees and water get a dark-to-light colour ramp by
their own brightness, thinner toward the horizon (mist). The paint's drawing stays, only its light changes. Writes w6<look>-{far,sky,mid,near}.webp."""
import sys, os
import numpy as np
from PIL import Image, ImageFilter

BD = 'src/assets/backdrops/'
if not os.path.exists(BD + 'w6moon-far.webp'):  # (the old dawn, moon and dusk sets left src when these replaced them: read from git)
    import subprocess, tempfile
    T = tempfile.mkdtemp() + '/'
    for f in [f'w6{s}-{p}' for s in ('', 'dawn', 'dusk', 'moon') for p in ('far', 'sky', 'mid', 'near')]: open(T + f + '.webp', 'wb').write(subprocess.run(['git', 'show', '2776760d6:src/assets/backdrops/' + f + '.webp'], capture_output=True, check=True).stdout)
    BD = T
SKY_OVER = 65  # rows of the sky strip that lie over the far strip's top (scenery.ts SKY_OVERLAP 0.05 of 1302)
H = 1302

def hx(s): return np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
def ramp(v, stops):
    at = [a for a, _ in stops]; cs = np.array([hx(c) for _, c in stops])
    return np.stack([np.interp(v, at, cs[:, i]) for i in range(3)], -1)
def lum(a): return a[..., 0] * .299 + a[..., 1] * .587 + a[..., 2] * .114
def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def load(p, mode='RGBA'): return np.asarray(Image.open(p).convert(mode), float) / 255
def blur(a, r): return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)), float) / 255
def wrapblur(a, r):
    p = int(r * 3); b = np.concatenate([a[:, -p:], a, a[:, :p]], 1); return blur(b, r)[:, p:-p]

def tall(stem, flip=False):
    """a far strip with its painted sky above it, one picture 1750 rows high; the last 1302 are the far strip"""
    f = load(BD + stem + '-far.webp')[..., :3]; s = load(BD + stem + '-sky.webp')
    s = s[:, :f.shape[1]]
    t = np.zeros((s.shape[0] - SKY_OVER + H, f.shape[1], 3)); o = s.shape[0] - SKY_OVER
    t[o:] = f; al = s[..., 3:]; al = np.where(np.arange(s.shape[0])[:, None, None] < o, 1, al)
    t[:s.shape[0]] = t[:s.shape[0]] * (1 - al) + s[..., :3] * al
    return t[:, ::-1] if flip else t

def split(t):
    o = t.shape[0] - H; far = t[o:]; n = o + SKY_OVER
    a = np.ones(n); a[-SKY_OVER:] = np.linspace(1, 0, SKY_OVER)
    return far, np.dstack([t[:n], np.repeat(a[:, None], t.shape[1], 1)])

def save(a, p, q=86):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8'))
    while True:  # (under 250 KB a strip: hf-backdrops.md)
        im.save(p, quality=q, method=5, alpha_quality=100 if q == 86 else 80)
        if os.path.getsize(p) < 250000 or q < 60: return
        q -= 4

def disc(t, x, y, r, col, glow=0, gcol=None, k=1, core=None):
    h, w = t.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; dx = np.abs(xx - x); dx = np.minimum(dx, w - dx); d = np.hypot(dx, yy - y)
    if glow: g = np.exp(-(d / glow) ** 1.4)[..., None] * k; t = t + (hx(gcol or col) - t) * g
    if r: m = (1 - smooth(d, r - 1.5, r + 1.5))[..., None]; c = hx(core or col) + (hx(col) - hx(core or col)) * smooth(d / r, .35, 1.05)[..., None]; t = t * (1 - m) + c * m
    return t

def unspeck(t):
    """small bright specks (painted fireflies) taken out: what an opening removes, removed"""
    Y = Image.fromarray((lum(t) * 255).astype('uint8')); o = Y.filter(ImageFilter.MinFilter(17)).filter(ImageFilter.MaxFilter(17))
    d = blur(smooth((np.asarray(Y, float) - np.asarray(o, float)) / 255, .10, .20) * smooth(lum(t), .30, .42), 2.5); return t * (1 - d[..., None]) + wrapblur(np.asarray(o, float) / 255, 5)[..., None] * d[..., None]

def far_look(t, L):
    """t: the tall picture. L: horizon (row share), sky (lo, hi brightness that is sky), skyc (stops top..horizon), land/water ramps, mist"""
    if L.get('unspeck'): t = unspeck(t)
    h, w = t.shape[:2]; Y = lum(t); y = np.arange(h)[:, None] / h; hz = L['hz']
    s4 = L['sky'] if len(L['sky']) == 4 else (*L['sky'], *L['sky']); q = np.clip(y / hz, 0, 1); lo, hi = s4[0] + (s4[2] - s4[0]) * q, s4[1] + (s4[3] - s4[1]) * q  # (what counts as sky, at the top and at the horizon)
    up = 1 - smooth(y, hz - .004, hz + .004)
    skyc = ramp(np.clip(np.broadcast_to(y, Y.shape) / hz, 0, 1), L['skyc'])
    if L.get('cloud'):  # the painted clouds kept, as lighter and darker sky
        skyc = skyc + ((Y - wrapblur(Y, 220)) * L['cloud'])[..., None]
    if L.get('clouds'):  # a bare sky given today's own painted clouds (w6-sky), drawn out over it and gone by the horizon
        amt, top, col = L['clouds']; c = Image.open(BD + 'w6-sky.webp').convert('L').crop((0, 0, 2640, 380)).resize((w, int(h * top)), Image.LANCZOS); c = np.asarray(c, float) / 255
        c = c - wrapblur(c, 200); f = 1 - smooth(np.arange(c.shape[0])[:, None] / c.shape[0], .55, 1); e = np.minimum(np.arange(w), np.arange(w)[::-1]) / 120
        c = c * f * smooth(e, 0, 1)[None]; k = np.clip(c * amt, -1, 1)[..., None]; s = skyc[:c.shape[0]]
        skyc = np.concatenate([np.where(k > 0, s + (hx(col) - s) * k, s * (1 + k * .8)), skyc[c.shape[0]:]])
    m = smooth(Y, lo, hi) * up
    if L.get('melt'): m = np.maximum(m, 1 - smooth(y, *L['melt']))  # (w6's tall trunks end flat where its sky begins: they melt into the light there)
    land = ramp(Y, L['land'])
    keep = L.get('keep', 0)
    if keep: c = t - Y[..., None]; land = land + c * keep
    fog = L.get('fog')
    if fog:  # the mist thickens to the horizon and thins above and below it; it never whitens the big near trunks
        f = np.exp(-((y - hz) / fog[1]) ** 2) * fog[2] * smooth(Y, fog[3], fog[4]); land = land + (hx(fog[0]) - land) * f[..., None]
    out = land * (1 - m[..., None]) + skyc * m[..., None]
    if 'water' in L:
        wm = smooth(y, hz, hz + .01); wc = ramp(Y, L['water']); 
        if keep: wc = wc + (t - Y[..., None]) * keep
        out = out * (1 - wm[..., None]) + wc * wm[..., None]
    if L.get('great'):  # another set's great near trees, dark, stood in front (cut by their own darkness, where nothing of them is cut off)
        stem, roll, at, cols = L['great']; g = np.roll(tall(stem), -roll, 1); gy = lum(g); gm = 1 - smooth(gy, .27, .44)
        gm = gm * (1 - smooth(np.arange(h)[:, None] / h, .80, .88)); e = np.minimum(np.arange(g.shape[1]), np.arange(g.shape[1])[::-1]); gm = (gm * smooth(e, 0, 40)[None])[..., None]
        out[:, at:at + g.shape[1]] = out[:, at:at + g.shape[1]] * (1 - gm) + ramp(gy, cols) * gm
    for d in L.get('discs', []): 
        base = out; o2 = disc(out, d['x'] * w, d['y'] * h, d.get('r', 0), d['c'], d.get('glow', 0), d.get('g'), d.get('k', 1), d.get('core'))
        out = base * (1 - m[..., None] * 1) + o2 * m[..., None] if not d.get('all') else o2
    if L.get('lit'):  # the little lights already painted (fireflies, windows) stay lit: they are the only yellow things in it
        y0 = smooth(t[..., 0] - t[..., 2], .22, .45) * smooth(Y, .22, .4); g = np.clip(wrapblur(y0, 14) * 2.6, 0, 1)
        lc = ramp(Y, L['lit']); out = out + (hx(L['lit'][1][1]) - out) * (g * .5)[..., None]; out = out * (1 - y0[..., None]) + lc * y0[..., None]
    return np.clip(out, 0, 1)

def lanterns(a, spots):
    """our own painted paper lantern (World 5's orchid liana, dressnew-w5) hung lit in a strip's trees: (x, y of the cord's top, cord, height)"""
    im = Image.open('src/assets/props/dressnew-w5.webp').convert('RGBA').crop((266, 687 + 88, 316, 687 + 150)); s = np.asarray(im, float) / 255
    s[..., 3] *= smooth(lum(s), .02, .06); hh, ww = a.shape[:2]; yy, xx = np.mgrid[0:hh, 0:ww]
    yel = s[..., 0] - s[..., 2]; box = np.zeros(s.shape[:2]); box[2:60, 5:47] = 1; s[..., 3] = np.where((s[..., 1] > s[..., 0] * 1.02) | (box == 0), 0, s[..., 3])  # (its green halo and leaves stay behind)
    for x, y, cord, h in spots:
        cy = y + cord + h / 2; dx = np.abs(xx - x); g = (np.exp(-(np.hypot(np.minimum(dx, ww - dx), yy - cy) / (h * 1.5)) ** 1.5) * .75)[..., None]
        al = a[..., 3:]; na = np.maximum(al, g * .8); a[..., :3] = np.where(al > .02, a[..., :3] + (hx('#ffb04a') - a[..., :3]) * g * .8, hx('#ffb868')); a[..., 3:] = na
        a[y - 6:y + cord + 6, x - 2:x + 2, :] = (*hx('#1a0b20'), 1)
        l = Image.fromarray((np.clip(s, 0, 1) * 255).astype('uint8')).resize((round(h * 50 / 62), h), Image.LANCZOS); l = np.asarray(l, float) / 255
        x0, y0 = x - l.shape[1] // 2 , y + cord; b = a[y0:y0 + h, x0:x0 + l.shape[1]]; k = l[..., 3:]; lc = np.clip(l[..., :3] * [1.08, .98, .72], 0, 1)
        b[..., :3] = b[..., :3] * (1 - k) + lc * k; b[..., 3:] = np.maximum(b[..., 3:], k)
    return a

def mend(a):
    """w6moon-mid's crown is cut straight up and down where the strip repeats (its left end, about rows 560 to 645): the cut is taken back to a leafy slope with a line on it"""
    a = a.copy(); h, w = a.shape[:2]; x = np.arange(w)[None]; y = np.arange(h)[:, None]
    edge = 652 - 1.55 * x + 9 * np.sin(x / 5.5) + 4 * np.sin(x / 2.3); z = (x < 52) & (y > 572) & (y < 655); al = a[..., 3].copy()
    a[..., 3] = np.where(z, al * np.clip((y - edge) / 1.6, 0, 1), al); line = z & (y - edge > 0) & (y - edge < 4.5) & (al > .5); a[line, :3] = hx('#070b14'); return a

def crowns(a, rows=(300, 386), least=60):
    """w6-mid's tall crowns fade away flat over their top rows: each gets a rounded top of leafy lumps with a line on it, from its own paint"""
    a = a.copy(); h, w = a.shape[:2]; al = a[..., 3]; r0, r1 = rows; band = al[r0:r1]; faded = ((band > .03) & (band < .9)).sum(0) > 12; faded = blur(np.repeat(faded[None].astype(float), 9, 0), 6)[4] > .3
    xs = np.flatnonzero(np.diff(np.concatenate([[0], faded.astype(int), [0]]))); yy, xx = np.mgrid[0:h, 0:w]; rnd = np.random.RandomState(6)
    for x0, x1 in zip(xs[::2], xs[1::2]):
        if x1 - x0 < least: continue
        first = r0 + int(np.argmax((al[r0:r1, x0:x1] > .05).mean(1) > .25)); c, hw = (x0 + x1) / 2, (x1 - x0) / 2; new = np.zeros((h, w), bool); X = x0 - 4
        side = [int(np.argmax(al[r0:, min(w - 1, max(0, q))] > .5)) + r0 for q in (x0 - 9, x1 + 9)]  # (it meets what stands beside it at that one's own height)
        while X < x1 + 4:  # lumps along a dome, big in the middle, smaller to the sides
            u = max(-1, min(1, (X - c) / hw)); r = rnd.uniform(26, 40) * (1 - .35 * u * u); y = first + 12 + r + max(0, min(side[int(u > 0)], r1 + 10) - first - 14) * abs(u) ** 2.4; new |= np.hypot(xx - X, (yy - y) * 1.12) < r; new |= (abs(xx - X) < r * .8) & (yy > y); X += r * rnd.uniform(1.0, 1.35)
        z = np.zeros((h, w), bool); z[:r1, max(0, x0 - 8):x1 + 8] = True; have = al > .012; body = z & new & have
        soft = blur((new & have).astype(float), 1.1); line = z & body & (blur((~new).astype(float), 2.2) > .22)
        al[z] = np.where(new & have, 1, 0)[z] * np.clip(soft[z] * 1.6, 0, 1); a[line, :3] = a[line, :3] * .18 + np.array([.05, .045, .04])
    return a

def wrecks(a, spots):
    """our own painted canoe (props-made/w6c) as a wreck stuck in the flats, behind what the strip already has: (x of its middle, y of its foot, width, tilt, mirrored)"""
    f = __import__('json').load(open('src/assets/w6to10/props-made/w6c.json')); f = (f.get('frames') or f)['canoe']
    im = Image.open('src/assets/w6to10/props-made/w6c.webp').convert('RGBA').crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
    for x, y, w, tilt, flip in spots:
        c = im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im; c = c.resize((w, round(c.height * w / c.width)), Image.LANCZOS).rotate(-tilt if flip else tilt, Image.BICUBIC, expand=True)
        b = Image.new('RGBA', (a.shape[1], a.shape[0])); b.paste(c, (x - c.width // 2, y - c.height)); b = np.asarray(b, float) / 255; b[y - 6:] = 0
        k = a[..., 3:]; al = k + b[..., 3:] * (1 - k); a = np.dstack([(a[..., :3] * k + b[..., :3] * .8 * b[..., 3:] * (1 - k)) / np.maximum(al, 1e-4), al])
    return a

def strip_look(src, flip, stops, keep, haze=None, hang=None, wreck=None):
    a = load(BD + src.split('@')[0] + '.webp')
    if '@' in src: a = np.asarray(Image.fromarray((a * 255).astype('uint8')).resize((2113, H), Image.LANCZOS), float) / 255  # (a near strip's low roots, as a middle one: open country)
    if src.startswith('w6moon-mid'): a = crowns(mend(a), (440, 534), 300); a[:462, :420, 3] = 0  # (its one tall crown; a stray fleck over the first tree)
    if src == 'w6-mid': a = crowns(a)
    a = a[:, ::-1] if flip else a
    if wreck: a = wrecks(a, wreck)
    Y = lum(a); lo, hi = np.percentile(Y[a[..., 3] > .9][::97], [2, 98]); v = np.clip((Y - lo) / (hi - lo), 0, 1)
    c = ramp(v, stops) + (a[..., :3] - Y[..., None]) * keep
    if haze: y = np.arange(a.shape[0])[:, None] / a.shape[0]; c = c + (hx(haze[0]) - c) * haze[1]
    fire = smooth(a[..., 0] - a[..., 2], .25, .45) * smooth(Y, .3, .5) * (hang is not None); c = c * (1 - fire[..., None]) + hx('#ffd27a') * fire[..., None]
    out = np.dstack([np.clip(c, 0, 1), a[..., 3]]); return lanterns(out, hang) if hang else out

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'looks.py')).read())

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n in sys.argv[2:] or LOOKS:
        L = LOOKS[n]; src = L['far']; t = src() if callable(src) else tall(src, L.get('flip', False))
        t = far_look(t, L)
        if t.shape[1] > 2800: t = np.asarray(Image.fromarray((t * 255 + .5).astype('uint8')).resize((2800, t.shape[0]), Image.LANCZOS), float) / 255  # (stageBackdrops' limit, ENG-W6A)
        f, s = split(t); save(f, f'{out}/w6{n}-far.webp'); save(s, f'{out}/w6{n}-sky.webp')
        for part in ('mid', 'near'):
            p = L[part]; save(strip_look(*p), f'{out}/w6{n}-{part}.webp')
        print(n, 'done')
