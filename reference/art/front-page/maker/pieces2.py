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
if __name__=='__main__' and os.environ.get('ONLY'):
    J=json.load(open(OUT+'group.json'))
    # the spider whole; her arm, pot and tea once more, to lie before the old sloth
    G.MET=5; q_=shot(lambda c:tea(c,(400+OX,296),76,-24,(326.5+OX,333.6),lambda:None)); q_=np.concatenate([np.repeat(q_[2:3],200*Z,0),q_],0); save('g-queen',q_); J['g-queen']['y']=round(J['g-queen']['y']-200,1); G.MET=None
    mark=[]
    def only_after(c): mark.append(c.copy())
    def arm(c):
        full=c.copy(); k=[]; tea(full,(382+OX,274),84,-24,(314+OX,334),lambda:k.append(full.copy())); d=np.abs(full-k[0]).max(2)>.004; c[:]=np.where(d[...,None],full,c)
    a=np.zeros((CH*Z,CW*Z,3),np.float32); setup(); k=[]; b=a.copy(); tea(b,(400+OX,296),76,-24,(326.5+OX,333.6),lambda:(b.__setitem__(slice(None),0.))); w=np.ones_like(a); tea(w,(400+OX,296),76,-24,(326.5+OX,333.6),lambda:(w.__setitem__(slice(None),1.))); p=np.dstack([b.clip(0,1),(1-(w-b).mean(2)).clip(0,1)]).astype(np.float32); save('g-queen-arm',p,2.6)
    json.dump(J,open(OUT+'group.json','w'),indent=1)
