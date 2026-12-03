# ENG-WALL31-d: from a geodiff log (A = the current BAND, B = the candidate), each moved bough: px trimmed (or slid) and the length left
import re, sys
rx = re.compile(r'solid x (-?\d+)-(-?\d+) @(-?\d+) h (\d+)')
rows = []
for line in open(sys.argv[1]):
    m = re.match(r'(L\d+ \w+): A only \[(.*?)\] \| B only \[(.*?)\]', line)
    if not m: continue
    A = [tuple(map(int, t)) for t in rx.findall(m.group(2))]; B = [tuple(map(int, t)) for t in rx.findall(m.group(3))]
    for b in B:
        a = min((a for a in A if a[2] == b[2]), key=lambda a: abs(a[0] - b[0]) + abs(a[1] - b[1]), default=None)
        if not a: rows.append((0, m.group(1), f'new {b}', b[1] - b[0])); continue
        wa, wb = a[1] - a[0], b[1] - b[0]
        kind = 'trim' if wb < wa else 'slide'
        rows.append((max(abs(a[0] - b[0]), abs(a[1] - b[1])), m.group(1), f'{kind} x {a[0]}-{a[1]} -> {b[0]}-{b[1]} @{b[2]}', wb))
rows.sort(reverse=True)
for r in rows: print(f'{r[1]}: {r[2]}: moved {r[0]} px, left {r[3]} px')
print(f'moved ends {len(rows)}; rolls {len(set(r[1] for r in rows))}; largest move {rows[0][0] if rows else 0} px; shortest bough left {min((r[3] for r in rows), default=0)} px')
