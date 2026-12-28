"""where World 9's flower strips (ground/w9.webp) have nothing standing over the ground line: a strip that ends in the open ends its flowers there and cuts none in two (ART-W6, 12-28).
   python3 lipgaps.py <repo> <frames.json: GROUND_FRAMES[9]'s lip and lips>   -> LIP_GAPS for src/game/groundPaint.ts, world px along the strip's 700"""
import sys, json, numpy as np; from PIL import Image
repo, fr = sys.argv[1:3]; F = json.load(open(fr)); im = np.asarray(Image.open(repo + '/src/assets/ground/w9.webp').convert('RGBA')); W = 700
for l in F.get('lips') or [F['lip']]:
    k = W / l['w']; surf = (F['lip'].get('surf') or l['surf']) * l['h']; a = im[l['y']:l['y'] + l['h'], l['x']:l['x'] + l['w'], 3]; stands = (a[:max(1, int(surf - 9 / k))] > 40).any(0); x = np.arange(l['w']) * k; gaps = []; s = None
    for i, q in enumerate(np.r_[stands, True]):
        if not q and s is None: s = i
        if q and s is not None:
            if (i - s) * k >= 3: gaps.append((round(s * k + 1), round(i * k - 1)))
            s = None
    print(json.dumps(gaps), 'of 700:', sum(b - a for a, b in gaps))
