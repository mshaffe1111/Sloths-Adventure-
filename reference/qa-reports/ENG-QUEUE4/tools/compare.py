import re, sys, os
# ENG-QUEUE4: base vs head page plays: each card's FIRST showing (x, s) in order, the laid-line check, the goal line, and what differs.
D = sys.argv[1]
def firsts(f):
    out, seen = [], set()
    for l in open(f):
        m = re.match(r'\s*SAID ([0-9.]+)s x(-?\d+): (Dot|Pokey)(\+\d+)?(.*)', l)
        if not m or 'WAITING' in l or m.group(4): continue
        t = re.sub(r"(Skip tips|Tap here when you've read it\. I'll wait!)$", '', m.group(5)).strip()
        if t in seen: continue
        seen.add(t); out.append((t, int(m.group(2)), float(m.group(1))))
    return out
for st in ['4-2', '4-3', '4-4']:
    for mode in ['untapped', 'tapped']:
        fb, fh = [f'{D}/{st}-adult-normal-sideways-lon-{mode}-{w}.txt' for w in ('base', 'head')]
        if not (os.path.exists(fb) and os.path.exists(fh)): print(f'## {st} {mode}: missing'); continue
        hb = open(fb).readline().strip(); hh = open(fh).readline().strip()
        import json
        def summ(f):
            for l in open(f):
                if l.startswith('{'):
                    j = json.loads(l); return f"end {j.get('end')} at {j.get('g')} s, rescues {j.get('rescues')}, lost {len(j.get('lost') or [])}, hits {j.get('hits')}"
            return 'no summary'
        print(f'## {st} {mode}\n  base: {hb}\n        {summ(fb)}\n  head: {hh}\n        {summ(fh)}')
        b, h = firsts(fb), firsts(fh)
        bt = {t: (x, s) for t, x, s in b}; ht = {t: (x, s) for t, x, s in h}
        for t in dict.fromkeys([t for t, _, _ in b] + [t for t, _, _ in h]):
            xb = f'x{bt[t][0]} {bt[t][1]}s' if t in bt else 'NOT SHOWN'
            xh = f'x{ht[t][0]} {ht[t][1]}s' if t in ht else 'NOT SHOWN'
            flag = '' if (t in bt) == (t in ht) and (t not in bt or abs(bt[t][0] - ht[t][0]) < 400) else '   <-- differs'
            print(f'    {t[:60]:60s} base {xb:16s} head {xh}{flag}')
        print('  order same:', [t for t, _, _ in b] == [t for t, _, _ in h])
        for w, f in (('base', fb), ('head', fh)):
            for l in open(f):
                if l.startswith('# LAID') or l.startswith('# WAITING'): print(f'    {w}: {l.strip()[:150]}')
