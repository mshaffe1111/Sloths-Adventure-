"""THE SAME ON THE ENDING'S PAGES (ART-W6, 12-30; $0): the Drake at his tea in the last scenes stands on the story pages (src/assets/characters/cels-*.webp, 1.1 times the size of drake-*.webp), with the same marks.
python3 reference/art/w9-drake/cels.py   (after story.py; run ONCE on the pages as they were): only the places story.py changed go over, everybody else on the page stays."""
import re
from arm import D, N, R, Image, np
F = {k: tuple(map(int, v)) for k, *v in re.findall(r"'dr\.(\w+)': \{ a: (\d), x: (\d+), y: (\d+), w: (\d+), h: (\d+)", (R / 'src/game/storyCelData.ts').read_text())}
for k, (a, x, y, w, h) in F.items():
    p = R / f'src/assets/characters/cels-{a}.webp'; page = np.asarray(Image.open(p).convert('RGBA')).astype(float).copy(); old, new = (np.asarray(Image.open(q).convert('RGBA').resize((w, h), Image.LANCZOS)).astype(float) for q in (D / f'src/drake-{k}-before.webp', R / f'src/assets/story/drake/drake-{k}.webp'))
    b = page[y:y + h, x:x + w]; m = N.gaussian_filter(N.binary_dilation(np.abs(new - old)[..., :3].max(-1) > 7, iterations=3).astype(float), 1)[..., None]; b[..., :3] = b[..., :3] * (1 - m) + new[..., :3] * m
    was = page.copy(); Image.fromarray(page.round().clip(0, 255).astype('uint8'), 'RGBA').save(p, quality=95, method=6, exact=True); now = np.asarray(Image.open(p).convert('RGBA')).astype(float); s = was[..., 3] > 250
    print(k, p.name, p.stat().st_size, 'saving changed a px by', np.abs(now - was)[s].mean().round(2), 'of 255, 99 in 100 under', np.percentile(np.abs(now - was)[s], 99))
