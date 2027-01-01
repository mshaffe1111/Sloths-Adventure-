"""carve.py (ART-W6, 1-1): the name cut into the log with a knife: our own letter shapes (carvePlan.ts), a real groove with two walls, lit from the sun's side, no glow. python3 carve.py <out.png>"""
from comp import *
import re
G={m[0]:[[float(x) for x in s.split(',')] for s in re.findall(r'\[([\d., -]+)\]',m[1])] for m in re.findall(r"^  ([A-Z]): (\[\[.*\]\]),$",open(S+'fr/src/components/title/carvePlan.ts').read(),re.M)}
im=load(A+'front/namelog.webp'); H,W=im.shape[:2]; K=3
def row(txt,gap,space,x0,x1,y0,h,g,sd):
    u=h/6; L=[]; x=0
    for ch in txt:
        if ch==' ': x+=space; continue
        L.append((ch,x)); x+=4+gap
    wd=x-gap; sx=min((x1-x0)/wd,u*1.12); ox=(x0+x1)/2-wd*sx/2; r=np.random.default_rng(sd); m=np.zeros((H*K,W*K),np.uint8); w=h*g
    for ch,lx in L:
        for st in G[ch]:
            p=np.array(st).reshape(-1,2); q=np.stack([ox+(lx+p[:,0])*sx,y0+p[:,1]*u],1)+r.normal(0,w*.05,p.shape); cv2.polylines(m,[np.round(q*K*8).astype(np.int32)],False,255,int(w*K),cv2.LINE_AA,3)
            for a,b in((q[0],q[1]),(q[-1],q[-2])): # the knife goes in and comes out in a point
                d=(a-b)/np.linalg.norm(a-b); n=np.array([-d[1],d[0]]); cv2.fillPoly(m,[np.round(np.array([a+n*w*.5,a+d*w*.55,a-n*w*.5,b*.2+a*.8])*K*8).astype(np.int32)],255,cv2.LINE_AA,3)
    return m,w
def cut(im,m,w,up=0.,L=(-.62,-.60)):
    d=cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,5)/K; d=cv2.resize(d,(W,H),interpolation=cv2.INTER_AREA); a=cv2.resize(m.astype(np.float32)/255,(W,H),interpolation=cv2.INTER_AREA)
    z=-np.minimum(d,w*.5); zb=blur(z,.8); gx=cv2.Sobel(zb,cv2.CV_32F,1,0)/8; gy=cv2.Sobel(zb,cv2.CV_32F,0,1)/8; t=(gx*-L[0]+gy*-L[1]) # + = the wall that looks at the sun
    f=np.clip(d/(w*.5),0,1)[...,None]; g=np.random.default_rng(3).random((H//2,W//26)).astype(np.float32); g=cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC)[...,None]
    if w<16: t=blur(t,1.4)*.55
    sh,wall=np.array([.20,.085,.035]),np.array([1.,.84,.50]); c=sh+(wall-sh)*np.clip(.5+up+t*1.9,0,1)[...,None]; c=c*(.92+.16*g)*(1-f**3*.22)
    o=im.copy(); far=np.clip(blur(a,w*.26)*1.5,0,1); sx,sy=int(round(w*.10)),int(round(w*.13)); lip=np.clip(np.roll(np.roll(a,sx,1),sy,0)-a,0,1)[...,None]; o[...,:3]=o[...,:3]*(1-(far*(1-a)*.72)[...,None]); o[...,:3]+=(np.array([1.,.86,.64])-o[...,:3])*lip*.62
    e=np.clip(cv2.dilate(a,np.ones((3,3)))-a,0,1)[...,None]; o[...,:3]=o[...,:3]*(1-e*.55); o[...,:3]=o[...,:3]*(1-a[...,None])+c*a[...,None]; o[...,:3]=o[...,:3].clip(0,1); return o
def name():
    o=im.copy(); m,w=row('SLOTHS',2.5,3,165,975,182,164,.235,5); o=cut(o,m,w,.24); m,w=row('RAINFOREST ADVENTURES',2.35,4.2,118,1016,396,58,.20,6); return cut(o,m,w,.40)
if __name__=='__main__': o=name(); Image.fromarray((o*255).round().astype(np.uint8),'RGBA').save(sys.argv[1])
