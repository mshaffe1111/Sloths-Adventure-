# casttable.py: the report's castBots table (one line a stage in run order, then item 6's), and the stages not run by this lane
import glob, re
L = '/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/logs/cast'
order = [l.strip() for l in open('/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/logs/stage-order.txt') if l.strip()]
why = {'1-5': 'expert N: +1 animal punched (50 -> 51); not traced (not worse)',
       '8-2': 'child N seed 5 worse: the heart-fall gap (item 2). ACCEPTED 7:19 PM',
       '8-6': "child N seeds 9 (worse) and 29 (better), expert N seed 24, middle N seed 8: Dot's danger watch (item 4). RULED A 7:52 PM. middle E better (-1 hit), not traced",
       '8-9': "adult E seed 4 worse: Dot's danger watch (item 4), ruling A. adult N, child N, kid N better; expert N same hits (boa/jaguar split); not traced. Normal 0/40 INHERITED",
       '4-9': 'every bot 0/40 on base too (shrine only after rescues): INHERITED',
       '5-9': "FINDING 3: child E seed 35 and kid N seed 10 PASS -> FAIL, child E seeds 9 and 15 more hits: Dot's danger watch (item 4). Expert N, adult E better",
       '2-9': '', '6-5': "FINDING 4: child N seed 30 PASS -> FAIL: Dot's danger watch (item 4). adult N +1 life (not traced); middle E better",
       '6-6': "child N seed 17 worse (+1 life, +19 s; pass kept): Dot's danger watch (item 4). Every other line the same counts",
       '6-4': 'child E better (17 -> 16 hits); not traced', '1-9': 'child E better (hits 88 -> 87); kid N the same 258 hits (boa 209 -> 210, eagle 51 -> 50); not traced (not worse)'}
def read(f):
    t = open(f).read()
    m = re.search(r'^EXIT (\d+)', t, re.M)
    if not m: return None
    return m.group(1), {(a, b): c for a, b, c in re.findall(r'^(kid|adult|child|middle|expert)\s+(normal|easy)\s+(.*)$', t, re.M)}
# (the same counts listed in another order: each (...) list and each "cleared" list sorted, so order alone is not a move)
def norm(line):
    line = re.sub(r'\(([^()]*)\)', lambda m: '(' + ', '.join(sorted(m.group(1).split(', '))) + ')', line)
    return re.sub(r'cleared ([^;]*);', lambda m: 'cleared ' + ', '.join(sorted(m.group(1).split(', '))) + ';', line)
rows, notrun = [], []
for s in order + ['4-5', '4-9']:
    b = sorted(glob.glob(f'{L}/castBots-{s}-s1-40-base-2b2428a60.txt')); h = sorted(glob.glob(f'{L}/castBots-{s}-s1-40-head-*.txt'))
    h = [x for x in h if 'timedout' not in x]
    B = read(b[0]) if b else None; H = read(h[0]) if h else None
    if not B or not H: notrun.append(s); continue
    tree = re.search(r'head-([0-9a-f]+)', h[0]).group(1)
    moved = [f'{k[0]} {k[1][0].upper()}' for k in sorted(set(B[1]) | set(H[1])) if norm(B[1].get(k, '')) != norm(H[1].get(k, ''))]
    order_only = [f'{k[0]} {k[1][0].upper()}' for k in sorted(set(B[1]) | set(H[1])) if B[1].get(k) != H[1].get(k) and norm(B[1].get(k, '')) == norm(H[1].get(k, ''))]
    note = ('identical, all 9 lines' if not moved and not order_only else 'same counts, all 9 lines' if not moved else f"{len(moved)} moved: {', '.join(moved)}")
    if order_only: note += f" (order of a list only: {', '.join(order_only)})"
    rows.append(f"| {s} | {tree} | EXIT {B[0]}/{H[0]} | {note} | {why.get(s, '')} |")
print('| Stage | head | EXIT base/head | base vs head | what moved and why |\n|---|---|---|---|---|')
print('\n'.join(rows))
print(f'\nNOT RUN by this lane ({len(notrun)}): ' + ' '.join(notrun))
