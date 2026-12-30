# run.py <k> <of>: the hooks k, k+of, ... dead one by one in the working copy $SP/mut/w<k>, that level's tests till the first that goes red and was not red before
import sys,subprocess,os,time,json
SP='/tmp/claude-0/s/814435744300/scratchpad'; sys.path.insert(0,SP+'/mut'); from list import M
S={'9-1':'stick heatGround stickReach w9Hooks openRock','9-2':'directLevel92 riseHeat riseRooms','9-3':'w5Joined w9Hooks branchThumb clawRootPlay stickPose starAndEmber noWalkIntoFire emberSeen fireLine blindThumb stickInsect emberBranch','9-4':'pullThumb thumbSweep directLevel94 tapCoal noWalkIntoFire fireLine liftAgain lampRoadReach','9-8':'behindHim directLevel98 behindView vineFeel vineField vineTop behindHimPlay'}
k,of=int(sys.argv[1]),int(sys.argv[2]); W=f'{SP}/mut/w{k}'; out=open(f'{SP}/mut/out-{k}.tsv','a')
def done(): return {l.split('\t')[1]+l.split('\t')[0] for i in range(10) if os.path.exists(f'{SP}/mut/out-{i}.tsv') for l in open(f'{SP}/mut/out-{i}.tsv')}
def reds(f):
    r=subprocess.run(['npx','tsx','--test',f],cwd=W,capture_output=True,text=True,timeout=1800); return [l.split(' - ',1)[-1][:120] for l in r.stdout.split('\n') if l.startswith('not ok')],r.returncode
B=f'{SP}/mut/base.json'
def base(f):
    b=json.load(open(B)) if os.path.exists(B) else {}
    if f not in b: b=dict(json.load(open(B)) if os.path.exists(B) else {},**{f:reds(f)[0]}); json.dump(b,open(B,'w'))
    return b[f]
for m in M[k::of]:
    if m[0]+m[1] in done(): continue
    fs=['src/components/touchWiring.test.ts'] if m[2].endswith('TouchController.tsx') else [f'src/game/{t}.test.ts' for t in S[m[1]].split()]; fs=[f for f in fs if os.path.exists(f'{W}/{f}')]
    p=f'{W}/{m[2]}'; s=open(p).read(); t0=time.time(); assert m[3] in s,m[0]; red='SURVIVES'
    for f in fs:
        b=base(f)
        try: open(p,'w').write(s.replace(m[3],m[4])); n=[q for q in reds(f)[0] if q not in b]
        finally: open(p,'w').write(s)
        if n: red=f"{f.split('/')[-1][:-8]}: {n[0]}"; break
    out.write(f'{m[1]}\t{m[0]}\t{red}\t{time.time()-t0:.0f}\n'); out.flush()
