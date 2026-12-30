"""THE PARTS THE GAME DRAWS CROCUS REX FROM (2-10; pieces/ferryPaint.ts): python3 sheet.py -> src/assets/w2-ferry/crocus.webp and .json (partSheet.ts: in the sheet x y w h; in the world, from the middle of his back, x y w h). Two dots a px."""
import os, json; from heads import *; from fr import R as ROOT
import re
K=2
GREEN=np.array((44,52,34),np.float32)
def skin(q,inner=True):
    """one step lighter; the lines INSIDE him dark green and thinner, the outline as it was (premultiplied in, premultiplied out)"""
    a=q[...,3:]/255; rgb=np.where(a>.004,q[...,:3]/np.maximum(a,1e-3),0); l=rgb.max(-1); warm=np.clip((rgb[...,0]-rgb[...,1]-10)/20,0,1); k=np.where(l>1,((np.maximum(l,1)/255)**.74*255)/np.maximum(l,1),1); rgb=rgb*(1+(k-1)*(1-warm)*np.clip((l-26)/30,0,1))[...,None]
    if inner:
        d=nd.distance_transform_edt(q[...,3]>140)/Z; deep=np.clip((d-3.2)/2.2,0,1)*(1-warm); l=rgb.max(-1); fat=cv2.GaussianBlur(cv2.dilate(np.clip(rgb,0,255).astype(np.float32),np.ones((5,5))),(0,0),1.0); dark=np.clip((58-l)/40,0,1)*deep
        rgb=rgb*(1-(.42*dark)[...,None])+fat*(.42*dark)[...,None]; l=rgb.max(-1); dark=np.clip((52-l)/40,0,1)*deep; rgb=rgb*(1-(.8*dark)[...,None])+GREEN*(.8*dark)[...,None]
    o=np.zeros_like(q); o[...,:3]=np.clip(rgb,0,255)*a; o[...,3]=q[...,3]; return o
PARTS={}
def part(n,q,x0=None):
    im=out(q,K); b=im.getbbox(); b=(max(0,b[0]-2),max(0,b[1]-2),min(im.width,b[2]+2),min(im.height,b[3]+2)); PARTS[n]=(im.crop(b),b[0]/K+X0,b[1]/K+Y0)
# his body, from the tail's root to the fold of the neck; what is behind the root is the tail's
root=ss((X+224)/16)[...,None]
LEGS={'pawB':([(-206,78),(-120,78),(-70,96),(-60,150),(-90,190),(-210,190)],(-140,70)),'pawF':([(12,84),(78,84),(84,112),(84,190),(-2,190),(6,130)],(46,76))}   # what paddles, and where it turns
def leg(p,soft): m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.int32((np.array(p,float)-(X0,Y0))*Z*16)],255,cv2.LINE_AA,4); return cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),soft*Z)[...,None]
BODYL=skin(C*root*fold(222,14)); off=np.ones((H,W,1),np.float32)
for p,_ in LEGS.values(): off*=1-leg([(x,max(y,92)) for x,y in p],2.5)
part('body',BODYL*off)
for n,(p,_) in LEGS.items(): part(n,BODYL*leg(p,2.))
part('head',skin(C*(1-fold(206,22))))
# THE TAIL, straight: its top a line, so that the game can bend it (slice by slice); its root at the right
def tail():
    sx=132+(X+205)/1.86; top=np.interp(sx,[0,60,100,132,150],[91,91,72.5,60,47.5]); low=np.interp(sx,[0,15,30,60,90,120,132,150],[96,106,113,121,122,119,117,112]); v=(Y+9)/KY; q=samp(B,sx,top-5+v); return q*(ss((X+500)/6)*ss((-196-X)/10))[...,None]*(Y/KY<low-top+9)[...,None]
