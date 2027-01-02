"""Meeca carving (meeca-carve.webp): her nose back, a clean hairpin, three claws, the far hand whole. ART-W6, by hand"""
import numpy as np,cv2,sys
from PIL import Image
from scipy import ndimage as nd
from cvg import R,grid
Z=10; BK=(.035,.02,.02)
a=np.asarray(Image.open('hd/meeca-carve.webp').convert('RGBA')).astype(np.float32)/255; new=a.copy()
fr=lambda k,s=a:(lambda x,y,w,h:s[y:y+h,x:x+w])(*R[k])
HEAD={12:(0,0),13:(-1,0),14:(0,0),15:(-1,0),16:(-1,0),17:(-1,0),18:(-1,1),19:(0,1),20:(-1,1),21:(-1,1),22:(-1,1),23:(-1,1)}; FAR={12:-2,13:-3,14:-2,15:-1,16:0,17:0,18:-2,19:-2,20:-3,21:-3,22:-4,23:-4}
def up(p): q=p.copy(); q[...,:3]*=q[...,3:]; return cv2.resize(q,None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC).clip(0,1)
def over(c,col,m): c[:]=c*(1-m[...,None])+np.array((*col,1),np.float32)*m[...,None]
def poly(c,q,bl=.25): m=np.zeros(c.shape[:2],np.uint8); cv2.fillPoly(m,[np.round(np.array(q)*Z+Z/2).astype(np.int32)],255,cv2.LINE_AA); return cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),bl*Z)
from brush import curve
def line(c,q,w,col,bl=.25): m=np.zeros(c.shape[:2],np.uint8); cv2.polylines(m,[np.round(curve(q)*Z+Z/2).astype(np.int32)],False,255,int(w*Z),cv2.LINE_AA); over(c,col,cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),bl*Z))
def claw(c,b,t,w,bend=.6):
    b,t=np.array(b,float),np.array(t,float); d=t-b; n=np.array([-d[1],d[0]])/np.hypot(*d); s=np.linspace(0,1,30)[:,None]; q=b+d*s+n*bend*np.sin(np.pi*s); r=w*(1-s**2.2)**.8; P=lambda e: np.vstack([q+n*(r+e),(q-n*(r+e))[::-1]])
    over(c,BK,poly(c,P(1.25))); line(c,[b-n*(w+.6),b+n*(w+.6)],1.2,BK); over(c,(.95,.91,.80),poly(c,P(0),.2)); over(c,(.99,.97,.90),poly(c,np.vstack([q-n*r*.1,(q-n*r*.75)[::-1]]),.25)*.7)
