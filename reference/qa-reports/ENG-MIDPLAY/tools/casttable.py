# casttable.py: the report's castBots table (one line a stage in run order, then item 6's), and the stages not run by this lane
import glob, re
L = '/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/logs/cast'
order = [l.strip() for l in open('/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/logs/stage-order.txt') if l.strip()]
why = {'1-5': 'expert N +1 animal punched (not traced; not worse)', '8-2': 'heart-fall gap (item 2), child N seed 5: ACCEPTED 7:19 PM',
       '8-6': "Dot's danger watch (item 4), 4 runs: RULED A 7:52 PM", '8-9': "Dot's danger watch (item 4), adult E seed 4: ruling A; Normal 0/40 INHERITED (base too)"}
def read(f):
    t = open(f).read()
    m = re.search(r'^EXIT (\d+)', t, re.M)
    if not m: return None
    return m.group(1), {(a, b): c for a, b, c in re.findall(r'^(kid|adult|child|middle|expert)\s+(normal|easy)\s+(.*)$', t, re.M)}
rows, notrun = [], []
for s in order + ['4-5', '4-9']:
    b = sorted(glob.glob(f'{L}/castBots-{s}-s1-40-base-2b2428a60.txt')); h = sorted(glob.glob(f'{L}/castBots-{s}-s1-40-head-*.txt'))
    h = [x for x in h if 'timedout' not in x]
    B = read(b[0]) if b else None; H = read(h[0]) if h else None
    if not B or not H: notrun.append(s); continue
    tree = re.search(r'head-([0-9a-f]+)', h[0]).group(1)
    moved = [f'{k[0]} {k[1][0].upper()}' for k in sorted(set(B[1]) | set(H[1])) if B[1].get(k) != H[1].get(k)]
    rows.append(f"| {s} | {tree} | EXIT {B[0]}/{H[0]} | " + ('identical, all 9 lines' if not moved else f"{len(moved)} moved: {', '.join(moved)}") + f" | {why.get(s, '')} |")
print('| Stage | head | EXIT base/head | base vs head | what moved and why |\n|---|---|---|---|---|')
print('\n'.join(rows))
print(f'\nNOT RUN by this lane ({len(notrun)}): ' + ' '.join(notrun))
