"""the cat's parts, for the game: bodies without head and tail, his face, his collar, his ears, a paw; one sheet and its table.
python3 pack.py : src/assets/w3-310/light-cat.webp and src/game/lightCatData.ts. 2 dots a unit (a unit is the world's px). ENG-W6HERD"""
import sys; from cat import *; from scene import shroom,load
D=2; P0=(-9,-9)
def ringed(T_,M,Bo):
    """a collar painted round his neck, by the edge of it towards his head: its top, middle and foot (source px): what goes (his old head), and the iron itself"""
    (tx,ty),(mx,my),(bx,by)=T_,M,Bo
    return [(tx+14,-30),(tx+10,ty),(mx+15,my),(bx+4,by+3),(bx+8,by+22),(bx+30,by+42),(bx+160,by+42),(bx+160,-30)],[(tx+2,ty-14),(tx-8,ty-8),(tx-16,ty+3),(mx-13,my-14),(mx-14,my+4),(mx-9,my+20),(bx-31,by+3),(bx-14,by+11),(bx+3,by+12),(bx+1,by-1),(bx-18,by-1),(mx+3,my+18),(mx-.5,my),(mx+3,my-20),(tx,ty),(tx+12,ty+4),(tx+16,ty-6)]
def walk(cx,cy,tail,base,*r): h,i=ringed(*r); return dict(k=.74,neck=(cx,cy),head=h,ring=i,tail=tail,base=base)
T=lambda *p:[P0,*p,(-9,260)]
B={
 'stalk':('idle_020',dict(k=.74,neck=(284,60),head=[(330,-30),(327,18),(319,32),(313,60),(313,96),(318,108),(332,118),(357,131),(420,131),(420,-30)],ring=[(300,1),(286,6),(275,13),(266,29),(260,50),(260,66),(264,82),(272,97),(284,107),(306,104),(306,99),(292,91),(284,75),(281,57),(285,38),(293,24),(302,18),(317,30),(329,20),(312,8),(307,0)],tail=T((82,60),(97,66),(110,52),(112,70),(108,92),(84,97),(80,112),(70,132),(60,170)),base=(108,62))),
 'lifts':('hurt_002',dict(k=.74,spots=.8,neck=(262,64),head=[(268,-30),(270,20),(281,40),(296,58),(308,72),(316,92),(420,92),(420,-30)],ring=[(256,27),(244,33),(249,50),(253,66),(262,79),(276,89),(290,88),(300,86),(299,72),(283,71),(271,60),(262,46),(259,32)],tail=T((104,92),(110,96),(105,112),(103,135),(80,160),(60,235)),base=(106,108))),
 'leap':('defeated_006',dict(k=.80,spots=1.0,neck=(280,48),head=[(306,-30),(303,20),(298,45),(302,66),(314,76),(330,84),(420,84),(420,-30)],ring=[(286,5),(276,14),(267,20),(264,36),(262,56),(267,72),(278,85),(290,91),(297,80),(284,70),(276,56),(276,40),(284,24),(298,14)],tail=T((112,58),(121,64),(112,84),(98,99),(76,105),(62,114),(50,122),(-9,122)),base=(112,76))),
 'walk0':('walk_006',walk(315,47,T((118,40),(127,62),(131,88),(108,100),(98,135),(95,200)),(130,74),(326, 12),(314, 50),(345, 84))),
 'walk1':('walk_012',walk(325,47,T((130,40),(138,62),(137,84),(120,96),(103,108),(98,200)),(138,74),(341, 21),(327, 58),(344, 92))),
 'walk2':('walk_018',walk(318,54,T((118,40),(125,60),(113,88),(95,101),(83,112),(78,200)),(122,72),(334, 32),(317, 68),(335, 106))),
 'walk3':('walk_024',walk(311,69,T((112,40),(118,62),(113,94),(106,112),(101,124),(96,200)),(118,78),(322, 42),(304, 77),(319, 114))),
 'walk4':('walk_030',walk(313,59,T((110,40),(115,62),(107,92),(96,106),(86,120),(80,200)),(114,76),(324, 32),(311, 68),(327, 104))),
 'walk5':('walk_036',walk(311,44,T((100,40),(112,52),(108,74),(98,98),(78,116),(62,124),(54,150),(50,200)),(112,62),(324, 12),(313, 45),(342, 87))),
 'flat':('defeated_020',dict(k=.78,spots=1.0,neck=(303,48),head=[(332,-30),(324,24),(320,50),(324,72),(336,80),(341,96),(366,98),(372,72),(396,67),(420,66),(420,-30)],ring=[(313,8),(300,18),(294,34),(293,56),(298,74),(312,79),(316,79),(310,64),(308,44),(313,26),(322,18)],tail=[P0,(60,-9),(76,48),(82,68),(56,80),(40,82),(-9,82)],base=(92,62))),
}
SIT=[(262,176),(225,205),(190,232),(160,265),(135,305),(118,350),(107,400),(106,430),(113,458),(126,476),(155,493),(163,504),(200,511),(250,513),(285,517),(305,513),(318,511),(334,499),(337,482),(352,504),(360,514),(400,516),(425,512),(435,504),(468,501),(473,488),(464,471),(444,466),(429,450),(419,420),(415,370),(412,330),(411,315),(424,290),(434,260),(435,235),(429,195),(437,160),(447,134),(452,117),(430,100),(385,92),(345,90),(331,99),(318,118),(302,128),(286,134),(274,150)]  # (with his neck)
def shade(b,top=1.16,low=.74,y0=None,y1=None):
    """the light from above, the same on all of him"""
    ys=np.where(b[...,3].max(1)>20)[0]; y0=ys[0] if y0 is None else y0; y1=ys[-1] if y1 is None else y1; t=np.clip((np.arange(b.shape[0])-y0)/(y1-y0),0,1); k=(top+(low-top)*t**1.1)[:,None,None]; b=b.copy(); b[...,:3]=np.minimum(b[...,:3]*k,b[...,3:]); return b
