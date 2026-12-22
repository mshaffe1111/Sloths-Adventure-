"""ART-W5SLEEPY step-1 contact sheets (12-21). python sheets.py <out dir> <spec.json> <backdrop.jpg>
-> sheet-phone.jpg (each take at the size the game draws him: standing Pokey 89 px, beside his real idle frame, on a World 5 backdrop
crop) and sheet-4x.webp (the same layout at 4x, drawn from the full-size takes, not blown up, on a flat tone of the backdrop so the detail reads and the file stays small). Keying here is rough (for judging only):
the grey ground and the blue seat box are cut away. Seated takes sit on a placeholder seat the game's size (74 x 62 world px)."""
import io, json, os, sys, urllib.request
from PIL import Image, ImageDraw
import numpy as np
OUT, SPEC, BD = sys.argv[1], json.load(open(sys.argv[2])), Image.open(sys.argv[3]).convert('RGB')
# optional 4th arg: the takes' size in px (512 for the brought-back webp takes; the paint canvas is 1024)
TS = int(sys.argv[4]) if len(sys.argv) > 4 else 1024
EXT = '.png' if TS == 1024 else '.webp'
GH = 'https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/'
HERO = Image.open(io.BytesIO(urllib.request.urlopen(GH + 'c5c433d56f36ddcdee1966c2099bbcf21e76e4c4/src/assets/hero/hero-standard.webp').read())).convert('RGBA')
IDLE = HERO.crop((674, 478, 801, 687))
WPX = 89.1 / 200  # world px per atlas px (heroSprite: standing 200 atlas px drawn 89.1)


def key(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.int32)
    bg = np.median(np.concatenate([a[:8, :8].reshape(-1, 3), a[:8, -8:].reshape(-1, 3), a[-8:, :8].reshape(-1, 3), a[-8:, -8:].reshape(-1, 3)]), 0)
    d = np.sqrt(((a - bg) ** 2).sum(2))
    al = np.clip((d - 16) / 22, 0, 1)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    blue = (b > r + 50) & (b > g + 25)
    rows = np.where(blue.sum(1) > 40 * TS // 1024)[0]
    seat = int(rows.min()) if len(rows) else None
    al[blue] = 0
    out = np.dstack([a, (al * 255).astype(np.int32)]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA'), seat


def build(Z, name):
    CW, CH, FL = 112 * Z, 172 * Z, 162 * Z  # cell, floor line
    LH = 14 * Z if Z > 1 else 12
    items = SPEC['items']
    S = Image.new('RGB', (4 * CW + 3 * Z, len(items) * (CH + LH)), (30, 30, 30))
    bd = BD
    d = ImageDraw.Draw(S)
    for ri, it in enumerate(items):
        crop = it['crop']; cw, ch = crop[2] - crop[0], crop[3] - crop[1]
        sc = min(it['w'] * (1 - 2 * it['margin']) / cw, it['h'] * (1 - 2 * it['margin']) / ch)  # canvas px per atlas px
        K = WPX / sc * Z * 1024 / TS
        seated = it.get('seated') or 'box' in it['prompt']
        airborne = it['name'].startswith('pop')
        for ci in range(4):
            x0, y0 = ci * (CW + Z), ri * (CH + LH) + LH
            ox = ((ri * 4 + ci) * 97 * Z) % (bd.width - CW)
            cell = bd.crop((ox, 178, ox + CW, 178 + CH)).convert('RGBA') if Z == 1 else Image.new('RGBA', (CW, CH), (214, 196, 184, 255))
            if ci == 0:
                im = IDLE.resize((round(IDLE.width * WPX * Z), round(IDLE.height * WPX * Z)), Image.LANCZOS)
                cell.alpha_composite(im, ((CW - im.width) // 2, FL - round(205 * WPX * Z)))
                label = 'real idle'
            elif ci - 1 >= len(it['takes']):
                label = ''
            else:
                tk = it['takes'][ci - 1]; p = os.path.join(OUT, f"{it['name']}-s{tk['seed']}{EXT}")
                label = f"{it['name']} s{tk['seed']} L{tk['lora']}"
                if not os.path.exists(p):
                    label += ' MISSING'
                else:
                    im, seat = key(p)
                    bb = im.getbbox()
                    big = im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS)
                    bx = CW // 2 - round((bb[0] + bb[2]) / 2 * K)
                    if seated:
                        st = FL - 62 * Z
                        ImageDraw.Draw(cell).rounded_rectangle((CW // 2 - 37 * Z, st, CW // 2 + 37 * Z, FL), radius=6 * Z, fill=(150, 100, 120, 255))
                        if seat is not None:  # a painted blue box: his seat is its top
                            cell.alpha_composite(big, (bx, st - round(seat * K)))
                        else:  # no box (step 1B): his feet dangle ~24 world px below the seat top (an estimate, for judging only)
                            cell.alpha_composite(big, (bx, st + 24 * Z - round(bb[3] * K)))
                    elif airborne:  # no box: his feet just above the seat top
                        st = FL - 62 * Z
                        ImageDraw.Draw(cell).rounded_rectangle((CW // 2 - 37 * Z, st, CW // 2 + 37 * Z, FL), radius=6 * Z, fill=(150, 100, 120, 255))
                        cell.alpha_composite(big, (bx, st - 4 * Z - round(bb[3] * K)))
                    else:
                        cell.alpha_composite(big, (bx, FL - round(bb[3] * K)))
            S.paste(cell.convert('RGB'), (x0, y0))
            d.text((x0 + 2, y0 - LH + 1), label, fill=(255, 255, 0))
    return S


build(1, 'phone').save(os.path.join(OUT, 'sheet-phone.jpg'), quality=78)
build(4, '4x').save(os.path.join(OUT, 'sheet-4x.webp'), quality=62)
for f in ('sheet-phone.jpg', 'sheet-4x.webp'):
    print(f, os.path.getsize(os.path.join(OUT, f)))
