"""Round 4 (ART-W6): the large close-ups, src/assets/story/hd: faces, shorts, cut edges. By hand and from our own good faces. Coordinates are px of the frame"""
import sys,os
from brush import *
from hdpaws import frames,load as img
C={f'{s}.{k}':((s,v[0]),)+v[1:] for s in('pokey','meeca') for k,v in frames(s).items()}
def pages(): return {(s,p):np.asarray(img(f'hd/{s}-{p}.webp')).astype(np.float32)/255 for s in('pokey','meeca') for p in range(4) if os.path.exists(f'hd/{s}-{p}.webp')}
class Art:
    def __init__(s,pg,old): s.pg,s.old,s.used=pg,old,[]
    def view(s,k,src=None): a,x,y,w,h=C[k]; return (src or s.pg)[a][y:y+h,x:x+w]
    def box(s,k,x,y,N): s.used.append(k); return Box(s.pg,C,k,x,y,N)
    def mask(s,k,poly,bl=1.2):
        a,x,y,w,h=C[k]; m=np.zeros((h*4,w*4),np.uint8); cv2.fillPoly(m,[np.round(np.array(poly,np.float32)*4+2).astype(np.int32)],255); m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255; return cv2.GaussianBlur(m,(0,0),bl) if bl else m
    def heal(s,k,poly,r=5,bl=1.,soft=2.5): # what lies round it grows over it
        s.used.append(k); v=s.view(k); m=s.mask(k,poly,0); mi=(m>.02).astype(np.uint8)*255; x=(v[...,:3]*255).clip(0,255).astype(np.uint8); y=cv2.inpaint(x,mi,r,cv2.INPAINT_TELEA); g=cv2.GaussianBlur(y,(0,0),soft); mm=s.mask(k,poly,bl)[...,None]; v[...,:3]=v[...,:3]*(1-mm)+g.astype(np.float32)/255*mm; v[...,3]=np.maximum(v[...,3],mm[...,0]*(v[...,3]>.05))
    def fill(s,k,poly,a,b=None,bl=1.2): # plain paint; a color at a place (x,y), or two places: from the one to the other
        s.used.append(k); v=s.view(k); o=s.view(k,s.old); c=lambda p: np.median(o[p[1]-2:p[1]+3,p[0]-2:p[0]+3,:3].reshape(-1,3),0); m=s.mask(k,poly,bl)[...,None]; yy,xx=np.mgrid[0:v.shape[0],0:v.shape[1]].astype(np.float32); q=c(a)*np.ones_like(v[...,:3])
        if b is not None: d=np.array(b,float)-np.array(a); w=np.clip(((xx-a[0])*d[0]+(yy-a[1])*d[1])/(d@d),0,1)[...,None]; q=c(a)*(1-w)+c(b)*w
        v[...,:3]=v[...,:3]*(1-m)+q.astype(np.float32)*m; v[...,3]=np.maximum(v[...,3],m[...,0])
    def graft(s,k,poly,src,at,to,sc=1.,rot=0.,flip=False,bl=1.1,over=False,gain=None): # poly in the target's px; at -> to
        s.used.append(k); v=s.view(k); p=s.view(src,s.old if src!=k or not over else None).copy(); p[...,:3]*=p[...,3:]; c,n=np.cos(np.radians(rot))*sc,np.sin(np.radians(rot))*sc; f=-1 if flip else 1
        M=np.float32([[c*f,-n,0],[n*f,c,0]]); M[:,2]=np.array(to)-M[:,:2]@np.array(at); g=cv2.warpAffine(p,M,(v.shape[1],v.shape[0]),flags=cv2.INTER_CUBIC if sc>=.7 else cv2.INTER_AREA).clip(0,1); 
        if gain is not None: g[...,:3]=np.minimum(g[...,:3]*np.array(gain,np.float32),g[...,3:])
        m=s.mask(k,poly,bl)[...,None]; o=v.copy(); o[...,:3]*=o[...,3:]; r=(g+o*(1-g[...,3:]) if over else g)*m+o*(1-m); al=r[...,3:]; v[:]=np.where(m>0,np.concatenate([np.where(al>.004,r[...,:3]/np.maximum(al,.004),v[...,:3]),al],2),v)
    def wipe(s,k,poly): s.used.append(k); v=s.view(k); v[...,3]*=1-s.mask(k,poly,.3)
