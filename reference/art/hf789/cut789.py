"""Cut the picked takes of spec-789a to the lanes' sizes (the lead, 12-17). In the sandbox:
  python cut789.py <out dir> <jobs.json> <cut dir>
jobs.json = {"jobs": [ {...}, ... ]}; each job names its output (relative to <cut dir>) and one op:
  preview  {"src": [names], "w": 832}               -> a half-size jpg of each take with a 100-px grid, for picking crop boxes
  band     {"src", "box": [x0,y0,x1,y1], "size": [W,H], "wrap": "", "h", "v" or "hv", "ov": frac, "keybg": [r,g,b], "tile": n}
           -> an opaque texture strip: cropped, resized, made seamless by cross-fading its own ends
  sprite   {"src", "box" (crop first), "size": [W,H] or null, "scale": f or null, "fitw": W, "anchor": "bottom"|"center", "lo", "hi"}
           -> the background keyed out (the flat colour read from the border), colour unmixed from it, trimmed; then either
              scaled by 'scale' (a common factor for a set) or fitted inside size, and placed on a size canvas at the anchor
  lip      {"src", "h": 92, "mid": 480, "cap": 48}   -> a keyed slab scaled to height h: a seamless middle segment and two end caps
  strip    {"src", "box", "size", "ov", "fade": px}  -> a keyed silhouette band made seamless left-right; its bottom 'fade' rows
              ramp to opaque so it sits on the rock strip
  sheet    {"src": [names], "cell": [W,H], "contact": [x,y], "scale": f} -> sprite cells side by side, each bottom-centre on contact
Any keyed job may add "despill": k (0-1): a magenta cast (min(r,b) above g) taken out of the colour.
Then: check.jpg (every output over a checkerboard) and a .b64 of every output (brought back by cat)."""
import base64, glob, json, os, sys
import numpy as np
from PIL import Image, ImageDraw

OUT, JOBS, CUT = sys.argv[1], json.load(open(sys.argv[2]))['jobs'], sys.argv[3]
os.makedirs(CUT, exist_ok=True)


def load(name):
    return Image.open(os.path.join(OUT, name + '.png')).convert('RGB')


def key(im, lo=38, hi=110, bg=None):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    b = np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)])
    bg = np.array(bg, np.float32) if bg is not None else np.median(b, axis=0)
    d = np.sqrt(((a - bg) ** 2).sum(-1))
    al = np.clip((d - lo) / (hi - lo), 0, 1)
    if FILL:  # a character on a plain grey: light fur, cream and bandages enclosed by the outline stay solid; only the outside and true holes are keyed
        from scipy import ndimage
        lab, n = ndimage.label(d < hi)
        if n:
            edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]).tolist())) - {0}
            med = np.asarray(ndimage.median(d, lab, index=np.arange(1, n + 1)))
            solid = np.zeros(n + 1, bool)
            solid[1:] = med >= lo / 2
            for e in edge: solid[e] = False
            al = np.where(solid[lab], 1.0, al)
    m = al[..., None]
    c = np.where(m > 0.04, (a - (1 - m) * bg) / np.maximum(m, 0.04), a)
    if DESPILL:
        sp = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1], 0, None) * DESPILL
        c[..., 0] -= sp; c[..., 2] -= sp
    rgba = np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA'), bg


def trim(im, thr=24, minrun=3):
    al = np.asarray(im)[..., 3]
    rows = np.where((al > thr).sum(1) >= minrun)[0]
    cols = np.where((al > thr).sum(0) >= minrun)[0]
    return im.crop((int(cols[0]), int(rows[0]), int(cols[-1]) + 1, int(rows[-1]) + 1))


def wrap(a, axis, ov):
    n = a.shape[axis]
    k = max(2, int(n * ov))
    t = np.linspace(0, 1, k)
    shp = [1] * a.ndim
    shp[axis] = k
    t = t.reshape(shp)
    head = np.take(a, range(0, k), axis=axis)
    tail = np.take(a, range(n - k, n), axis=axis)
    body = np.take(a, range(0, n - k), axis=axis).copy()
    idx = [slice(None)] * a.ndim
    idx[axis] = slice(0, k)
    body[tuple(idx)] = head * t + tail * (1 - t)
    return body


