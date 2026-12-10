"""3-6's painted pieces (12-10; from cut35.py, plus "bg": a backdrop, not keyed): cut the picked takes INSIDE the HF sandbox (beside keyer.py), size them to ship, pack one tar.

    python cut35.py <picks.json> <takes dir> <out dir>

picks.json: {"<piece>": {"take": "<take stem>", "h": <ship height px>, "tile": true? (a horizontal strip: ends cross-faded so it
tiles left to right), "all": true? (keep every keyed piece, not only the largest: brambles, leaves), "mesh": true? (thin stems: no hole filling, the background read from the top and bottom rows), "box"?: [x0, y0, x1, y1] fractions of the take to
cut from first (a roof stub at the top)}}.
Keyed on the take's flat grey (keyer.py keyed); colour under clear pixels zeroed; lossless WebP. Writes <out>/<piece>.webp,
<out>/sizes.json, <out>/cut-sheet.jpg (each piece on dusk purple), <out>.tar.
"""
import json, runpy, sys, tarfile
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
keyed = runpy.run_path(str(HERE / 'keyer.py'))['keyed']


def keyed_mesh(path, lo=14, span=26):
    """a mesh of thin stems (brambles, scattered leaves): alpha from the distance to the grey alone; no hole filling (it would fill
    the gaps between stems with grey), cropped to its box"""
    im = np.asarray(Image.open(path).convert('RGB'), np.float32)
    bg = np.median(np.concatenate([im[:4], im[-4:]], 0), 0)[None, :, :]
    a = np.clip((np.sqrt(((im - bg) ** 2).sum(-1)) - lo) / span, 0, 1)
    out = Image.fromarray(np.dstack([im, a * 255]).astype(np.uint8))
    return out.crop(out.getbbox())


def tile_x(im, frac=0.14):
    a = np.asarray(im.convert('RGBA'), np.float32)
    w = a.shape[1]
    o = max(8, int(w * frac))
    L, R = a[:, :o], a[:, w - o:]
    t = np.linspace(0, 1, o, dtype=np.float32)[None, :, None]
    blend = R * (1 - t) + L * t
    out = np.concatenate([blend, a[:, o:w - o]], 1)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def main(picks_path, takes, outdir):
    picks = json.loads(Path(picks_path).read_text())
    od = Path(outdir); od.mkdir(parents=True, exist_ok=True)
    sizes, tiles = {}, []
    for name, p in picks.items():
        src = Path(takes) / f"{p['take']}.png"
        if p.get('box'):
            t = Image.open(src); W, H = t.size; x0, y0, x1, y1 = p['box']
            src = Path(outdir) / f"_box_{name}.png"
            t.crop((round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H))).save(src)
        if p.get('bg'):
            im = Image.open(src).convert('RGBA')
        else:
            im = keyed_mesh(str(src)) if p.get('mesh') else keyed(str(src), keep_all=bool(p.get('all')), min_px=1500)
        if p.get('tile'):
            im = tile_x(im)
        h = int(p['h']); w = max(1, round(im.width * h / im.height))
        if h < im.height:
            im = im.resize((w, h), Image.LANCZOS)
        a = np.asarray(im).copy(); a[a[..., 3] == 0, :3] = 0
        im = Image.fromarray(a)
        if p.get('bg'):
            im.convert('RGB').save(od / f'{name}.webp', quality=86, method=6)  # a backdrop: opaque, lossy keeps it small
        else:
            im.save(od / f'{name}.webp', lossless=True, method=6)
        sizes[name] = {'w': im.width, 'h': im.height, 'take': p['take'], 'kb': round((od / f'{name}.webp').stat().st_size / 1024, 1)}
        tiles.append((name, im))
    (od / 'sizes.json').write_text(json.dumps(sizes, indent=1))
    th = 260
    row = [(n, i.resize((max(1, round(i.width * th / i.height)), th), Image.LANCZOS)) for n, i in tiles]
    W = sum(i.width + 12 for _, i in row)
    S = Image.new('RGB', (W, th + 18), (60, 30, 70)); d = ImageDraw.Draw(S); x = 0
    for n, i in row:
        bg = Image.new('RGBA', i.size, (60, 30, 70, 255)); bg.alpha_composite(i)
        S.paste(bg.convert('RGB'), (x, 18)); d.text((x + 2, 2), n, fill=(255, 255, 0)); x += i.width + 12
    S.save(od / 'cut-sheet.jpg', quality=85)
    with tarfile.open(f'{od}.tar', 'w') as tf:
        for f in sorted(od.iterdir()):
            if not f.name.startswith('_box_'):
                tf.add(f, arcname=f.name)
    print(json.dumps(sizes))


if __name__ == '__main__':
    main(*sys.argv[1:4])