elif __name__=='__main__':
    T_=[('golem','golem2',300,188,506,dict(dep=.50,low=(376,417),fly=True),1.5),('drake','drake-sit',262,-30,508,dict(dep=.36,deg=5,low=(388,440),fly=True),1.6),('drake-side','drake-sit',262,-30,508,dict(dep=.38,deg=5,low=(330,384),fly=True),1.5)]
    for nm,n,h,x,y,k,px in T_: G.MET=None; bx=save('g-'+nm,fr(n,h,x,y,**k),px); G.MET=0; save('g-'+nm+'-far',fr(n,h,x,y,**k),px,70,bx)
    G.MET=None
    for nm,n,h,x,y,k in(('eagle','eagle4',42,205,226,dict(dep=.28,fly=True)),('chick','chick',34,143,233,dict(dep=.24,fly=True)),('monarch','monarch2',68,58,262,dict(dep=.22,fly=True)),('pell','pell2',92,24,436,dict(dep=.16,low=(428,437),fly=True)),('grandpa','gv',162,300,432,dict(dep=.10,low=(404,432),fly=True)),('otter','otter2',142,62,540,dict(dep=.07)),
        ('cat','cat3',134,414,541,dict(flip=True,dep=.03)),('bloom','heart-bloom2',29,342,513,dict(amt=.5)),('bud','heart-bud2',29,342,513,dict(amt=.5)),('sentry','j-stone_sentry',38,40,508,{}),('snake','venom',78,380,610,dict(amt=.8))): save('g-'+nm,fr(n,h,x,y,**k))
    save('g-croc',shot(lambda c:king2(c,(52.8+OX,603.7),0.1346,0,655))); save('g-croc-side',shot(lambda c:king2(c,(40+OX,394),.118,36,None)),2.2)
    # the spider whole; her arm, pot and tea once more, to lie before the old sloth
    G.MET=5; q_=shot(lambda c:tea(c,(400+OX,296),76,-24,(326.5+OX,333.6),lambda:None)); q_=np.concatenate([np.repeat(q_[2:3],200*Z,0),q_],0); save('g-queen',q_); J['g-queen']['y']=round(J['g-queen']['y']-200,1); G.MET=None
    mark=[]
    def only_after(c): mark.append(c.copy())
    def arm(c):
        full=c.copy(); k=[]; tea(full,(382+OX,274),84,-24,(314+OX,334),lambda:k.append(full.copy())); d=np.abs(full-k[0]).max(2)>.004; c[:]=np.where(d[...,None],full,c)
    a=np.zeros((CH*Z,CW*Z,3),np.float32); setup(); k=[]; b=a.copy(); tea(b,(400+OX,296),76,-24,(326.5+OX,333.6),lambda:(b.__setitem__(slice(None),0.))); w=np.ones_like(a); tea(w,(400+OX,296),76,-24,(326.5+OX,333.6),lambda:(w.__setitem__(slice(None),1.))); p=np.dstack([b.clip(0,1),(1-(w-b).mean(2)).clip(0,1)]).astype(np.float32); save('g-queen-arm',p,2.6)
    l=load(F+'log.png'); kk=372/l.shape[1]; setup(); lw=sunlit(warp(l,(l.shape[1]/2,0),(204+OX,477),kk),**{**SUN,'body':.30}); save('g-log',shot(lambda c:(drop(c,lw,3,6,8,.45),lay_(c,lw))),1.7,72)
    import neck; P0,M0=sit.sitp(),neck.neck(sit.sitm())[0]; pr=lambda c:pair(c,lw,(158+OX,508),(303+OX,510),1.,None)
    def shut(a,E,col=(.28,.10,.05)):
        a=a.copy()
        for x,y,rx,ry,bx,by,up in E: b=med(a,bx,by,4); cover(a,x,y,rx+6,ry+6,b); arc(a,(x-rx*.75,y+up),(x,y+ry*.62+up),(x+rx*.75,y+up),8,col)
        return a
    G.SITP,G.SITM=P0,M0; bx=save('g-pair',shot(pr),2.1,80); G.SITP=shut(P0,[(618,331,33,34,560,372,-2),(744,336,24,33,770,352,-2)]); save('g-pair-blink',shot(pr),2.1,80,bx)
    G.SITP,G.SITM=P0,neck.neck(shut(sit.sitm(),[(338,249,20,22,318,262,0),(466,271,33,28,520,318,0)]))[0]; save('g-pair-blink2',shot(pr),2.1,80,bx); G.SITM=M0
    def dt(c): d=load(T+'dotfly.png'); lay_(c,sunlit(warp(d.copy(),(d.shape[1]/2,d.shape[0]/2),(336+OX,226),.24,-6),**{**SUN,'body':.15}))
    save('g-dot',shot(dt),2.6)
    import ground2 as G2
    def ground_(nm,w,h,ox,oy,a,hy,hx,gen,pw):
        c=G2.valley(w,h,a[0]+ox,a[1]+oy,a[2],a[3]); v=c.copy(); PO.W,PO.H=w,h; PO.YY,PO.XX=np.mgrid[0:h*Z,0:w*Z].astype(np.float32)/Z
        if nm=='up': fog(c,478+oy,50,.55,(.95,.88,.64),5)
        else: fog(c,286+oy,34,.5,(.93,.88,.66),5)
        go2.grad(c,(628 if nm=='up' else 400)+oy,(728 if nm=='up' else 470)+oy,(.05,.09,.07),.93); G2.smooth(c,OUT+f'g-{nm}.webp',pw)
        PO.W,PO.H=w,h; PO.YY,PO.XX=np.mgrid[0:h*Z,0:w*Z].astype(np.float32)/Z; hm=((lum(v)<.70)&(v[...,0]-v[...,2]>.10)&(PO.YY>hy+oy)&(PO.YY<hy+oy+128)).astype(np.float32); hm=blur(hm,1.2)*np.clip((hy+oy+113-PO.YY)/60,0,1)*np.clip((hx+ox-PO.XX)/60,0,1); p=np.dstack([v*hm[...,None],hm]).astype(np.float32); global OX,CW,CH; k=OX; OX=ox; x0,y0,x1,y1=save('g-hill-'+nm,p,1.5,70); J['g-hill-'+nm]['y']=round(J['g-hill-'+nm]['y']-oy,1); OX=k
    FN=__import__('final'); 
    ground_('up',560,1040,74,126,(-114,122,640,600),392,215,0,784); ground_('side',1120,560,315,17,(-204,-186,1050,765),160,215,0,1400)
    setup(); save('g-general',shot(lambda c:G2.post(c,24+OX,400,1.0,(.48,.33,.27))),3.)
    json.dump(J,open(OUT+'group.json','w'),indent=1); print('kb',round(sum(j['kb'] for j in J.values()),1))
