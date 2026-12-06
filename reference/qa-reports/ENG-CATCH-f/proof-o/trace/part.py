# read-only scratch: for one row, the whole-stage wood diff (base vs frozen), the first frame the runs part (and the piece each stands on),
# the wood near each candidate rescue spot on both trees, and which other bots hold the same setting+seed on the candidate
import json, sys
S, b, st, sd = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
def wood(t):
    W = {}
    for l in open(f"{S}/tr/{b}-{st}-{sd}-{t}.wood"):
        p = l.split(); W[int(p[0])] = (int(p[1]), int(p[2]), int(p[3]), ' '.join(p[4:]))
    return W
def path(t): return [l.split() for l in open(f"{S}/tr/{b}-{st}-{sd}-{t}.path")]
WB, WC = wood('base'), wood('frozen')
sb = {f"{v[0]}-{v[1]}@{v[2]} {v[3]}" for v in WB.values()}; sc = {f"{v[0]}-{v[1]}@{v[2]} {v[3]}" for v in WC.values()}
print(f"== {b} {st} {sd}: wood base {len(WB)} cand {len(WC)}; only base: {sorted(sb - sc)}; only cand: {sorted(sc - sb)}")
PB, PC = path('base'), path('frozen')
pc = lambda W, i: (lambda v: f"id {i} {v[0]}-{v[1]}@{v[2]}" if v else f"id {i}")(W.get(int(i)))
for i, (fb, fc) in enumerate(zip(PB, PC)):
    if abs(float(fb[1]) - float(fc[1])) > 0.05 or abs(float(fb[2]) - float(fc[2])) > 0.05 or fb[3] != fc[3]:
        print(f"  parts at frame {i} t {fb[0]}: base x {fb[1]} y {fb[2]} g{fb[3]} on {pc(WB, fb[4])} | cand x {fc[1]} y {fc[2]} g{fc[3]} on {pc(WC, fc[4])}")
        j0 = max(0, i - 3)
        for k in range(j0, min(i + 6, len(PB), len(PC))): print(f"    f{k} t {PB[k][0]}: base {PB[k][1]},{PB[k][2]} g{PB[k][3]} {pc(WB, PB[k][4])} | cand {PC[k][1]},{PC[k][2]} g{PC[k][3]} {pc(WC, PC[k][4])}")
        break
else: print("  never part over", min(len(PB), len(PC)), "frames")
C = {(r['bot'], r['setting'], r['seed']): r for r in map(json.loads, open(f"{S}/cast/cand.jsonl"))}
B = {(r['bot'], r['setting'], r['seed']): r for r in map(json.loads, open(f"{S}/cast/base.jsonl"))}
r = C[(b, st, int(sd))]
for s in r['stuck']:
    if not s.get('rescued'): continue
    x, y = s['x'], s['y']
    near = lambda W: sorted(f"{v[0]}-{v[1]}@{v[2]}" for v in W.values() if v[3].startswith('solid') and abs(v[2] - y) < 400 and v[0] < x + 400 and v[1] > x - 400)
    nb, nc = near(WB), near(WC)
    print(f"  rescued at x {x} y {y} t {s['t']} ({s['what']}): wood within 400 px {'IDENTICAL' if nb == nc else 'DIFFERS'} ({len(nc)} pieces)" + ('' if nb == nc else f"; only base {sorted(set(nb)-set(nc))} only cand {sorted(set(nc)-set(nb))}"))
    # did the base bot pass this spot (within 60 px x, 40 px y), and at what time
    hit = next((p for p in PB if abs(float(p[1]) - x) < 60 and abs(float(p[2]) - y) < 40), None)
    print(f"    base bot at this spot: {'t ' + hit[0] + ' x ' + hit[1] + ' y ' + hit[2] if hit else 'never'}")
holds = lambda q: q['pass'] and q['time'] >= 100
print("  same setting+seed on cand, holds:", [k[0] for k, q in C.items() if k[1] == st and k[2] == int(sd) and holds(q)], "| on base:", [k[0] for k, q in B.items() if k[1] == st and k[2] == int(sd) and holds(q)])
