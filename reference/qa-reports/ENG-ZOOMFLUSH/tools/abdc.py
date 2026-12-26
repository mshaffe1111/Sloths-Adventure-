# ENG-ZOOMFLUSH: drawcheck base vs head, uncut: every scenario's every worst-spot number (DRAWCHECK_VERBOSE re-judge of each run's saved
# results) side by side, and each scenario's still (shots/) compared pixel by pixel. python3 abdc.py <base verbose> <head verbose> <base dir> <head dir>
import re,sys,os
from PIL import Image, ImageChops
def nums(f):
  d={}; cur=None
  for l in open(f):
    m=re.match(r'[✓✗] (\S+ \S+)',l)
    if m: cur=m.group(1); d[cur]={}; continue
    m=re.match(r'    (\w+) ([\d.]+) \(limit',l)
    if m and cur: d[cur][m.group(1)]=float(m.group(2))
  return d
a=nums(sys.argv[1]); b=nums(sys.argv[2]); same=0; diff=[]
for k in sorted(set(a)|set(b)):
  for m in sorted(set(a.get(k,{}))|set(b.get(k,{}))):
    x=a.get(k,{}).get(m); y=b.get(k,{}).get(m)
    if x==y: same+=1
    else: diff.append(f'  {k} {m}: base {x} head {y}')
print(f'NUMBERS: {len(set(a)|set(b))} scenarios, {same} numbers equal, {len(diff)} differ'); print('\n'.join(diff))
sa=os.path.join(sys.argv[3],'shots'); sb=os.path.join(sys.argv[4],'shots'); n0=0
print('STILLS (pixels differing of all, the box they fall in):')
for f in sorted(os.listdir(sa)):
  p=os.path.join(sb,f)
  if not os.path.exists(p): print(f'  {f}: no head still'); continue
  A=Image.open(os.path.join(sa,f)).convert('RGB'); B=Image.open(p).convert('RGB')
  if A.size!=B.size: print(f'  {f}: sizes differ {A.size} {B.size}'); continue
  d=ImageChops.difference(A,B); bb=d.getbbox()
  if not bb: n0+=1; print(f'  {f}: identical'); continue
  g=d.convert('L'); cnt=sum(1 for v in g.getdata() if v); mx=max(max(px) for px in d.getdata())
  print(f'  {f}: {cnt} of {A.size[0]*A.size[1]} differ, max {mx}, box {bb}')
print(f'STILLS identical: {n0} of {len(os.listdir(sa))}')