HP=up(fr('carve_14'))
for k in R:
    n=int(k[-2:]); f=fr(k); h,w=f.shape[:2]; c=up(f); rgb=f[...,:3]
    br=(f[...,3]>.9)&(rgb[...,0]>.40)&(rgb[...,0]<.72)&(rgb[...,0]-rgb[...,2]>.115)&(rgb[...,1]<.52)&(rgb[...,1]>.24); br[:, :60]&=True
    L,_=nd.label(br); yy,xx=np.mgrid[0:h,0:w]; d=np.hypot(xx-108,yy-70)+1e3*~br; s=np.unravel_index(d.argmin(),d.shape); A=nd.binary_fill_holes(L==L[s]); A=nd.binary_opening(A,iterations=1)|(A&(yy>95)); L,_=nd.label(A); A=L==L[s]
    AU=cv2.GaussianBlur(cv2.resize(A.astype(np.float32),None,fx=Z,fy=Z,interpolation=cv2.INTER_LINEAR),(0,0),1.05*Z); D=nd.distance_transform_edt(AU<.5)/Z; arm=np.clip((2.55-D)*3,0,1); zone=poly(c,[(70,20),(w+5,20),(w+5,97),(103,97),(96,86),(70,88)],.1)
    body=c.copy()
    # the old claws, pin and crumbs away: all that is not arm, right of the face
    hx,hy=HEAD[n]; J=poly(c,[(97+hx,10),(w+5,10),(w+5,84),(90,84),(97+hx,74),(99+hx,60)],.1) if n!=16 else poly(c,[(97,10),(w+5,10),(w+5,84),(84,84),(80,70),(80,36),(97,36)],.1); J=np.maximum(J,poly(c,[(94.6,26),(104,26),(104,46),(94.9,44)],.1)) if n==15 else J; J=np.maximum(J,poly(c,[(x+FAR[n],y) for x,y in [(121,80),(150,80),(150,h),(119,h),(119,120.5),(124,118),(121,106)]],.1)) ; J=np.maximum(J,poly(c,[(97+hx,20),(w+5,20),(w+5,45),(97+hx,45)],.1)); c*=1-J[...,None]
    for s_ in {15:(94.9,34.5,1.9),16:(95.2,35,2.4)}.get(n,()) and [{15:(94.9,34.5,1.9),16:(95.2,35,2.4)}[n]]: e_=poly(c,[(s_[0]+s_[2]*np.cos(u),s_[1]+s_[2]*np.sin(u)) for u in np.linspace(0,6.28,24)],.1); J=np.maximum(J,e_); c*=1-e_[...,None]
    # her face from carve_14, where the nose is clean
    M=np.float32([[1,0,hx*Z],[0,1,hy*Z]]); H=cv2.warpAffine(HP,M,(c.shape[1],c.shape[0])); m=poly(c,[(x+hx,y+hy) for x,y in [(79,35),(101,35),(101,46),(102.6,52),(103.2,60),(99.5,66),(99,72),(96,74.5),(88,79),(79,83)]],.1)[...,None]; c[:]=c*(1-m)+H*m
    if n>=18: over(c,BK,poly(c,[(97.5,70),(99.5,67),(103,70),(99,80),(92,86.5),(84,90),(76,91),(77,88),(84,86),(90,81.5),(95.5,75)]))
    # the far hand, whole, against the trunk
    X=FAR[n]; p=lambda q:[(x+X,y) for x,y in q]; over(c,(.61,.44,.315),poly(c,p([(117.8,94.5),(122.5,89.5),(126.5,88),(129.5,91),(130.3,98),(129.5,106),(127.5,112),(125.5,115),(122.8,109),(119.8,101)]))); over(c,(.52,.34,.29),poly(c,p([(129,103),(130,106),(127.5,112.5),(125.5,115),(123.6,110.5)]),.5))
    line(c,p([(118,94.5),(120,101),(122,107.5),(125.2,115)]),2.6,(.20,.05,.09))
    line(c,p([(117,93.5),(121.5,89),(126.5,87),(130,90.5),(131,98),(130.2,106),(127.6,112.5),(123.5,116.6),(117.5,120.2)]),2.7,BK)
    for b,t in(((126.2,92.6),(134.3,91.2)),((126.8,98.8),(135,98.6)),((126.2,105),(134.3,106))): claw(c,p([b])[0],p([t])[0],2.1)
    # her near arm before it
    al=arm*np.clip(1-0*zone,0,1); o=body.copy(); z=(AU<.5)&(zone>.5); o[z]=(*BK,1); o[(AU<.5)&(zone<=.5)]=body[(AU<.5)&(zone<=.5)]; lim=np.where(zone>.5,1,np.where(np.mgrid[0:h*Z,0:w*Z][1]>112*Z,1,0)); al=al*lim; c[:]=c*(1-al[...,None])+o*al[...,None]
    # pin and claws
    ys,xs=np.nonzero(AU>.5); q=xs>86*Z; ty=ys[q].min(); tx=np.median(xs[q][ys[q]<ty+Z*.6])/Z; ty=ty/Z; top=lambda x:(lambda v: v[0]/Z if len(v) else ty+6)(np.nonzero(AU[:,int(min(x,w-1)*Z)]>.5)[0])
    py=ty-4.2; e=min(tx+23,w-2.5); line(c,[(tx-7.5,py-.6),(e,py+.4)],3.4,BK); line(c,[(tx-7.5,py-.6),(e-.6,py+.4)],1.3,(.80,.82,.86)); over(c,BK,poly(c,[(tx-8+3.4*np.cos(u),py-.6+3.4*np.sin(u)) for u in np.linspace(0,6.28,30)])); over(c,(.90,.47,.58),poly(c,[(tx-8+2.1*np.cos(u),py-.6+2.1*np.sin(u)) for u in np.linspace(0,6.28,30)],.2))
    for dx,(vx,vy) in((-1.5,(4,-9.5)),(4.6,(3.6,-9.6)),(10.4,(1.2,-9))): b=(tx+dx,top(tx+dx)-.6); claw(c,b,(b[0]+vx,b[1]+vy),2.35)
    g=cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA); ch=cv2.resize(np.maximum.reduce([J,m[...,0],(poly(c,[(74,80),(104,64),(104,94),(74,94)],.1) if n>=18 else m[...,0]),al*(zone>.2),poly(c,[(112,84),(w+5,84),(w+5,120),(112,120)],.1),poly(c,[(tx-14,0),(w+5,0),(w+5,ty+4),(tx-14,ty+4)],.1)]),(w,h),interpolation=cv2.INTER_AREA)>.02
    v=fr(k,new); G=np.concatenate([np.where(g[...,3:]>.004,g[...,:3]/np.maximum(g[...,3:],.004),0),g[...,3:]],2).clip(0,1); v[ch]=G[ch]
Image.fromarray((new*255).round().astype(np.uint8),'RGBA').save('hdnext/meeca-carve.png')
