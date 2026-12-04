"""ENG-SKY31: a draw check log (DRAWCHECK_VERBOSE=1) as one line a scenario: its judged numbers. python3 dcnums.py log [log2: side by side]"""
import re, sys
def read(p):
    out, name = {}, None
    for l in open(p, encoding='utf8'):
        m = re.match(r'^[✓✗] (\S+ (?:port|land))$', l.strip())
        if m: name = m.group(1); out[name] = {}; continue
        m = re.match(r'^\s+(\w+) ([\d.]+) \(limit', l)
        if m and name: out[name][m.group(1)] = float(m.group(2))
    return out
a = read(sys.argv[1]); b = read(sys.argv[2]) if len(sys.argv) > 2 else None
keys = ['drawImageScreens', 'drawImageCalls', 'fillStrokeCalls', 'gradients', 'clips', 'shrunkOver2_5x', 'shadowOrFilter', 'readbacks']
print('scenario'.ljust(18) + ' '.join(k[:13].rjust(14 if not b else 22) for k in keys))
worse = 0
for n in a:
    row = n.ljust(18)
    for k in keys:
        if b is None: row += f'{a[n].get(k, float("nan")):14.2f} '
        else:
            x, y = a[n].get(k), (b.get(n) or {}).get(k)
            row += (f'{x:8.2f} -> {y:<8.2f}' if y is not None else f'{x:8.2f} -> ?       ') + '  '
            if y is not None and y > x + 0.005: worse += 1; row += '!'
    print(row)
if b is not None: print(f'cells worse than base: {worse}')
