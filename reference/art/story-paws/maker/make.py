"""all rounds on the seven pages of main: writes reference/art/story-paws/pages/, and the before-and-after sheets"""
import sys,os,pickle
from r1 import *
import curepell as P, sheet, show
from count import W,U
OUT='/home/user/Sloths-Adventure-/reference/art/story-paws/'
C=frames('data.ts'); old=load(lambda a:f'cels-{a}.webp'); new={a:p.copy() for a,p in old.items()}; L=[]
a,X,Y,w,h=C['lp.salute_a']; bb=Image.open(f'cels-{a}.webp').convert('RGBA').crop((X,Y,X+w,Y+h)).getbbox(); P.DX,P.DY=bb[0],bb[1]; P.cure(new)
def B(k,x,y,N): L.append(k); return Box(new,C,k,x,y,N)
more(B,new,C); claws(B); import r2; r2.small(B); r2.grandma(B); import r3; r3.general(B,C,old); import r4; r4.C.update(C); PA=r4.Art(new,old); r4.pell(PA); L+=PA.used; pickle.dump(dict(new=new,L=L),open('r1.pkl','wb'))
os.makedirs(OUT+'pages',exist_ok=True)
for a in range(7):
    o,n=[(p[a]*255).round().clip(0,255).astype(np.uint8) for p in(old,new)]; ch=(o!=n).any()
    if ch: Image.fromarray(n,'RGBA').save(OUT+f'pages/cels-{a}.webp',quality=90,method=6); print(a,o.shape,os.path.getsize(f'cels-{a}.webp')//1024,'->',os.path.getsize(OUT+f'pages/cels-{a}.webp')//1024,'KB')
    # nothing outside the cels that were meant
    d=(np.abs(o.astype(int)-n).max(2)>0)
    for k in set(L)|{'pk.box_sit_dream','pk.box_sit_smile','pk.box_sit_wind'}|{k for k in C if k.startswith('lp.')}:
        b,X,Y,w,h=C[k]
        if b==a: d[Y:Y+h,X:X+w]=False
    print('  changed outside:',d.sum())
