import subprocess,re,json
def raw(p,o):return subprocess.run(['curl','-s','-m','100','-d',o,f'http://127.0.0.1:{p}'],capture_output=True,text=True).stdout
RS='(()=>{const e=window.__engine(),q=e.player;q.x=330;q.y=1310;q.vx=0;q.vy=0;q.hp=q.maxHp;return 1})()'
if __name__=='__main__':
 for side,x0 in (('left half',90),('right half',270)):
  for ms in (64,96,144):
   for bend in (0,30,40,50,65):
     row=[]
     for p in (5491,5492):
       subprocess.run(['curl','-s','-d',RS,f'http://127.0.0.1:{p}/ev'],capture_output=True);raw(p,'W300')
       X=x0+50;Y=640;ops=f'D1,{x0},{Y} M1,{X},{Y},90 W350';n=4
       for i in range(1,n+1):
         u=i/n;ops+=f' M1,{round(X-bend*u*u)},{round(Y-60*(1-(1-u)**2))},{ms//n}'
       a=raw(p,ops);r=raw(p,'W50 '*14);raw(p,'U1 W900')
       st=re.findall(r'x(-?\d+) y(-?\d+) v(-?\d+)/(-?\d+) \[(\w*)\]',r)
       x1=int(re.findall(r'x(-?\d+) ',a)[-1]);d=int(st[-1][0])-x1;k=[('R' if 'R' in q[4] else 'L' if 'L' in q[4] else '-') for q in st];jumped=any('air' in q for q in r.split('  '))
       row.append(f"{d:+4d} px {''.join(k)}{'' if jumped else ' NO JUMP'}")
     print(f'{side:10s} flick {ms:3d} ms bend {bend:2d} | old {row[0]} | new {row[1]}',flush=True)
