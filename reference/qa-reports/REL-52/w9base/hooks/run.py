# run.py <k> <of>: the hooks k, k+of, ... dead one by one in the working copy $SP/mut/w<k>, that level's tests till the first red
import sys,subprocess,os,time
SP='/tmp/claude-0/s/814435744300/scratchpad'; sys.path.insert(0,SP+'/mut'); from list import M
S={'9-1':'stick heatGround stickReach w5Joined openRock','9-2':'directLevel92 riseHeat riseRooms','9-3':'branchThumb clawRootPlay stickPose starAndEmber noWalkIntoFire w5Joined emberSeen fireLine stickInsect emberBranch','9-4':'pullThumb directLevel94 tapCoal noWalkIntoFire fireLine liftAgain lampRoadReach','9-8':'behindHim directLevel98 behindView vineFeel vineField vineTop behindHimPlay'}
k,of=int(sys.argv[1]),int(sys.argv[2]); W=f'{SP}/mut/w{k}'; out=open(f'{SP}/mut/out-{k}.tsv','a'); done={l.split('\t')[1]+l.split('\t')[0] for i in range(9) if os.path.exists(f'{SP}/mut/out-{i}.tsv') for l in open(f'{SP}/mut/out-{i}.tsv')}
for m in M[k::of]:
    if m[0]+m[1] in done: continue
    p=f'{W}/{m[2]}'; s=open(p).read(); t0=time.time(); assert m[3] in s,m[0]; red='SURVIVES'
    try:
        open(p,'w').write(s.replace(m[3],m[4]))
        for t in S[m[1]].split():
            f=f'src/game/{t}.test.ts'
            if not os.path.exists(f'{W}/{f}'): continue
            r=subprocess.run(['npx','tsx','--test',f],cwd=W,capture_output=True,text=True,timeout=1500)
            if r.returncode:
                o=r.stdout; first=next((l for l in o.split('\n') if l.startswith('not ok')),'?')[:110]; err=next((l.strip() for l in o.split('\n') if 'Error' in l or 'error:' in l),'')[:90]; red=f'{t}: {first} | {err}'; break
    finally: open(p,'w').write(s)
    out.write(f'{m[1]}\t{m[0]}\t{red}\t{time.time()-t0:.0f}\n'); out.flush()
