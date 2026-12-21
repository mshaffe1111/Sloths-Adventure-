# norm.py <castBots text log>: the summary in a run-order-free form: each tier line, then its sorted detail lines with sorted seed lists
import re, sys
out=[]; tier=None; det=[]
def flush():
    if tier is not None: out.append(tier); out.extend(sorted(det))
for l in open(sys.argv[1]):
    l=l.rstrip('\n')
    if l.startswith('EXIT') or l.startswith('castBots '): continue
    l=re.sub(r'\(seeds ([\d,]+)\)', lambda m: '(seeds '+','.join(sorted(m.group(1).split(','),key=int))+')', l)
    # hit causes within ( ) lists: sort the comma/space separated items
    if re.match(r'^(kid|adult|child|middle|expert)\s', l):
        flush(); tier=re.sub(r'\(((?:[a-z]+:[\w-]+ \d+,? ?)+)\)', lambda m: '('+', '.join(sorted(x.strip() for x in m.group(1).split(',')))+')', l); det=[]
    else: det.append(l)
flush(); print('\n'.join(out))
