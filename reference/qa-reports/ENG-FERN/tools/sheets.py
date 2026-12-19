# ENG-FERN: base vs head contact sheets from frondshots.mjs stills (python3 -I sheets.py <shots dir> <out dir> <base label> <head label>)
# Per frond and shape: its five stands, base left, head right, each at half size; and the deck's lower edge under his feet at 1:1 device
# pixels and at 3x nearest (no smoothing), base above head, so a seam or a dotted edge shows as it does on the phone.
import json, sys, os
from PIL import Image, ImageDraw
shots, out, B, H = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
AT = ['start', 'quarter', 'half', 'three-quarters', 'far-end']
def rows(label, orient, dsf):
    p = f'{shots}/{label}-{orient}-dsf{dsf}.json'
    return {(r['id'], r['at']): r for r in json.load(open(p))['rows']} if os.path.exists(p) else {}
for orient in ['sideways', 'upright']:
    for dsf in [2, 3]:
        b, h = rows(B, orient, dsf), rows(H, orient, dsf)
        if not b or not h: continue
        for fid in ['r1', 'r2', 'r2b', 'A', 'r8f']:
            pts = [a for a in AT if (fid, a) in b and (fid, a) in h]
            if not pts: continue
            ims = [(Image.open(b[(fid, a)]['still']).convert('RGB'), Image.open(h[(fid, a)]['still']).convert('RGB')) for a in pts]
            W, Hh = ims[0][0].size
            s = 0.5 if dsf == 2 else 1 / 3
            w2, h2 = int(W * s), int(Hh * s)
            sheet = Image.new('RGB', (w2 * 2 + 10, (h2 + 22) * len(pts) + 26), 'white')
            d = ImageDraw.Draw(sheet)
            d.text((6, 6), f'4-3 frond {fid}, {orient}, device scale {dsf} (shown at {s:.2f}): LEFT base {B}, RIGHT head {H}; PLACED, NOT PLAYED', fill='black')
            for i, (a, (bi, hi)) in enumerate(zip(pts, ims)):
                y = 26 + i * (h2 + 22)
                d.text((6, y + 4), f"{a}: x{b[(fid, a)]['x']}  drawImage/frame base {b[(fid, a)]['drawImageMax']}  head {h[(fid, a)]['drawImageMax']}", fill='black')
                sheet.paste(bi.resize((w2, h2), Image.LANCZOS), (0, y + 20))
                sheet.paste(hi.resize((w2, h2), Image.LANCZOS), (w2 + 10, y + 20))
            sheet.save(f'{out}/sheet-{fid}-{orient}-dsf{dsf}.jpg', quality=88)
            # (the deck's lower edge at the half stand: the bridge's own span on screen, from his feet down 90 device px)
            a = 'half' if 'half' in pts else pts[0]
            bi, hi = ims[pts.index(a)]
            r = b[(fid, a)]
            # (device px per world px, read off the stills: his feet sit at (x - camera x) * K, (y - camera y) * K)
            K = (1.44 if orient == 'sideways' else 1.78) * dsf / 2
            fx, fy = (r['player']['x'] - r['player']['cx']) * K, (r['player']['y'] - r['player']['cy']) * K
            x0 = max(0, int(fx - 420 * dsf / 2)); x1 = min(W, int(fx + 420 * dsf / 2)); y0 = max(0, int(fy - 15 * dsf)); y1 = min(Hh, int(fy + 45 * dsf))
            cb, ch = bi.crop((x0, y0, x1, y1)), hi.crop((x0, y0, x1, y1))
            cw, chh = cb.size
            one = Image.new('RGB', (cw, chh * 2 + 50), 'white'); d = ImageDraw.Draw(one)
            d.text((4, 4), f'{fid} {orient} dsf{dsf}, the deck lower edge at 1:1 device px: base {B} above, head {H} below', fill='black')
            one.paste(cb, (0, 20)); one.paste(ch, (0, 35 + chh)); one.save(f'{out}/edge-1to1-{fid}-{orient}-dsf{dsf}.png')
            # (3x nearest, the middle 260 device px of it)
            m0 = (cw - 260) // 2
            zb, zh = cb.crop((m0, 0, m0 + 260, chh)).resize((780, chh * 3), Image.NEAREST), ch.crop((m0, 0, m0 + 260, chh)).resize((780, chh * 3), Image.NEAREST)
            z3 = Image.new('RGB', (780, chh * 6 + 50), 'white'); d = ImageDraw.Draw(z3)
            d.text((4, 4), f'{fid} {orient} dsf{dsf}, the deck lower edge, 3x nearest: base {B} above, head {H} below', fill='black')
            z3.paste(zb, (0, 20)); z3.paste(zh, (0, 35 + chh * 3)); z3.save(f'{out}/edge-3x-{fid}-{orient}-dsf{dsf}.png')
print('done')
