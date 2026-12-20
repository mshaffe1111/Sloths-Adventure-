# ENG-CARDLIFE: from a page play's queue spy, every card that was CUT and whether it came BACK (started again after the cut), with the x of
# its first start, the cut and the return; and each card's time on screen per showing (landing to end) and why it ended.
# usage: python3 comebacks.py <play dir>
import json, sys
log = json.load(open(sys.argv[1] + '/log.json'))
q = [e for e in (log.get('det') or {}).get('q', []) if e.get('pg') and e['ev'] in ('start', 'screen', 'end')]
by = {}
for e in q: by.setdefault((e['q'], e['n']), {})[e['ev']] = e
shows = sorted(by.values(), key=lambda s: s.get('start', s.get('screen', s.get('end')))['g'])
first, out = {}, []
for s in shows:
    st = s.get('start'); 
    if not st: continue
    k = st['key']
    if k in first and first[k].get('cut'):
        out.append(f"BACK  {k[:34]:<34} first x{first[k]['x']} cut x{first[k]['cut']} back x{st['x']} (+{st['x'] - first[k]['x']} px)")
    first.setdefault(k, {'x': st['x']})
    if s.get('end', {}).get('why') == 'cut' and 'cut' not in first[k]: first[k]['cut'] = s['end']['x']
for k, v in first.items():
    if v.get('cut') and not any(o.startswith('BACK  ' + k[:34]) for o in out): out.append(f"CUT, NOT BACK {k[:34]:<27} first x{v['x']} cut x{v['cut']}")
for o in out: print(o)
for s in shows:
    st, sc, en = s.get('start'), s.get('screen'), s.get('end')
    if st and sc: print(f"  card {st['key'][:34]:<34} start x{st['x']:<6} landed x{sc['x']:<6} up {((en['g'] if en else float('nan')) - sc['g']):5.1f}s {en['why'] if en else 'at end'}")