def grey(a):
    r=a[...,:3]; warm=np.clip((r[...,0]-r[...,2]-3)/6,0,1)*(r.max(-1)<150); l=r.min(-1); a[...,:3]=r*(1-warm[...,None])+(l[...,None]*np.array([.95,1,1.2]))*warm[...,None]; return a
# HIS COLLAR (the lead, 12-30): one closed iron band with round studs, painted once for all twelve bodies; it goes round his neck and out of sight at the neck's own outline; no spike. The red stone is the code's, in the middle of it.
# per body: `top` and `low`, the clean lines of his neck, from his shoulder and his chest to under his head; `mid`, the middle of the band from the nape to the throat; `front`, what lies before it (a leg)
COLLAR={
 'stalk':dict(top=[(258,9),(277,4),(300,8),(318,17),(345,32)],low=[(266,102),(280,108),(300,112),(332,118)],mid=[(303,8),(283,22),(271,46),(271,70),(280,91),(295,108)],front=[(262,106),(283,103),(300,106),(330,112),(350,125),(350,150),(262,150)],ink=(1,4)),
 'lifts':dict(top=[(238,36),(250,31),(260,21),(274,2)],low=[(266,97),(277,92),(290,85),(312,80)],mid=[(254,22),(251,42),(256,60),(265,75),(285,96)],studs=(.30,.69,.86)),
 'leap':dict(top=[(258,10),(273,15),(288,18),(322,24)],low=[(262,78),(284,88),(300,87),(318,85)],mid=[(283,17),(272,33),(268,51),(272,70),(284,88)],front=[(236,70),(250,75),(272,85),(289,92),(300,96),(300,120),(236,120)]),
 'flat':dict(top=[(284,10),(298,17),(311,19),(342,26)],low=[(290,74),(305,77),(318,82),(340,84)],mid=[(311,19),(303,34),(301,49),(304,64),(312,80)],front=[(270,69),(295,74),(312,79),(326,86),(345,96),(345,120),(270,120)]),
 'walk0':dict(top=[(290,7),(304,9),(318,10),(330,14),(352,26)],low=[(299,98),(311,92),(326,92),(348,96)],mid=[(321,10),(311,28),(308,48),(312,68),(321,89)]),
 'walk1':dict(top=[(304,6),(320,13),(335,16),(358,22)],low=[(302,100),(314,94),(332,95),(352,100)],mid=[(336,16),(322,34),(317,55),(321,75),(332,94)]),
 'walk2':dict(top=[(304,13),(320,21),(333,24),(358,32)],low=[(303,92),(310,96),(323,103),(348,112)],mid=[(333,24),(318,42),(310,64),(312,85),(329,110)],studs=(.11,.30,.69)),
 'walk3':dict(top=[(302,16),(315,27),(328,35),(350,52)],low=[(287,99),(294,103),(306,109),(334,116)],mid=[(321,30),(306,50),(297,71),(298,91),(314,118)],studs=(.11,.30,.69)),
 'walk4':dict(top=[(298,8),(313,18),(326,25),(348,44)],low=[(296,95),(302,96),(313,102),(338,109)],mid=[(320,21),(307,40),(300,60),(301,80),(318,110)],studs=(.11,.30,.69)),
 'walk5':dict(top=[(294,7),(311,9),(324,14),(348,32)],low=[(302,94),(314,96),(327,99),(348,104)],mid=[(317,10),(307,27),(303,46),(307,66),(320,93)],front=[(296,95),(312,92),(330,95),(350,104),(350,140),(296,140)],ink=(0,4)),
}
SITS=[(160,30),(172,40),(188,46),(204,46),(221,40)] # (the same where he sits, in that picture's own px)
def line(p,n=160):
    p=np.array(p,float); d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; from scipy.interpolate import CubicSpline as CS; return CS(d,p)(np.linspace(0,d[-1],n))
def bare_neck(a,f,q,ring):
    """the old iron off him, spikes and all, and his plain coat where it was, inside the neck's clean lines"""
    C_=COLLAR[q]; h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; M=line(C_['mid'])+4; edge_=np.interp(yy[:,0],M[:,1],M[:,0]); y0,y1=M[0,1]-16,M[-1,1]+2
    old=nd.binary_dilation(poly(a.shape,np.array(ring)+4)>128,iterations=5)|((xx>edge_[:,None]-8)&(yy>y0)&(yy<y1)); neck=poly(a.shape,np.vstack([line(C_['top']),line(C_['low'])[::-1],(line(C_['mid'])-(24,0))[30:125][::-1]])+4,.35)/255.
    old=old|((neck>.5)&(xx>edge_[:,None]-9)); frt=poly(a.shape,np.array(C_['front'])+4)>128 if 'front' in C_ else np.zeros((h,w),bool); old&=~frt; o=cv2.GaussianBlur(old.astype(np.float32),(0,0),.8)
    x=int(M[80,0]); y=int(M[70,1]); coat=np.median(f[y-26:y+14,x-52:x-16,:3].reshape(-1,3),0); al=f[...,3]/255.; al2=al*(1-o)+neck*o; rgb=f[...,:3]*(1-o[...,None])+coat*o[...,None]; return np.dstack([np.where((al<.5)[...,None]&(neck>.1)[...,None],coat,rgb),np.maximum(al2,neck*(~frt))*255]).astype(np.float32)
