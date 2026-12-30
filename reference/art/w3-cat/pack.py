"""the cat's parts, for the game: bodies without head and tail, his face, his collar, his ears, a paw; one sheet and its table.
python3 pack.py : src/assets/w3-310/light-cat.webp and src/game/lightCatData.ts. 2 dots a unit (a unit is the world's px). ENG-W6HERD"""
import sys; from cat import *; from scene import shroom,load
D=2; P0=(-9,-9)
def walk(cx,cy,tail,base): return dict(k=.74,neck=(cx,cy),head=[(cx-9,cy-70),(cx-16,cy-14),(cx-15,cy+14),(cx-6,cy+38),(cx+6,cy+56),(cx+50,cy+62),(cx+150,cy+78),(cx+150,cy-70)],tail=tail,base=base)
def run(cx,cy,vx,low,tail,base,far=0): return dict(k=.86,neck=(cx,cy),head=[(cx-4,cy-60),(cx-8,cy),(cx-2,cy+24),(vx,low),*([(vx,190)] if not far else [(far,low),(far,190)]),(cx+150,190),(cx+150,cy-60)],tail=tail,base=base)
T=lambda *p:[P0,*p,(-9,260)]
B={
 'crouch':('pounce_048',dict(k=1,neck=(238,50),head=[(236,20),(262,16),(330,30),(330,120),(262,104),(238,76),(228,60)],tail=T((100,60),(108,74),(106,92),(97,104),(90,150)),base=(110,80))),
 'bow':('pounce_044',dict(k=1,neck=(230,80),head=[(234,52),(256,50),(320,70),(320,140),(254,140),(243,124),(232,106),(226,80)],tail=T((108,20),(113,38),(111,54),(98,60),(92,130)),base=(113,46))),
 'leap':('pounce_019',dict(k=.95,neck=(306,42),head=[(304,14),(330,4),(410,20),(410,110),(330,110),(322,82),(306,64),(300,40)],tail=T((138,30),(140,42),(126,58),(100,80),(66,104),(50,170)),base=(142,50))),
 'walk0':('walk_006',walk(315,47,T((118,40),(127,62),(131,88),(108,100),(98,135),(95,200)),(130,74))),
 'walk1':('walk_012',walk(325,47,T((130,40),(138,62),(137,84),(120,96),(103,108),(98,200)),(138,74))),
 'walk2':('walk_018',walk(318,54,T((118,40),(125,60),(113,88),(95,101),(83,112),(78,200)),(122,72))),
 'walk3':('walk_024',walk(311,69,T((112,40),(118,62),(113,94),(106,112),(101,124),(96,200)),(118,78))),
 'walk4':('walk_030',walk(313,59,T((110,40),(115,62),(107,92),(96,106),(86,120),(80,200)),(114,76))),
 'walk5':('walk_036',walk(311,44,T((100,40),(112,52),(108,74),(98,98),(78,116),(62,124),(54,150),(50,200)),(112,62))),
 'run0':('gallop11_000',run(331,49,352,78,T((150,24),(153,38),(146,58),(112,64),(72,86),(60,112),(62,180)),(154,46))),
 'run1':('gallop11_004',run(334,52,350,104,T((132,5),(141,18),(136,38),(110,47),(82,64),(72,95),(66,180)),(142,28),384)),
 'run2':('gallop11_008',run(310,67,326,98,T((138,5),(147,20),(138,42),(118,50),(108,70),(100,180)),(146,30))),
 'run3':('gallop11_012',run(288,65,300,92,T((126,25),(134,40),(136,60),(128,72),(120,180)),(136,50))),
 'run4':('gallop11_016',run(286,59,300,88,T((122,50),(130,64),(131,82),(124,180)),(132,74))),
 'run5':('gallop11_020',run(307,42,314,68,T((130,55),(139,68),(138,90),(120,102),(108,180)),(140,80))),
 'run6':('gallop11_024',run(316,48,342,78,T((133,50),(143,64),(138,86),(113,97),(92,120),(84,180)),(144,74))),
 'flat':('defeated_020',dict(k=.78,neck=(303,48),head=[(296,-9),(289,30),(294,70),(312,76),(334,76),(341,96),(366,98),(372,72),(396,67),(420,66),(420,-9)],tail=[P0,(60,-9),(76,48),(82,68),(56,80),(40,82),(-9,82)],base=(92,62))),
}
SIT=[(262,180),(225,205),(190,232),(160,265),(135,305),(118,350),(107,400),(106,430),(113,458),(126,476),(155,493),(163,504),(200,511),(250,513),(285,517),(305,513),(318,511),(334,499),(337,482),(352,504),(360,514),(400,516),(425,512),(435,504),(468,501),(473,488),(464,471),(444,466),(429,450),(419,420),(415,370),(412,330),(411,315),(424,290),(434,260),(435,235),(429,195),(438,168),(425,152),(330,132),(280,150)]
def shade(b,top=1.16,low=.74,y0=None,y1=None):
    """the light from above, the same on all of him"""
    ys=np.where(b[...,3].max(1)>20)[0]; y0=ys[0] if y0 is None else y0; y1=ys[-1] if y1 is None else y1; t=np.clip((np.arange(b.shape[0])-y0)/(y1-y0),0,1); k=(top+(low-top)*t**1.1)[:,None,None]; b=b.copy(); b[...,:3]=np.minimum(b[...,:3]*k,b[...,3:]); return b
