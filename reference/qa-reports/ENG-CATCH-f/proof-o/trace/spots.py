# read-only scratch: each candidate rescue (or the time-out's last 60 s) for one row: the wood and vines within 400 px on both trees
# (identical or the difference), whether the base bot passed that spot, and the time the two runs part
import json, sys, re
S, b, st, sd = sys.argv[1:5]
L = open(f"{S}/tr/{b}-{st}-{sd}-frozen.txt").read().splitlines()
PC0 = [l.split() for l in open(f"{S}/tr/{b}-{st}-{sd}-frozen.path")]
stuck = []
for l in L[1:]:
    m = re.match(r'\s*rescue (\d+) at ([\d.]+) s', l)
    if m:
        T = float(m.group(2)); pr = [q for q in PC0 if float(q[0]) < T - 0.05][-1]
        stuck.append({'x': round(float(pr[1])), 'y': round(float(pr[2])), 't': T, 'what': 'the frame before rescue ' + m.group(1), 'rescued': True})
def W(t): return [l.split() for l in open(f"{S}/tr/{b}-{st}-{sd}-{t}.wood")]
def V(t): return [l.split() for l in open(f"{S}/tr/{b}-{st}-{sd}-{t}.vines") if l.strip()]
PB = [l.split() for l in open(f"{S}/tr/{b}-{st}-{sd}-base.path")]; PC = [l.split() for l in open(f"{S}/tr/{b}-{st}-{sd}-frozen.path")]
def near(t, x, y):
    w = sorted(f"{v[1]}-{v[2]}@{v[3]}" for v in W(t) if abs(int(v[3]) - y) < 400 and int(v[1]) < x + 400 and int(v[2]) > x - 400)
    vs = sorted(f"vine {v[1]}:{v[2]}-{v[3]}" for v in V(t) if int(v[1]) > x - 400 and int(v[1]) < x + 400 and int(v[2]) < y + 400 and int(v[3]) > y - 400)
    return w + vs
pts = [s for s in stuck if s.get('rescued')]
if not pts:  # a time-out: where he spent the last 60 s
    last = PC[-1800:]; xs = [float(p[1]) for p in last]; ys = [float(p[2]) for p in last]
    print(f"== {b} {st} {sd}: no rescue; last 60 s x {min(xs):.0f}-{max(xs):.0f} y {min(ys):.0f}-{max(ys):.0f}; min y reached {min(float(p[2]) for p in PC):.0f} (base min y {min(float(p[2]) for p in PB):.0f})")
    pts = [{'x': round(sum(xs)/len(xs)), 'y': round(sum(ys)/len(ys)), 't': 'last60', 'what': 'time-out'}]
else: print(f"== {b} {st} {sd}: {len(pts)} rescues")
for s in pts:
    x, y = s['x'], s['y']; nb, nc = near('base', x, y), near('frozen', x, y)
    d = '' if nb == nc else f"; only base {sorted(set(nb)-set(nc))} only cand {sorted(set(nc)-set(nb))}"
    hit = next((p for p in PB if abs(float(p[1]) - x) < 60 and abs(float(p[2]) - y) < 40), None)
    print(f"  at x {x} y {y} t {s['t']} ({s['what'][:50]}): within 400 px {'IDENTICAL' if nb == nc else 'DIFFERS'} ({len(nc)} pieces+vines){d}; base bot here: {('t ' + hit[0]) if hit else 'never'}")
