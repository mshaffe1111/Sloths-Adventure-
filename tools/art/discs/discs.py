"""discs.py (ART-W6, 1-1): the map's three stage discs (done, next, locked), 192 px, painted at four times that, light from the upper left. python3 discs.py <out folder>"""
from comp import *
from scipy.interpolate import splprep,splev
K=4; N=192*K; yy,xx=np.mgrid[0:N,0:N].astype(np.float32); C=N/2; INK=np.array([.13,.07,.05]); OUT=sys.argv[1]; R=lambda cx=C,cy=C: np.hypot(xx-cx,yy-cy)/K
ss=lambda a,b,x: np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def cur(*p): t,_=splprep(np.array(p,float).T,s=0,k=min(3,len(p)-1)); return np.array(splev(np.linspace(0,1,90),t)).T
def poly(p): m=np.zeros((N,N),np.uint8); cv2.fillPoly(m,[np.round(np.array(p)*K*8).astype(np.int32)],255,cv2.LINE_AA,3); return m.astype(np.float32)/255
def stroke(p,w): m=np.zeros((N,N),np.uint8); cv2.polylines(m,[np.round(np.array(p)*K*8).astype(np.int32)],False,255,int(round(w*K)),cv2.LINE_AA,3); return m.astype(np.float32)/255
def lay(c,rgb,m): m=m[...,None]; c[...,:3]=rgb*m+c[...,:3]*(1-m); c[...,3:]=m+c[...,3:]*(1-m)
def shape(c,m,rgb,ink=3.2): # a flat shape with its dark line, a light and a dark side
    d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5)/K; z=np.sqrt(np.clip(1-(1-np.clip(d/11,0,1))**2,0,1))*11; z=blur(z.astype(np.float32),K*1.2); gx=cv2.Sobel(z,cv2.CV_32F,1,0,ksize=5)/128*K; gy=cv2.Sobel(z,cv2.CV_32F,0,1,ksize=5)/128*K; l=np.clip(-(gx*.62+gy*.62),-1,1)[...,None]
    q=np.broadcast_to(np.array(rgb,np.float32),(N,N,3))*(1+.34*l); q=q+(1-q)*np.clip(l,0,1)*.16; k=(1-ss(ink-.7,ink+.7,d))[...,None]; lay(c,(q*(1-k)+INK*k).clip(0,1).astype(np.float32),m)
def leaf(c,a,b,w,rgb,bend=.18): # from its stalk a to its tip b
    a,b=np.array(a,float),np.array(b,float); v=b-a; n=np.array([-v[1],v[0]]); m=a+v*.5+n*bend; side=lambda s:cur(a,a+v*.28+n*bend*.7+n/np.hypot(*n)*w*s*.95,a+v*.62+n*bend*.8+n/np.hypot(*n)*w*s*.8,b); shape(c,poly(np.vstack([side(1),side(-1)[::-1]])),rgb)
    vein=stroke(cur(a+v*.08,m*.55+(a+v*.5)*.45,a+v*.86),1.7); lay(c,np.array(rgb)*.55,vein*.75*(c[...,3]>.5))
def wood(rgb,seed,grain=.10,knots=()):
    r=np.random.default_rng(seed); g=np.zeros((N,N),np.float32); q=np.broadcast_to(np.array(rgb,np.float32),(N,N,3)).copy(); w=yy/K+4*np.sin(xx/K/23.+seed)+2*np.sin(xx/K/9.+1.7*seed)
    for i in range(46): y0=r.uniform(0,192); g+=np.exp(-((w-y0)/r.uniform(.5,1.3))**2)*r.uniform(-.5,1)*np.clip(.6+.6*np.sin(xx/K/r.uniform(18,50)+r.uniform(0,6)),0,1)
    return (q*(1-grain*g[...,None])).clip(0,1)
