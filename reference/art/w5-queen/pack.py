"""5-10's picture for the game: one sheet of parts, one room. python3 pack.py: src/assets/w5-510/{queen,parlour}.webp and src/game/teaArtData.ts. 3 dots a unit (the room 1.5). ENG-W89"""
import json,os; import scene as S; from scene import *
D=3; OUT=R+'src/assets/w5-510/'; os.makedirs(OUT,exist_ok=True); PARTS={}
def add(n,b,at,k,u=U,wide=1):
    """k units a source px; `at`: its own point (source px); u: dots a source px"""
    t=k*D/u; q=cv2.resize(cv2.GaussianBlur(b,(0,0),.36/t) if t<.7 else b,None,fx=t*wide,fy=t,interpolation=cv2.INTER_AREA if t<1 else cv2.INTER_CUBIC); q=np.clip(q,0,255); q[...,:3]=np.minimum(q[...,:3],q[...,3:]); ys,xs=np.where(q[...,3]>5); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    PARTS[n]=(q[y0:y1,x0:x1],at[0]*k*wide-x0/D,at[1]*k-y0/D)
def wear(b,rim=0,ink=0): return b
add('head',HEAD,(40,38),K); add('dome',ABD,(50,24),1.75); add('legA',LEG_A,(62,45),1.5); add('legB',LEG_B,(91,42),1.42)
HAND=piece('wave',[(186,36),(180,28),(183,8),(188,3),(206,-2),(220,2),(220,24),(208,31),(198,40)]); add('hand',HAND,(191,33),1.18)
# the General's iron round her neck: thin, dull, a stud here and there (the lead, 12-29)
def ring(w,h,t,Z=8):
    y,x=np.mgrid[0:int((h+8)*Z),0:int((w+8)*Z)].astype(np.float32)/Z; cx,cy=w/2+4,h/2+4; g=np.hypot((x-cx)/(w/2),(y-cy)/(h/2)); d=t/2-np.abs(g-1+t/2/min(w,h)*2)*min(w,h)/2; aa=lambda v:np.clip(v*Z+.5,0,1); a=np.arctan2((y-cy)/(h/2),(x-cx)/(w/2)); b=np.zeros(x.shape+(4,),np.float32)
    b=over(b,(30,26,34),aa(d+1.3)); sh=.62+.38*np.clip(-np.sin(a)*.8+(.5-g+1)*2,-.6,1); c=np.array((112,110,124),np.float32)*sh[...,None]; m=aa(d)[...,None]; b=np.dstack([c*m,m*255])+b*(1-m)
    for i in range(14):
        q=i*2*np.pi/14+.22; px,py=cx+np.cos(q)*(w/2-t*.42),cy+np.sin(q)*(h/2-t*.42); e=1.7-np.hypot(x-px,y-py); b=over(b,(36,32,40),aa(e+.7)); b=over(b,(150,148,160),aa(e)); b=over(b,(206,204,214),aa(.6-np.hypot(x-px+.5,y-py+.5)))
    return b,(cx,cy)
b,c=ring(146,112,7); add('collar',b,c,1,8)
add('cup',CUP,(61,80),46/122,1); q=CUP.copy(); blue=np.clip((q[...,2]-q[...,0])/40,0,1)[...,None]; q[...,:3]=q[...,:3]*(1-blue)+q[...,[2,1,0]]*np.array((1.1,.42,.42))*blue
Y=np.mgrid[0:82,0:122][0]; band=((Y>26)&(Y<44))[...,None]*(q[...,3:]/255)*np.clip((q[...,:3].min(-1,keepdims=True)-150)/50,0,1); q[...,:3]=q[...,:3]*(1-.72*band)+np.array((214,66,70),np.float32)*.72*band; add('quick',np.clip(q,0,255),(61,80),43/122,1,.86)
MUGP=P(1832,1535,146,110); add('great',MUGP,(73,107),64/146,1)
add('pot',POT,(89,70),50/178,1)
add('armchair',ARMCHAIR,(109,232),88/218,1); f=ARMCHAIR.copy(); yy,xx=np.mgrid[0:236,0:218]; m=np.clip((yy-(150-.0*xx))/5,0,1)[...,None]; add('armchairFront',f*m,(109,232),88/218,1)
tc=tall_chair(); hh,ww=tc.shape[:2]
for X0_,X1_ in((.795,.835),(.475,.5)): # (its hind feet, lost in the painting's mist)
    q=poly((hh*4,ww*4),[(ww*(X0_-.05),hh*.86),(ww*(X0_+.045),hh*.86),(ww*(X1_+.035),hh*.985),(ww*(X1_-.02),hh*.99)],4); q=cv2.resize(q,(ww,hh),interpolation=cv2.INTER_AREA)/255.; tc=over(tc,(48,40,46),cv2.dilate(q,np.ones((5,5)))*(np.mgrid[0:hh,0:ww][0]>hh*.86)); tc=over(tc,(104,92,98),q)