part('tail',skin(tail()))
# THE HEADS WITH THE MOUTH OPEN, from the fold on, and the neck they sit on turned back
P28=[(214,38),(224,40),(238,44),(248,44),(246,30),(247,18),(256,10),(268,6),(282,8),(292,20),(289,34),(298,24),(310,8),(332,3),(342,12),(338,30),(322,48),(312,58),(308,70),(326,72),(340,62),(356,60),(357,76),(330,84),(304,98),(280,106),(250,104),(226,98),(212,92)]
HEADS['mid']=('roar_028',P28,(228,44),1.62); BIG['mid']=tuned('roar_028',(250,70,300,95))
def neck():
    """the bent neck: his tail's skin laid round, its rag of spikes left off, one clean line round it, and small plates of his own along that line"""
    cx,cy=206,44; r=np.hypot(X-cx,(Y-cy)); a=np.arctan2(Y-cy,X-cx); t=(a+2.1)/4.1; R1=78+4*np.sin(a*1.3); v=np.clip((R1-r)/(R1-6),0,1); sx=62+78*t; top=np.interp(sx,[0,60,100,132,150],[92,92,74,61,49]); low=np.interp(sx,[0,30,60,90,120,150],[98,112,120,121,118,110]); q=samp(TAIL,sx,top+5+(low-top-8)*v); q[...,3]=255*(q[...,3]>60); 
    ins=R1-r; al=np.clip(ins*2+.5,0,1); o=np.zeros_like(q); INK=np.array((17,18,13),np.float32); sh=(1-.35*np.clip(v-.35,0,1))[...,None]; rgb=np.where(q[...,3:]>0,q[...,:3],30)*sh; 
    line=np.clip((2.4-ins)*2+.5,0,1)[...,None]; rgb=rgb*(1-line)+INK*line
    for i in range(13):   # plates
        p=-1.75+i*.27; px,py=cx+math.cos(p)*(R1.max()-3),cy+math.sin(p)*(R1.max()-3); u=(X-px)*math.cos(p)+(Y-py)*math.sin(p); w=-(X-px)*math.sin(p)+(Y-py)*math.cos(p); h=np.clip(1-np.abs(w-1.5)/8.5,0,1)*10-u; m=np.minimum(np.minimum(h,u+6),8.5-np.abs(w-1.5)); on=np.clip(m*2+.5,0,1); body_=np.clip((m-1.7)*2+.5,0,1)[...,None]; c=INK*(1-body_)+np.array((58,62,52),np.float32)*(1.15-.05*w[...,None]*.6)*body_; out_=on*(1-al); rgb=np.where(out_[...,None]>0.001,c,rgb); al=np.maximum(al,on)
    al=al*np.clip(t*7,0,1)*np.clip((1-t)*7,0,1); o[...,:3]=np.clip(rgb,0,255)*al[...,None]; o[...,3]=255*al; return o
