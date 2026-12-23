import subprocess,re,sys,json
from concurrent.futures import ThreadPoolExecutor
def L(*p): return ':'.join(f'{x},{y}' for x,y in p)
def rooms(s):
  e=s=='easy'; D=dict(r3=4186,r4=3756,r7=2855,r10=2569,r8=2123,r12=1897,r13=1545) if e else dict(r3=4136,r4=3706,r7=2805,r10=2519,r8=2007,r12=1781,r13=1429)
  o={}
  def R(k,x0,*pts): o[k]=L(*[(x0+a,D[k.split()[0]]-u) for a,u in pts])
  R('r3',2200,(60,0),(138,50),(226,100),(314,150),(400,200))
  R('r4',2200,(400,0),(194,60),(35,226))
  R('r7',2200,*([(80,0),(160,56),(262,126),(400,226)] if e else [(80,0),(246,60),(400,226)]))
  R('r10',3730,(230,0),(324 if e else 326,96 if e else 70),(420,236))
  R('r8',5090,*([(60,0),(148,56),(238,142),(400,226)] if e else [(60,0),(184,36),(290,70),(400,226)]))
  R('r12',5700,(405,36),(314,86),(226,136),(138,186),(45,232),*([(229,286)] if e else [(236,292)]),(400,352))
  R('r13 tune',6310,(45,0),(138,50),(226,100),(314,150),(405,200))
  R('r13 leap',6310,*([(400,200),(224,232),(35,280)] if e else [(400,200),(124,195),(30,361)]))
  return o

def run(a):
  s,k,l=a
  out=subprocess.run(['npx','tsx','tools/difficulty/hand.ts','5-9','--n','300','--setting',s,'--leaps',l],capture_output=True,text=True).stdout
  r={}
  for w in ('sure','ordinary','child'):
    m=re.search(rf'^\s*{w}\s+about\s+(\d+) in 100 miss \((\d+)',out,re.M); r[w]=int(m[2])/300 if m else None
  return s,k,r,(out[-300:] if None in r.values() else '')
J=[(s,k,l) for s in ('normal','easy') for k,l in rooms(s).items()]
tot={}
with ThreadPoolExecutor(4) as ex:
  for s,k,r,err in ex.map(run,J):
    print(s,k,{w:(None if v is None else f'{round(100*v)}% -> {v/(1-v):.2f}') for w,v in r.items()},err)
    for w,v in r.items():
      if v is not None: tot[(s,w)]=tot.get((s,w),0)+v/(1-v)
print({f'{a} {b}':round(v,2) for (a,b),v in tot.items()})
