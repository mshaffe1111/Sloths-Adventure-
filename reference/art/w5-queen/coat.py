"""HER COAT, HER LACE AND HER NECK (ART-W6, 12-30, the lead: as sharp as her eyes). Her old picture is 80 px wide and was enlarged eight times; its colours stay, laid soft underneath, and every hair on it is painted anew, one stroke each.
The lace is the lace of her own tables (w5-tabletop.webp). $0"""
import numpy as np,cv2
from scipy import ndimage as nd
U=8
def soft(b,s,skip=None):
    """the colours of `b`, blurred by s source px; `skip`: what is not to count"""
    w=(b[...,3]/255*(1 if skip is None else 1-skip)).astype(np.float32); f=4; sm=lambda q:cv2.resize(q,None,fx=1/f,fy=1/f,interpolation=cv2.INTER_AREA); W=cv2.GaussianBlur(sm(w),(0,0),s*U/f)+1e-4; c=b[...,:3]/np.maximum(b[...,3:]/255,1e-3)
    o=np.dstack([cv2.GaussianBlur(sm(np.ascontiguousarray(c[...,i])*w),(0,0),s*U/f)/W for i in range(3)]); return cv2.resize(o,(b.shape[1],b.shape[0]),interpolation=cv2.INTER_CUBIC)
def coat(b,way,n=26,long=5.2,wide=.52,ink=.9,seed=1,skip=None,blur=1.6,rise=.96,calm=None):
    """b: a part, premultiplied, U dots a source px. way(x, y): which way her hair lies there (source px in, a direction out). n: hairs a hundred source px squared; long, wide: of a hair (source px); ink: how much of the rim is her outline"""
    rng=np.random.default_rng(seed); al=b[...,3]; h,w=al.shape; base=np.clip(soft(b,blur,skip)*rise,0,255); d=cv2.distanceTransform((al>127).astype(np.uint8),cv2.DIST_L2,5)/U
    o=np.ascontiguousarray(base.astype(np.float32).copy()); ys,xs=np.where(al[::4,::4]>127); area=len(ys)*16/U/U; N=int(area*n/100*10); k=rng.integers(0,len(ys),N); X=xs[k]*4/U+rng.random(N)*.5; Y=ys[k]*4/U+rng.random(N)*.5; dx,dy=way(X,Y); q=np.hypot(dx,dy)+1e-6; dx,dy=dx/q,dy/q
    order=np.argsort(dx*X*.0+Y+rng.random(N)*6); clump=np.sin(X*1.1+3*np.sin(Y*.7))*np.sin(Y*.9+2*np.sin(X*.8))
    for i in order:
        L=long*(.6+.8*rng.random()); a=(rng.random()-.5)*.5+clump[i]*.28; ca,sa=np.cos(a),np.sin(a); vx,vy=dx[i]*ca-dy[i]*sa,dx[i]*sa+dy[i]*ca; c=base[min(h-1,int(Y[i]*U)),min(w-1,int(X[i]*U))]
        z=rng.random(); f=.62+.16*rng.random() if z<.26 else (.88+.12*rng.random() if z<.6 else 1.08+.22*rng.random()); f*=1+.10*clump[i]; f=1+(f-1)*(1 if calm is None else calm(X[i],Y[i])); col=np.clip(c*f+(8*(f>1.2)),0,255); W=wide*(1.0 if z>=.6 else .72)*(.7+.6*rng.random()); bend=(rng.random()-.5)*.35*L
        t=np.linspace(0,1,6); px=X[i]+vx*L*t-vy*bend*t*(1-t)*4*.5; py=Y[i]+vy*L*t+vx*bend*t*(1-t)*4*.5; r=W*np.array([.45,.9,1,.8,.45,.02]); p=np.r_[np.c_[px-vy*r,py+vx*r],np.c_[px+vy*r,py-vx*r][::-1]]*U; cv2.fillPoly(o,[np.int32(p*8)],col.tolist(),cv2.LINE_AA,3)
    m=np.clip((d-ink)*3,0,1)[...,None]; c=b[...,:3]/np.maximum(b[...,3:]/255,1e-3); o=c*(1-m)+np.clip(o,0,255)*m; return np.dstack([o*al[...,None]/255,al]).astype(np.float32)