def ell(cx,cy,rx,ry,deg=0): t=np.linspace(0,2*np.pi,40); a=np.radians(deg); x,y=rx*np.cos(t),ry*np.sin(t); return np.stack([cx+x*np.cos(a)-y*np.sin(a),cy+x*np.sin(a)+y*np.cos(a)],1)
def faces(A):
    k='pokey.face_shout'; v=A.view(k); a=C[k]; mouth=[(188,276),(178,255),(188,215),(198,194),(212,183),(240,178),(266,184),(279,197),(277,230),(277,260),(276,284),(262,296),(236,299),(206,295),(192,288)]
    keep=v.copy(); A.fill(k,ell(241.5,150,21.5,30),(217,120),(217,182)); A.heal(k,mouth,9,1.,4)
    s=.80; sm=[((x-236)*.93+236,(y-298)*s+298) for x,y in mouth]; tmp={**A.pg}; h,w=v.shape[:2]; M=np.float32([[.93,0,236-.93*236],[0,s,298-298*s]]); g=cv2.warpAffine(keep,M,(w,h),flags=cv2.INTER_LINEAR); m=A.mask(k,sm,1.)[...,None]; v[...,:3]=v[...,:3]*(1-m)+g[...,:3]*m
    A.graft(k,ell(243,184,25,18),'pokey.face_ah',(252,206),(243,184))
    k='pokey.face_sleep'; A.fill(k,ell(302,249.5,23.5,21.5),(262,248),None,2.); A.wipe(k,[(348,140),(398,140),(398,218),(348,218)]); A.heal(k,[(236,262),(282,262),(282,290),(236,290)],6,1.,3); b=A.box(k,225,250,70); b.line([(21,17),(27,22),(34,23.5),(41,21.5),(46,16.5)],2.6,(.24,.13,.09)); b.done()
    k='pokey.face_stars'; BR=(.345,.235,.17); A.wipe(k,ell(36,228,7,7))
    for cx,cy,rx,ry,at,to,sc,br in((172,186,36.5,42,(184,182),(175,186),1.2,(128,212)),(296,186,33,40.5,(291,182),(294,185),1.2,(328,196))):
        A.fill(k,ell(cx,cy,rx,ry),br); A.graft(k,ell(to[0],to[1],28 if cx<200 else 23.5,29.5),'pokey.face_neutral',at,to,sc)
    A.heal(k,[(138,216),(150,224),(172,229),(194,225),(206,214),(210,222),(196,236),(172,239),(146,234),(134,224)],5,1.2,2.5); A.heal(k,[(276,218),(296,227),(316,222),(326,212),(329,222),(316,232),(296,236),(274,226)],5,1.2,2.5)
    k='pokey.think'; A.heal(k,[(158,108),(184,108),(180,130),(162,130)],4,1.,2); b=A.box(k,140,95,60); b.line([(8,12),(15,18.5),(24,22),(33,22.5),(42,19),(50,12)],2.,(.17,.09,.06)); b.done()
    v=A.view(k); m=A.mask(k,ell(192,80,14.5,16),1.)[...,None]; v[...,:3]=v[...,:3]*(1-m)+np.array((.31,.21,.16),np.float32)*m; A.graft(k,ell(192,80,12.5,15.5),k,(135.5,82),(192,80),.9)
    k='pokey.slump'; hp=[(104,158),(84,135),(74,100),(74,70),(90,40),(118,18),(150,10),(190,8),(214,30),(236,70),(238,110),(226,140),(210,152),(206,164),(203,178),(150,178),(146,164),(130,162)]
    A.wipe(k,[(60,0),(240,0),(240,150),(200,156),(150,150),(106,152),(70,100)]); A.graft(k,hp,'pokey.sad_a',(150,100),(168,100),bl=.8)
    A.heal(k,[(151,138),(158,137),(168,146),(174,148),(172,155),(160,151)],4,1.,2); b=A.box(k,145,130,40); b.line([(12.5,19.5),(17,16.8),(22,17),(25.5,19)],1.9,(.20,.11,.07)); b.done()
    k='meeca.hurt_a'; A.heal(k,[(118,126),(120,112),(138,104),(168,104),(170,118),(160,128),(132,134)],5,1.,2.5); b=A.box(k,115,90,60); b.line([(16,15),(28,19.5),(43,25.5)],3.2,(.17,.11,.08)); b.line([(43,25.5),(30,29.5),(18,35)],3.2,(.17,.11,.08)); b.done()
GREEN=(.33,.62,.54)
def shorts(A):
    for k,poly in {'meeca.sad':[(58,290),(70,284),(120,298),(184,284),(188,330),(122,338),(56,332)],'meeca.scared':[(38,272),(70,285),(110,292),(182,270),(184,322),(112,332),(40,322)],'meeca.shiver':[(14,255),(60,268),(110,276),(160,262),(162,305),(100,308),(45,322),(16,290)],'meeca.dwalk_a':[(108,262),(140,272),(172,266),(186,294),(140,314),(108,313),(99,311),(100,296)],'meeca.dwalk_b':[(118,262),(150,270),(188,262),(198,294),(138,316),(118,290)],'meeca.look_l':[(50,286),(110,297),(166,290),(184,308),(124,340),(40,335)]}.items():
        A.used.append(k); v=A.view(k); m=A.mask(k,poly,.6); r,g,b=v[...,0],v[...,1],v[...,2]; l=r*.5+g*.3+b*.2; brown=np.clip((g-b-.04)/.04,0,1)*np.clip((r-g-.03)/.04,0,1); w=(m*np.clip((l-.20)/.10,0,1)*(1-brown))[...,None]
        pink=(r-g>.18)&(m>.5); top=np.percentile(l[pink],75); cool=(g>r)&(m>.5)&(l>.3); v[...,:3]=v[...,:3]*(1-w)+np.clip(np.array(GREEN,np.float32)*(l[...,None]/top),0,1)*w
