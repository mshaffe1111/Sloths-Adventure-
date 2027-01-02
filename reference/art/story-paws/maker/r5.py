"""Round 5 (ART-W6), next release: the thumb is fur on every paw of the close-ups, on top of the pages of 0.10.36 (hd0136)"""
import sys,os
from r4 import *
from num import parts
import hz,hg
TH={15:0,17:7,31:4,37:0,48:3,49:4,84:0,88:3,103:3,104:2,109:5,121:2,129:4,135:0,139:3,158:1,190:1,206:1,211:1,216:1,222:4,223:1,226:3,233:0,243:0,266:0,279:2,283:1,295:0,301:0,313:4,319:0,320:0,325:1,329:3,333:1,
 356:0,357:0,360:0,370:3,373:3,378:2,381:3,385:3,393:1,400:0,403:2,407:1,415:0,416:0,420:1,431:0,435:2,449:0,453:0,457:1,465:0,466:0,475:0,476:0,480:1,485:0,490:0,491:2,494:1,498:1,501:0,505:0,508:1,509:2,512:0,529:1,530:1,533:0,544:0,545:0,548:0,569:0}
def start(): # the closed pages of 0.10.36
    p=pages()
    for k in p:
        f=f'hd0136/{k[0]}-{k[1]}.png'
        if os.path.exists(f): p[k]=np.asarray(img(f)).astype(np.float32)/255
    return p
def fur(v,a): # v: the frame; a: the claw, True where it is
    from scipy import ndimage as nd
    l=v[...,:3].mean(2); al=v[...,3]>.9; d=nd.distance_transform_edt(~a); ring=al&(d>3)&(d<11)&(l>.24)&(l<.56)&(v[...,0]>v[...,2]+.05); col=np.median(v[ring][:,:3],0) if ring.sum()>12 else np.array((.45,.33,.25)); top=np.percentile(l[a],70)
    m=cv2.GaussianBlur(nd.binary_dilation(a,iterations=1).astype(np.float32),(0,0),.6)[...,None]; c=col*np.clip(l/top,.62,1.05)[...,None]; n=v[...,:3]*(1-m)+c*m; near=(d>0)&(d<3.2); n[near]=np.minimum(n[near],np.maximum(col,.0)*1.02); v[...,:3]=n
def thumbs(A):
    for i,j in TH.items():
        s,k,(cx,cy,r),_=hz.T[i]; t,p,x0,y0=parts(s,k,cx,cy); a=p[j][0]; v=A.view(f'{s}.{k}'); h,w=v.shape[:2]; m=np.zeros((h,w),bool); ys,xs=np.nonzero(a); ok=(ys+y0<h)&(xs+x0<w)&(ys+y0>=0)&(xs+x0>=0); m[ys[ok]+y0,xs[ok]+x0]=True; A.used.append(f'{s}.{k}')
        # a claw that runs out of the numbered window: all of it
        from scipy import ndimage as nd
        u=v[...,:3]; mx,mn=u.max(2),u.min(2); b=((mx>.66)&(mn>.45) if s=='meeca' else (mx>.74)&(u[...,2]>.52))&(v[...,3]>.6)&(mx-mn<.45); L,n=nd.label(b); ids=set(np.unique(L[m]))-{0}; f=np.isin(L,list(ids)); m|=f if f.sum()<2.2*m.sum() else False
        fur(v,m)
def at(A,k,x,y,lo=.60,R=26): # the one claw at this place
    from scipy import ndimage as nd
    v=A.view(k); u=v[...,:3]; b=(u.max(2)>lo)&(u[...,2]>lo-.24)&(v[...,3]>.6); L,n=nd.label(b); yy,xx=np.mgrid[0:v.shape[0],0:v.shape[1]]; d=np.hypot(xx-x,yy-y)+1e3*(~b); q=np.unravel_index(d.argmin(),d.shape); assert d[q]<7,(k,x,y,d[q]); m=(L==L[q])&(np.hypot(xx-x,yy-y)<R); A.used.append(k); fur(v,m)
def byhand(A):
    for a in HAND: at(A,*a)
    CL=dict(wh=(.97,.89,.77),sh=(.86,.72,.60)); IK=(.24,.12,.07)
    k='pokey.sad_a'; A.fill(k,[(135,139),(141,138),(147,145),(152,149),(160,153),(160,156),(148,154),(139,148)],(130,146),None,.8); b=A.box(k,125,130,45); b.line([(8,23),(13,17.5),(20,16),(26,18)],2.2,(.24,.13,.09)); b.done()
    k='meeca.sob'; A.fill(k,[(112,112),(147,118),(149,125),(140,126),(128,124),(112,119)],(122,106),None,.8); b=A.box(k,90,105,64); b.put([(8,38),(13,33),(22,27),(33,20),(44,17),(54,19),(56,32),(54,52),(48,47),(38,41),(27,39),(16,42)],INK,.3); [b.claw(*c,wh=(.98,.93,.80),sh=(.86,.78,.62)) for c in(((18,41),(19,32),(27,25.5),4.),((30.5,39),(32,29),(41,20.5),4.7),((45,44),(46,34),(51.5,21.5),4.1))]; b.line([(23,10),(33,11),(44,14),(54,15)],2.6,DL); b.done()
    mouth(A,k,[(162,152),(146,151),(160,154),(180,151),(190,150),(187,160),(174,169),(158,169),(146,163)],[(154,166),(158,158),(168,154.5),(178,158),(183,165.5),(168,163)],1)
    k='pokey.wipe'; b=A.box(k,170,90,60); b.put([(20,22),(28,12),(36,12),(44,23),(48,35),(42,41),(28,50),(20,44),(16,36)],(.985,.90,.82),.6); b.put([(29,10),(36,10),(44,21),(50,35),(44,38),(37,26),(30,17)],(.56,.35,.22),.6); [b.claw(*c,1.2,round_=True,inkc=IK,**CL) for c in(((31,15),(22,23),(18.5,38),4.5),((37.5,25),(28.5,31),(24,45),4.5),((42.5,36),(34,40),(29,51),4.2))]; b.done()
    k='pokey.shout_up'; A.wipe(k,[(300,88),(352,88),(352,128),(300,128)]); b=A.box(k,290,95,70); b.put([(20,36),(25,31),(50,31),(54,38),(52,52),(45,64),(30,64),(21,54)],(.47,.31,.23),.5); b.line([(54,37),(53,50),(46,63)],1.6,IK); [b.claw(*c,1.3,round_=True,inkc=IK,**CL) for c in(((47,45),(51,34),(52,18),4.6),((27,46),(23,33),(26,15),4.6),((37,43),(35.5,30),(39,11),5.))]; b.done()
    k='pokey.point_a'; b=A.box(k,335,120,60); b.put([(13,10.5),(25,9.5),(38,13),(52,21),(40,23),(28,24),(16,24)],IK,.3); b.put([(14.5,12.5),(25,11.5),(37,14.5),(48.5,20.3),(38,21.3),(28,22.3),(17.5,22)],(.95,.87,.77),.2); b.put([(17,18),(30,18),(44,19.5),(38,21.3),(28,22.3),(17.5,22)],(.84,.71,.62),.5); b.done()
