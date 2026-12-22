# Usage: python3 trace.py <log.json> <spots.json from says.mts> <normal|easy>
# The lines-trace bar: each Matt line first on screen within ~600 px of its spot (the curtain line may lag one card);
# none missing (cut off before the shrine). A piece's lesson (`by`): up before he reaches the first of its thing, or it is LATE; never up: MISSING.
import json, re, sys
log = json.load(open(sys.argv[1])); spots = json.load(open(sys.argv[2])); setting = sys.argv[3]
rows = []
for s in log['said']:
    m = re.match(r'([\d.]+)s x(-?\d+): (Dot|Pokey)(\+\d+)?(.*)', s)
    if m: rows.append((float(m.group(1)), int(m.group(2)), m.group(3), bool(m.group(4)), m.group(5)))
bad = 0
for sp in [s for s in spots if s['setting'] == setting]:
    key = sp['text'][:22]
    shows = []; prev = None
    for r in rows:
        hit = r[4].startswith(key)
        if hit and prev is not True: shows.append(r)
        prev = hit
    if not shows:
        print(f"MISSING  {sp['x']:>6}  {sp['who']:<6} {sp['text'][:48]}"); bad += 1; continue
    lag = shows[0][1] - sp['x']
    if sp.get('by') is not None:
        ok = shows[0][1] <= sp['by']; bad += 0 if ok else 1
        print(f"{'ok  ' if ok else 'LATE'}  by {sp['by']:>6} -> x{shows[0][1]:<6} lag {lag:>5} @{shows[0][0]:>6}s  {sp['who']:<6} {sp['text'][:40]}"); continue
    lim = 600 if sp['who'] != 'teach' or 'moss' not in sp['text'] else 1800
    ok = lag <= lim
    bad += 0 if ok else 1
    again = ', '.join(f"x{r[1]}" for r in shows[1:])
    print(f"{'ok  ' if ok else 'LATE'}     {sp['x']:>6} -> x{shows[0][1]:<6} lag {lag:>5} @{shows[0][0]:>6}s  {sp['who']:<6} {sp['text'][:40]}" + (f"  again {again}" if again else ''))
print('BAR', 'PASS' if bad == 0 else f'FAIL ({bad})')
