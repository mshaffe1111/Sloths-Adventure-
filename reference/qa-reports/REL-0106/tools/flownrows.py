# REL-0106: a flight log (reference/specs/sims/flight.ts <setting> all) -> flownArcs.ts rows, the columns BUILD-29-j/-o used for 2-9
# (chain.md §1: climb = [rise] block/thin best; gap = [dist]/[ddist] BLOCK '>=70 before lip', 'last ground frame', 'ANY (physical)';
# bounce rows: [bdist] d 0, bounce alone / +air jump, all three gap figures). Usage: python3 -I flownrows.py <flight log> <stage> <helper>
import re, sys
log, stage, h = sys.argv[1], sys.argv[2], sys.argv[3]
t = open(log).read()
def sect(name):
    i = t.index(f'[{name}]'); j = t.find('\n[', i + 1); return t[i: j if j > 0 else len(t)]
rise = {}
for m in re.finditer(r'^\s+(single hold|double hold|single flick|double flick|single tap|double tap|bounce alone|bounce\+double hold)\s+([\d.]+)\s+[\d.]+\s+([\d.]+)', sect('rise'), re.M):
    rise[m.group(1)] = (round(float(m.group(2))), round(float(m.group(3))))
def gaps(secname, move):
    s = sect(secname); i = s.index(f'  {move}   ('); blk = s[i:].split('\n')
    def g(label): return next(round(float(re.split(r'\s{2,}', l.strip())[1])) for l in blk[1:9] if l.strip().startswith(label))
    return (g('>=70 before lip'), g('last ground frame'), g('ANY (physical)'))
b = re.search(r'^\s+0\s+([\d.]+)\s+([\d.]+)', sect('bdist'), re.M); b0, bair = round(float(b.group(1))), round(float(b.group(2)))
rows = [('single-hold', rise['single hold'], gaps('dist', 'single hold')), ('single-flick', rise['single flick'], gaps('dist', 'single flick')),
        ('single-tap', rise['single tap'], gaps('dist', 'single tap')), ('double-hold', rise['double hold'], gaps('ddist', 'double hold')),
        ('double-flick', rise['double flick'], gaps('ddist', 'double flick')), ('double-tap-tap', rise['double tap'], gaps('ddist', 'double tap')),
        ('bounce', rise['bounce alone'], (b0, b0, b0)), ('bounce-air', rise['bounce+double hold'], (bair, bair, bair))]
for mv, c, g in rows:
    gs = f'gap {g[0]}' if g[0] == g[1] == g[2] else f'gap {g[0]} / {g[1]} / {g[2]}'
    print(f"  ...{h}('{mv}', [{c[0]}, {c[1]}], [{g[0]}, {g[1]}, {g[2]}], 'chain.md §1 \"{stage}: {mv} {c[0]} / {c[1]}, {gs}\"'),")
