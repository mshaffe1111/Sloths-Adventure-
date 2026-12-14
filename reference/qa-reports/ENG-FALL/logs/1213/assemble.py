# the touched log accept.ts reads: first line names the code hash and base, '# file' lines, then each file's TAP (its per-file EXIT as a '#' line), then EXIT
import os, sys, re
S = '/tmp/claude-0/s/210670570626/scratchpad'
H, BASE, order, tdir, out = sys.argv[1:6]
files = [l.strip() for l in open(order) if l.strip()]
worst, notrun, bad = 0, [], []
with open(out, 'w') as o:
    o.write(f"# touched {H} base {BASE} (tools/team/touched.ts {BASE[:9]}..{H[:9]}: {len(files)} files), one file per process, 4 at a time, 3600 s a file, in a clean worktree at {H[:9]} (ENG-FALL2, started 4:48:57 PM, ended 7:12:19 PM ET)\n")
    for f in files: o.write(f"# file {f}\n")
    per = []
    for f in files:
        p = os.path.join(tdir, f.replace('/', '_') + '.txt')
        if not os.path.exists(p): notrun.append(f); continue
        t = open(p).read().rstrip('\n').split('\n')
        ex = int(t[-1].split()[1]) if t and t[-1].startswith('EXIT ') else 99
        body = t[:-1] if ex != 99 else t
        fails = [int(m.group(1)) for l in body for m in [re.match(r'^# fail (\d+)$', l)] if m]
        status = 'PASS' if ex == 0 and fails and all(x == 0 for x in fails) else 'FAIL'
        if status == 'FAIL': bad.append(f)
        worst = max(worst, ex if ex != 99 else 1, 0 if status == 'PASS' else 1)
        per.append((f, status, ex))
        o.write(f"# ==== {f}\n" + '\n'.join(l for l in body) + f"\n# exit {f} {ex} {status}\n")
    if notrun: worst = max(worst, 1)
    for f in notrun: o.write(f"# NOT RUN {f}\n")
    o.write(f"# touched: {sum(1 for x in per if x[1]=='PASS')} passed, {len(bad)} failed, {len(notrun)} not run (of {len(files)} files)\n")
    for f in bad: o.write(f"# FAILED {f}\n")
    # the run's own totals, a closing summary
    tot = lambda k: sum(int(m.group(1)) for f,_,_ in per for l in open(os.path.join(tdir, f.replace('/', '_') + '.txt')) for m in [re.match(rf'^# {k} (\d+)$', l.strip())] if m)
    o.write(f"# all files: tests {tot('tests')} pass {tot('pass')} fail {tot('fail')}\n")
    o.write(f"EXIT {worst}\n")
print(f"touched: {sum(1 for x in per if x[1]=='PASS')} passed, {len(bad)} failed, {len(notrun)} not run (of {len(files)} files); EXIT {worst}")