HAND=[('meeca.wave',254,86),('meeca.panic_up',69,105),('pokey.tired',122,290),('pokey.tired',124,318),('pokey.point_b',268,174,.60,13),('pokey.point_b',268,199),('pokey.shock',89,150),('pokey.sneak_a',222,180),('pokey.away_c',338,292),('pokey.shout_up',305,133),('pokey.point_a',333,148),('meeca.kneel_a',175,313,.5),('meeca.sleepy',64,348,.5),('meeca.knock_b',303,76,.6,8)]
def save(A,pg,base,out):
    os.makedirs(out,exist_ok=True)
    for (s,p),v in pg.items():
        o=(base[(s,p)]*255).round().clip(0,255).astype(np.uint8); n=(v*255).round().clip(0,255).astype(np.uint8); d=np.abs(o.astype(int)-n).max(2)>0
        Image.fromarray(n,'RGBA').save(f'{out}/{s}-{p}.png')
        for k in set(A.used):
            a,x,y,w,h=C[k]
            if a==(s,p): d[y:y+h,x:x+w]=False
        if d.sum(): print(s,p,'changed outside',d.sum())
if __name__=='__main__':
    hg.PG.clear(); base=start(); pg={k:p.copy() for k,p in base.items()}; A=Art(pg,base); rest(A,('meeca.knock_b','meeca.dwalk_b')); thumbs(A); byhand(A); save(A,pg,base,'hdnext'); print(len(TH),len(set(A.used)))

    # Pokey and Meeca talking gravely: two each, on a page of their own; same box and feet as idle
    from hdpaws import frames
    def grave(n,cure):
        s,p=n.split('.')[0],{}; a,x,y,w,h=C[n]; out=Image.new('RGBA',(2*w+6,h+4)); T=[]
        for j,f in enumerate(cure):
            q={k:v.copy() for k,v in pg.items()}; B=Art(q,base); f(B); i=Image.fromarray((B.view(n)*255).round().clip(0,255).astype(np.uint8),'RGBA'); X=2+j*(w+2); out.paste(i,(X,2)); T.append(('grave_'+'ab'[j],X,2,w,h))
        out.save(f'hdnext/{s}-grave.png'); return T
    DK=(.20,.11,.07)
    def pk(B,op):
        k='pokey.idle'; B.fill(k,PM,(215,138),None,.9)
        if op: mouth(B,k,None,[(198,133),(202,126.5),(210,124),(218,125.5),(223,130),(216,134.5),(206,136)],1,[(203,135),(210,130.5),(218,131.5)],2.1)
        else: b=B.box(k,190,105,50); b.line([(11,23),(19,21.5),(28,21.5),(39,20.5)],2.5,DK); b.done()
        b=B.box(k,145,50,55); b.line([(11,22),(21,19.5),(31,15)],3.6,DK); b.done()
    def mk(B,op):
        k='meeca.idle'; B.fill(k,[(116,138),(126,138),(140,145),(156,147),(172,144),(182,134),(196,132),(198,142),(188,150),(170,156),(150,156),(130,152),(118,146)],(154,164),None,1.)
        if op: mouth(B,k,None,[(140,155),(143,148),(152,144.5),(162,145),(171,149),(173,155.5),(164,158.5),(150,158.5)],1,[(146,158),(156,152),(167,158)])
        else: mouth(B,k,None,[(134,151),(145,149),(157,148.5),(169,149.5),(178,151.5)],None,None,3.)
        B.fill(k,[(96,88),(102,78),(122,75),(126,86),(112,90),(99,94)],(150,90),None,.7); B.fill(k,[(185,76),(204,76),(219,87),(214,95),(200,89),(186,86)],(150,90),None,.7)
        brow(B,k,None,[(101,88),(111,84.5),(121,79)],4.2); brow(B,k,None,[(190,79),(200,84.5),(211,88)],4.2)
    PM=[(190,124),(196,123),(206,128),(220,128.5),(232,122),(234,128),(224,134),(206,134),(194,130)]
    print(grave('pokey.idle',(lambda B: pk(B,0),lambda B: pk(B,1))),grave('meeca.idle',(lambda B: mk(B,0),lambda B: mk(B,1))))
