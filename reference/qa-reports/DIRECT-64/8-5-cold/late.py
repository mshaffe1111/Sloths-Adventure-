# late.py port vw "cmds" [late ms=250]: like pk.py, but everything the hand SEES is `late` old before the finger answers it (ticks of 50 ms, a picture each).
# E<d>: thumb right, flick when the edge of what he stands on is seen within d px ; A<ms>: a second flick ms after ; U<y>: wait till his feet are SEEN below y ; r l s: thumb ; j: flick ; J: long flick
# p<ms> w<ms>: run, a picture kept at each tick (p: named in the print)
import sys, urllib.request, re, os, numpy as np
from PIL import Image
port,vw,cmds=sys.argv[1],int(sys.argv[2]),sys.argv[3].split(); LATE=int(sys.argv[4]) if len(sys.argv)>4 else 250; T=50
up=vw<500; SX,SY,JX,JY=(90,700,310,620) if up else (150,300,700,250); mark=f'/tmp/claude-0/s/964286206446/scratchpad/cold/down.{port}'
g=lambda q: urllib.request.urlopen(f'http://localhost:{port}/{q}').read().decode(); down=[os.path.exists(mark)]; hist=[]; t='?'; named=[]
def see():
    f=re.search(r'(\S+\.png)',g('shot')).group(1); a=np.asarray(Image.open(f).convert('RGB')).astype(int); r,gg,b=a[...,0],a[...,1],a[...,2]
    m=(r>130)&(r<215)&(gg>60)&(gg<140)&(b<100)&(r-b>70); ys,xs=np.nonzero(m); o={'f':f}
    if len(xs)>40:
        x,y=float(np.median(xs)),int(ys.max()); o.update(x=x,y=y)
        yy=min(y+14,a.shape[0]-1); row=a[yy]; solid=(abs(row[:,0]-93)<14)&(abs(row[:,2]-103)<14); k=int(x)
        while k<vw and solid[k]: k+=1
        o['edge']=k-x if solid[min(int(x),vw-1)] else None; o['ground']=bool(solid[min(int(x),vw-1)])
    q=(abs(r-255)<4)&(abs(gg-246)<5)&(abs(b-222)<8); ys,xs=np.nonzero(q[:, :]); o['lit']=[]
    if len(xs)>30:
        o['lit']=(float(np.median(xs)),float(np.median(ys)),len(xs))
    return o
def tick(ms=T):
    global t; t=g(f'run?ms={ms}').split('t=')[-1].strip(); o=see(); hist.append(o); return o
def old(): k=LATE//T; return hist[-1-k] if len(hist)>k else {}
def thumb(d):
    if d==0:
        if down[0]: g('up?id=1'); down[0]=False; os.path.exists(mark) and os.remove(mark)
        return
    if not down[0]: g(f'down?id=1&x={SX}&y={SY}'); tick(34); down[0]=True; open(mark,'w').close()
    g(f'move?id=1&x={SX+60*d}&y={SY}')
def flick(ms=150): g(f'down?id=2&x={JX}&y={JY}'); tick(34); g(f'move?id=2&x={JX}&y={JY-70}'); tick(ms//2); tick(ms-ms//2); g('up?id=2')
def run(ms,name=False):
    while ms>0: tick(min(T,ms)); ms-=T
    if name: named.append(f"{t}:{os.path.basename(hist[-1]['f'])[:4]}")
for c in cmds:
    if c in 'rls': thumb({'r':1,'l':-1,'s':0}[c])
    elif c=='j': flick()
    elif c=='J': flick(260)
    elif c[0]=='E':
        thumb(1); d=float(c[1:])
        for _ in range(80):
            tick(); o=old()
            if o.get('edge') is not None and o['edge']<=d: break
        named.append(f'jump@{t}'); flick()
    elif c[0]=='A': run(int(c[1:])); flick()
    elif c[0]=='F':
        d=float(c[1:] or 25); X=110; most=0; near=999
        for _ in range(120):
            tick(); o=old(); X=o.get('x',X)
            ok=o.get('lit') and o['lit'][0]>X-25; n=o['lit'][2] if ok else 0
            if ok and n>most: most=n; near=o['lit'][0]-X
            if ok and o['lit'][0]-X<=d: break
            if most>600 and near<110 and n<most*0.75: named.append('covered'); break
            if all('x' not in h for h in hist[-24:]): named.append(f'LOST@{t}'); print('lost',t,' '.join(named)); sys.exit()
        named.append(f"push@{t}"); flick()
    elif c[0]=='U':
        for _ in range(100):
            tick()
            if old().get('y',0)>float(c[1:]): break
        named.append(f'low@{t}')
    elif c[0]=='w': run(int(c[1:]))
    elif c[0]=='p': run(int(c[1:]),True)
print('t',t,{k:v for k,v in (hist[-1] if hist else {}).items() if k!='f'},' '.join(named))
