"""The night sky above World 8's forest (backdrops/w8night-sky.webp), made of the forest picture's own paint: python3 nightsky.py <repo> <out.png> <look.jpg> <repo>/reference/art/w8-night-sky/old-strip.webp ; then webp, quality 86 (needs scipy)
Its stars stand where the old strip had them. The tree goes on: its trunk along its own lean, its crown of its own leaf clumps, turned, at two depths."""
import sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd
R,OUT=sys.argv[1],sys.argv[2]; D=R+'/src/assets/backdrops/'
OLD=sys.argv[4] if len(sys.argv)>4 else D+'w8night-sky.webp'
s=np.asarray(Image.open(OLD).convert('RGBA')).astype(float); far=Image.open(D+'w8night-far.webp').convert('RGB'); f=np.asarray(far).astype(float)
H,W=s.shape[:2]; J=H-65   # row J lies on the forest picture's first row (scenery.ts SKY_OVERLAP)
rng=np.random.default_rng(87)
def smooth(x,a,b): u=np.clip((x-a)/(b-a),0,1); return u*u*(3-2*u)
t=np.clip(np.arange(H)/J,0,1)[:,None]; top=np.array([7,11,34.]); night=(top+(np.array([24,42,112.])-top)*t**1.35)[:,None,:].repeat(W,1)
# (its blue at the join is the forest picture's own, column by column)
q=f[:10]; sk=(q[...,2]-q[...,1]>58)&(q[...,0]<60); c=np.array([[q[:,x][sk[:,x]].mean(0) if sk[:,x].sum()>5 else [np.nan]*3 for x in range(W)]])[0]; ok=~np.isnan(c[:,0]); xi=np.arange(W); c=np.stack([np.interp(xi,xi[ok],c[ok,k],period=W) for k in range(3)],-1); c=nd.gaussian_filter1d(c,25,axis=0,mode='wrap')
w=smooth(np.arange(H),J-190,J)[:,None,None]; night=night*(1-w)+c[None]*w; out=night.copy(); cover=np.zeros((H,W))
def put(img,a,x,y):   # img (h,w,3), its shape a, its left top corner; the picture goes round
    h,w=a.shape; y0,y1=max(0,y),min(H,y+h)
    if y1<=y0: return
    yy=np.arange(y0,y1); xx=(np.arange(w)+x)%W; ix=np.ix_(yy,xx); q=a[y0-y:y1-y,:,None]; out[ix]=out[ix]*(1-q)+img[y0-y:y1-y]*q; cover[ix]=np.maximum(cover[ix],q[...,0])
# the clumps, cut from the blue behind them
def clump(x0,y0,x1,y1):
    q=f[y0:y1,x0:x1]; a=1-smooth(q[...,2]-q[...,1],38,56); a[(q[...,0]>120)]=0; lab,n=nd.label(a>.5); size=nd.sum(a>.5,lab,range(n+1)); a=a*nd.binary_dilation(lab==int(np.argmax(size)),iterations=2)
    a=np.maximum(a,nd.binary_fill_holes(a>.5)*1.0); h,w=a.shape; u=(np.arange(w)/(w-1)*2-1)[None]; v=(np.arange(h)/(h-1))[:,None]; a=a*(1-smooth(np.sqrt(.92*u*u+(1-v)**2*.95),.93,1.12))*smooth(v,.02,.24); return q,a
C=[clump(*b) for b in ((1062,0,1352,210),(1318,0,1540,106),(2002,0,2166,84),(2168,0,2376,180),(2340,40,2444,214),(466,0,622,166),(122,100,214,182))]
def leaf(i,cx,base,size,dim,blue,flip,turn):   # lobes up; `base`: the row its cut side stands on
    if cx>1180: flip=i==3   # (at the crown's two ends its leaves look out, never its cut side)
    if cx<-400: flip=i==0
    q,a=C[i]; h,w=a.shape; k=min(size/w,1.12); im=Image.fromarray(np.dstack([q,a*255]).clip(0,255).astype('uint8'),'RGBA').transpose(Image.FLIP_TOP_BOTTOM)
    if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    im=im.resize((max(8,int(w*k)),max(8,int(h*k))),Image.LANCZOS).rotate(turn,expand=True,resample=Image.BICUBIC); z=np.asarray(im).astype(float); al=z[...,3]/255; y=base-z.shape[0]
    col=z[...,:3]*dim; rows=np.clip(np.arange(y,y+z.shape[0]),0,H-1); col=col*(1-blue)+night[rows,0][:,None,:]*blue; put(col,al,int(cx-z.shape[1]/2)%W,y)
# how high the crown stands over x: the big tree's (its trunk goes in at about 480), the one on the right runs into it round the picture's edge
def high(x):
    x=(x+640)%W-640; u=(x-420)/(1130 if x>420 else 1040); return max(0,1-abs(u)**2.2)*250*(1+.13*np.sin(x/97.)+.09*np.sin(x/41.+1)) if abs(u)<1 else 0
gap=lambda x:1520<x%W<2030
def ring(step,lo,hi,size,dim,blue,pick,holes):
    for x in np.arange(-640,1540,step):
        x=x+rng.uniform(-.3,.3)*step; h=high(x)
        if x<-580 or x>1470 or h<12 or rng.random()<holes: continue
        k=rng.uniform(lo,hi); z=size*rng.uniform(.78,1.25)*(.55+.45*min(1,h/200)); leaf(int(rng.choice(pick if -420<x<1250 else (0,3))),x,int(J+14-h*k+z*.38),z,dim*rng.uniform(.9,1.06),blue,rng.random()<.5,rng.uniform(-16,16))