def grey(a):
    r=a[...,:3]; warm=np.clip((r[...,0]-r[...,2]-3)/6,0,1)*(r.max(-1)<150); l=r.min(-1); a[...,:3]=r*(1-warm[...,None])+(l[...,None]*np.array([.95,1,1.2]))*warm[...,None]; return a
def part(n,q):
    a=np.asarray(cut(n)).astype(np.float32).copy(); a[...,3]*=1-np.maximum(poly(a.shape,q['head']),poly(a.shape,q['tail']))/255.; a[...,3]*=nd.binary_dilation(nd.binary_opening(a[...,3]>110,iterations=2),iterations=3); lb,k=nd.label(a[...,3]>60)
    if k>1: s=nd.sum(np.ones_like(lb),lb,range(1,k+1)); a[...,3]=np.where((lb==0)|(lb==1+int(np.argmax(s))),a[...,3],0)
    w=n.startswith('walk') or n.startswith('def'); return shade(edge(big(fur(grey(np.pad(a,((4,4),(4,4),(0,0)))),gain=1.62 if w else 1.68,mix=.72,even=.3 if w else .6)),trim=1.7 if n.startswith('walk') else .9))
def shrink(b,k,z=None):
    """to the game's dots: k units a source px"""
    z=z or k*D/U; o=cv2.resize(cv2.GaussianBlur(b,(0,0),.28/z) if z<.6 else b,None,fx=z,fy=z,interpolation=cv2.INTER_AREA); return o
