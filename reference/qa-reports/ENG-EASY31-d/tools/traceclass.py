# Class every 3-1 Normal mover by the path it moved through: the first trace line (trace.mts) that differs between the base and the fix.
#  (ii')  the first difference is an Easy GATE line (pipeline.ts ~5393): the base's gate refused a plan the fix's Easy lays clean
#  (ii') indirect: a GATE mover whose base refusal's piece lies past 4d's reach (the lead's ruling 12-03: still (ii'), tagged)
#  (ii'') the first difference is a CLOCK line's DECISION (pipeline.ts ~5478: short or not, BY-EASY): NOT the lead's (ii'); to the lead
#  (i?)   the first difference is a Normal check line, or the traces match and the END differs: Normal's own lay; to the lead
# A seed whose traces are identical (END included) did not move on Normal. The base gate's refusal line is printed with each (ii').
# python3 -I traceclass.py <trace-base.txt> <trace-fix.txt>
import re, sys, collections
def read(f):
    d = collections.OrderedDict()
    for l in open(f):
        m = re.match(r'seed (\d+) (.*)', l.rstrip('\n'))
        # (a CLOCK line is compared by its DECISION: 'short' and whether only Easy's fast model made it so; the seconds themselves move
        #  whenever Easy's lay does, which moves no Normal roll by itself)
        if m: d.setdefault(int(m.group(1)), []).append(re.sub(r'typical \S+ fast \S+ easyFast \S+ ', '', m.group(2)))
    return d, any(l.startswith('EXIT') for l in open(f))
b, eb = read(sys.argv[1]); x, ex = read(sys.argv[2])
cls = collections.defaultdict(list)
both = [s for s in b if s in x and b[s][-1].startswith('END') and x[s][-1].startswith('END')]
for s in both:
    if b[s] == x[s]: cls['unmoved'].append((s, '')); continue
    k = next(i for i in range(max(len(b[s]), len(x[s]))) if i >= len(b[s]) or i >= len(x[s]) or b[s][i] != x[s][i])
    bl = b[s][k] if k < len(b[s]) else '(none)'; xl = x[s][k] if k < len(x[s]) else '(none)'
    kind = "(ii') GATE" if ' GATE ' in bl or ' GATE ' in xl else ("(ii'') CLOCK" if ' CLOCK ' in bl or ' CLOCK ' in xl else '(i?) OTHER')
    # (the base refusal's piece: its nearer end's distance from the side (width 1280), against rule 4d's reach TOWER.catchW 180)
    mm = re.search(r'off the piece at x (\d+)-(\d+)', bl)
    reach = '' if not mm else (lambda d: f' [its nearer end {d} px from a side: {"within" if d <= 180 else "PAST"} 4d reach]')(min(int(mm.group(1)), 1280 - int(mm.group(2))))
    # (the lead, 12-03: a GATE mover is (ii') whatever line inside Easy's lay changed the verdict; 'indirect' when the base refusal's piece
    #  lies past 4d's reach, so 4d's wood elsewhere changed the lay below it; each is still judged by the 12-04 rebuild's finish probe)
    if kind == "(ii') GATE" and 'PAST' in reach: kind = "(ii') GATE indirect"
    cls[kind].append((s, f'base: {bl[:170]} | fix: {xl[:120]}{reach}'))
print(f'seeds compared {len(both)} (base EXIT {eb}, fix EXIT {ex}); moved on Normal {len(both) - len(cls["unmoved"])}')
for k in ["(ii') GATE", "(ii') GATE indirect", "(ii'') CLOCK", '(i?) OTHER', 'unmoved']:
    print(f'{k}: {len(cls[k])}' + ('' if k == 'unmoved' else ''))
    if k != 'unmoved':
        for s, why in cls[k]: print(f'   {s}: {why}')
    else: print('   ' + ' '.join(str(s) for s, _ in cls[k]))