def disc(c,rim,field,groove,seed,edge=None,grain=.10,outline=5.,r0=86,r1=70,r2=63): # rim from r0 to r1, a groove, a field of r2
    r=R(); th=np.arctan2(yy-C,xx-C); e=r0+(edge(th) if edge else 0); m=1-ss(-.45,.45,r-e); L=(-(xx-C)*.66-(yy-C)*.75)/(R()*K+1e-3)
    mid=(e-outline+r1)/2; prof=np.clip((r-mid)/((e-outline-r1)/2+.01),-1,1); rl=(prof*L)[...,None]; q=wood(rim,seed,grain)*(1+.24*rl); q=q+(1-q)*np.clip(rl,0,1)*.30
    f=wood(field,seed+5,grain*.55); f=f*(1+.10*(-L*ss(30,r2,r))[...,None]); f=f*(1-.20*(ss(r2-9,r2,r)*np.clip(L,0,1))[...,None]); f=f+(1-f)*(.14*ss(r2-7,r2-1,r)*np.clip(-L,0,1))[...,None]
    fm=(1-ss(-.5,.5,r-r2))[...,None]; gm=(ss(-.5,.5,r-r2)*(1-ss(-.5,.5,r-r1)))[...,None]; q=q*(1-gm)+np.array(groove)*gm; q=q*(1-fm)+f*fm; k=ss(-.7,.7,r-(e-outline))[...,None]; lay(c,(q*(1-k)+INK*k).clip(0,1).astype(np.float32),m.astype(np.float32))
def save(c,n,box=192):
    a=cv2.resize(c,(192,192),interpolation=cv2.INTER_AREA); a[...,:3]/=np.maximum(a[...,3:],1e-3); i=Image.fromarray((a.clip(0,1)*255).round().astype(np.uint8),'RGBA'); i.save(f'{OUT}/{n}.webp',quality=92,method=6); print(n,i.getbbox(),os.path.getsize(f'{OUT}/{n}.webp'))
new=lambda: np.zeros((N,N,4),np.float32)
# done: light wood, pale rim, leaves behind it left and below
c=new(); G1,G2=(.42,.68,.24),(.33,.58,.22); leaf(c,(44,132),(3,146),15,G2,-.10); leaf(c,(40,112),(3,92),15,G1,.12); leaf(c,(62,158),(30,189),15,G1,.12); leaf(c,(88,166),(84,191),13,G2,.10); disc(c,(.97,.87,.64),(.86,.67,.41),(.50,.31,.15),3,grain=.24,r0=80,r1=66,r2=60.5); save(c,'disc-done')
# next: golden, its rim in scallops like a small sun, two petals
c=new(); halo=np.clip(1-(R()-82)/13,0,1)**2*.55*(R()>70); lay(c,np.array([1.,.86,.40]),halo.astype(np.float32)); disc(c,(1.,.80,.24),(1.,.90,.52),(.74,.42,.06),9,edge=lambda t:10.5*np.abs(np.sin(t*4.5+.4))**.8-10.5,grain=.06,r0=90.5,r1=67.5,r2=60.5)
P1,P2=(.98,.52,.62),(1.,.70,.74); leaf(c,(148,146),(186,130),14,P1,.14); leaf(c,(144,152),(168,187),14,P2,-.14); leaf(c,(42,44),(12,20),11,P1,.12); save(c,'disc-next')
# locked: cold dark wood, a vine across it, our lock in the middle
c=new(); disc(c,(.45,.46,.54),(.235,.235,.29),(.11,.10,.14),14,grain=.24,r0=84,r1=70,r2=63)
V=(.27,.41,.27); m=(R()<84.5).astype(np.float32)
for a_,b_ in((cur((8,127),(40,118),(74,138),(112,122),(150,136),(184,120)),8),(cur((20,52),(52,64),(92,48),(128,62),(176,46)),7)):
    shape(c,stroke(a_,b_),V,2.2)
for a_,b_,w_ in(((34,120),(22,98),8),((66,134),(60,160),9),((140,132),(152,158),9),((166,128),(178,104),8),((48,62),(40,84),8),((146,58),(160,80),8),((118,58),(128,36),8)): leaf(c,a_,b_,w_,(.31,.47,.28),.10)
l=cv2.resize(pm(load(A+'icons/lock.webp')),(int(94*K),int(94*K)),interpolation=cv2.INTER_CUBIC).clip(0,1); al=ss(.34,.66,blur(l[...,3],2.)); rgb=l[...,:3]/np.maximum(l[...,3:],.05); rgb=np.clip(rgb+(rgb-blur(rgb.astype(np.float32),7))*.9,0,1); o=int((96-47)*K); sh=np.zeros((N,N),np.float32); sh[o+14:o+14+al.shape[0],o+8:o+8+al.shape[1]]=al; c[...,:3]*=(1-.45*blur(sh,9))[...,None]
M=np.zeros((N,N),np.float32); Q=np.zeros((N,N,3),np.float32); M[o:o+al.shape[0],o:o+al.shape[1]]=al; Q[o:o+al.shape[0],o:o+al.shape[1]]=rgb; lay(c,Q,M); save(c,'disc-locked')
