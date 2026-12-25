# pk.py port vw "cmds": g<x> go to x (picture px) ; b bump (one flick) ; c<l|r> climb: flick, lean, flick again ; p<ms> run and keep a picture ; w<ms> ; hl/hr/s thumb. Finds him by his brown, in the picture only.
import sys, urllib.request, re, numpy as np
from PIL import Image
port,vw,cmds=sys.argv[1],int(sys.argv[2]),sys.argv[3].split()
up=vw<500; SX,SY,JX,JY=(90,700,310,620) if up else (150,300,700,250)
g=lambda q: urllib.request.urlopen(f'http://localhost:{port}/{q}').read().decode()
down=[False]; t=''
def run(ms): 
    global t; r=g(f'run?ms={ms}'); t=r.split('t=')[-1].strip()
def shot():
    r=g('shot'); f=re.search(r'(\S+\.png)',r).group(1); return f
def him():
    a=np.asarray(Image.open(shot()).convert('RGB')).astype(int); r,gg,b=a[...,0],a[...,1],a[...,2]
    m=(r>130)&(r<215)&(gg>60)&(gg<140)&(b<100)&(r-b>70); ys,xs=np.nonzero(m)
    return (None,None) if len(xs)<40 else (float(np.median(xs)),float(ys.max()))
def lean(d):
    if d==0:
        if down[0]: g('up?id=1'); down[0]=False
        return
    if not down[0]: g(f'down?id=1&x={SX}&y={SY}'); run(34); down[0]=True
    g(f'move?id=1&x={SX+60*d}&y={SY}')
def flick(): g(f'down?id=2&x={JX}&y={JY}'); run(34); g(f'move?id=2&x={JX}&y={JY-70}'); run(134); g('up?id=2')
for c in cmds:
    if c[0]=='g':
        X=float(c[1:])
        for _ in range(40):
            x,y=him()
            if x is None: run(66); continue
            if abs(x-X)<9: break
            lean(1 if X>x else -1); run(66 if abs(x-X)>30 else 34)
        lean(0); run(34)
    elif c=='b': flick()
    elif c[0]=='c':
        d=1 if c[1]=='r' else -1; flick(); run(34); lean(d); flick(); run(300); lean(0); run(100)
    elif c[0]=='w': run(int(c[1:]))
    elif c[0]=='p': run(int(c[1:])); f=shot()
    elif c in('hl','hr'): lean(1 if c=='hr' else -1)
    elif c=='s': lean(0)
x,y=him(); print(f't={t} x={x} feet={y}')