def band(b,mid,wide,z=U,front=None,off=4,studs=(.11,.30,.69,.86),ink_=None):
    """the band on a picture z times the source (clear parts taken in): iron with a light down its middle, darker where it turns away, inked on both sides, four round studs"""
    h,w=b.shape[:2]; M=(line(mid,700)+off)*z; yy,xx=np.mgrid[0:h,0:w]; from scipy.spatial import cKDTree as KT; x0,y0=np.maximum(M.min(0)-wide*z*1.4,0).astype(int); x1,y1=(M.max(0)+wide*z*1.4).astype(int); sl=(slice(y0,min(h,y1)),slice(x0,min(w,x1))); P=np.c_[xx[sl].ravel(),yy[sl].ravel()]
    dd,i=KT(M).query(P); T_=np.gradient(M,axis=0); T_/=np.hypot(*T_.T)[:,None]; r=P-M[i]; v=(r*np.c_[-T_[i,1],T_[i,0]]).sum(1)/(wide*z/2); past=np.abs((r*T_[i]).sum(1))>.6*z; u=i/(len(M)-1.); sh=yy[sl].shape; v=v.reshape(sh); u=u.reshape(sh); inside=np.clip((1-np.abs(v))*wide*z/2/1.2+.5,0,1)*(~past.reshape(sh))
    al=b[sl][...,3]/255.; 
    if front is not None: inside=inside*(1-poly(b.shape,(np.array(front)+off)*z,1.)[sl]/255.)
    dn=1-.42*np.clip(np.abs(u-.5)*2-.35,0,1)**1.3*1.5; l=(106+38*np.exp(-((v-.12)/.42)**2)-26*np.clip(np.abs(v)-.55,0,1)/.45)*dn; ink=np.clip((np.abs(v)-.80)/.10,0,1); l=l*(1-ink)+15*ink; l*=1-.22*np.exp(-((np.abs(v)-.62)/.05)**2)  # (a fine groove along each side)
    c=np.stack([l*.90,l*.95,l*1.05],-1)
    for q in studs:
        m=M[int(q*(len(M)-1))]; t=T_[int(q*(len(M)-1))]; fl=np.sqrt(max(.12,1-(abs(q-.5)*2*.92)**2)); R=wide*z*.225; px,py=xx[sl]-m[0],yy[sl]-m[1]; ct=(px*t[0]+py*t[1])/fl; cn=-px*t[1]+py*t[0]; e=np.hypot(ct,cn)/R; k=np.clip((1.32-e)*R/1.5,0,1)[...,None]; c=c*(1-k)+np.array([13,14,19])*k
        k=np.clip((1-e)*R/1.5,0,1)[...,None]; s_=np.clip(1-np.hypot(px+R*.30,py+R*.38)/(R*1.45),0,1); g=(96+134*s_**.9)*dn[int(np.clip(m[1]-sl[0].start,0,sh[0]-1)),int(np.clip(m[0]-sl[1].start,0,sh[1]-1))]**.6; c=c*(1-k)+np.stack([g*.92,g*.96,g*1.03],-1)*k
    lie=1-.34*np.exp(-np.maximum(np.abs(v)-1,0)*wide/2/3.2)*(np.abs(v)>.9)*(~past.reshape(sh)); out=b.copy(); k=(inside)[...,None]; out[sl][...,:3]=out[sl][...,:3]*lie[...,None]*(1-k)+c*k*al[...,None]
    if ink_: # (the line of the leg before it)
        g_l=np.zeros((h,w),np.uint8); cv2.polylines(g_l,[np.int32((np.array(front[ink_[0]:ink_[1]],float)+off)*z*16)],False,255,int(1.5*z),cv2.LINE_AA,4); k=(g_l/255.)[...,None]*b[...,3:]/255; out[...,:3]=out[...,:3]*(1-k)+np.array(INK,np.float32)*k
    return out
def part(n,q,name=None):
    a=np.asarray(cut(n)).astype(np.float32).copy(); a[...,3]*=1-np.maximum(poly(a.shape,q['head']),poly(a.shape,q['tail']))/255.; a[...,3]*=nd.binary_dilation(nd.binary_opening(a[...,3]>110,iterations=2),iterations=3); lb,k=nd.label(a[...,3]>60)
    if k>1: s=nd.sum(np.ones_like(lb),lb,range(1,k+1)); a[...,3]=np.where((lb==0)|(lb==1+int(np.argmax(s))),a[...,3],0)
    w=not n.startswith(('pounce','gallop')); a=np.pad(a,((4,4),(4,4),(0,0))); f=fur(grey(a.copy()),gain=1.62 if w else 1.68,mix=.72,even=.3 if w else .6)
    if w: l=f[...,:3].max(-1); one=l[...,None]*np.array([.615,.675,1.0]); s_=(np.clip((l-26)/20,0,1)*.8)[...,None]; f[...,:3]=f[...,:3]*(1-s_)+one*s_  # (one coat, whichever clip he comes from)
    if 'spots' in q: K_=marks((a.shape[0]*U,a.shape[1]*U),k=q['spots'],turn=-14,at=(7,3)); K_=cv2.resize(K_,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA); f[...,:3]*=(1+(K_-1)*.62)[...,None] # (this clip has lost its rosettes: his own again)
    if name in COLLAR: C_=COLLAR[name]; f=bare_neck(a,f,name,q['ring']); return shade(edge(band(big(f),C_['mid'],10.4/q['k'],front=C_.get('front'),ink_=C_.get('ink'),studs=C_.get('studs',(.11,.30,.69,.86))),trim=1.7 if n.startswith(('walk','idle')) else .9))
    return shade(edge(big(f),trim=1.7 if n.startswith(('walk','idle')) else .9))
