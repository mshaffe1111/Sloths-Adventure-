from comp import *
W,H=412,785; ALL='venom crocus-calm cat eagle queentea-cup reaver-stands golem monarch-her drake-sit'.split()
def strip(n,w): a=load(A+'backdrops/'+n+'.webp'); k=w/a.shape[1]; return size(a,w,a.shape[0]*k)
def scene(met,name,ui=True):
    c=np.zeros((H*Z,W*Z,3),np.float32); w='w1sunrise'
    sky=strip(w+'-sky',1500*Z*.9); far=strip(w+'-far',1000*Z); near=strip(w+'-near',1150*Z); mid=strip(w+'-mid',900*Z)
    c[:]=sky[2,10,:3]; over(c,pm(sky),-60*Z,0); over(c,pm(far),-95*Z,-40*Z)
    # the General far off on his hill, before the light
    hill=np.zeros((H*Z,W*Z),np.float32); X=np.arange(W*Z)/Z; 
    return c,near,mid
def fig(n,hh,cx,foot,flip=False,depth=0.,met=(),c=None,k=1.,rim=.55,sink=0):
    a=load(F+n+'.png'); a=a[:,::-1] if flip else a; w=hh*a.shape[1]/a.shape[0]; a=pm(a); a=size(a,w*Z,hh*Z); q=a.copy(); q[...,:3]/=np.maximum(a[...,3:],1e-3); q=q.clip(0,1)
    if n in ALL and n not in met: q=dark(q,DARK if depth<.5 else DARKB,hh)
    else: q=light(q,k,rim); q=haze(q,(.93,.80,.62),depth*.30)
    return pm(q.astype(np.float32)),cx-w/2,foot-hh,w
DARK=(.10,.17,.16); DARKB=(.20,.31,.29)
def shade(c,cx,y,w,h,o=.5): yy,xx=np.mgrid[0:c.shape[0],0:c.shape[1]]; d=((xx/Z-cx)/(w/2))**2+((yy/Z-y)/(h/2))**2; m=np.clip(1-d,0,1)**.8*o; c*=(1-m[...,None]*np.array([.9,.8,.75]))
