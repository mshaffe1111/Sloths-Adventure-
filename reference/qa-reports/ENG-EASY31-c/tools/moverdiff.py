# Name every 3-1 roll that moves between two movers.mts logs (base, fix), by cause:
#  EASY RESCUED   base refused Easy, fix builds it (Normal unchanged)
#  EASY NOW REFUSED  base built Easy, fix refuses it
#  NORMAL REROLLED  Normal's rerolls differ (an attempt refused on the base is kept on the fix, or the other way): the whole roll differs
#  NORMAL RELAID   same rerolls, Normal's pieces differ (rule 4d laid wood in Normal's own lay)
#  EASY RELAID     Normal identical, Easy built on both with different pieces
# python3 -I moverdiff.py movers-base.txt movers-fix.txt
import re, sys, collections
def read(f):
    d = collections.defaultdict(dict)
    for l in open(f):
        m = re.match(r'seed (\d+) (N|E) (fp (\w+)(?: rerolls (\S+))?|REFUSED (.*)|THROWS (.*))', l)
        if not m: continue
        s, k = int(m[1]), m[2]
        d[s][k] = {'fp': m[4], 'rr': m[5], 'refused': m[6], 'throws': m[7]}
    return d
a, b = read(sys.argv[1]), read(sys.argv[2])
seeds = sorted(set(a) | set(b)); by = collections.defaultdict(list)
for s in seeds:
    x, y = a.get(s, {}), b.get(s, {})
    xn, yn, xe, ye = x.get('N', {}), y.get('N', {}), x.get('E', {}), y.get('E', {})
    if xn == yn and xe == ye: continue
    if xn != yn:
        cause = 'NORMAL REROLLED' if xn.get('rr') != yn.get('rr') else 'NORMAL RELAID'
        by[cause].append(f"{s} (rerolls {xn.get('rr')}->{yn.get('rr')}; Easy {'refused' if xe.get('refused') else 'built'}->{'refused' if ye.get('refused') else 'built'})")
    elif xe.get('refused') and not ye.get('refused'): by['EASY RESCUED'].append(f"{s} (base: {xe['refused'][:120]})")
    elif ye.get('refused') and not xe.get('refused'): by['EASY NOW REFUSED'].append(f"{s} (fix: {ye['refused'][:120]})")
    else: by['EASY RELAID'].append(str(s))
print(f"seeds read {len(seeds)} (base {len(a)}, fix {len(b)}); moved {sum(len(v) for v in by.values())}")
for k in ['EASY RESCUED', 'EASY NOW REFUSED', 'NORMAL REROLLED', 'NORMAL RELAID', 'EASY RELAID']:
    print(f"{k}: {len(by[k])}")
    for l in by[k]: print('   ' + l)