TAILS=[(98,70),(89,87),(77,101),(62,112),(46,118.5),(30,118.5),(17.5,110),(11.5,96),(13,82),(20.5,73)]
def tail_part(L=150,k=.74):
    """his own tail out of idle_020 laid out straight: its root left, its tip closed; dark rings, a dark tip"""
    a=np.asarray(cut('idle_020')).astype(np.float32); p=np.array(TAILS,float); d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; from scipy.interpolate import CubicSpline as CS; X=CS(d,p); n=int(L/k); h=17; t=np.linspace(0,d[-1],n); C_=X(t); T_=X(t,1); T_/=np.hypot(*T_.T)[:,None]; N_=np.c_[T_[:,1],-T_[:,0]]; v=np.arange(-h,h+1)
    mx=(C_[:,0][None]+v[:,None]*N_[:,0][None]).astype(np.float32); my=(C_[:,1][None]+v[:,None]*N_[:,1][None]).astype(np.float32); o=cv2.remap(a,mx,my,cv2.INTER_CUBIC); u=np.linspace(0,1,n)[None]; half=(11.2-2.4*np.clip(u/.75,0,1)+.9*np.clip((u-.75)/.25,0,1)); end=np.sqrt(np.clip(1-((np.arange(n)[None]-(n-1-10))/10).clip(0,1)**2,0,1)); yy=np.abs(v)[:,None]
    in_=np.clip(half*end-yy+.5,0,1); l=cv2.GaussianBlur(o[...,:3].max(-1),(0,0),1.2); l=np.where(yy<8.2,l,0); w=(yy<8.2)*1.; f=cv2.GaussianBlur(l.astype(np.float32),(0,0),sigmaX=6,sigmaY=2.2)/np.maximum(cv2.GaussianBlur(np.broadcast_to(w,l.shape).astype(np.float32).copy(),(0,0),sigmaX=6,sigmaY=2.2),1e-3); f=np.clip(f,34,62)*.4+46*.6
    bend=u*n+v[:,None]**2*.035; ring=np.zeros_like(bend); 
    for i,c in enumerate(np.linspace(.2,.84,6)*n): ring=np.maximum(ring,np.clip((4.6-np.abs(bend-c))/2,0,1)*(.75+.25*(i%2)))
    ring=np.maximum(ring,np.clip((bend-n*.925)/3,0,1)); f=f*(1-.36*ring); r=np.dstack([np.stack([f*.86,f*.93,f*1.22],-1),in_*255]).astype(np.float32); return shade(edge(big(fur(np.pad(r,((4,4),(4,4),(0,0))),gain=1.62,mix=.72)),trim=.2,ink=1.75,soft=2.5),1.14,.8),(4+3,4+h)
def shrink(b,k,z=None):
    """to the game's dots: k units a source px"""
    z=z or k*D/U; o=cv2.resize(cv2.GaussianBlur(b,(0,0),.28/z) if z<.6 else b,None,fx=z,fy=z,interpolation=cv2.INTER_AREA); return o
