"""The guardians' story sheets anew with only the frames a story still draws (ENG-W6LEAF, 12-31: each guardian has a small picture of his own by now, all but the Marsh Reaver, so 13 of the 16 were drawn by nobody). Every painted pixel is copied and stored without loss;
drawn small, an outline can still come out up to 5 of 255 off in under 100 pixels of a screen, for a browser halves a sheet of another size a little differently.

    python3 -I tools/art/storyart/keep_guard.py reaver.idle reaver.roar reaver.deadheap
"""
import re, sys
from pathlib import Path
from PIL import Image

REPO = Path(__file__).resolve().parents[3]
DATA, HD, GAP = REPO / 'src/game/storyHdData_guard.ts', REPO / 'src/assets/story/hd', 4
s = DATA.read_text()
rows = {m[0]: [int(v) for v in m[1:6]] + [m[6]] for m in re.findall(r'"([\w.]+)": \{ p: (\d+), x: (\d+), y: (\d+), w: (\d+), h: (\d+), m: ([\d.]+) \}', s)}
keep = sys.argv[1:]
if not keep or any(k not in rows for k in keep): sys.exit('name frames that are on the sheets: ' + ', '.join(rows))
old = {p: Image.open(HD / f'guard-{p}.webp').convert('RGBA') for p in {r[0] for r in rows.values()}}
# (a browser draws a big sheet smaller from halved copies of it: a frame keeps its old place within a block of 16 px, so that its outline comes out as near as can be. The widest first, then side by side under it)
B = 16
def fit(v, old): return v + (old - v) % B
at, x, y, high = {}, 0, 0, 0
wide = max([1312] + [rows[k][3] for k in keep])
for k in sorted(keep, key=lambda k: -rows[k][3]):
    _, sx, sy, w, h, _ = rows[k]
    if x and fit(x, sx) + w > wide: x, y, high = 0, high + GAP, 0
    at[k] = (fit(x, sx), fit(y, sy)); x = at[k][0] + w + GAP; high = max(high, at[k][1] + h)
up = lambda v: -(-v // B) * B
new = Image.new('RGBA', (up(max(at[k][0] + rows[k][3] for k in keep)), up(max(at[k][1] + rows[k][4] for k in keep))))
if max(new.size) > 4096: sys.exit(f'one sheet would be {new.size}: more than 4096 px')
for k in keep:
    p, sx, sy, w, h, _ = rows[k]
    new.paste(old[p].crop((sx, sy, sx + w, sy + h)), at[k])
for p in old: (HD / f'guard-{p}.webp').unlink()
new.save(HD / 'guard-0.webp', lossless=True, quality=100, method=6, exact=True)
back = Image.open(HD / 'guard-0.webp').convert('RGBA')
for k in keep:
    p, sx, sy, w, h, _ = rows[k]
    assert back.crop((*at[k], at[k][0] + w, at[k][1] + h)).tobytes() == old[p].crop((sx, sy, sx + w, sy + h)).tobytes(), k
head = s[:s.index('export const HD_GUARD_FRAMES')]
head = re.sub(r'HD_GUARD_PAGES = \d+', 'HD_GUARD_PAGES = 1', head).replace('Do not edit by hand. */', 'Do not edit by hand.\n * Packed anew with only what a story still draws by tools/art/storyart/keep_guard.py. */')
body = ''.join(f'  "{k}": {{ p: 0, x: {at[k][0]}, y: {at[k][1]}, w: {rows[k][3]}, h: {rows[k][4]}, m: {rows[k][5]} }},\n' for k in sorted(keep))
DATA.write_text(head + s[s.index('export const HD_GUARD_FRAMES'):s.index('\n', s.index('export const HD_GUARD_FRAMES')) + 1] + body + '};\n')
print('kept', len(keep), 'of', len(rows), new.size, (HD / 'guard-0.webp').stat().st_size, 'bytes')