add('tall',tc,(tc.shape[1]*.42,tc.shape[0]-3),86/tc.shape[1],1)
# her tables: World 5's own round board, its lace at both ends, its bare rim between
TT=pm(load('w5tree/w5-tabletop.webp')); add('lace',TT[:186],(224,16),90/448,1,1.0)
rim=cv2.resize(TT[132:168,170:285],(140,56),interpolation=cv2.INTER_CUBIC); 
def bar(w,h=13.0,Z=6):
    H,W=int((h+5)*Z),int((w+6)*Z); y,x=np.mgrid[0:H,0:W].astype(np.float32)/Z; x-=3; y-=2; aa=lambda v:np.clip(v*Z+.5,0,1); r=5; qx=np.maximum(0,r-np.minimum(x,w-x)); qy=np.maximum(0,r-np.minimum(y,h-y)); d=np.minimum(np.minimum(x,w-x),np.minimum(y,h-y)); d=np.where((qx>0)&(qy>0),r-np.hypot(qx,qy),d)
    gx=np.abs((x*2.2+30)%(2*136)-136)+2; gy=np.clip((y-4.5)/(h-4.5),0,1)*44+8; t=cv2.remap(rim,gx.astype(np.float32),gy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)[...,:3]*np.array((1.42,1.32,1.16)); b=np.zeros((H,W,4),np.float32); b=over(b,(44,24,22),aa(d+1.7)); m=aa(d)[...,None]; b=np.dstack([np.clip(t,0,255)*m,m*255])+b*(1-m)
    top=np.clip((4.6-y)/1.2,0,1)*aa(d); g=1+.05*np.sin(x*.9+3*np.sin(x*.07)); c=np.array((226,170,116),np.float32)*g[...,None]; b=np.dstack([c*top[...,None],top*255])+b*(1-top[...,None]); b=over(b,(255,222,172),np.clip(1-np.abs(y-1.2)/.6,0,1)*aa(d)*.8); b=over(b,(92,50,38),np.clip(1-np.abs(y-4.9)/.5,0,1)*aa(d)*.8); return b
add('board',bar(380),(3,2),1,6); add('shelf',bar(120,8),(3,2),1,6)
def post(h,Z=6):
    w=9; H,W=int((h+3)*Z),int((w+6)*Z); y,x=np.mgrid[0:H,0:W].astype(np.float32)/Z; x-=w/2+3; aa=lambda v:np.clip(v*Z+.5,0,1); v=y/h; r=3.1+1.3*np.exp(-((v-.5)/.17)**2)+1.2*np.exp(-((v-.08)/.05)**2)+1.2*np.exp(-((v-.9)/.05)**2)+.8*np.exp(-((v-.2)/.03)**2)+.8*np.exp(-((v-.8)/.03)**2); d=np.minimum(r-np.abs(x),np.minimum(y+1,h-y)); b=np.zeros((H,W,4),np.float32); b=over(b,(44,24,22),aa(d+1.4))
    t=cv2.remap(rim,(np.abs((y*2.1)%(2*136)-136)+2).astype(np.float32),(np.clip((x+5)/10,0,1)*44+8).astype(np.float32),cv2.INTER_CUBIC)[...,:3]*np.array((1.2,1.12,1.02)); t=t*(1.3-.75*np.clip((x/r+1)/2,0,1))[...,None]; m=aa(d)[...,None]; return np.dstack([np.clip(t,0,255)*m,m*255])+b*(1-m)
add('post',post(72),(7.5,0),1,6); add('foot',post(36),(7.5,0),1,6)
# his chair, of bare wood: World 5's garden seat, made for one; an orchid in its pots; her spool
DN=load('props/dressnew-w5.webp')
def dn(x0,y0,x1,y1,pts=None):
    a=DN[y0:y1,x0:x1].copy(); 
    if pts: a[...,3]*=poly(a.shape,pts)/255.
    return pm(a)