# the rosettes of his own flank, as light and dark only, for the head and the ears: one painting
def marks(shape,box=(168,21,231,62),k=1.0,turn=0,at=(0,0)):
    a=np.asarray(cut('idle_020')).astype(np.float32); l=a[...,:3].max(-1); l=l[box[1]:box[3],box[0]:box[2]]; l=l/cv2.GaussianBlur(l,(0,0),14); l=np.clip((l-1)*1.5,-.42,.3)+1; l=np.hstack([l,l[:,::-1]]); l=np.vstack([l,l[::-1]]); l=np.tile(l,(4,3)); c,s=np.cos(np.radians(turn))*k,np.sin(np.radians(turn))*k
    return cv2.warpAffine(l.astype(np.float32),np.float32([[c*U,-s*U,at[0]*U],[s*U,c*U,at[1]*U]]),(shape[1],shape[0]),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
def face_parts():
    a=fur(head(),gain=1.6); h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w]
    for n,rx,ry in SOCK: x,y=EYES[n][:2]; e=np.hypot((xx-x)/rx,(yy-y)/ry); a[...,:3]*=(1-.24*np.clip((1.12-e)/.34,0,1))[...,None]
    # the collar: all that is iron, on its own
    ring=[(276,7),(292,3),(302,-6),(314,8),(303,16),(294,26),(287,42),(285,60),(287,78),(293,92),(303,103),(296,108),(291,115),(283,108),(274,99),(266,88),(259,74),(258,56),(260,38),(266,18)]
    m=poly(a.shape,ring)/255.; col=a.copy(); col[...,3]*=m
    # his neck goes on under it
    skin=a.copy(); w_=((m<.02)&(a[...,3]>240)&(xx<318)&(xx>296)&(a[...,:3].max(-1)>40)).astype(np.float32); f=np.dstack([cv2.GaussianBlur(a[...,c]*w_,(0,0),16) for c in range(3)])/np.maximum(cv2.GaussianBlur(w_,(0,0),16),1e-5)[...,None]
    neck=poly(a.shape,curve([(316,19),(302,23),(288,31),(279,42),(275,57),(277,72),(285,85),(299,96),(316,101),(322,60)]))/255.; g=np.maximum(m,((a[...,:3].max(-1)<34)&(xx<296)).astype(np.float32)); g=np.maximum(cv2.GaussianBlur(g.astype(np.float32),(0,0),1.2),np.clip((305-xx)/5,0,1))[...,None]; skin[...,:3]=skin[...,:3]*(1-g)+f*g; skin[...,3]=np.where(xx<306,neck*255,skin[...,3]); skin[...,3]*=1-poly(a.shape,[(298,-20),(298,13),(312,17),(324,23),(331,26),(334,-20)])/255.
    # (HIS HEAD MADE CLEAN, the lead 12-30: one skull, one jaw, one mouth. Painted stay his muzzle, his nose, his mouth and what lies round his eyes; the rest is his own fur, laid anew: the old ear, the fold under his jaw that looked like a second mouth, the notch between his ears are gone)
    sil=curve([(291.5,47),(298,38.5),(308,33.5),(320,32),(333,34.5),(345,40),(357,48.5),(366.5,60),(371,75),(370,90),(368.5,98),(367.5,106),(359,114.5),(349,120.5),(341,124),(333,122.5),(325,116.5),(315,109),(303,103),(293,95),(286.5,83),(284.5,69),(286.5,57)])  # (low and round: his ears stand on it, and sky is between them, however they droop)
    S_=poly(a.shape,sil)/255.
    keep=(poly(a.shape,[(323.5,97),(329,93),(338,91),(345,86.5),(353,90),(366,90),(374,96),(374,111),(361,116.6),(353,116.8),(349,115.4),(339,117),(331,113.4),(325,108.6),(322.5,103)],1.3)/255.)[...,None]; mz=skin[...,:3]; l=mz.max(-1); pink=np.clip((mz[...,0]-mz[...,1]-6)/10,0,1)*np.clip((mz[...,0]-mz[...,2]-2)/8,0,1); mz=mz*pink[...,None]*1.12+np.stack([l*.68,l*.735,l*1.0],-1)*1.06*(1-pink[...,None]); n_=(poly(a.shape,[(343.5,98.6),(352,102),(359.6,98.8),(350.4,106)],.5)/255.*np.clip((l-26)/16,0,1))[...,None]; skin[...,:3]=mz*(1-n_)+np.array((188,122,134),np.float32)*n_*np.clip(l/95,.75,1.15)[...,None]
    ty=np.clip((yy-20)/100,0,1)[...,None]; coat=np.array((69,76,112),np.float32)*(1-ty)+np.array((57,62,94),np.float32)*ty; ink=np.array(INK,np.float32); skin[...,:3]=np.where(skin[...,3:]>200,skin[...,:3],coat); skin[...,:3]=skin[...,:3]*keep+coat*(1-keep); skin[...,3]=S_*255
    
    pad=lambda q:np.pad(q,((PAD,0),(0,0),(0,0))); F_=big(pad(skin))
    # (rosettes, faint, on his brow, his cheek and his neck; none on his nose and round his eyes)
    k=marks(F_.shape,k=.72,turn=24,at=(236,-30)); Y,X=np.mgrid[0:F_.shape[0],0:F_.shape[1]]/U; Y=Y-PAD; keep=np.ones_like(X)
    for n,rx,ry in SOCK: x,y=EYES[n][:2]; keep*=np.clip(np.hypot((X-x)/rx,(Y-y)/ry)-.85,0,1)**.7
    keep*=np.clip(np.hypot((X-350)/24,(Y-108)/20)-.8,0,1); keep=np.clip(keep*1.5,0,.62); c=F_[...,:3]; soft=cv2.GaussianBlur(F_,(0,0),1)[...,:3]; F_[...,:3]=np.minimum(soft*(1+(k-1)*keep)[...,None],F_[...,3:]); F_=shade(edge(F_,trim=.6,soft=2.6),1.14,.8,(30+PAD)*U,(124+PAD)*U)
    return F_,shade(edge(big(pad(col)),trim=.3,ink=1.3,soft=1.6),1.12,.82)
def ear_part(back):
    """an ear on its own, its root at (24, 50) source px: fur grows over the root"""
    b=np.zeros((66*U,48*U,4),np.float32); b=ear(b,(24,50-PAD),0,1,back); k=marks(b.shape,k=.55,turn=12 if back else -20,at=(-6,-12)); inside=1 if back else 0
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
    """his forearm and paw, seen from below, out of roar_006 (clean like the rest): laid with the elbow left"""
    a=np.asarray(cut('roar_006')).astype(np.float32).copy(); a[...,3]*=poly(a.shape,[(199,76),(204,64),(204,56),(197.5,49),(200,42),(207,38),(212,30),(224,30),(233,37),(238,49),(231,60),(228,78),(224,97),(216,110),(207,112),(198,106),(193,96),(195,84)],.4)/255.; e=np.array([208,97]); t=np.radians(81); c,q=np.cos(t),np.sin(t); A=np.array([[c,-q],[q,c]]); to=np.array([22,24]); a[...,:3]*=a[...,3:]/255
    o=cv2.warpAffine(a,np.c_[A,to-A@e],(108,50),flags=cv2.INTER_CUBIC); o=np.clip(o,0,255); o[...,:3]=np.clip(o[...,:3]/np.maximum(o[...,3:]/255,1e-2),0,255); return shade(edge(big(fur(grey(o),gain=1.95,mix=.72,even=.3)),trim=.7,soft=3),1.12,.86)
