# usage: python3 flipTable.py <trace file> <base rows dir> <head rows dir>   each flipped run: why it fails or passes now, where it parts, the refused hoists, the nearest to its trouble
import json, re, sys, os
tr, bd, hd = sys.argv[1:4]
def row(d, stage, bot, setting, seed):
    for l in open(os.path.join(d, stage + '.jsonl')):
        r = json.loads(l)
        if r['bot'] == bot and r['setting'] == setting and r['seed'] == seed: return r
def why(r):
    g = r.get('goal'); gs = f"goal {g['got']}/{g['need']}" if g else 'no goal'
    st = '; '.join(f"x {s['x']} {s['what']}" for s in r['stuck'])
    return f"{r['end']}, {gs}, rescues {r['rescues']}, lives {r['lives']}, hits {r['hits']}" + (f", stuck: {st}" if st else '')
print('| run | base | head | parts at | refused hoists (x) | nearest refusal to the trouble |')
print('|---|---|---|---|---|---|')
for blk in open(tr).read().split('\n== '):
    lines = blk.strip().split('\n')
    if not lines or not re.match(r'^(== )?cast:', lines[0]): continue
    case = lines[0].replace('== ', '').strip()
    _, bot, setting, stage, seed = case.split(':')[:5]
    b, h = row(bd, stage, bot, setting, int(seed)), row(hd, stage, bot, setting, int(seed))
    part = next((l for l in lines if 'PART ' in l), None)
    pl = next((l for l in lines if 'part t' in l), '')
    m = re.search(r'refused hoists in head run: (\d+)(?: at x (.*))?$', pl)
    xs = [int(v) for v in (m.group(2) or '').split(', ') if v] if m else []
    e = json.loads(part.split('PART ', 1)[1]) if part else None
    pt = f"t {e['t']}, x {round(e['x'])}, off #{e['plat']}'s {'left' if e['side']=='L' else 'right'} end, {abs(e['vx'])} px/s away, thumb {({0:'none',1:'right',-1:'left'})[e['thumb']]}" if e else 'never part' if 'never part' in blk else 'NO REFUSAL AT THE PARTING'
    trouble = [s['x'] for s in (h['stuck'] if not h['pass'] else b['stuck'])]
    near = min((abs(t - x), x, t) for t in trouble for x in xs) if trouble and xs else None
    nr = f"{near[0]} px (refusal x {near[1]}, trouble x {near[2]})" if near else '-'
    print(f"| {case} | {'PASS' if b['pass'] else 'fail'}: {why(b)} | {'PASS' if h['pass'] else 'fail'}: {why(h)} | {pt} | {m.group(1) if m else '?'}: {', '.join(map(str, xs))} | {nr} |")