b=dn(300,0,620,330,[(q[0]-300,q[1]) for q in [(321,62),(330,53),(345,52),(360,60),(470,29),(479,8),(495,3),(510,10),(514,18),(526,24),(528,66),(520,76),(528,84),(529,112),(518,122),(520,130),(538,136),(548,142),(560,142),(568,152),(584,168),(583,184),(570,192),(570,240),(562,244),(543,242),(534,215),(528,206),(433,243),(432,290),(422,298),(408,298),(399,290),(397,248),(386,240),(380,262),(370,269),(355,268),(346,260),(352,220),(340,202),(339,180),(328,170),(326,132),(320,110)]])
green=np.clip((b[...,1]-np.maximum(b[...,0],b[...,2])-3)/8,0,1)[...,None]; dark=(b[...,:3].max(-1,keepdims=True)<60); b=np.where(dark,b*np.array((1,.55,1,1)),b*(1-green)); add('seat',b.astype(np.float32),(150,291),.335,1,.66)
b=dn(660,0,830,310,[(8,0),(156,0),(156,118),(150,150),(150,165),(142,208),(150,212),(150,240),(141,262),(129,309),(45,309),(36,275),(26,240),(26,208),(34,204),(27,165),(26,140),(8,130)]); add('orchid',b,(87,304),.45,1)
b=dn(765,1410,905,1582); c=b[:,69:139]; b=np.concatenate([b[:122],np.concatenate([c[122:,::-1],c[122:]],1)],0) if False else b
low=int(1530-1410); h=b[low:,71:].copy(); w=min(h.shape[1],71); b[low:,71-w:71]=h[:,:w][:,::-1]; yy,xx=np.mgrid[0:b.shape[0],0:b.shape[1]]; b*=poly(b.shape,[(2,20),(12,4),(70,-2),(126,4),(134,18),(134,40),(122,56),(120,112),(133,126),(133,150),(118,163),(71,168),(24,163),(9,150),(9,126),(22,112),(20,56),(2,40)])[...,None]/255.; add('spool',b,(71,164),.45,1)
def small():
    """the little table for two: her round board on the foot of World 5's tea table"""
    p=Page(140,64,6); foot=P(194,1277,116,49); p.lay(foot,(58,49),(70,60),.62,u=1); p.lay(TT[:186],(224,16),(70,8),112/448,u=1); return p.a
add('small',small(),(70,8),1,6)
if __name__=='__main__':
    ROOM={n:PARTS.pop(n) for n in('spool','orchid')} # (painted into the room, not into the sheet)
    Wd=1536; x=y=h=0; pos={}
    for n in sorted(PARTS,key=lambda n:-PARTS[n][0].shape[0]):
        q=PARTS[n][0]
        if x+q.shape[1]+2>Wd: x=0; y+=h+2; h=0
        pos[n]=(x,y); x+=q.shape[1]+2; h=max(h,q.shape[0])
    A=np.zeros((y+h,Wd,4),np.float32); data={}
    for n,(q,ox,oy) in PARTS.items(): x,y=pos[n]; A[y:y+q.shape[0],x:x+q.shape[1]]=q; data[n]=dict(x=x,y=y,w=q.shape[1],h=q.shape[0],ox=round(ox,1),oy=round(oy,1))
    A[...,:3]/=np.maximum(A[...,3:]/255,1e-3); Image.fromarray(np.clip(A,0,255).round().astype(np.uint8),'RGBA').save(OUT+'queen.webp',quality=90,method=6)
    s=Scene(CX-650,F-700,1300,1120,1); s.Z=1.5; s.a=np.zeros((1680,1950,4),np.float32); room(s)
    for n,x,y,k in(('spool',CX-168,F+250,1.17),('orchid',CX+176,F+286,1.13)): q,ox,oy=ROOM[n]; s.shade(x,y-3,24*k,6*k,.45); s.lay(q,(ox*D,oy*D),(x,y),k/D,u=1) # (near us, and so bigger)
    Image.fromarray(np.clip(s.a[...,:3],0,255).round().astype(np.uint8),'RGB').save(OUT+'parlour.webp',quality=80,method=6)
    f=open(R+'src/game/teaArtData.ts','w'); f.write('/** Generated by reference/art/w5-queen/pack.py: the Queen of 5-10, her china and her furniture, 3 dots a world px. x y w h: dots in the sheet; ox oy: its own point in it (world px): a leg, where it joins her; the head, the middle of her face; the hand, its wrist; a table, a cup, a chair: where it stands */\n')
    f.write("export const TEA_URL = new URL('../assets/w5-510/queen.webp', import.meta.url).href;\n/** her parlour: from its middle, and from the floor (world px), 1.5 dots each */\nexport const PARLOUR_URL = new URL('../assets/w5-510/parlour.webp', import.meta.url).href;\nexport const PARLOUR = { left: 650, up: 700, w: 1300, h: 1120 } as const;\nexport const TEA_DOTS = 3;\nexport interface TeaPart { x: number; y: number; w: number; h: number; ox: number; oy: number }\nexport const TEA_PARTS = "+json.dumps(data)+" as const satisfies Record<string, TeaPart>;\n"); f.close(); print(A.shape,{n:(v['w']//3,v['h']//3) for n,v in data.items()})