COLD=(158,200,238)
def rim(b,k,wide=2.1,p=4):
    """the shaft of light behind him: a thin cold line over his ink wherever nothing of him is above it, and a breath of it in the fur below. Dark cat on dark rock (the lead, 12-29)"""
    b=np.pad(b,((p*U,0),(2*U,2*U),(0,0))); a=b[...,3]/255; n=wide/k*U; up=lambda j:np.vstack([a[j:],np.zeros((j,a.shape[1]),np.float32)]) if j else a
    m=np.max([up(max(1,round(n*q))) for q in (.25,.5,.75,1)],0); m=np.maximum(m,np.max([np.roll(up(max(1,round(n*.6))),s,1) for s in (round(n*.5),-round(n*.5))],0)); sky=np.maximum.accumulate(a>.5,0); m=np.clip(m-a,0,1)*(~sky); m=cv2.GaussianBlur(m.astype(np.float32),(0,0),U*.12/k+.6)
    row=np.where(sky.any(0),sky.argmax(0),10**6); d=(np.arange(a.shape[0])[:,None]-row[None])/U*k; inn=np.where(d>2.2,np.exp(-np.maximum(d-2.2,0)/5.5),0)*.34*a; inn=(cv2.GaussianBlur(inn.astype(np.float32),(0,0),sigmaX=U*7/k,sigmaY=U*.5)*a)[...,None]; c=np.array(COLD,np.float32)
    b[...,:3]=np.minimum(b[...,:3]*(1-inn*.6)+c*inn*b[...,3:]/255,b[...,3:]); o=m[...,None]*.92; return np.dstack([c*o,o*255])*(1-b[...,3:]/255)+b
