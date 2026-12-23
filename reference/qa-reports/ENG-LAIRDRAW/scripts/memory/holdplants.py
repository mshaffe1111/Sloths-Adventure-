import subprocess,shutil,os,re
S='SCRATCH'; W=S+'/hp/tree'
R='/home/user/Sloths-Adventure-'
if not os.path.exists(W):
    os.makedirs(W); 
    for d in ['src','package.json','tsconfig.json','tools']: 
        subprocess.run(['cp','-r',f'{R}/{d}',W])
    os.symlink(R+'/node_modules',W+'/node_modules')
F='src/game/w5LightRow.ts'; L='src/game/w5LightLook.ts'
src={f:open(f'{R}/{f}').read() for f in (F,L)}
for f in ('src/game/lightHold.test.ts',): shutil.copy(f'{R}/{f}',f'{W}/{f}')
P=[('the last stop never lets the set behind it go',F,"  while (p < last && ((!seen","  while (p < last - 1 && ((!seen"),
('the next set always held',F,"two: p < last && coming(","two: p < last && true || coming("),
('the view not looked at (widest always)',F,"  const last = row.length - 1, { camX, vw, flag } = at;","  const last = row.length - 1, { flag } = at, vw = HOLD.wide, camX = x - vw * HE_STANDS;"),
('the old set goes as its last tree leaves the middle strip only',F,"Math.max(...PARS.map((par) => x - vw * HE_STANDS + (vw * HE_STANDS) / par))","x - vw * HE_STANDS + (vw * HE_STANDS) / PARS[1]"),
('the new set asked for by the near strip only',F,"Math.min(...PARS.map((par) => x - vw * HE_STANDS - (vw * (1 - HE_STANDS)) / par))","x - vw * HE_STANDS - (vw * (1 - HE_STANDS)) / PARS[1]"),
('asked for only as it comes in',F,"  ahead: 1000,","  ahead: 0,"),
('asked for back only as it comes in',F,"  behind: 700,","  behind: 0,"),
('the flag not looked at',F," && !atFlag(p + 1))",")"),
('the flag asks for a set back',F,"while (p > 0 && seen(p, HOLD.behind) &&","while (p > 0 && (seen(p, HOLD.behind) || atFlag(p)) &&"),
('let go at once, no wait',F,"  wait: 3,","  wait: 0,"),
('three stops near: the first is not let go for the third',F," || coming(p + 2, late))",")"),
('one held still names the next',L,"const next = two ? Math.min(pair + 1, row.length - 1) : pair,","const next = Math.min(pair + 1, row.length - 1),"),
]
red=0
for n,f,a,b in P:
    assert src[f].count(a)==1,(n,src[f].count(a))
    for g in src: open(f'{W}/{g}','w').write(src[g] if g!=f else src[f].replace(a,b))
    o=subprocess.run(['npx','tsx','--test','src/game/lightHold.test.ts'],cwd=W,capture_output=True,text=True,timeout=200).stdout
    bad=re.findall(r'^not ok \d+ - (\w)',o,re.M); red+=bool(bad); print('RED  ' if bad else 'GREEN',n,bad,flush=True)
for g in src: open(f'{W}/{g}','w').write(src[g])
o=subprocess.run(['npx','tsx','--test','src/game/lightHold.test.ts'],cwd=W,capture_output=True,text=True).stdout
print(f'{red} of {len(P)} red; unplanted', 'green' if 'not ok' not in o else 'RED')