# the rosettes of his own flank, as light and dark only, for the head and the ears: one painting
def marks(shape,box=(136,14,300,92),k=1.0,turn=0,at=(0,0)):
    a=np.asarray(cut('walk_006')).astype(np.float32); l=a[...,:3].max(-1); l=l[box[1]:box[3],box[0]:box[2]]; l=l/cv2.GaussianBlur(l,(0,0),14); l=np.clip((l-1)*1.5,-.42,.3)+1; l=np.hstack([l,l[:,::-1]]); l=np.vstack([l,l[::-1]]); l=np.tile(l,(3,3)); c,s=np.cos(np.radians(turn))*k,np.sin(np.radians(turn))*k
    return cv2.warpAffine(l.astype(np.float32),np.float32([[c*U,-s*U,at[0]*U],[s*U,c*U,at[1]*U]]),(shape[1],shape[0]),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
def face_parts():
    a=fur(head(),gain=1.6); h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w]
    for n,rx,ry in SOCK: x,y=EYES[n][:2]; e=np.hypot((xx-x)/rx,(yy-y)/ry); a[...,:3]*=(1-.42*np.clip((1.12-e)/.34,0,1))[...,None]
    # the collar: all that is iron, on its own
    ring=[(276,7),(292,3),(302,-6),(314,8),(303,16),(294,26),(287,42),(285,60),(287,78),(293,92),(303,103),(296,108),(291,115),(283,108),(274,99),(266,88),(259,74),(258,56),(260,38),(266,18)]
    m=poly(a.shape,ring)/255.; col=a.copy(); col[...,3]*=m
    # his neck goes on under it
    skin=a.copy(); w_=((m<.02)&(a[...,3]>240)&(xx<318)&(xx>296)&(a[...,:3].max(-1)>40)).astype(np.float32); f=np.dstack([cv2.GaussianBlur(a[...,c]*w_,(0,0),16) for c in range(3)])/np.maximum(cv2.GaussianBlur(w_,(0,0),16),1e-5)[...,None]
    neck=poly(a.shape,curve([(316,19),(302,23),(288,31),(279,42),(275,57),(277,72),(285,85),(299,96),(316,101),(322,60)]))/255.; g=np.maximum(m,((a[...,:3].max(-1)<34)&(xx<296)).astype(np.float32)); g=np.maximum(cv2.GaussianBlur(g.astype(np.float32),(0,0),1.2),np.clip((305-xx)/5,0,1))[...,None]; skin[...,:3]=skin[...,:3]*(1-g)+f*g; skin[...,3]=np.where(xx<306,neck*255,skin[...,3]); skin[...,3]*=1-poly(a.shape,[(298,-20),(298,13),(312,17),(324,23),(331,26),(334,-20)])/255.
    pad=lambda q:np.pad(q,((PAD,0),(0,0),(0,0))); F_=big(pad(skin))
    # (rosettes, faint, on his brow, his cheek and his neck; none on his nose and round his eyes)
    k=marks(F_.shape,k=.8,turn=28,at=(150,-60)); Y,X=np.mgrid[0:F_.shape[0],0:F_.shape[1]]/U; Y=Y-PAD; keep=np.ones_like(X)
    for n,rx,ry in SOCK: x,y=EYES[n][:2]; keep*=np.clip(np.hypot((X-x)/rx,(Y-y)/ry)-.85,0,1)**.7
    keep*=np.clip((X-298)/12,0,1); keep*=np.clip(np.hypot((X-350)/24,(Y-108)/20)-.8,0,1); keep=np.clip(keep*1.5,0,.95); c=F_[...,:3]; soft=cv2.GaussianBlur(F_,(0,0),1)[...,:3]; F_[...,:3]=np.minimum(soft*(1+(k-1)*keep)[...,None],F_[...,3:]); F_=shade(edge(F_,trim=.6,soft=2.6),1.14,.8,(30+PAD)*U,(124+PAD)*U)
    return F_,shade(edge(big(pad(col)),trim=.3,ink=1.3,soft=1.6),1.12,.82)
# the collar as it is worn: smaller than it was cut, close round his neck (the lead, 12-30: it stood off like a lampshade)
WORN=(.84,.80); RING=[(303,16),(294,26),(287,42),(285,60),(287,78),(293,92),(303,103)]
def ruff_part():
    """the fur of his cheek and nape, which lies over the ring's edge: locks that point back, and run out into his face. In the head's own source px"""
    b=np.zeros(((130+PAD)*U,380*U,4),np.float32); E=np.array([(281+(x-281)*WORN[0],58+(y-58)*WORN[1]) for x,y in RING]); t=np.linspace(0,1,len(E)); n=11; Y,X=np.mgrid[0:b.shape[0],0:b.shape[1]]/U; Y=Y-PAD
    for grow,which in ((1.15,'ink'),(0,'fur')):
        for i in list(range(0,n,2))+list(range(1,n,2)):
            u=i/(n-1); x,y=np.interp(u,t,E[:,0]),np.interp(u,t,E[:,1]); L=11.5+2.5*(i%3); lean=(u-.5)*9; tone=np.array((74,82,120))*(1.1-.32*u); w=5.4
            q=np.array([(x+15,y-w-grow),(x+2,y-w*.8-grow+lean*.2),(x-L*.62-grow*1.3,y+lean),(x+2,y+w*.8+grow+lean*.2),(x+15,y+w+grow)]); q[:,1]+=PAD
            m=poly(b.shape,q*U,1.1)/255.; col=INK if which=='ink' else tone; f=np.clip((x+13-X)/9,0,1); m=(m*f*(.8 if which=='ink' else 1))[...,None]; b=np.dstack([np.array(col,np.float32)*m,m*255])+b*(1-m)
    return b