if __name__=='__main__':
    part('neck',skin(neck())); 
    for n,turn in (('ajar',-6),('mid',-6),('wide',-6)): part('back-'+n,skin(head(n,(232,-14),turn,True)))
    # shut, turned back: the walking head mirrored
    q=np.zeros((H,W,4),np.float32); over(q,put(B,(322,40),(236,-12),1.45,4,True,[(318,28),(345,30),(372,34),(396,46),(436,52),(436,96),(396,104),(350,110),(322,108),(312,80)],((312,0),(1,0),16))); part('back-shut',skin(q))
    # HIS CROWN: the one of the roar, upright, its middle at the foot of the band
    f=np.asarray(cut('roar_024')).copy(); r=f[...,:3].astype(int); sat=r.max(-1)-r.min(-1); yy_,xx_=np.mgrid[0:f.shape[0],0:f.shape[1]]; box=(xx_>=293)&(xx_<=346)&(yy_<=32); band=yy_<=31.5; f[...,3]=np.where(box&band&((sat>30)|(yy_<20)),f[...,3],0); lb,nn=nd.label(f[...,3]>40); big_=np.bincount(lb.ravel())[1:].argmax()+1; f[...,3]=np.where(lb==big_,f[...,3],0); q=put(big(Image.fromarray(f)),(320,27),(0,0),1.5); part('crown',q)
    # THE END: on his back, laughing: his own last frame, without the crown beside him
    d=np.asarray(cut('defeated_024')).copy(); d[:,306:][...,3]=0; dr=d[...,:3].astype(int); mud=(dr[...,0]-dr[...,1]>14)&(dr[...,0]<134)&(dr[...,0]>50); mud=nd.binary_opening(mud,iterations=1); mud=nd.binary_dilation(mud,iterations=2)&(dr[...,0]-dr[...,1]>4); ys=np.mgrid[0:d.shape[0],0:d.shape[1]]; low=np.interp(ys[1],[0,60,75,110,140,190,215,232,300],[74,66,56,64,70,70,66,80,80]); mud&=ys[0]>low; d[...,3]=np.where(mud,0,d[...,3]); hole=nd.binary_fill_holes(d[...,3]>60)&(np.asarray(cut('defeated_024'))[...,3]>60); d[...,3]=np.where(hole,np.asarray(cut('defeated_024'))[...,3],d[...,3]); lb,nn=nd.label(d[...,3]>60); d[...,3]=np.where(lb==np.bincount(lb.ravel())[1:].argmax()+1,d[...,3],0); q=skin(put(big(Image.fromarray(d)),(150,20),(-20,6),2.02,0)); over_=q; a_=over_[...,3:]/255; c_=np.where(a_>.004,over_[...,:3]/np.maximum(a_,1e-3),0); l_=c_.max(-1,keepdims=True); c_=np.clip(c_*np.where(l_>46,((np.maximum(l_,1)/255)**.72*255)/np.maximum(l_,1),1),0,255); over_[...,:3]=c_*a_; part('over',over_)   # (one step lighter again: his grin is the joke)
    # THE THREE WHO COME ALONG: the mailman and Gruntlewick as they are painted, and the sloth who builds the raft: the mailman's picture (as the story has it), a straw cap, his one log for the parcel
    t=open(ROOT+'src/game/storyCelData.ts').read()
    def cel(n):
        a_,x_,y_,w_,h_=map(int,re.search(re.escape(n)+r"': \{ a: (\d+), x: (\d+), y: (\d+), w: (\d+), h: (\d+)",t).groups()); return Image.open(ROOT+f'src/assets/characters/cels-{a_}.webp').convert('RGBA').crop((x_,y_,x_+w_,y_+h_))
    def small(im,h): a=np.asarray(im).astype(np.float32).copy(); a[...,:3]*=a[...,3:]/255; k=h*K/im.height; q=cv2.resize(a,(round(im.width*k),round(h*K)),interpolation=cv2.INTER_AREA); q[...,:3]/=np.maximum(q[...,3:]/255,1e-3); return Image.fromarray(np.clip(q,0,255).astype(np.uint8),'RGBA')
    def guest(n,im,h=78): q=small(im,h); PARTS[n]=(q,-q.width/K/2,-q.height/K+1.5)
    guest('mail',cel('po.carry_stand')); guest('mailWalk',cel('po.walk_parcel')); guest('crier',cel('tc.hat_stand'),76); guest('crierHat',cel('tc.hat_shout'),76)
    from PIL import ImageDraw
    def builder(n,name,at,turn):
        im=cel(name); a=np.asarray(im).copy(); r_=a[...,:3].astype(int); hh,ww=a.shape[:2]; yy_,xx_=np.mgrid[0:hh,0:ww]; cap=(yy_<hh*.235)&(r_.max(-1)-r_.min(-1)<40)&(yy_<hh*.13+.10*np.abs(xx_-ww*.5)); g=r_.mean(-1,keepdims=True)/128
        cap=(yy_<hh*.20)&(np.abs(r_[...,2]-r_[...,0])<26)&(r_.max(-1)<175); a[...,:3]=np.where(cap[...,None],np.clip(np.array((232,196,112))*g*.95,0,255),a[...,:3]); im=Image.fromarray(a); L=Image.new('RGBA',((ww+240)*4,hh*4)); D=ImageDraw.Draw(L); cx,cy=(at[0]*ww+120)*4,at[1]*hh*4; l,b_=ww*2.1,ww*.5
        D.rounded_rectangle((cx-l,cy-b_,cx+l,cy+b_),b_*.9,fill=(38,26,20,255)); D.rounded_rectangle((cx-l+14,cy-b_+14,cx+l-14,cy+b_-14),b_*.8,fill=(146,104,66,255)); D.rounded_rectangle((cx-l+30,cy-b_+22,cx+l-60,cy-b_*.35),b_*.3,fill=(174,130,84,255))
        for i in range(5): D.line((cx-l*.8+i*l*.32,cy+(-.2+.13*(i%3))*b_,cx-l*.58+i*l*.32,cy+(-.16+.13*(i%3))*b_),fill=(96,64,42,255),width=9)
        D.ellipse((cx+l-b_*1.25,cy-b_,cx+l+b_*.25,cy+b_),fill=(38,26,20,255)); D.ellipse((cx+l-b_*1.25+14,cy-b_+14,cx+l+b_*.25-14,cy+b_-14),fill=(226,190,136,255)); D.ellipse((cx+l-b_*.8,cy-b_*.45,cx+l-b_*.2,cy+b_*.45),outline=(150,106,66,255),width=9)
        L=L.rotate(turn,Image.BICUBIC,center=(cx,cy)).resize((ww+240,hh),1); big__=Image.new('RGBA',(ww+240,hh)); big__.alpha_composite(im,(120,0)); big__.alpha_composite(L); guest(n,big__)
    builder('raft','po.carry_stand',(.66,.50),8); builder('raftWalk','po.walk_parcel',(.62,.47),8)
    # OUT OF WORLD 2'S OWN: the long log, its middle (laid side by side, every second one mirrored, it is the bough), and two lily pads that drift by
    lg=Image.open(ROOT+'src/assets/w2-1115/w2-loglong.webp').convert('RGBA').crop((130,0,1180,149)); q=small(lg,50); PARTS['bough']=(q,0,-25)
    for n,f_ in (('pad','w2-pad-small'),('padB','w2-pad-small-sunk')): q=small(Image.open(ROOT+f'src/assets/w2-1115/{f_}.webp').convert('RGBA'),30); PARTS[n]=(q,-q.width/K/2,-16)
    # WHAT LIES ON THE BED OF THE RIVER, of World 2's own props, sunk: the river's color over it; and an otter, alive
    pr=Image.open(ROOT+'src/assets/props/w2-props.webp').convert('RGBA'); q_=2048/869; DEEP=np.array((52,108,116),np.float32)
    def sunk(n,box,h,k=.5):
        im=pr.crop(tuple(int(v*q_) for v in box)); a=np.asarray(im).copy(); lb,nn=nd.label(a[...,3]>70); keep=np.bincount(lb.ravel())[1:].argmax()+1; m=nd.binary_dilation(lb==keep,iterations=2); a[...,3]=np.where(m,a[...,3],0); im=Image.fromarray(a); im=im.crop(im.getbbox()); q=np.asarray(small(im,h)).astype(np.float32); q[...,:3]=q[...,:3]*(1-k)+DEEP*k; q=Image.fromarray(q.astype(np.uint8),'RGBA'); PARTS[n]=(q,-q.width/K/2,-q.height/K)
    sunk('throne',(183,3,280,181),190); sunk('banner',(643,0,692,163),170); sunk('jetty',(0,403,240,536),120); sunk('mailbox',(490,533,558,648),96); sunk('bell',(305,656,389,757),92); sunk('weed',(85,0,181,179),170,.6); sunk('weedB',(0,264,102,402),130,.6); sunk('otter',(569,986,694,1069),58,.28)
    # LOOKED AT THREE TIMES ENLARGED (12-30): two red petals of the crown that lay on his flank, a white smear under the crown, and specks of a few px beside him are painted out
    import cv2
    def mends(n,box,bad):
        im,ax,ay=PARTS[n]; q=np.asarray(im).copy(); x0,y0,x1,y1=box; r=q[y0:y1,x0:x1].astype(int); m=np.zeros(q.shape[:2],np.uint8); m[y0:y1,x0:x1]=(bad(r[...,0],r[...,1],r[...,2])&(r[...,3]>0)).astype(np.uint8)*255; m=cv2.dilate(m,np.ones((7,7),np.uint8)); m[q[...,3]==0]=0
        q[...,:3]=cv2.inpaint(q[...,:3].copy(),m,5,cv2.INPAINT_TELEA); PARTS[n]=(Image.fromarray(q),ax,ay); print('mended',n,int((m>0).sum()))
    mends('over',(490,180,590,280),lambda r,g,b:r>g+14); mends('back-ajar',(168,66,206,106),lambda r,g,b:np.minimum(np.minimum(r,g),b)>120)
    # WHERE THE HEAD GOES INTO THE BENT NECK (ART-W6's eye, 12-30): the rag of black spikes behind the crown, and under the shut jaw a straight black line, fade into the neck behind them
    for n,poly,soft in (('back-ajar',[(318,70),(460,70),(460,156),(392,152),(342,132),(318,114)],5),('back-mid',[(338,90),(480,90),(480,196),(402,188),(354,164),(338,138)],5),('back-wide',[(352,100),(480,100),(480,220),(424,210),(374,180),(352,150)],5),('back-shut',[(214,262),(236,222),(290,222),(372,212),(372,262)],6)):
        im,ax,ay=PARTS[n]; q=np.asarray(im).copy(); m=np.zeros(q.shape[:2],np.uint8); cv2.fillPoly(m,[np.int32(poly)],255); m=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),soft); q[...,3]=np.clip(q[...,3]*(1-np.clip(m*1.3,0,1)),0,255).astype(np.uint8); PARTS[n]=(Image.fromarray(q),ax,ay)
    # THE SAME ANIMAL (the lead, 12-30): on his back his far fist stood behind his brow like a black lump: out, and the skull has its line; and he was a smooth light green one: his green takes the fight's own olive, its shade and its scales
    def same():
        im,ax,ay=PARTS['over']; q=np.asarray(im).astype(np.float32); hh,ww=q.shape[:2]
        line=np.array([(575,222),(640,234),(720,230),(800,236),(852,276),(874,340),(888,420),(928,492),(990,540),(1075,592)],float)/4+(780,0)
        t=np.linspace(0,1,len(line)); tt=np.linspace(0,1,160); from scipy.interpolate import PchipInterpolator as PI
        c=np.stack([PI(t,line[:,0])(tt),PI(t,line[:,1])(tt)],1); up=np.vstack([c,[(1130/4+780,592/4),(1130/4+780,330/4),(1100/4+780,-5),(575/4+780,-5)]]); m=np.zeros((hh,ww),np.uint8); cv2.fillPoly(m,[np.int32(up*16)],255,cv2.LINE_AA,4); m=m.astype(np.float32)/255; q[...,3]*=1-m
        # (what of the fist lies on the skull is filled from beside it)
        junk=np.zeros((hh,ww),np.uint8); cv2.fillPoly(junk,[np.int32((np.array([(866,300),(900,350),(912,400),(990,520),(1052,566),(1040,590),(985,560),(930,505),(880,440),(864,380)],float)/4+(780,0))*16)],255,cv2.LINE_AA,4); rgb=cv2.inpaint(np.clip(q[...,:3],0,255).astype(np.uint8),(junk>0).astype(np.uint8)*255,4,cv2.INPAINT_TELEA).astype(np.float32); q[...,:3]=rgb
        ink=np.zeros((hh,ww),np.uint8); cv2.polylines(ink,[np.int32((c+(0,1.2))*16)],False,255,4,cv2.LINE_AA,4); ink=ink.astype(np.float32)/255; q[...,:3]=q[...,:3]*(1-ink[...,None])+np.array((18,20,16),np.float32)*ink[...,None]; q[...,3]=np.maximum(q[...,3],ink*255)
        # the fight's paint, as numbers: what is lit of his body and head
        lab=lambda z: cv2.cvtColor(np.clip(z,0,255).astype(np.uint8)[None] if z.ndim==2 else np.clip(z,0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32)
        ref=np.concatenate([np.asarray(PARTS[n][0])[np.asarray(PARTS[n][0])[...,3]>250][:,:3] for n in ('body','head')]); rl=lab(ref.astype(np.float32))[0]; rl=rl[rl[:,0]>70]
        L=lab(q[...,:3]); r,g,b=q[...,0],q[...,1],q[...,2]; mx=q[...,:3].max(-1)
        green=np.clip((g-r+6)/14,0,1)*np.clip((mx-46)/26,0,1); green=cv2.GaussianBlur(green.astype(np.float32),(0,0),1.0); sel=green>.8; me,sd=L[sel].mean(0),L[sel].std(0); mr,sr=rl.mean(0),rl.std(0); print('green',me.round(),'fight',mr.round())
        N=L.copy(); N[...,0]=(L[...,0]-me[0])*1.15+mr[0]-4; N[...,1]=(L[...,1]-me[1])*.5+mr[1]-1; N[...,2]=(L[...,2]-me[2])*.6+mr[2]+8
        # its scales: a plate of his own flank, laid over all that is green but the face
        B=np.asarray(PARTS['body'][0]).astype(np.float32); plate=lab(B[70:150,300:640,:3])[...,0]; plate=(plate-cv2.GaussianBlur(plate,(0,0),14)); row=np.concatenate([plate,plate[:,::-1]],1); tex=np.tile(np.concatenate([row,row[::-1]],0),(4,3))[:hh,:ww]
        face=np.clip((np.mgrid[0:hh,0:ww][1]-800)/60,0,1); N[...,0]+=np.minimum(tex,10)*(1.0*(1-face)+.3*face)
        # (and round: darker to the lower edge and to his outline, as the fight's)
        d=nd.distance_transform_edt(q[...,3]>128); N[...,0]-=16*np.exp(-d/9)
        z=cv2.cvtColor(np.clip(N,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB).astype(np.float32); q[...,:3]=q[...,:3]*(1-green[...,None])+z*green[...,None]
        # (and the fight's black line all round him)
        o_=np.clip((3.4-d)/1.4,0,1)[...,None]; q[...,:3]=q[...,:3]*(1-o_)+np.array((18,20,16),np.float32)*o_
        # the belly and the throat a little of the same evening
        warm=np.clip((r-g-6)/14,0,1)*np.clip((mx-90)/40,0,1)*(1-np.clip((np.minimum(r,b)-150)/40,0,1)); warm=cv2.GaussianBlur(warm.astype(np.float32),(0,0),1.0)[...,None]; q[...,:3]=q[...,:3]*(1-warm)+q[...,:3]*np.array((.80,.80,.72),np.float32)*warm
        PARTS['over']=(Image.fromarray(np.clip(q,0,255).astype(np.uint8)),ax,ay)
    same()
    def foot():
        """his front foot under the chin was a flat black wedge, like a second jaw (the lead, 12-30): his own scales over it, light from above, his line round it, three claws"""
        im,ax,ay=PARTS['head']; q=np.asarray(im).astype(np.float32).copy(); H_,W_=q.shape[:2]; al=q[...,3]>128; Y,X=np.mgrid[0:H_,0:W_].astype(np.float32)
        B=np.asarray(PARTS['body'][0]).astype(np.float32); plate=B[66:150,300:640,:3]; k=1.15; ph,pw=plate.shape[:2]; t=math.radians(20); u=((X-60)*math.cos(t)+(Y-240)*math.sin(t))/k; v=(-(X-60)*math.sin(t)+(Y-240)*math.cos(t))/k+20
        fold=lambda z,n: np.abs((z%(2*n-2))-(n-1)); tex=cv2.remap(plate,fold(u,pw).astype(np.float32),fold(v,ph).astype(np.float32),cv2.INTER_LINEAR)
        w=np.clip((Y-212)/26,0,1)*al; top=np.where(al&(Y>232-np.clip(72-X,0,72)*.2),1,0); depth=np.cumsum(top,0).astype(np.float32); lit=np.clip(1.34-depth/62,.62,1.34)[...,None]; tex=np.clip(tex*lit,0,255)
        q[...,:3]=q[...,:3]*(1-w[...,None])+tex*w[...,None]
        d=cv2.distanceTransform((q[...,3]>128).astype(np.uint8),cv2.DIST_L2,5); o=np.clip((3.6-d)/1.4,0,1)*np.clip((Y-228)/8,0,1)*np.clip((X-40)/14,0,1); q[...,:3]=q[...,:3]*(1-o[...,None])+np.array((18,20,16),np.float32)*o[...,None]
        out=Image.fromarray(np.clip(q,0,255).astype(np.uint8)); big=out.resize((W_*4,H_*4),Image.LANCZOS); g=ImageDraw.Draw(big)
        for x0,y0,x1,y1 in FOOT_TOES: g.line([(x0*4,y0*4),(x1*4,y1*4)],fill=(18,20,16,255),width=9)
        for x0,y0,r,a_ in FOOT_CLAWS:
            c_,s_=math.cos(math.radians(a_)),math.sin(math.radians(a_)); P=[(-4,-r*.5),(r*1.7,r*.25),(-4,r*.6)]; P=[((x0+a*c_-b*s_)*4,(y0+a*s_+b*c_)*4) for a,b in P]; g.polygon(P,fill=(176,170,142,255)); g.line(P+[P[0]],fill=(18,20,16,255),width=8,joint='curve')
        PARTS['head']=(big.resize((W_,H_),Image.LANCZOS),ax,ay)
    FOOT_TOES=[(176,279,206,290),(170,296,196,306)]; FOOT_CLAWS=[(212,291,7,20),(205,303,7,28),(188,314,7,36)]
    foot()
    for n in ('over','body','back-wide','back-mid','back-ajar','back-shut','head','neck','tail','pawF','pawB'):
        im,ax,ay=PARTS[n]; q=np.asarray(im).copy(); lb,nn=nd.label(q[...,3]>8); z=np.bincount(lb.ravel()); k=np.isin(lb,[i for i in range(1,nn+1) if z[i]<140]); q[k]=0; PARTS[n]=(Image.fromarray(q),ax,ay)
    # the sheet
    os.makedirs(ROOT+'src/assets/w2-ferry',exist_ok=True); order=sorted(PARTS.items(),key=lambda t:-t[1][0].height); x=y=row=0; WW=2040; pos={}
    for n,(im,ax,ay) in order:
        if x+im.width>WW: x=0; y+=row+4; row=0
        pos[n]=(x,y); x+=im.width+4; row=max(row,im.height)
    S_=Image.new('RGBA',(WW,y+row)); J={}
    for n,(im,ax,ay) in order: S_.paste(im,pos[n]); J[n]=[*pos[n],im.width,im.height,ax,ay,im.width/K,im.height/K]
    S_.save(ROOT+'src/assets/w2-ferry/crocus.webp',quality=90,method=6); json.dump(J,open(ROOT+'src/assets/w2-ferry/crocus.json','w')); print(S_.size,os.path.getsize(ROOT+'src/assets/w2-ferry/crocus.webp'))
    b=Image.new('RGB',S_.size,(150,176,170)); b.paste(S_,(0,0),S_); b.save('/tmp/crocus.png')
    def at(src,a,to,k,turn): c,q=math.cos(math.radians(turn)),math.sin(math.radians(turn)); dx,dy=src[0]-a[0],src[1]-a[1]; return round(to[0]-k*(dx*c-dy*q),1),round(to[1]+k*(dx*q+dy*c),1)
    print('EYES', {'ajar':at((273,64),(226,58),(232,-14),1.62,-6),'mid':at((269,44),(228,44),(232,-14),1.62,-6),'wide':at((317,36),(276,48),(232,-14),1.62,-6),'shut':at((375,54),(322,40),(236,-12),1.45,4)})