def seamless(im, how, ov, size):
    a = np.asarray(im).astype(np.float32)
    if 'h' in how: a = wrap(a, 1, ov)
    if 'v' in how: a = wrap(a, 0, ov)
    mode = 'RGBA' if a.shape[2] == 4 else 'RGB'
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), mode).resize(tuple(size), Image.LANCZOS)


def tile(im, n, size):
    if n == 1: return im.resize(tuple(size), Image.LANCZOS) if im.size != tuple(size) else im
    out = Image.new(im.mode, tuple(size))
    w = size[0] // n
    for i in range(n): out.paste(im.resize((w if i < n - 1 else size[0] - w * (n - 1), size[1]), Image.LANCZOS), (i * w, 0))
    return out


def place(sp, size, anchor):
    cv = Image.new('RGBA', tuple(size), (0, 0, 0, 0))
    x = (size[0] - sp.width) // 2
    y = size[1] - sp.height if anchor == 'bottom' else (size[1] - sp.height) // 2
    cv.alpha_composite(sp, (x, y))
    return cv


def save(im, rel):
    p = os.path.join(CUT, rel)
    os.makedirs(os.path.dirname(p) or '.', exist_ok=True)
    if p.endswith('.jpg'): im.convert('RGB').save(p, quality=72)
    else: im.save(p, 'WEBP', quality=88, method=6)
    print('WROTE', rel, im.size, os.path.getsize(p), flush=True)


