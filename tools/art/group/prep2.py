# second round: one hand over all, the Golem looks down, the cat's neck, the Monarch's shoulders
from comp import *
from scipy import ndimage as nd
exec(open('prep.py').read().split("a=load(F+'cat-sits.png')")[0].split('from comp import *')[1])
def ell(h,w,cx,cy,rx,ry,s=.6): m=np.zeros((h,w),np.uint8); cv2.ellipse(m,(int(cx*8),int(cy*8)),(int(rx*8),int(ry*8)),0,0,360,255,-1,cv2.LINE_AA,3); return blur(m.astype(np.float32)/255,s)
def ink(h,w,P,t): m=np.zeros((h,w),np.uint8); [cv2.polylines(m,[np.round(np.array(p)*8).astype(np.int32)],False,255,t,cv2.LINE_AA,3) for p in P]; return m.astype(np.float32)/255
def mix(a,m,col): a[...,:3]=a[...,:3]*(1-m[...,None])+np.array(col,np.float32)*m[...,None]
def cur(*p): # a soft curve through the points
    from scipy.interpolate import splprep,splev
    t,_=splprep(np.array(p,float).T,s=0,k=min(3,len(p)-1)); return np.array(splev(np.linspace(0,1,60),t)).T
def calm(a,keep=.35,s=.11,n=3,line=.16): # the fine grain goes, the drawn lines and the big light stay
    al=a[...,3]; f=a[...,:3].astype(np.float32); inv=nd.distance_transform_edt(al<.5,return_distances=False,return_indices=True); f=f[inv[0],inv[1]]; b=f.copy()
    for _ in range(n): b=cv2.bilateralFilter(b,13,s,7)
    d=f-b; l=d.mean(2,keepdims=True); hold=np.clip((-l-line)/.12,0,1); o=b+d*(keep+(1-keep)*hold); r=a.copy(); r[...,:3]=o.clip(0,1); return r
def outline(a,w,col=(.10,.07,.07)): # the same dark line round him as round the sloths
    al=a[...,3]; d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5); m=np.clip((w-d)/1.4,0,1)*(al>.3); r=a.copy(); mix(r,m.astype(np.float32),col); return r
# the Golem looks down at the two of them
a=load(F+'golem.png'); h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w]
for cx,cy in((267.5,252),(466,252)):
    e=ell(h,w,cx,cy+1,55,33,.8); r=np.hypot((xx-cx)/56,(yy-cy-8)/34)[...,None]; iris=np.array([1,.90,.58])*(1-np.clip(r,0,1))+np.array([.86,.58,.22])*np.clip(r,0,1); a[...,:3]=a[...,:3]*(1-e[...,None])+iris*e[...,None]
    px,py=cx+3,cy+15; mix(a,ell(h,w,px,py,17,17)*e,(.05,.04,.04)); mix(a,ell(h,w,px-6,py-6,4.5,4.5),(1,1,1))
    lid=poly(h,w,[(cx-62,cy-40),(cx+62,cy-40),(cx+60,cy-2),(cx+30,cy-9),(cx,cy-11),(cx-30,cy-9),(cx-60,cy-2)],.6)*ell(h,w,cx,cy+1,59,37,.8); g=.60-.13*np.clip((yy-cy+38)/30,0,1)
    a[...,:3]=a[...,:3]*(1-lid[...,None])+(g[...,None]*np.array([.98,1.,.93]))*lid[...,None]; mix(a,ink(h,w,[cur((cx-58,cy-1),(cx-30,cy-9),(cx,cy-11),(cx+30,cy-9),(cx+58,cy-1))],6)*ell(h,w,cx,cy+1,60,38,.8),(.08,.07,.06))
