"""The General's story pictures, solid again: the gray of his shoulder plate, his chin and the end of his club had been taken for background when they were cut out (10-29), so the
sky shone through them, blue plate and all. The paint is still there under the alpha: inside his outline it is made opaque again, and the few spots with none left take the colour
beside them. Real gaps (between arm and club) stay open. From the repo root: python3 tools/art/storyart/general_solid.py [look.png]"""
import re, sys
import numpy as np
from PIL import Image
from scipy import ndimage as N

src = open('src/game/storyCelData.ts').read()
C = {m[1]: tuple(int(m[i]) for i in range(2, 7)) for m in re.finditer(r"'([\w.]+)': \{ a: (\d+), x: (\d+), y: (\d+), w: (\d+), h: (\d+)", src)}
WHO = [k for k in C if k.startswith('gn.') or k == 'gb.stare']

def solid(im, gap=10**9, bare=False):
    a = np.array(im).astype(float); al = a[..., 3]
    core = al > 200
    shape = N.binary_fill_holes(N.binary_closing(np.pad(core, 12), iterations=6))[12:-12, 12:-12]
    leak = shape & (al <= 235)
    # a real gap is clear all through and wide; a leak has paint left in it, or is small, or lies in the plate (steel all round it)
    lab, n = N.label(shape & (al < 12)); keep = np.zeros(al.shape, bool)
    sat = a[..., :3].max(-1) - a[..., :3].min(-1); steel = core & (sat < 26) & (a[..., :3].mean(-1) > 95)
    for i, sl in enumerate(N.find_objects(lab), 1):
        m = lab == i; size = m.sum()
        if size < 60: continue
        ring = N.binary_dilation(m, iterations=7) & ~m & shape
        paint = (ring & (al >= 12) & (al <= 235)).sum() + (ring & steel).sum()
        if not bare and paint < 0.45 * ring.sum() or size > gap: keep |= N.binary_dilation(m, iterations=2) & (al < 200)
    leak &= ~keep
    # only inside: the soft edge of his outline stays as it is
    leak &= N.binary_erosion(shape & ~keep, iterations=2)
    none = leak & (al < 26); good = (al >= 26) & shape & ~keep
    lum = a[..., :3].mean(-1); good &= lum > 78 # (never from an ink line: it ran into the plate in black blots)
    idx = N.distance_transform_edt(~good, return_distances=False, return_indices=True)
    out = a.copy(); out[..., :3][none] = a[..., :3][idx[0][none], idx[1][none]]
    blur = np.stack([N.gaussian_filter(out[..., c], 3) for c in range(3)], -1); out[..., :3][none] = blur[none]
    if bare: # (the old man without his armour: no gap in him at all; what is left of his beard is too white, it takes the cream of his brow, his buckle its brass)
        top = np.zeros(al.shape, bool); top[: round(al.shape[0] * .6)] = True
        for part, tone in ((leak & top, (206, 186, 158)), (leak & ~top, (176, 146, 96))): l = out[..., :3][part].mean(-1, keepdims=True) / 255; out[..., :3][part] = np.array(tone) * np.clip(.35 + .72 * l, 0, 1.06)
    out[..., 3][leak] = 255
    return Image.fromarray(out.round().clip(0, 255).astype('uint8')), int(leak.sum())

if __name__ == '__main__':
    pages, looks = {}, []
    for k in WHO:
        a, x, y, w, h = C[k]
        if a not in pages: pages[a] = Image.open(f'src/assets/characters/cels-{a}.webp').convert('RGBA')
        # (in the roar the air under his raised club touches the plate: any wide gap there is air)
        old = pages[a].crop((x, y, x + w, y + h)); new, n = solid(old, 500 if k == 'gn.card_roar' else 10**9, k == 'gb.stare'); looks.append((k, n, old, new)); pages[a].paste(new, (x, y))
    print([(k, n) for k, n, _, _ in looks])
    if len(sys.argv) > 1:
        W = 330; s = Image.new('RGB', (W * 6, 13 * 0 + -(-len(looks) // 3) * 270), (200, 60, 200))
        for i, (k, n, o, q) in enumerate(looks):
            for j, im in enumerate((o, q)):
                r = min((W - 6) / im.width, 264 / im.height); im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS); s.paste(im, ((i % 3) * 2 * W + j * W, (i // 3) * 270), im)
        s.save(sys.argv[1])
    else:
        for a, p in pages.items(): p.save(f'src/assets/characters/cels-{a}.webp', quality=95, method=6)
