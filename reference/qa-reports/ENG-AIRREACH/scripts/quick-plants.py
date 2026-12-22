import subprocess,re
B='/tmp/claude-0/s/286407162816/scratchpad/wt-rel/src/game/'
A=open(B+'airPath.ts').read(); L=open(B+'levelCheck.ts').read()
P=[('control',None,None,None),
 ('no lid looked at','airPath.ts',"  const lids = WAY.world.near!.lids, idx = lids.near(x0 - 1, x1 + 1, WAY_IDX, false), items = lids.items;\n","  if (x0 < Infinity) return true;\n  const lids = WAY.world.near!.lids, idx = lids.near(x0 - 1, x1 + 1, WAY_IDX, false), items = lids.items;\n"),
 ('the column not looked at for walls','airPath.ts',"  const W = WAY;\n  for (let q = 0; q < W.n; q++) if (y1 > W.over[q]","  const W = WAY;\n  if (x1 - x0 < 1) return true;\n  for (let q = 0; q < W.n; q++) if (y1 > W.over[q]"),
 ('his reach not looked at','airPath.ts',"  return r >= 0 && s >= W.from.x0 - r + HAIR && s + STRIP <= W.from.x1 + r - HAIR;","  return r >= 0;"),
 ('a crossing on any height, not a row','airPath.ts',"    y = stepOver(over);\n","    y = over;\n"),
 ('told: the strip left out','levelCheck.ts'," || w.lo !== lo || w.hi !== hi || w.reach !== reach) continue;"," || w.reach !== reach) continue;"),
 ('told: the kind left out','levelCheck.ts',"nums[k++] = airKind(p); }","nums[k++] = 0; }"),
 ('told: yes and no turned round','levelCheck.ts',"open ? 1 : 2;","open ? 2 : 1;")]
for name,f,a,b in P:
    open(B+'airPath.ts','w').write(A); open(B+'levelCheck.ts','w').write(L)
    if f:
        t=A if f=='airPath.ts' else L
        assert t.count(a)==1,(name,t.count(a))
        open(B+f,'w').write(t.replace(a,b))
    r=subprocess.run(['npx','tsx','--test','src/game/airQuick.test.ts'],cwd=B+'../..',capture_output=True,text=True).stdout
    print(f"{name}: {'RED' if '# fail 0' not in r else 'green'}  {re.findall('# (?:pass|fail) [0-9]+',r)}  {re.findall('^not ok [0-9]+',r,flags=re.M)}",flush=True)
open(B+'airPath.ts','w').write(A); open(B+'levelCheck.ts','w').write(L)