# behind: far leaves, half in the night; the dark of the crown itself; before it the nearer ones, row over row
ring(60,.8,1.1,190,.72,.52,(0,3,1),.1)
yy=np.arange(H)[:,None]; hh=np.array([high(x) for x in np.arange(W)]); hh=nd.gaussian_filter1d(hh,30,mode='wrap'); body=smooth(yy-(J-hh*.62)[None],0,34)*(hh>20)[None]; dark=np.array([12,30,40.]); put(np.broadcast_to(dark,(J,W,3)).copy(),body[:J],0,0)
ring(70,.56,.84,215,.74,.26,(0,3,4),.12)
ring(74,.26,.54,225,.8,.1,(0,3,4,1),.22)
# the forest picture's own first rows, for a hand's breadth, so that nothing breaks at the join
N=64; up=f[1:N+1][::-1]; is_=1-smooth(up[...,2]-up[...,1],38,56); is_[up[...,0]>120]=0; is_=is_*nd.binary_dilation(nd.binary_opening(is_>.5,np.ones((15,15))),iterations=3); put(up,nd.gaussian_filter(is_,1)*smooth(np.arange(N),4,N-8)[:,None],0,J-N); out[J:]=f[:H-J]
# the trunk, along its own lean, up into the leaves
P=104; tr=f[0:P].copy(); ys=np.arange(P)[:,None]; xs=np.arange(W)[None]; l=373-.68*ys; r=528-.59*ys; a=smooth(xs-l,0,4)*smooth(r-xs,0,4); put(tr*.93,a*smooth(ys,0,40)*(1-smooth(ys,P-26,P-3)),66,J-P+1)
for i_,x,y_,z_,g_,t_ in ((3,470,58,170,True,9),(0,548,46,190,False,-7),(3,516,80,150,False,3)): leaf(i_,x,J-y_+22,z_,.8,.08,g_,t_)   # (and in among the leaves its end is hidden)
for x in np.arange(-630,1530,104):
    x=x+rng.uniform(-24,24)
    if high(x)>14 and not 330<x<640: leaf(int(rng.choice((0,1,3,2) if -420<x<1250 else (0,3))),x,J+int(rng.uniform(8,62)),rng.uniform(170,235)*(.6+.4*min(1,high(x)/160)),.86,.04,rng.random()<.5,rng.uniform(-9,9))
# the stars it had: the small ones pale, the big ones the forest picture's own gold; none before a leaf
m0=s[...,:3].max(2); r_,b_=s[...,0],s[...,2]; e=np.clip((m0-nd.median_filter(m0,size=15))/150,0,1); e[~nd.binary_dilation((r_>70)&(r_>b_+12),iterations=2)]=0
lab,n=nd.label(e>.12); size=nd.sum(np.ones_like(e),lab,range(n+1)); hid=nd.gaussian_filter(cover,2); small=np.where(size[lab]>60,0,e)*(1-np.clip(hid*3,0,1)); small[J-50:]=0; out=out*(1-small[...,None])+np.array([226,236,255.])*small[...,None]
own=[]
for x,y,z in ((1486,172,38),(1214,343,42),(922,302,33),(1371,493,33),(1002,414,24)):
    p=9; q=f[y-p:y+z+p,x-p:x+z+p]; rim=np.median(np.concatenate([q[0],q[-1],q[:,0],q[:,-1]]),0); own.append(np.clip((q[...,0]-rim[0])/(250-rim[0]),0,1))
last=[]
for sz,i in sorted(((size[i],i) for i in range(1,n+1) if size[i]>60),reverse=True):
    ys_,xs_=np.where(lab==i); y,x=int(ys_.mean()),int(xs_.mean()); z=int(20+10*min(1,sz/500))
    if y>J-60 or y<30 or cover[max(0,y-z):y+z,:][:,np.arange(x-z,x+z)%W].max()>.1 or any(min(abs(x-u),W-abs(x-u))<150 and abs(y-v)<90 for u,v in last) or len(last)>=16: continue
    last.append((x,y)); g=np.asarray(Image.fromarray((own[len(last)%5]*255).astype('uint8')).resize((z,z),Image.LANCZOS)).astype(float)/255; ix=np.ix_(np.arange(y-z//2,y-z//2+z),np.arange(x-z//2,x-z//2+z)%W); out[ix]=out[ix]*(1-g[...,None])+np.array([255,226,140.])*g[...,None]
res=np.dstack([out,s[...,3]]).clip(0,255).round().astype('uint8'); Image.fromarray(res,'RGBA').save(OUT)
if len(sys.argv)>3:
    def joined(k): a=k[...,3:]/255.; h=H+420; c=np.zeros((h,W,3)); c[J:]=f[:h-J]; c[:H]=c[:H]*(1-a)+k[...,:3]*a; return Image.fromarray(c.clip(0,255).astype('uint8'))
    B=joined(res.astype(float)); B=Image.fromarray(np.roll(np.asarray(B),500,axis=1)); B.thumbnail((1800,1800)); B.save(sys.argv[3],quality=90); print(B.size,len(last))