def along(pts):
    """hair that lies along a leg, a little outward on both sides"""
    p=np.array(pts,float); L=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; s=np.linspace(0,L[-1],200); q=np.c_[np.interp(s,L,p[:,0]),np.interp(s,L,p[:,1])]; g=np.gradient(q,axis=0); g/=np.hypot(*g.T)[:,None]
    def way(x,y): i=np.argmin((x[:,None]-q[:,0])**2+(y[:,None]-q[:,1])**2,1); t=g[i]; side=(x-q[i,0])*-t[:,1]+(y-q[i,1])*t[:,0]; a=np.clip(side/7,-1,1)*.75; return t[:,0]*np.cos(a)-t[:,1]*np.sin(a),t[:,0]*np.sin(a)+t[:,1]*np.cos(a)
    return way
def lace(b,T):
    """the front half of the lace on her table, laid over her brow: its scallops hang to her eyes, its web runs up over her head"""
    h,w=b.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32)/U; q=(x-40)/33.; hem=25.2-9.5*q*q; up_=hem-y; tier=12.2-3.0*q*q; r=np.where(up_<tier,1.0-up_/tier*.36,1.0-(up_-tier)/tier*.36); r=np.where(up_>2*tier,1.0-(up_-2*tier)/tier*.36,r); a=np.pi/2-q*1.36; g=cv2.cvtColor(np.clip(T[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB)[...,0].astype(np.float32); hue=T[...,:3].max(-1)-T[...,:3].min(-1); g=np.where(hue>60,60,g); g=cv2.resize(g,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC); g=cv2.GaussianBlur(g,(0,0),1.5)
    # (the lace is an oval of 204 by 67 round (224, 70); how far its scallops reach goes with the angle)
    v=cv2.remap(g,((224+204*r*np.cos(a))*4+1.5).astype(np.float32),((70+67*r*np.sin(a))*4+1.5).astype(np.float32),cv2.INTER_CUBIC,borderValue=0); v=cv2.GaussianBlur(v,(0,0),1.2); m=np.clip((v-168)/16+.5,0,1)*(up_>-3); inn=b[...,3]/255
    l,k=nd.label((up_>tier+.15)&(m<.5)); low=np.unique(l[(l>0)&(np.abs(r-.985)<.012)]); gap=cv2.GaussianBlur(cv2.dilate(np.isin(l,low[low>0]).astype(np.float32),np.ones((3,3))),(0,0),1.); fall=np.clip(cv2.GaussianBlur(np.roll((m*(up_>tier)).astype(np.float32),9,0),(0,0),4),0,1)*gap; m=np.maximum(m,gap) # (between its scallops the row beneath shows)
    body=nd.binary_closing(m>.5,iterations=26); rim=np.clip(cv2.GaussianBlur(cv2.dilate(m,np.ones((7,7))),(0,0),1.1),0,1); sh=np.clip(cv2.GaussianBlur(np.roll(m,6,0),(0,0),3.5),0,1)*.55; o=b.copy(); o[...,:3]*=(1-sh*inn)[...,None]; k=(rim*inn*.92)[...,None]; o[...,:3]=o[...,:3]*(1-k)+np.array((58,38,38),np.float32)*k
    lit=np.clip(1.02-.16*q*q-.10*np.clip((y-14)/12,0,1),0,1.05); c=np.array((255,246,234),np.float32)*(lit*(1-.13*gap-.2*fall))[...,None]; k=(m*inn)[...,None]; o[...,:3]=o[...,:3]*(1-k)+c*k
    for e in (tier,2*tier): o[...,:3]*=(1-0*inn)[...,None]
    d=cv2.distanceTransform((b[...,3]>127).astype(np.uint8),cv2.DIST_L2,5)/U; k=np.clip((.85-d)*4+.5,0,1)[...,None]*inn[...,None]; o[...,:3]=o[...,:3]*(1-k)+np.array((30,18,18),np.float32)*k; return o

def neck(fur,Z=8):
    """her throat, a tuft of her own fur under her chin, and on it the General's iron as the cat wears it (w3-cat/pack.py band): one closed grey band with round studs that goes up behind her head on both sides. World px, from the middle of her face; the red stone is the code's, at NECK_STONE. -> picture, its point"""
    W,H=150,84; cx,cy=75,10; b=np.zeros((H*Z,W*Z,4),np.float32); y,x=np.mgrid[0:H*Z,0:W*Z].astype(np.float32)/Z; x-=cx; y-=cy; a=np.arctan2(y-14,x); w=1+.022*np.sin(a*23)+.018*np.sin(a*41+1); d=(1-np.hypot(x/50,(y-14)/43.5)/w)*43.5; al=np.clip(d*Z*.8+.5,0,1)*255
    col=np.array((92,66,60),np.float32)*(1.0-.42*np.clip((y-36)/22,0,1))[...,None]; b=np.dstack([col*al[...,None]/255,al]).astype(np.float32); b=coat(b,lambda X,Y:((X-cx)*.8,(Y-cy)+18),n=20,long=8,wide=.8,ink=1.7,seed=11,blur=1.); k=np.clip((1.7-d)*Z*.6+.5,0,1)[...,None]*al[...,None]/255; b[...,:3]=b[...,:3]*(1-k)+np.array((26,16,16),np.float32)*k
    t=np.linspace(-.08*np.pi,1.08*np.pi,700); M=np.c_[cx+50.5*np.cos(t),cy+12+37.5*np.sin(t)]; return band(b,M,9.5,Z),(cx,cy)
def band(b,M,wide,z,studs=(.16,.27,.38,.62,.73,.84)):
    h,w=b.shape[:2]; M=M*z; yy,xx=np.mgrid[0:h,0:w]; from scipy.spatial import cKDTree as KT; P=np.c_[xx.ravel(),yy.ravel()]; dd,i=KT(M).query(P); T_=np.gradient(M,axis=0); T_/=np.hypot(*T_.T)[:,None]; r=P-M[i]; v=((r*np.c_[-T_[i,1],T_[i,0]]).sum(1)/(wide*z/2)).reshape(h,w); past=(np.abs((r*T_[i]).sum(1))>.6*z).reshape(h,w); u=(i/(len(M)-1.)).reshape(h,w)
    ins=np.clip((1-np.abs(v))*wide*z/2/1.2+.5,0,1)*(~past); dn=1-.42*np.clip(np.abs(u-.5)*2-.35,0,1)**1.3*1.5; l=(106+38*np.exp(-((v+.12)/.42)**2)-26*np.clip(np.abs(v)-.55,0,1)/.45)*dn; ink=np.clip((np.abs(v)-.78)/.10,0,1); l=l*(1-ink)+15*ink; l*=1-.22*np.exp(-((np.abs(v)-.60)/.05)**2); c=np.stack([l*.90,l*.95,l*1.05],-1)
    for q in studs:
        n=int(q*(len(M)-1)); m,t=M[n],T_[n]; fl=np.sqrt(max(.2,1-(abs(q-.5)*2*.9)**2)); R=wide*z*.225; px,py=xx-m[0],yy-m[1]; e=np.hypot((px*t[0]+py*t[1])/fl,-px*t[1]+py*t[0])/R; k=np.clip((1.32-e)*R/1.5,0,1)[...,None]; c=c*(1-k)+np.array([13,14,19])*k
        k=np.clip((1-e)*R/1.5,0,1)[...,None]; s_=np.clip(1-np.hypot(px+R*.30,py+R*.38)/(R*1.45),0,1); g=(96+134*s_**.9)*fl**.5; c=c*(1-k)+np.stack([g*.92,g*.96,g*1.03],-1)*k
    al=b[...,3]/255; lie=1-.34*np.exp(-np.maximum(np.abs(v)-1,0)*wide/2/2.4)*(np.abs(v)>.9)*(~past); k=ins[...,None]; rgb=b[...,:3]*lie[...,None]*(1-k)+c*k*255/255; a2=np.maximum(al,ins); return np.dstack([rgb,a2*255]).astype(np.float32)
NECK_STONE=(0,12+37.5)
