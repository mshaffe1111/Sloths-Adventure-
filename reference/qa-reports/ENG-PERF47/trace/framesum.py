# framesum.py <runs dir>: 4-7's frame log (start47.mjs frames.json: [page t, gap ms, game t, x, bot started]) over its first 5 game
# seconds, each run: frames, median and p95 gap, the largest gap in the first game second after the stage went live and in the 5 s, with x
import json, sys, os, glob
for d in sorted(glob.glob(os.path.join(sys.argv[1], '*/frames.json'))):
    a = json.load(open(d)); name = d.split('/')[-2]
    f5 = [r for r in a if r[2] <= 5.0]
    if not f5: print(name, 'no frames'); continue
    g = sorted(r[1] for r in f5)
    q = lambda k: g[min(len(g) - 1, int(k * len(g)))]
    first = [r for r in a if r[2] <= 1.0]
    big1 = max(first, key=lambda r: r[1]) if first else None
    big5 = max(f5, key=lambda r: r[1])
    print(f"{name}: frames {len(f5)}, median {q(0.5)}, p95 {q(0.95)}, over 50: {sum(1 for x in g if x > 50)}; first second largest {big1[1] if big1 else '-'} ms at x {big1[3] if big1 else '-'} (g {big1[2] if big1 else '-'}); 5 s largest {big5[1]} at x {big5[3]} (g {big5[2]})")