done = []
DESPILL = 0
FILL = 0
for j in JOBS:
    op, rel = j['op'], j.get('out')
    DESPILL = j.get('despill', 0)
    FILL = j.get('fill', 0)
    if op == 'preview':
        for n in j['src']:
            im = load(n)
            s = j.get('w', 832) / im.width
            pv = im.resize((round(im.width * s), round(im.height * s)))
            d = ImageDraw.Draw(pv)
            for x in range(0, im.width, 100):
                d.line([(x * s, 0), (x * s, pv.height)], fill=(255, 255, 0) if x % 500 == 0 else (90, 90, 0))
                if x % 200 == 0: d.text((x * s + 2, 2), str(x), fill=(255, 255, 0))
            for y in range(0, im.height, 100):
                d.line([(0, y * s), (pv.width, y * s)], fill=(255, 255, 0) if y % 500 == 0 else (90, 90, 0))
                if y % 200 == 0: d.text((2, y * s + 2), str(y), fill=(255, 255, 0))
            save(pv, 'preview/' + n + '.jpg')
        continue
    src = load(j['src']) if isinstance(j.get('src'), str) else None
    if op == 'band':
        b = key(src, j.get('lo', 38), j.get('hi', 110), j['keybg'])[0] if j.get('keybg') else src
        n = j.get('tile', 1)
        im = seamless(b.crop(tuple(j['box'])), j.get('wrap', ''), j.get('ov', 0.12), (j['size'][0] // n, j['size'][1]))
        im = tile(im, n, j['size'])
    elif op == 'sprite':
        if j.get('box'): src = src.crop(tuple(j['box']))
        sp = trim(key(src, j.get('lo', 38), j.get('hi', 110))[0])
        if j.get('fitw'):
            sp = sp.resize((j['fitw'], max(1, round(sp.height * j['fitw'] / sp.width))), Image.LANCZOS)
        if j.get('scale'):
            sp = sp.resize((max(1, round(sp.width * j['scale'])), max(1, round(sp.height * j['scale']))), Image.LANCZOS)
        if j.get('size'):
            W, H = j['size']
            if sp.width > W or sp.height > H or not j.get('scale'):
                f = min(W / sp.width, H / sp.height)
                sp = sp.resize((max(1, round(sp.width * f)), max(1, round(sp.height * f))), Image.LANCZOS)
            im = place(sp, (W, H), j.get('anchor', 'bottom'))
        else:
            im = sp
    elif op == 'lip':
        sp = trim(key(src, j.get('lo', 38), j.get('hi', 110))[0])
        f = j['h'] / sp.height
        sp = sp.resize((round(sp.width * f), j['h']), Image.LANCZOS)
        cap, mid = j['cap'], j['mid']
        save(sp.crop((0, 0, cap, j['h'])), rel.replace('.webp', '-capL.webp'))
        save(sp.crop((sp.width - cap, 0, sp.width, j['h'])), rel.replace('.webp', '-capR.webp'))
        c = sp.width // 2
        span = min(sp.width - 2 * cap - 8, round(mid * 1.15))
        body = sp.crop((c - span // 2, 0, c - span // 2 + span, j['h']))
        im = seamless(body, 'h', j.get('ov', 0.12), (mid, j['h']))
        rel = rel.replace('.webp', '-mid.webp')
    elif op == 'strip':
        k = key(src, j.get('lo', 38), j.get('hi', 110))[0].crop(tuple(j['box']))
        n = j.get('tile', 1)
        im = tile(seamless(k, 'h', j.get('ov', 0.15), (j['size'][0] // n, j['size'][1])), n, j['size'])
        a = np.asarray(im).copy()
        fd = j.get('fade', 0)
        if fd:
            r = np.linspace(0, 1, fd)[:, None]
            a[-fd:, :, 3] = np.maximum(a[-fd:, :, 3], (r * 255)).astype(np.uint8)
        im = Image.fromarray(a, 'RGBA')
    elif op == 'sheet':
        W, H = j['cell']
        cx, cy = j['contact']
        im = Image.new('RGBA', (W * len(j['src']), H), (0, 0, 0, 0))
        for i, n in enumerate(j['src']):
            sp = trim(key(load(n), j.get('lo', 38), j.get('hi', 110))[0])
            f = j['scale']
            f = min(f, (cy - 2) / sp.height, (W - 4) / sp.width)
            sp = sp.resize((round(sp.width * f), round(sp.height * f)), Image.LANCZOS)
            print('CELL', n, 'scale', round(f, 4), sp.size, flush=True)
            im.alpha_composite(sp, (i * W + cx - sp.width // 2, cy - sp.height))
    else:
        raise SystemExit('unknown op ' + op)
    save(im, rel)
    done.append(rel)

# check sheet: every output over a checkerboard, scaled to 300 px high at most
tiles = []
for rel in sorted(set(glob.glob(os.path.join(CUT, '**/*.webp'), recursive=True))):
    im = Image.open(rel).convert('RGBA')
    s = min(1.0, 300 / im.height, 900 / im.width)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))))
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255))
    d = ImageDraw.Draw(bg)
    for y in range(0, im.height, 16):
        for x in range(0, im.width, 16):
            if (x // 16 + y // 16) % 2: d.rectangle([x, y, x + 15, y + 15], fill=(200, 200, 200, 255))
    bg.alpha_composite(im)
    tiles.append((os.path.relpath(rel, CUT), bg))
if tiles:
    Wt = 920
    rows, x, y, rh = [], 0, 0, 0
    for name, t in tiles:
        if x + t.width > Wt: x, y, rh = 0, y + rh + 18, 0
        rows.append((name, t, x, y)); x += t.width + 10; rh = max(rh, t.height)
    S = Image.new('RGB', (Wt, y + rh + 20), (40, 40, 40))
    d = ImageDraw.Draw(S)
    for name, t, x, y in rows:
        S.paste(t.convert('RGB'), (x, y + 16)); d.text((x + 2, y + 2), name, fill=(255, 255, 0))
    S.save(os.path.join(CUT, 'check.jpg'), quality=70)
    print('CHECK', S.size, flush=True)
for p in glob.glob(os.path.join(CUT, '**/*.*'), recursive=True):
    if p.endswith(('.webp', '.jpg')):
        open(p + '.b64', 'w').write(base64.b64encode(open(p, 'rb').read()).decode())
print('CUT_DONE', len(done), flush=True)
