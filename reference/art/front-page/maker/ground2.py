"""ground2.py (ART-W6): the new player's valley, one painting (va-s2) with our tower and General on its hill and our two giants in its mist, in FRONT's fields: m-up.webp 560x1040 units, m-side.webp 1120x560."""
import page2 as P2; from page2 import *
VA=np.asarray(Image.open(S+'tries/va-s2.webp').convert('RGB')).astype(np.float32)/255
def valley(w,h,x0,y0,iw,ih): # the painting from (x0,y0), iw x ih; the sky goes on above, its edges are mirrored, the dark below
    sx,sy=iw*Z/VA.shape[1],ih*Z/VA.shape[0]; v=cv2.resize(VA,(round(iw*Z),round(ih*Z)),interpolation=cv2.INTER_AREA if sx<1 else cv2.INTER_CUBIC); top=max(0,round(y0*Z)); M=np.array([[1,0,x0*Z],[0,1,y0*Z]],np.float32); c=cv2.warpAffine(v,M,(w*Z,h*Z),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
    if top>0: row=blur(c[top+4:top+24].mean(0,keepdims=True),40); t=np.linspace(0,1,top)[:,None,None]; up=row*(1-(1-t)*np.array((.02,.07,.07))); c[:top]=up; k=int(30*Z); a=np.linspace(0,1,k)[:,None,None]; c[top:top+k]=row*(1-a)+c[top:top+k]*a
    return c.clip(0,1).astype(np.float32)
def post(c,x,y,s,col): # tower and General, no hill of ours
    t=np.zeros(c.shape[:2],np.uint8); q=lambda *p: cv2.fillPoly(t,[np.round(np.array([(x+a*s,y+b*s) for a,b in p])*Z*8).astype(np.int32)],255,cv2.LINE_AA,3); q((4,4),(5,-30),(14,-30),(15,4)); q((3,-29),(3,-36),(6,-36),(6,-33),(8,-33),(8,-36),(11,-36),(11,-33),(13,-33),(13,-36),(16,-36),(16,-29)); m=blur(t.astype(np.float32)/255,.8)[...,None]*.95; c[:]=c*(1-m)+np.array(col)*.72*m; glow(c,x+9.5*s,y-20*s,3.2*s,3.6*s,(1.,.86,.42),1.,.5); g=load(F+'cel-gn.ready_a.png'); g[...,:3]=np.array(col)*.62; put(c,g,(300,565),(x-7*s,y+2),.040*s,0,False,.6)
FOG_=np.array((.93,.84,.62),np.float32)
def giant2(c,n,ab,to,k,deg,mist_,foot,look,lid): # our giants, whole colour, the mist over them
    w=warp(P_[n],ab,to,k/3,deg); q=unpm(w); m=mist_+(1-mist_)*np.clip((PO.YY-foot[0])/(foot[1]-foot[0]),0,1)*.9; q[...,:3]=q[...,:3]*(1-m[...,None])+FOG_*m[...,None]; q[...,3]*=np.clip((foot[1]-PO.YY)/(foot[1]-foot[0]),0,1); lay_(c,blur(pm(q.clip(0,1).astype(np.float32)),1.3)); lids(c,to,k*.52,mist_) if n=='stone' else None
def lids(c,to,f,mist_): # half asleep, as he is
    for dx,dy in((-100,-42),(98.8,-52.3)):
        x,y,rx,ry=to[0]+dx*f,to[1]+dy*f,59*f,35*f; e=np.clip((1-np.sqrt(((PO.XX-x)/rx)**2+((PO.YY-y)/ry)**2))*ry*Z*.7,0,1); cutl=y-ry*.02+(PO.XX-x)*.02; top=e*np.clip((cutl-PO.YY)*Z*.7,0,1); t=np.clip((PO.YY-(y-ry))/ry,0,1)[...,None]; st=np.array((.50,.49,.39))*(1-t)+np.array((.60,.585,.46))*t; st=st*(1-mist_*.45)+FOG_*mist_*.45; c[:]=c*(1-top[...,None])+st*top[...,None]; ln_=e*np.clip(1-np.abs(PO.YY-cutl)*Z/3.2,0,1)*.75; c[:]=c*(1-ln_[...,None])+np.array((.30,.28,.22))*ln_[...,None]
def up_field(ox=0.,oy=0.,w=412,h=785):
    FN.setup(w,h); X=lambda x:x+ox; Y=lambda y:y+oy; c=valley(w,h,X(-72),Y(122),640,600); post(c,X(68),Y(401),1.05,(.48,.33,.27))
    giant2(c,'dragon',(900,210),(X(92),Y(246)),.72,0,.50,(Y(300),Y(420)),0,0); giant2(c,'stone',(570,600),(X(344),Y(408)),.71,0,.48,(Y(398),Y(458)),0,0); fog(c,Y(560),34,.45,(.90,.88,.68),5)
    go2.grad(c,Y(640),Y(735),(.05,.09,.07),.93); return c
def side_field(ox=0.,oy=0.,w=844,h=390):
    FN.setup(w,h); X=lambda x:x+ox; Y=lambda y:y+oy; c=valley(w,h,X(-34),Y(-142),900,656); post(c,X(161),Y(164),.95,(.48,.33,.27))
    giant2(c,'dragon',(900,210),(X(86),Y(112)),.50,0,.50,(Y(160),Y(290)),0,0); giant2(c,'stone',(570,600),(X(244),Y(262)),.58,0,.50,(Y(272),Y(308)),0,0); fog(c,Y(345),26,.4,(.90,.88,.68),5)
    m=(np.clip((PO.XX-X(480))/150,0,1)*.42*np.clip((PO.YY-Y(170))/90,0,1))[...,None]; c[:]=c*(1-m)+np.array((.05,.09,.07))*m; go2.grad(c,Y(400),Y(470),(.05,.09,.07),.93); return c
def smooth(c,path,pw): # a ground without squares in its sky: the finest grain, and a softer squeeze
    i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)).resize((pw,round(c.shape[0]*pw/c.shape[1])),1); a=np.asarray(i).astype(np.float32); a=a+np.random.default_rng(1).normal(0,1.1,a.shape[:2])[...,None]; i=Image.fromarray(a.clip(0,255).round().astype(np.uint8))
    for q in(90,87,84,81,78,74):
        i.save(path,quality=q,method=6); k=os.path.getsize(path)/1024
        if k<62: break
    print(os.path.basename(path),i.size,'quality',q,round(k,1),'KB')
    return i
def bake(): # FRONT's fields, and the page's own cut of them
    import json; G=S+'fp/pieces/'
    return smooth(up_field(69.5,97,551,1023),G+'m-up.webp',756),smooth(side_field(362,42,1208,604),G+'m-side.webp',1400)
if __name__=='__main__': i,j=bake(); o=Image.new('RGB',(1900,1400)); i.thumbnail((750,1400)); o.paste(i,(0,0)); j.thumbnail((1140,700)); o.paste(j,(755,0)); o.save(S+'l.png')