save('golem2',calm(a,.5))
# grain away: crocodile, Queen, otter
c=load(F+'crocus.png'); save('crocus2',outline(calm(c,.30,.13,4,.20),2.2)); q=load(F+'queentea-cup.png'); q=calm(q,.22,.13,5,.22); save('queen2',outline(q,2.6)); o=load(F+'reaver-stands.png'); o=calm(o,.12,.12,5,.2); save('otter2',outline(o,1.9))
e=load(F+'eagle.png'); save('eagle2',calm(e,.5)); save('squirrel2',outline(calm(load(F+'sq-laugh.png'),.3),2.0,(.25,.12,.08))); save('pell2',calm(load(F+'cel-lp.salute_a.png'),.6))
# the cat: no pale fringe, a neck that carries the head
a=load(F+'cat.png'); h,w=a.shape[:2]; fur=np.array([.25,.27,.43]); yy,xx=np.mgrid[0:h,0:w]
nape=cur((274,122),(254,158),(220,200),(178,250)); front=cur((346,200),(341,224),(331,250),(319,280)); neck=poly(h,w,np.vstack([nape,[(190,268),(300,284)],front[::-1]]),.8)*np.clip((276-yy-(xx-190)*-.06)/30,0,1).astype(np.float32); un=np.zeros_like(a); un[...,3]=neck; un[...,:3]=fur*(1.10-.40*np.clip((xx-225)/120,0,1))[...,None]
ln=ink(h,w,[nape,front],4); un[...,:3]=un[...,:3]*(1-ln[...,None])+np.array([.06,.07,.13])*ln[...,None]; un[...,3]=np.maximum(neck,ln)
# the head is its own piece in front; behind it neck, behind that the body
head=poly(h,w,np.vstack([cur((292,166),(272,140),(271,112),(280,84),(300,60),(298,20),(312,0)),[(451,0),(451,232),(392,232)],cur((392,232),(360,218),(330,203),(308,186),(292,166))]),.8)
d=cv2.distanceTransform((a[...,3]>.5).astype(np.uint8),cv2.DIST_L2,5); pale=(a[...,2]>.72)&(a[...,0]>.5)&(a[...,2]>a[...,0]*1.05)&(d<10); a[...,3]*=1-np.clip((3.4-d)/1.5,0,1)*(d<5); m=blur(pale.astype(np.float32),.8); mix(a,np.clip(m*1.5,0,1)*(d<9),(.10,.11,.20))
def lay(b,t,m): ta=t[...,3]*m; o=ta+b[...,3]*(1-ta); rgb=(t[...,:3]*ta[...,None]+b[...,:3]*(b[...,3]*(1-ta))[...,None])/np.maximum(o,1e-4)[...,None]; return np.dstack([rgb,o]).astype(np.float32)
z=lay(np.zeros_like(a),a,1-head); z=lay(z,un,np.ones((h,w),np.float32)); sp=sum(np.clip(ell(h,w,x,y,rx,ry)-ell(h,w,x+1,y+1,rx-3.4,ry-3.4),0,1) for x,y,rx,ry in((232,206,8,6),(252,188,7,6),(262,214,9,7),(240,232,8,8),(284,206,7,5))); mix(z,np.clip(sp,0,1)*neck*.75,(.17,.18,.33)); z=lay(z,a,head)
jaw=ink(h,w,[cur((284,160),(300,182),(330,203),(360,218))],4); mix(z,jaw*z[...,3],(.06,.07,.13)); sh=poly(h,w,[(284,166),(310,192),(340,210),(350,214),(350,232),(318,222),(290,196)],6)*neck*(1-head); z[...,:3]*=1-.35*sh[...,None]; save('cat2',outline(z,2.4,(.06,.07,.13)))
# the Monarch: the wing goes down the flank, where the loose end of the sleeve was
a=load(F+'monarch-her.png'); h,w=a.shape[:2]; f=lambda p:[(x if k==0 else 2*310.-x,y) for x,y in p]
for k in(0,1):
    P=np.vstack([[(199,211),(240,176),(246,140),(258,118),(272,140),(262,200),(259,246)],cur((259,246),(246,222),(228,212),(213,214),(199,211))]); m=poly(h,w,f(P),.6); un=np.zeros_like(a); un[...,3]=m; un[...,:3]=np.array([.31,.25,.44]); l=ink(h,w,[f(cur((259,246),(246,222),(228,212),(213,214),(199,211)))],5); mix(un,l,(.09,.07,.15)); un[...,3]=np.maximum(m,l)
    fl=poly(h,w,f([(262,138),(264,200),(262,205),(238,205),(238,172),(248,150)]),.8); keepb=1-fl; b=a.copy(); b[...,3]*=keepb; z=lay(un,b,np.ones((h,w),np.float32)); arm=ink(h,w,[f(cur((262,140),(252,160),(228,158)))],3)*m; mix(z,arm*.6,(.16,.12,.24)); fk=ink(h,w,[f(cur((264,138),(261,165),(258,200),(259,240)))],4); mix(z,fk*z[...,3],(.13,.14,.25)); a=z
save('monarch2',a)
s=Image.new('RGB',(1900,1500),(190,160,130)); x=y=0
for n,hh in(('golem2',500),('cat2',500),('monarch2',340),('crocus2',300),('queen2',420),('otter2',560),('squirrel2',240)):
    i=Image.open(F+n+'.png'); i=i.resize((int(i.width*hh/i.height),hh)); 
    if x+i.width>1900: x=0; y+=500
    s.paste(i,(x,y),i); x+=i.width+8
s.save(S+'l.png')