MF=(.53,.43,.33); DL=(.17,.10,.07); FR=(.545,.44,.335); FD=(.45,.36,.29)
def edges(A):
    # hands: her own whole left one, mirrored
    k='meeca.leap'; A.graft(k,[(324,126),(329,142),(339,156),(354,166),(402,172),(402,60),(322,60)],k,(66,140.5),(339,146),1.06,11,True,.7); b=A.box(k,320,95,50); b.fur([(10,36),(11,20),(22,10),(28,14),(20,32),(16,39)],MF,lo=.40,hi=.52); b.done()
    k='meeca.jump_up'; A.graft(k,[(291,116),(301,127),(316,134),(336,138),(364,142),(364,50),(291,50)],'meeca.leap',(66,140.5),(314,130),1.06,-13,True,.7); b=A.box(k,280,100,80); b.line([(12,17),(21,27),(36,34),(52,37.5)],3.,DL); b.line([(57,33),(54,39),(51,46)],3.,DL); b.done(); b=A.box(k,290,80,50); b.fur([(6,37),(6,20),(14,8),(22,12),(19,30),(15,41)],MF,lo=.40,hi=.52); b.done()
    A.graft(k,[(273,366),(284,351),(287,340),(292,329),(302,322),(315,312),(364,306),(364,400),(268,400)],'meeca.run_0',(240,420),(292.5,387),1.04,-32); b=A.box(k,270,300,50); b.line([(18,15),(21.5,21),(22.5,27),(22,32)],2.8,(.27,.19,.14)); b.done()
    # heads
    b=A.box('meeca.knock_b',50,70,100); b.under([(30,12),(19,32),(15,50),(18,68),(27,84),(30,84)],(.47,.31,.36)); b.under([(30,12),(20,30),(17,42),(30,40)],FD); b.put([(31,14),(20,30),(16.5,43),(26,41),(31,35)],(.47,.385,.31),.3); b.put([(27,46),(17.5,47),(18,66),(27,79)],(.47,.31,.36),.4); b.line([(33,34),(26,42),(16,48)],2.8,DL); b.line([(33,11),(24,23),(17,38),(14.5,52),(17,66),(24,77),(31,84)],4.,DL); b.done()
    b=A.box('meeca.lie',15,35,140); b.under([(28,16),(19,44),(18,66),(28,66)],FR); b.under([(28,60),(18,66),(18,92),(28,128)],(.52,.34,.40)); b.put([(31,22),(21,42),(19,62),(24,64),(31,52)],(.50,.41,.32),.4); b.put([(24,68),(19.5,76),(20,94),(27,118)],(.52,.34,.40),.4); b.line([(29,56),(24,64),(18.5,75)],2.6,DL); b.line([(28,16),(21,34),(17.5,56),(17,78),(20,100),(28,126)],3.6,DL); b.done()
    b=A.box('meeca.lie',15,220,90); b.claw((26.5,48),(20,58),(19,71),3.4,1.9,wh=(.92,.86,.72),sh=(.78,.70,.56),inkc=DL); b.line([(25.5,51),(25,62),(27,71)],2.,DL); b.done()
    b=A.box('meeca.prone_a',10,115,100); b.under([(36,10),(18,26),(11,50),(11,72),(20,84),(26,80),(26,30)],(.50,.46,.43)); b.put([(25,20),(18,30),(14,50),(13.5,70),(20,80),(25,78),(25,40)],(.50,.46,.43),.3); b.line([(36,10),(26,17),(17,31),(12,52),(11.5,70),(17,82),(28,86)],3.2,DL); b.done()
    # the far arm of knock_b: band and hand
    k='meeca.knock_b'; b=A.box(k,40,150,110); b.under([(44,30),(34,60),(34,80),(46,84)],(.62,.38,.45)); b.done()
    A.graft(k,[(86,172),(82,188),(74,206),(70,224),(70,240),(0,240),(0,150),(62,150),(76,162)],'meeca.sing',(56,277.5),(78,203),1.0,62,False,.7)
    b=A.box(k,40,150,110); b.line([(47,26),(42,40),(34,58),(30,76)],2.8,DL); b.line([(30,75),(38,79.5),(46,82.5)],2.6,DL); b.done(); b=A.box(k,40,195,50); b.fur([(6,20),(18,15),(32,16),(33,23),(20,25),(8,23)],MF,lo=.40,hi=.52); b.done()
if __name__=='__main__':
    old=pages(); pg={k:p.copy() for k,p in old.items()}; A=Art(pg,old); faces(A); shorts(A); edges(A); os.makedirs('hdnew',exist_ok=True)
    for (s,p),v in pg.items():
        o=(old[(s,p)]*255).round().clip(0,255).astype(np.uint8); n=(v*255).round().clip(0,255).astype(np.uint8); d=np.abs(o.astype(int)-n).max(2)>0
        if d.any(): Image.fromarray(n,'RGBA').save(f'hdnew/{s}-{p}.png')
        for k in set(A.used):
            a,x,y,w,h=C[k]
            if a==(s,p): d[y:y+h,x:x+w]=False
        print(s,p,'changed outside',d.sum())
