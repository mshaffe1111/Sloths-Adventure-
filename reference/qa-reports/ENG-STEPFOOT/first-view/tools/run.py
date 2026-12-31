# run.py <dist> <out> <id> : he runs right and hops from the first moment; for each picture: when he is where it is seen, and when it is usable
import json,subprocess,sys,re,os
S='/tmp/first-view'; dist,out,i=sys.argv[1:4]; os.makedirs(out,exist_ok=True); os.environ['IMGS']='1'
w=json.loads(open(f'{S}/way-{i}.json').read().strip().split('\n')[-1])['seen']
r=subprocess.run(['node',S+'/look3.mjs',dist,out,json.dumps([dict(id=i,want=['zzz'],walk='ArrowRight',hop=1,secs=45,gap=900)])],capture_output=True,text=True); o=r.stdout; open(f'{out}/{i}.log','w').write(o+r.stderr)
way=[tuple(float(q) for q in p.split(',')) for p in re.search(r'WAY (.*)',o)[1].split()]; x0,y0=way[0][1:]; part=o[o.find('IMAGES'):o.find('tap to')]
print(i,dist[-6:],re.search(r'tap to standing [\d.]+',o)[0],'got to x',max(q[1] for q in way),'from',x0)
tot=0
for f,px in w:
  b=f.split('/')[-1].rsplit('.',1)[0]; t=None
  for l in part.split('\n'):
    if re.search(r'(^|/|\s)'+re.escape(b)+r'(-[\w-]{8})?\.webp asked',l): v=l.rsplit(' ',1)[1]; t=99 if v=='-' else float(v)
  need=next((q[0] for q in way if abs(q[1]-x0)+abs(q[2]-y0)>=px or px<2),None)
  if t and t>0 and need is not None and t>need: tot+=t-need; print(f'   {f}: he is there at {need:.1f} s, it is in at {t:.1f} s: {t-need:.1f} s late')
print('   late in all',round(tot,1),'s')