def ear_part(back):
    """an ear on its own, its root at (24, 50) source px: fur grows over the root"""
    b=np.zeros((66*U,48*U,4),np.float32); b=ear(b,(24,50-PAD),0,1,back); k=marks(b.shape,box=(140,16,250,88),k=.55,turn=12 if back else -20,at=(-6,-12)); inside=1 if back else 0
    Y,X=np.mgrid[0:b.shape[0],0:b.shape[1]]/U; rim=1.0 if back else np.clip(np.hypot((X-25.5)/9.5,(Y-34)/17)-.75,0,1)*1.0; b[...,:3]=np.clip(b[...,:3]*(1+(k-1)*rim)[...,None],0,b[...,3:])
    # the root: tufts of his fur, dark between, that run out into his brow
    fade=np.clip((56-Y)/5,0,1); b*=fade[...,None]
    def tuft(x,y,w,h,lean,rgb):
        nonlocal b; q=[(x-w,y+4),(x-w*.5+lean*.4,y-h*.5),(x+lean,y-h),(x+w*.6+lean*.3,y-h*.4),(x+w,y+4)]
        for grow,col in ((.9,INK),(0,rgb)):
            m=poly(b.shape,(np.array([(px+(grow if px>x else -grow),py-grow*1.2) for px,py in q]))*U,1.2)/255.; m=m*np.clip((57.5-Y)/3.5,0,1)*(.42 if grow else 1); m=m[...,None]; b=np.dstack([np.array(col,np.float32)*m,m*255])+b*(1-m)
    for x,y,w,h,l,t in ((12,54,3.6,11,-3,.92),(35,54,3.6,11,3,.92),(17.5,55,3.8,13,-1.5,1.02),(30,55,3.8,12,2,1.0),(24,56,4,11,.5,1.06)): tuft(x,y,w,h,l,np.array((70,78,116))*t)
    return shade(b,1.1,.92)
def paw_part():
    """his arm with the paw from below (swat3_008): from the elbow, at its left, to the paw"""
    a=np.asarray(cut('swat3_008')).astype(np.float32).copy(); a[...,3]*=poly(a.shape,[(392,94),(440,92),(486,90),(486,150),(436,150),(392,138)])/255.; a=a[84:154,386:486]; return shade(edge(big(fur(grey(np.pad(a,((3,3),(3,3),(0,0)))),gain=1.8,mix=.7)),soft=3))
COLD=(158,200,238)
def rim(b,k,wide=2.1,p=4):
    """the shaft of light behind him: a thin cold line over his ink wherever nothing of him is above it, and a breath of it in the fur below. Dark cat on dark rock (the lead, 12-29)"""
    b=np.pad(b,((p*U,0),(2*U,2*U),(0,0))); a=b[...,3]/255; n=wide/k*U; up=lambda j:np.vstack([a[j:],np.zeros((j,a.shape[1]),np.float32)]) if j else a
    m=np.max([up(max(1,round(n*q))) for q in (.25,.5,.75,1)],0); m=np.maximum(m,np.max([np.roll(up(max(1,round(n*.6))),s,1) for s in (round(n*.5),-round(n*.5))],0)); sky=np.maximum.accumulate(a>.5,0); m=np.clip(m-a,0,1)*(~sky); m=cv2.GaussianBlur(m.astype(np.float32),(0,0),U*.12/k+.6)
    row=np.where(sky.any(0),sky.argmax(0),10**6); d=(np.arange(a.shape[0])[:,None]-row[None])/U*k; inn=np.where(d>2.2,np.exp(-np.maximum(d-2.2,0)/5.5),0)*.34*a; inn=cv2.GaussianBlur(inn.astype(np.float32),(0,0),U*.5)[...,None]; c=np.array(COLD,np.float32)
    b[...,:3]=np.minimum(b[...,:3]*(1-inn*.6)+c*inn*b[...,3:]/255,b[...,3:]); o=m[...,None]*.92; return np.dstack([c*o,o*255])*(1-b[...,3:]/255)+b
