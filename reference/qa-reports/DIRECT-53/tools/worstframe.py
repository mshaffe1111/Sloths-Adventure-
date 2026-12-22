"""the frames of a bot's run on the page (pagebot53.mjs with PB_FRAMES=1): median, p95, p99 and the worst, by run. python3 worstframe.py <dir of a run> ..."""
import json, sys, statistics as st
for d in sys.argv[1:]:
    j = json.load(open(d + '/log.json')); f = [q for q in j['det'].get('fr') or [] if q[2] > 3]   # (the first 3 s are the stage's own warm-up)
    first, far = [], -1e9
    for x, ms, t in f:                        # (NEW ground: a frame that shows road he has not run before)
        if x > far + 1: first.append((x, ms, t)); far = x
    s = sorted(ms for _, ms, _ in first); n = len(s)
    if n < 50: print(d.split('/')[-1], 'too few frames', n); continue
    print(f"{d.split('/')[-1]:22} new-ground frames {n}: median {s[n//2]:.1f}  p95 {s[int(n*.95)]:.1f}  p99 {s[int(n*.99)]:.1f}  worst {s[-1]:.1f}  over 100 ms: {sum(m > 100 for m in s)}  the five worst at x", [(x, round(ms)) for x, ms, _ in sorted(first, key=lambda q: -q[1])[:5]])