HEAD_AT={'stalk':(3,-2,0),'lifts':(-6,-24,-8),'leap':(-3,-6,-3),'flat':(-1,-15,4),'sit':(-18,-40,-8),'sit1':(-14,-34,6)}  # (units from `neck`, and turned, degrees)
g_=lambda m:cv2.GaussianBlur(m.astype(np.float32),(0,0),1.5)
ARM=dict(turn=-88,**{'from':(306,358),'to':(356,382)},upper=[(286,282),(330,268),(362,300),(382,340),(388,372),(380,398),(358,411),(334,402),(312,372),(292,330)],fade=(292,26),own=(330,300))
STONE={n:tuple(line(c['mid'])[80]) for n,c in COLLAR.items()}  # (the red stone: the middle of the band)
def main():
    items=[]; lit=lambda v:(v[0]+2,v[1]+4)
    def put(name,b,k,at,more={}):
        if name not in ('paw','tail','arm'): b=rim(b,k); at=lit(at); more={q:lit(v) for q,v in more.items()}
        items.append((name,shrink(b,k),k,at,more))
    for name,(n,q) in B.items():
        b=part(n,q,name); k=q['k']; ys=np.where(b[...,3].max(1)>120)[0]; g=ys[-1]/U; put(name,b,k,(q['neck'][0]+4,g),{'neck':(q['neck'][0]+4,q['neck'][1]+4),'tail':(q['base'][0]+4,q['base'][1]+4),**({'head':tuple(q['neck'][c_]+4+HEAD_AT.get(name,(0,0,0))[c_]/k for c_ in (0,1)),'stone':(STONE[name][0]+4,STONE[name][1]+4)} if name in STONE else {})})
    # he sits: the freed jaguar's own body
    j=np.asarray(Image.open(R+'src/assets/w6to10/props/guardiansfree.webp').convert('RGBA').crop((0,80,522,534))).astype(np.float32).copy(); off=np.array([0,80]); m=poly(j.shape,np.array(SIT)-off)/255.; hole=poly(j.shape,np.array([(310,430),(296,446),(284,458),(312,465),(330,476),(342,476),(336,462),(322,446)])-off)/255.; j[...,3]=m*(1-hole)*255
    bad=(j[...,:3].min(-1)>135)&(np.mgrid[0:j.shape[0],0:j.shape[1]][0]<340); j[...,:3]=cv2.inpaint(np.clip(j[...,:3],0,255).astype(np.uint8),nd.binary_dilation(bad,iterations=2).astype(np.uint8)*255,4,cv2.INPAINT_TELEA)
    j=cv2.resize(np.pad(j,((8,8),(8,8),(0,0))),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); s=.29; j=fur(j,gain=1.34,mix=.72,to=(74,82,118)); pale=nd.binary_dilation((j[...,:3].min(-1)>112)&(poly(j.shape,[(145,14),(172,14),(186,40),(165,46),(145,40)])>128),iterations=1); j[...,:3][pale]=(66,72,106); on=lambda q:band(q,SITS,10.4/(s*2),off=0,studs=(.42,.66,.88)); b=shade(edge(on(big(j)),trim=.3,ink=1.35*1/(s*2),soft=4)); ys=np.where(b[...,3].max(1)>120)[0]; f=lambda x,y:((x+8)/2,(y-80+8)/2); m_=lambda:{'neck':f(372,166),'tail':f(118,455),'head':(f(372,166)[0]-18/(s*2),f(372,166)[1]-40/(s*2)),'stone':(172.5,40.5)}; put('sit',b,s*2,(f(372,0)[0],ys[-1]/U),m_())
    # (the same with his near front leg away: he washes, and the paw at his mouth is that one. Four legs)
    at_=lambda pts,soft=.35:poly(j.shape,(np.array(pts,float)-off+8)/2,soft)/255.; j1=j.copy(); see=lambda x,y:j[int((y-80+8)/2),int((x+8)/2),:3]
    leg=curve([(262,352),(280,344),(300,338),(330,338),(349,342),(355,360),(361,392),(369,424),(378,452),(400,478),(440,520),(400,530),(345,524),(341,494),(322,446),(300,412)],6); gone=at_(leg)
    # what stood behind it: the far leg, whole; his belly, which runs back into his thigh; the far thigh, round
    hid=at_([(352,346),(372,352),(388,430),(396,458),(376,458),(367,424),(358,392)],.8); own=np.mean([see(396,392),see(402,408),see(398,376)],0); j1[...,:3]=j1[...,:3]*(1-hid[...,None])+own*hid[...,None]
    belly=at_(curve([(256,330),(290,334),(330,338),(352,341),(338,354),(312,363),(288,376),(272,392),(258,380)],6),.6); low=np.mean([see(262,330),see(268,372)],0)*.92; soft=np.maximum(belly,at_([(268,312),(300,304),(336,318),(346,336),(300,350),(262,350)],4)*.85*(j[...,3]/255)); keepline=np.clip((60-j1[...,:3].max(-1))/20,0,1)*(np.mgrid[:j.shape[0],:j.shape[1]][1]*2-8>338); soft=soft*(1-keepline); j1[...,:3]=j1[...,:3]*(1-soft[...,None])+low*soft[...,None]
    thigh=at_(curve([(262,380),(278,388),(289,404),(294,424),(291,442),(282,458),(268,470),(250,440)],6)); scrap=at_([(258,350),(345,346),(345,440),(300,462),(281,459),(262,400)]); a1=np.maximum(j1[...,3]*(1-np.maximum(gone,scrap)),np.maximum(np.maximum(belly,hid),thigh*(j[...,3]/255))*255)
    # his far paw: the near one's, toes and claws and all, a little smaller and in the shade
    foot=at_([(376,452),(430,452),(480,460),(480,520),(376,520)],.3); a1*=1-foot; src=at_([(333,450),(390,450),(398,466),(414,472),(431,482),(439,502),(424,514),(398,518),(358,517),(350,505),(341,476)],.4)*(j[...,3]/255); k_=.91; o=(np.array([333,452])-off+8)/2; to=(np.array([377,452])-off+8)/2
    lay=np.dstack([j[...,:3]*.86*src[...,None],src*255]).astype(np.float32); lay=np.clip(cv2.warpAffine(lay,np.float32([[k_,0,to[0]-k_*o[0]],[0,k_*1.04,to[1]-k_*1.04*o[1]]]),(j.shape[1],j.shape[0]),flags=cv2.INTER_CUBIC),0,255); al=lay[...,3:]/255
    j1[...,:3]=lay[...,:3]+j1[...,:3]*(1-al); j1[...,3]=np.maximum(a1,lay[...,3])
    b1=shade(edge(on(big(j1)),trim=.3,ink=1.35*1/(s*2),soft=4)); put('sit1',b1,s*2,(f(372,0)[0],ys[-1]/U),{**m_(),'head':tuple(f(372,166)[c0]+HEAD_AT['sit1'][c0]/(s*2) for c0 in (0,1)),'arm':f(*ARM['own'])})
    # the arm he washes: his own near leg out of the same picture, bent up: from his shoulder (its own point) down to the elbow and up to his mouth
    j=np.pad(j,((0,0),(0,70),(0,0))) # (room for the paw)
    sc=lambda pts:(np.array(pts,float)-off+8)/2; legm=at_([(281,374),(286,352),(312,338),(349,338),(355,360),(361,392),(372,424),(386,452),(398,467),(414,471),(431,481),(440,501),(425,515),(398,519),(360,517),(346,502),(337,482),(322,452),(299,404)],.3)*(j[...,3]/255); lay=np.dstack([j[...,:3]*legm[...,None],legm*255]).astype(np.float32); t_=np.radians(ARM['turn']); c_,q_=np.cos(t_),np.sin(t_); A_=np.array([[c_,-q_],[q_,c_]]); E0,E1=sc(ARM['from']),sc(ARM['to']); lay=np.clip(cv2.warpAffine(lay,np.c_[A_,E1-A_@E0],(j.shape[1],j.shape[0]),flags=cv2.INTER_CUBIC),0,255)
    up=at_(curve(ARM['upper'],8),.4); X_=np.mgrid[:j.shape[0],:j.shape[1]][1]*2-8; hi,lo_=np.mean([see(330,300),see(318,316)],0),np.mean([see(320,372),see(312,356)],0); yy_=np.clip((np.mgrid[:j.shape[0],:j.shape[1]][0]*2-8+80-300)/80,0,1)[...,None]; tone=hi*(1-yy_)+lo_*yy_; al=lay[...,3:]/255; soft=g_(al[...,0]*(1-at_(curve(ARM['upper'],8),7)*.9))[...,None]
    ar=np.dstack([lay[...,:3]/np.maximum(al,1e-3)*soft+tone*(1-soft),np.maximum(up*255,lay[...,3])]).astype(np.float32); b2=shade(edge(big(ar),trim=.3,ink=1.35*1/(s*2),soft=4),1.1,.88); fy=np.mgrid[:b2.shape[0],:b2.shape[1]]; Yj,Xj=fy[0]/U*2-8+80,fy[1]/U*2-8; b2*=np.clip(((Yj-ARM['fade'][0])*.86+(Xj-300)*.12)/ARM['fade'][1],0,1)[...,None]; put('arm',b2,s*2,f(*ARM['own']))
    F_,C=face_parts(); at=(NECK[0],NECK[1]+PAD); put('face',F_,1,at); put('ear',ear_part(0),1,(24,50)); put('paw',paw_part(),.74,(22,24)); t_,at_=tail_part(); put('tail',t_,.74,at_)
    # the mushrooms: a cap (its walked-on top the point), and a stalk for the low ones and the tall one (its foot the point); lit and asleep
    for lit in (1,0):
        for nm,w,h,o in (('cap',200,150,'cap'),('stalkLow',156,92,'stalk'),('stalkTall',156,190,'stalk')):
            q=np.asarray(shroom(w,h,lit,o)).astype(np.float32).copy(); q[...,:3]*=q[...,3:]/255; items.append((nm+('Lit' if lit else 'Dark'),q,1,((w+16)/2,4 if o=='cap' else h+4),{}))
    q=np.asarray(load('ground/w3.webp').crop((0,2076,1530,2185))).astype(np.float32).copy(); q[...,:3]*=.82*q[...,3:]/255; items.append(('lip',q,1,(0,13),{}))
    # one sheet, by height
    crop=[]
    for name,o,k,at,more in items:
        al=o[...,3]>8; ys,xs=np.where(al.any(1))[0],np.where(al.any(0))[0]; x0,y0,x1,y1=xs[0],ys[0],xs[-1]+1,ys[-1]+1; f=lambda p:(p[0]*k*D-x0,p[1]*k*D-y0); crop.append((name,o[y0:y1,x0:x1],f(at),{q:f(v) for q,v in more.items()}))
    W=2040; place={}; rows=[] # (each part in the first row that still has room for it)
    for name,o,at,more in sorted(crop,key=lambda q:-q[1].shape[0]):
        h,w=o.shape[:2]
        t=next((t for t in rows if t[1]+w<=W),None)
        if t is None: t=[rows[-1][0]+rows[-1][2]+4 if rows else 0,0,h]; rows.append(t)
        place[name]=(t[1],t[0]); t[1]+=w+4
    H=rows[-1][0]+rows[-1][2]; sh=np.zeros((H,W,4),np.float32); out={}
    for name,o,at,more in crop:
        x,y=place[name]; h,w=o.shape[:2]; sh[y:y+h,x:x+w]=o; r=lambda v:round(float(v)/D,1); out[name]={'x':x,'y':y,'w':w,'h':h,'ox':r(at[0]),'oy':r(at[1]),**{q:[r(v[0]-at[0]),r(v[1]-at[1])]+([round(float(np.radians(HEAD_AT.get(name,(0,0,0))[2])),3)] if q=='head' else []) for q,v in more.items()}}
    sh[...,:3]/=np.maximum(sh[...,3:]/255,1e-3); im=Image.fromarray(np.clip(sh,0,255).round().astype(np.uint8)); os.makedirs(R+'src/assets/w3-310',exist_ok=True); im.save(R+'src/assets/w3-310/light-cat.webp',quality=90,method=6); im.save('/tmp/claude-0/s/977303329011/scratchpad/sheet.png') if os.path.isdir('/tmp/claude-0/s/977303329011/scratchpad') else None
    E_={k:[round(v[0]-NECK[0],1),round(v[1]-NECK[1],1),v[2],v[3]] for k,v in EYES.items()}
    open(R+'src/game/lightCatData.ts','w').write('/** Generated by reference/art/w3-cat/pack.py: the cat of 3-10 in parts, 2 dots a world px. x y w h: dots in the sheet; ox oy: its own point in it (world px): a body, the ground under his neck; face, the middle of his neck; an ear, its root; the paw, the elbow. neck, tail: from that point; head: where the own point of his face goes, and how it is turned (radians); stone: the red one on his collar; arm: where the arm he washes grows out of his shoulder. The collar is painted on every body */\n'
      f"export const CAT_HALL_URL = new URL('../assets/w3-310/cat-hall.webp', import.meta.url).href;\nexport const LIGHT_CAT_URL = new URL('../assets/w3-310/light-cat.webp', import.meta.url).href;\nexport interface CatPart {{ x: number; y: number; w: number; h: number; ox: number; oy: number; neck?: readonly number[]; tail?: readonly number[]; head?: readonly number[]; stone?: readonly number[]; arm?: readonly number[] }}\nexport const CAT_PARTS = {json.dumps(out,separators=(', ',': '))} as const satisfies Record<string, CatPart>;\n/** his eyes, from the middle of his collar: x, y, half as wide, half as high */\nexport const CAT_EYES = {json.dumps(E_)} as const;\n")
    # the hall: the Prowler's own lair with its mushrooms asleep, and World 3's rock under the floor. 1800 units wide, the floor 830 under its top
    if '--hall' not in sys.argv: return print(W,H,os.path.getsize(R+'src/assets/w3-310/light-cat.webp')//1024,'KB')
    from scene import hall
    pic=hall(1800,1180,830,0,.3,lip=False).convert('RGB').resize((2340,1534),1); q=np.asarray(pic).astype(np.float32); y=np.arange(1534)[:,None,None]; k=np.clip(y/420,0,1)**.8*np.clip((1533-y)/300,0,1); k=k*k*(3-2*k); pic=Image.fromarray(np.clip(q*k+np.array([20,24,48])*(1-k),0,255).astype(np.uint8)); pic.save(R+'src/assets/w3-310/cat-hall.webp',quality=80,method=6); print('hall',pic.size,os.path.getsize(R+'src/assets/w3-310/cat-hall.webp')//1024,'KB')
    print(W,H,os.path.getsize(R+'src/assets/w3-310/light-cat.webp')//1024,'KB')
if __name__=='__main__': main()