def main():
    items=[]; lit=lambda v:(v[0]+2,v[1]+4)
    def put(name,b,k,at,more={}):
        if name not in ('paw','ruff'): b=rim(b,k); at=lit(at); more={q:lit(v) for q,v in more.items()}
        items.append((name,shrink(b,k),k,at,more))
    for name,(n,q) in B.items():
        b=part(n,q); k=q['k']; ys=np.where(b[...,3].max(1)>120)[0]; g=ys[-1]/U; put(name,b,k,(q['neck'][0]+4,g),{'neck':(q['neck'][0]+4,q['neck'][1]+4),'tail':(q['base'][0]+4,q['base'][1]+4)})
    # he sits: the freed jaguar's own body
    j=np.asarray(Image.open(R+'src/assets/w6to10/props/guardiansfree.webp').convert('RGBA').crop((0,120,522,534))).astype(np.float32).copy(); off=np.array([0,120]); m=poly(j.shape,np.array(SIT)-off)/255.; hole=poly(j.shape,np.array([(310,430),(296,446),(284,458),(312,465),(330,476),(342,476),(336,462),(322,446)])-off)/255.; j[...,3]=m*(1-hole)*255
    bad=(j[...,:3].min(-1)>135)&(np.mgrid[0:j.shape[0],0:j.shape[1]][0]<340); j[...,:3]=cv2.inpaint(np.clip(j[...,:3],0,255).astype(np.uint8),nd.binary_dilation(bad,iterations=2).astype(np.uint8)*255,4,cv2.INPAINT_TELEA)
    j=cv2.resize(np.pad(j,((8,8),(8,8),(0,0))),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); s=.29; b=shade(edge(big(fur(j,gain=1.34,mix=.72,to=(74,82,118))),trim=.3,ink=1.35*1/(s*2),soft=4)); ys=np.where(b[...,3].max(1)>120)[0]; f=lambda x,y:((x+8)/2,(y-120+8)/2); put('sit',b,s*2,(f(372,0)[0],ys[-1]/U),{'neck':f(372,166),'tail':f(118,455)})
    F_,C=face_parts(); at=(NECK[0],NECK[1]+PAD); put('face',F_,1,at); put('collar',C,1,at); put('ruff',ruff_part(),1,at); put('ear',ear_part(0),1,(24,50)); put('earBack',ear_part(1),1,(24,50)); put('paw',paw_part(),.72,(6,38))
    # the mushrooms: a cap (its walked-on top the point), and a stalk for the low ones and the tall one (its foot the point); lit and asleep
    for lit in (1,0):
        for nm,w,h,o in (('cap',200,150,'cap'),('stalkLow',156,92,'stalk'),('stalkTall',156,190,'stalk')):
            q=np.asarray(shroom(w,h,lit,o)).astype(np.float32).copy(); q[...,:3]*=q[...,3:]/255; items.append((nm+('Lit' if lit else 'Dark'),q,1,((w+16)/2,4 if o=='cap' else h+4),{}))
    q=np.asarray(load('ground/w3.webp').crop((0,2076,1530,2185))).astype(np.float32).copy(); q[...,:3]*=.82*q[...,3:]/255; items.append(('lip',q,1,(0,13),{}))
    # one sheet, by height
    crop=[]
    for name,o,k,at,more in items:
        al=o[...,3]>8; ys,xs=np.where(al.any(1))[0],np.where(al.any(0))[0]; x0,y0,x1,y1=xs[0],ys[0],xs[-1]+1,ys[-1]+1; f=lambda p:(p[0]*k*D-x0,p[1]*k*D-y0); crop.append((name,o[y0:y1,x0:x1],f(at),{q:f(v) for q,v in more.items()}))
    W=2040; x=y=row=0; place={}
    for name,o,at,more in sorted(crop,key=lambda q:-q[1].shape[0]):
        h,w=o.shape[:2]
        if x+w>W: x=0; y+=row+4; row=0
        place[name]=(x,y); x+=w+4; row=max(row,h)
    H=y+row; sh=np.zeros((H,W,4),np.float32); out={}
    for name,o,at,more in crop:
        x,y=place[name]; h,w=o.shape[:2]; sh[y:y+h,x:x+w]=o; r=lambda v:round(float(v)/D,1); out[name]={'x':x,'y':y,'w':w,'h':h,'ox':r(at[0]),'oy':r(at[1]),**{q:[r(v[0]-at[0]),r(v[1]-at[1])] for q,v in more.items()}}
    sh[...,:3]/=np.maximum(sh[...,3:]/255,1e-3); im=Image.fromarray(np.clip(sh,0,255).round().astype(np.uint8)); os.makedirs(R+'src/assets/w3-310',exist_ok=True); im.save(R+'src/assets/w3-310/light-cat.webp',quality=90,method=6); im.save('/tmp/claude-0/s/977303329011/scratchpad/sheet.png') if os.path.isdir('/tmp/claude-0/s/977303329011/scratchpad') else None
    E_={k:[round(v[0]-NECK[0],1),round(v[1]-NECK[1],1),v[2],v[3]] for k,v in EYES.items()}
    open(R+'src/game/lightCatData.ts','w').write('/** Generated by reference/art/w3-cat/pack.py: the cat of 3-10 in parts, 2 dots a world px. x y w h: dots in the sheet; ox oy: its own point in it (world px): a body, the ground under his neck; face and collar, the middle of the collar; an ear, its root; the paw, the elbow. neck, tail: from that point */\n'
      f"export const CAT_HALL_URL = new URL('../assets/w3-310/cat-hall.webp', import.meta.url).href;\nexport const LIGHT_CAT_URL = new URL('../assets/w3-310/light-cat.webp', import.meta.url).href;\nexport interface CatPart {{ x: number; y: number; w: number; h: number; ox: number; oy: number; neck?: readonly number[]; tail?: readonly number[] }}\nexport const CAT_PARTS = {json.dumps(out,separators=(', ',': '))} as const satisfies Record<string, CatPart>;\n/** his eyes, from the middle of his collar: x, y, half as wide, half as high */\nexport const CAT_EYES = {json.dumps(E_)} as const;\n")
    # the hall: the Prowler's own lair with its mushrooms asleep, and World 3's rock under the floor. 1800 units wide, the floor 830 under its top
    from scene import hall
    pic=hall(1800,1180,830,0,.3,lip=False).convert('RGB').resize((2340,1534),1); q=np.asarray(pic).astype(np.float32); y=np.arange(1534)[:,None,None]; k=np.clip(y/420,0,1)**.8*np.clip((1533-y)/300,0,1); k=k*k*(3-2*k); pic=Image.fromarray(np.clip(q*k+np.array([20,24,48])*(1-k),0,255).astype(np.uint8)); pic.save(R+'src/assets/w3-310/cat-hall.webp',quality=80,method=6); print('hall',pic.size,os.path.getsize(R+'src/assets/w3-310/cat-hall.webp')//1024,'KB')
    print(W,H,os.path.getsize(R+'src/assets/w3-310/light-cat.webp')//1024,'KB')
if __name__=='__main__': main()
