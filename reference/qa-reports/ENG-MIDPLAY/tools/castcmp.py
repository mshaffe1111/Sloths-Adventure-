# castcmp.py: per stage, base vs head castBots summary lines; prints identical or each moved bot line (base -> head)
import glob, os, re, sys
L = '/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/logs/cast'
order = [l.strip() for l in open('/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/logs/stage-order.txt') if l.strip()]
def lines(f):
    t = open(f).read()
    if 'EXIT' not in t: return None
    out = {}
    for l in t.splitlines():
        m = re.match(r'^(kid|adult|child|middle|expert)\s+(normal|easy)\s+(.*)$', l)
        if m: out[(m.group(1), m.group(2))] = m.group(3)
    ex = re.search(r'^EXIT (\d+)', t, re.M).group(1)
    return out, ex
done = 0
for s in order:
    b = glob.glob(f'{L}/castBots-{s}-s1-40-base-*.txt'); h = glob.glob(f'{L}/castBots-{s}-s1-40-head-*.txt')
    if not b or not h: continue
    B, H = lines(b[0]), lines(h[0])
    if not B or not H: continue
    done += 1
    (bl, be), (hl, he) = B, H
    moved = [k for k in sorted(set(bl) | set(hl)) if bl.get(k) != hl.get(k)]
    print(f'{s}: EXIT base {be} head {he}; ' + ('IDENTICAL (all %d bot lines)' % len(bl) if not moved else f'{len(moved)} of {len(bl)} bot lines moved'))
    for k in moved:
        print(f'   {k[0]} {k[1]}\n     base {bl.get(k)}\n     head {hl.get(k)}')
print(f'# stages compared: {done} of {len(order)}')
