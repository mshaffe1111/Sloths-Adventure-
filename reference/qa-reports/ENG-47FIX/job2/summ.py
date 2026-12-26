# ENG-47FIX job 2: base vs head, per stage, per shape and setting: WHOLE / BLINK / NONE (and the ask's distance and lead in s)
import glob, re, sys
head = sys.argv[1]
def load(f):
    d = {}
    try:
        for line in open(f):
            p = line.rstrip('\n').split('\t')
            if len(p) >= 2 and re.match(r'^\d+-\w+$', p[0]): d[p[0]] = p
    except FileNotFoundError: pass
    return d
rows = []
for s in ['normal', 'easy']:
    for sh in ['sideways', 'portrait']:
        B = load(f'goal-base-{s}-{sh}.txt'); H = load(f'goal-{head}-{s}-{sh}.txt')
        for k in B:
            b = B[k]; h = H.get(k)
            v = lambda p: p[1].split(' ')[0] if p else '-'
            g = lambda p: (re.search(r'gap ([\d.-]+)', p[4]).group(1) if p and len(p) > 4 else '-')
            dist = lambda p: (re.search(r'(\d+)px', p[2]).group(1) if p and len(p) > 2 and 'px' in p[2] else '-')
            rows.append((k, s[0].upper(), 'up' if sh == 'portrait' else 'side', v(b), dist(b), g(b), v(h), dist(h), g(h)))
cnt = {}
for r in rows:
    cnt.setdefault((r[1], r[2], 'base', r[3]), 0); cnt[(r[1], r[2], 'base', r[3])] += 1
    cnt.setdefault((r[1], r[2], 'head', r[6]), 0); cnt[(r[1], r[2], 'head', r[6])] += 1
print('| Stage | Set | Shape | Base | Base ask px | Base lead s | Head | Head ask px | Head lead s |')
print('|---|---|---|---|---|---|---|---|---|')
for r in rows: print('| ' + ' | '.join(r) + ' |')
print()
for k in sorted(cnt): print('COUNT', *k, cnt[k])
