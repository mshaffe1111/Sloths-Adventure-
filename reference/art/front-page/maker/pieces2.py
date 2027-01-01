"""pieces2.py (ART-W6): the group photograph (27) cut into layers: every friend with his light in him, in FRONT's group units (1 unit = 1 px at 412x785, foot line 606). Writes group/*.webp, group.json"""
import sys; sys.argv=['x','.']
import group as G, poster as PO, sit, json
from group import *
from pieces import cover,arc,med
OUT=S+'fp/group/'; os.makedirs(OUT,exist_ok=True); J={}; OX,CW,CH=200,812,785
def setup(): PO.W,PO.H=CW,CH; PO.YY,PO.XX=np.mgrid[0:CH*Z,0:CW*Z].astype(np.float32)/Z
def shot(fn): setup(); a=np.zeros((CH*Z,CW*Z,3),np.float32); fn(a); b=np.ones_like(a); fn(b); return np.dstack([a.clip(0,1),(1-(b-a).mean(2)).clip(0,1)]).astype(np.float32)
def box(p): ys,xs=np.nonzero(p[...,3]>.02); return max(xs.min()-2,0),max(ys.min()-2,0),min(xs.max()+3,p.shape[1]),min(ys.max()+3,p.shape[0])
def save(n,p,px=2.,q=76,bx=None):
    x0,y0,x1,y1=bx or box(p); f=px/Z; c=cv2.resize(p[y0:y1,x0:x1],(round((x1-x0)*f),round((y1-y0)*f)),interpolation=cv2.INTER_AREA).clip(0,1); Image.fromarray((unpm(c)*255).round().astype(np.uint8),'RGBA').save(OUT+n+'.webp',quality=q,method=6,alpha_quality=88)
    J[n]=dict(x=round(float((x0+x1)/2/Z-OX),1),y=round(float(y1/Z),1),h=round(float((y1-y0)/Z),1),px=[c.shape[1],c.shape[0]],kb=round(os.path.getsize(OUT+n+'.webp')/1024,1)); print(n,J[n],flush=True); return x0,y0,x1,y1
fr=lambda n,h,cx,foot,**k: shot(lambda c:friend(c,n,h,cx+OX,foot,**k))
if __name__=='__main__':
    T_=[('golem','golem2',300,214,514,dict(dep=.50,low=(380,500),fly=True),1.5),('drake','drake-sit',262,-24,508,dict(dep=.44,deg=5,low=(430,508),fly=True),1.6)]
    for nm,n,h,x,y,k,px in T_:
        G.MET=None; bx=save('g-'+nm,fr(n,h,x,y,**k),px); G.MET=0; save('g-'+nm+'-far',fr(n,h,x,y,**k),px,70,bx)
    G.MET=None
    for nm,n,h,x,y,k in(('eagle','eagle3',42,232,226,dict(dep=.28,fly=True)),('monarch','monarch2',68,66,262,dict(dep=.22,fly=True)),('pell','pell2',92,24,436,dict(dep=.16)),('grandpa','gv',172,281,430,dict(dep=.10,low=(404,430))),('otter','otter2',142,62,540,dict(dep=.07)),
        ('cat','cat2',134,402,560,dict(flip=True,dep=.03)),('bloom','heart-bloom2',44,348,520,dict(amt=.5)),('bud','heart-bud2',44,348,520,dict(amt=.5)),('sentry','j-stone_sentry',38,40,520,{}),('snake','venom',78,380,610,dict(amt=.8)),('croc','crocus2',60,52,612,dict(amt=.8))): save('g-'+nm,fr(n,h,x,y,**k))
    # the spider whole; her arm, pot and tea once more, to lie before the old sloth
    G.MET=5; save('g-queen',shot(lambda c:tea(c,(382+OX,274),84,-24,(314+OX,334),lambda:None))); G.MET=None
    mark=[]
    def only_after(c): mark.append(c.copy())
    def arm(c):
        full=c.copy(); k=[]; tea(full,(382+OX,274),84,-24,(314+OX,334),lambda:k.append(full.copy())); d=np.abs(full-k[0]).max(2)>.004; c[:]=np.where(d[...,None],full,c)
    a=np.zeros((CH*Z,CW*Z,3),np.float32); setup(); k=[]; b=a.copy(); tea(b,(382+OX,274),84,-24,(314+OX,334),lambda:(b.__setitem__(slice(None),0.))); w=np.ones_like(a); tea(w,(382+OX,274),84,-24,(314+OX,334),lambda:(w.__setitem__(slice(None),1.))); p=np.dstack([b.clip(0,1),(1-(w-b).mean(2)).clip(0,1)]).astype(np.float32); save('g-queen-arm',p,2.6)
    l=load(F+'log.png'); kk=372/l.shape[1]; setup(); lw=sunlit(warp(l,(l.shape[1]/2,0),(204+OX,490),kk),**{**SUN,'body':.30}); save('g-log',shot(lambda c:(drop(c,lw,3,6,8,.45),lay_(c,lw))),1.7,72)
    P0,M0=sit.sitp(),sit.sitm(); pr=lambda c:pair(c,lw,(168+OX,500),(292+OX,500),1.,(-900,-900))
    def shut(a,E,col=(.28,.10,.05)):
        a=a.copy()
        for x,y,rx,ry,bx,by,up in E: b=med(a,bx,by,4); cover(a,x,y,rx+6,ry+6,b); arc(a,(x-rx*.75,y+up),(x,y+ry*.62+up),(x+rx*.75,y+up),8,col)
        return a
    G.SITP,G.SITM=P0,M0; bx=save('g-pair',shot(pr),2.1,80); G.SITP=shut(P0,[(618,331,33,34,560,372,-2),(744,336,24,33,770,352,-2)]); save('g-pair-blink',shot(pr),2.1,80,bx)
    G.SITP,G.SITM=P0,shut(M0,[(338,249,20,22,318,262,0),(466,271,33,28,520,318,0)]); save('g-pair-blink2',shot(pr),2.1,80,bx); G.SITM=M0
    def dt(c): d=load(T+'dotfly.png'); lay_(c,sunlit(warp(d.copy(),(d.shape[1]/2,d.shape[0]/2),(40+OX,292),.24,-6),**{**SUN,'body':.15}))
    save('g-dot',shot(dt),2.6)
    json.dump(J,open(OUT+'group.json','w'),indent=1); print('kb',round(sum(j['kb'] for j in J.values()),1))
