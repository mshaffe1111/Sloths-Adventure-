#!/usr/bin/env python3
"""ART-W6: pieces World 6 needs, cut from what we own: no paint, $0. python3 free.py <caiman rgb 4x> <caiman alpha 4x> [kit 4x]   (repo root)
Writes reference/art/w6/free/*.webp, each about 3 px to a game px. Sources: our caiman atlas (enlarged by up4x.py), our own atlases."""
import sys, os, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from relight import tall, lum, smooth, ramp, hx, load
O = 'reference/art/w6/free/'; os.makedirs(O, exist_ok=True); A = 'src/assets/'
def out(a, n, h=None):
    im = a if isinstance(a, Image.Image) else Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8')); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
    if h: im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    im.save(O + n + '.webp', quality=90, method=5); print(n, im.size)
def grade(a, stops):
    Y = lum(a); v = np.clip((Y - np.percentile(Y[a[..., 3] > .8], 2)) / np.ptp(np.percentile(Y[a[..., 3] > .8], [2, 98])), 0, 1); return np.dstack([ramp(v, stops), a[..., 3]])
crgb, ca = (Image.open(p) for p in sys.argv[1:3])
# the caiman asleep, whole, from our own atlas
c = crgb.convert('RGB'); c.putalpha(ca.convert('L')); f = c.crop((0, 1520, 916, 1916)); f = f.crop(f.getchannel('A').point(lambda v: 255 if v > 90 else 0).getbbox()); out(f, 'caiman-calm', 282)
# the pale claw root: our long log, its bark bleached, its moss gone, worn by claws
a = load(A + 'w2-1115/w2-loglong.webp'); h, w = a.shape[:2]; a[..., 3] *= (np.arange(h)[:, None] > h * .155) * 1.0
r = grade(a, [(0, '#3a2a1c'), (.25, '#8f7450'), (.6, '#cfb688'), (1, '#f6e8c4')]); im = Image.fromarray((r * 255).astype('uint8')); d = ImageDraw.Draw(im); rnd = np.random.RandomState(6); k = h / 45
for x in np.arange(w * .07, w * .95, w * .085):
    x += rnd.uniform(-.02, .02) * w; y = h * rnd.choice([.30, .62])
    for i in range(3): x1 = x + i * 5.2 * k; d.line((x1, y, x1 - 2 * k, y + 10 * k), fill=(110, 80, 50, 255), width=max(2, round(1.5 * k))); d.line((x1 + 1.3 * k, y, x1 - .7 * k, y + 10 * k), fill=(255, 246, 220, 255), width=max(1, round(.7 * k)))
im.putalpha(Image.fromarray((r[..., 3] * 255).astype('uint8'))); out(im, 'claw-root', 114)
# his three faces for the basket: his own story heads, cut round under the chin
H = json.loads('{"look":[770,634],"glee":[192,834],"squeeze":[576,834]}'); at = Image.open(A + 'hero/hero-story.webp').convert('RGBA')
for n, (x, y) in H.items():
    q = np.asarray(at.crop((x, y, x + 188, y + 188)), float) / 255; yy, xx = np.mgrid[0:188, 0:188]; q = q.copy(); q[..., 3] *= 1 - smooth(np.hypot((xx - 94) / 88, (yy - 78) / 82), .96, 1.02); out(q, 'basket-pokey-' + n)
# the roof's vine: our pale liana's rope, joined to itself, its own loop as the curled foot
v = Image.open(A + 'kits/w6.webp').convert('RGBA').crop((0, 0, 195, 700)); v = v.crop(v.getbbox()); v = v.crop((0, 0, min(195, v.width), v.height)); g = np.asarray(v, float) / 255; out(grade(g, [(0, '#4b3c2a'), (.4, '#a58e68'), (1, '#f4e7c6')]), 'roof-vine')
# the black root gate of 6-1: our own root gate, ink dark with noon on its edges, its foot gone, hanging
g = load(A + 'props/gates/w6.webp')[:, :498]; h = g.shape[0]; g = g[:int(h * .835)].copy(); b = grade(g, [(0, '#05070a'), (.5, '#141c1a'), (.85, '#2c3a33'), (1, '#6d7f6c')]); out(b, 'black-gate')
# the far tall stilts of 6-8: our own middle tree (w6-mid), whole, stood close and drawn up on its roots, in noon's far colours, melting at the foot
a = np.roll(load(A + 'backdrops/w6-mid.webp'), 420, 1)[300:1090, 60:1470]; a = a.copy(); g = grade(a, [(0, '#4f8688'), (.5, '#78ada6'), (1, '#b4dacb')]); cv = Image.new('RGBA', (1500, 2500))
for x, y, w, h, fl in [(-60, 700, 900, 1700, False), (620, 560, 880, 1840, True), (150, 0, 1150, 2400, False)]:
    p = Image.fromarray((g * 255).astype('uint8')); c = p.crop((0, 0, p.width, 330)).resize((w, round(330 * w / p.width)), Image.LANCZOS); r = p.crop((0, 330, p.width, 790)).resize((w, h - c.height), Image.LANCZOS)
    q = Image.new('RGBA', (w, h)); q.paste(c, (0, 0)); q.paste(r, (0, c.height)); q = q.transpose(Image.FLIP_LEFT_RIGHT) if fl else q
    b = Image.new('RGBA', cv.size); b.paste(q, (x, y)); cv.alpha_composite(b)
z = np.asarray(cv, float) / 255; z = z.copy(); z[..., 3] *= (1 - smooth(np.arange(2500)[:, None], 2000, 2330)) * smooth(np.minimum(np.arange(1500), np.arange(1500)[::-1]), 60, 330)[None]; out(z, 'far-stilts', 1200)
# 6-8's roots that END (ENG-W6STROKE's ask), from Matt's kit sheet enlarged by up4x.py: nothing cut across
if len(sys.argv) > 3:
    kit = Image.open(sys.argv[3]).convert('RGB')
    def unpink(im):
        a = np.asarray(im, float) / 255; p = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; al = np.clip((.40 - p) / .25, 0, 1); q = np.clip(p, 0, None); a = a.copy(); a[..., 0] -= q; a[..., 2] -= q; return np.dstack([np.clip(a, 0, 1), al])
    for n, (c, r) in {'root-shelf': (2, 0), 'root-wedged': (1, 0), 'root-thin-arch': (0, 0), 'root-hanging': (3, 2), 'root-pole': (3, 3)}.items(): out(unpink(kit.crop((c * 1024 + 30, r * 1024 + 30, c * 1024 + 994, r * 1024 + 994))), n)
