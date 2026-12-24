"""Where one World 5 forest may begin in front of another (ENG-LIGHT, 2026-12-22): a level's light passes from one painted set to the next
by his x, and the middle and near strips change at a PLACE (src/game/w5LightRow.ts, scenery.ts). The new strip begins at `from`, its emptiest
column, and the old one ends behind `cover`, the new strip's tallest solid column (a big trunk; a mound of the near strip), so neither
end is ever seen. (A near strip has no trunk to hide a tall clump of the old one: the old near strip carries on behind the new one's moss to its
own `low` stretch, from..to, and ends there.) All are shares of the strip's width; `from` is the nearest empty column to the left of `cover` (it may wrap).

    python3 tools/art/w5/seams.py      writes src/game/w5SeamData.ts (run again when a set is added or repainted)"""
import re
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
DIR = ROOT / 'src/assets/backdrops'
BOUGHS = {'w5gold2'}  # its trees fork into boughs where the others run straight: a fold would double them (no mood of the light row uses it)
# (the row each set's painted trunks stand on: trunksup.py SETS, for the sets whose picture is in the folder)
RISE = {m[1]: float(m[2]) for m in re.finditer(r"'(w5\w+)': dict\(join=([\d.]+)", (Path(__file__).parent / 'trunksup.py').read_text()) if (DIR / f'{m[1]}-midup.webp').exists()}
N = 400  # columns measured across a strip
out = []
for far in sorted(q for q in DIR.glob('w5*-far.webp') if (DIR / q.name.replace('-far', '-mid')).exists()):
    stem = far.name[:-len('-far.webp')]
    row = []
    for part in ('mid', 'near'):
        a = np.asarray(Image.open(DIR / f'{stem}-{part}.webp').convert('RGBA').resize((N, 200), Image.BOX))[..., 3] / 255.0
        ink = a.mean(0)
        # (solid from how high down to the strip's foot, over a band 3% of the width: what can hide a cut behind it)
        solid = a > 0.97
        height = np.zeros(N)
        for x in range(N):
            band = solid[:, [(x + d) % N for d in range(-6, 7)]].all(1)[:170]
            gaps = np.flatnonzero(~band)
            height[x] = 169 - (gaps[-1] if len(gaps) else -1)
        best = height.max()
        cover = int(np.flatnonzero(height >= best - 1).mean()) if np.ptp(np.flatnonzero(height >= best - 1)) < 20 else int(height.argmax())
        soft = np.array([ink[[(x + d) % N for d in range(-5, 6)]].mean() for x in range(N)])
        back = [(cover - d) % N for d in range(14, int(N * 0.36))]
        low = min(soft[b] for b in back)
        start = next(b for b in back if soft[b] <= low + 0.01)
        # (the longest stretch with nothing over the strip's own low ground: how high each column's ink reaches)
        low_run = ''
        if part == 'mid':
            # (UPRIGHT the strip ends below the top of the view, its trunks fading out in mid-air: the engine carries them on up by their own
            # bark, folded to and fro between the two rows `up` (shares of the strip's height), each where the trunks run straight, so a fold
            # makes no kink. Unset: a set whose trees end in painted crowns, or has no trunks)
            rgba = np.asarray(Image.open(DIR / f'{stem}-{part}.webp').convert('RGBA')).astype(float)
            f = rgba[..., 3] / 255.0
            FH = f.shape[0]
            trunk = (f[FH // 3:int(FH * 0.75)] > 0.97).mean(0) > 0.95
            if trunk.sum() > f.shape[1] * 0.1 and stem not in BOUGHS:
                # (and no fold through a bloom: a petal is far brighter than the bark at its row)
                lum = rgba[..., :3] @ [0.3, 0.6, 0.1]
                bark = np.median(lum[:, trunk], axis=1)[:, None]
                petal = ((lum > bark + 45) & (f > 0.9)).sum(1)
                petal = np.convolve(petal, np.ones(25) / 25, 'same')
                full = int(np.argmax(f[:, trunk].mean(1) > 0.97))
                on = f > 0.5
                kink = {y: (on[y] ^ on[y + 14]).sum() + (on[y] ^ on[y + 28]).sum() for y in range(full + 12, int(FH * 0.42))}
                # (NEED: the rows wanted over the first fold on the tallest phone; a second fold only where they run past the lower row, which
                #  stays above the roots and ferns)
                NEED, FOOT = 620, int(FH * 0.64)
                kink.update({y: (on[y] ^ on[y - 14]).sum() + (on[y] ^ on[y - 28]).sum() for y in range(int(FH * 0.42), FOOT)})
                kink = {y: v + petal[y] for y, v in kink.items()}
                best2 = min(((kink[f0] + (kink[g0] if g0 < 2 * f0 + NEED else 0) - 0.12 * (g0 - f0), f0, g0) for f0 in range(full + 12, int(FH * 0.42), 3) for g0 in range(f0 + 260, FOOT, 3)))
                _, f0, g0 = best2
                low_run = f', up: [{f0 / FH:.4f}, {g0 / FH:.4f}]' + (f', rise: {RISE[stem]:.4f}' if stem in RISE else '')
                print('   up', f0, g0, 'kinks', int(kink[f0]), int(kink[g0]))
        if part == 'near':
            tall = np.array([(a[:, x] > 0.5).sum() for x in range(N)])
            ok = tall <= np.percentile(tall, 40) + 10
            runs, x = [], 0
            while x < N:
                if ok[x]:
                    e = x
                    while e < N and ok[e]: e += 1
                    runs.append((e - x, x, e - 1)); x = e
                else: x += 1
            _, r0, r1 = max(runs)
            low_run = f', low: [{r0 / N:.4f}, {r1 / N:.4f}]'
            print('   low', r0 / N, r1 / N)
        row.append(f"{part}: {{ from: {start / N:.4f}, cover: {cover / N:.4f}{low_run} }}")
        print(stem, part, 'from', start / N, 'cover', cover / N, 'solid', round(best / 170, 2), 'ink at from', round(float(soft[start]), 2))
    out.append(f"  {stem}: {{ {', '.join(row)} }},")
# (a climb's sets stand in another's trees: paintedBackdrops.ts TREES_OF)
for stem, trees in (('w5high1', 'w5twi1'), ('w5high2', 'w5night'), ('w5tea', 'w5dusk2')):
    out += [q.replace(f'  {trees}:', f'  {stem}:') for q in out if q.startswith(f'  {trees}:')]
(ROOT / 'src/game/w5SeamData.ts').write_text(
    '// generated by tools/art/w5/seams.py: where each World 5 forest may begin in front of another (shares of the strip\'s width). Do not edit.\n'
    'export interface StripSeam { from: number; cover: number; low?: [number, number]; up?: [number, number]; rise?: number }\n'
    'export const W5_SEAMS: Record<string, { mid: StripSeam; near: StripSeam }> = {\n' + '\n'.join(out) + '\n};\n')
