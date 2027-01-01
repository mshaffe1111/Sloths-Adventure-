"""Lieutenant Pell's story cels: every paw with four or five claws gets three, by hand (ART-W6). Reads and writes src/assets/characters/cels-<page>.webp; nothing but the paws' small boxes is touched"""
import re,sys,numpy as np,cv2
from PIL import Image
R='/home/user/Sloths-Adventure-/'; K=12; N=52
C={k:tuple(map(int,v)) for k,*v in re.findall(r"'(lp\.[\w-]+)': \{ a: (\d+), x: (\d+), y: (\d+), w: (\d+), h: (\d+)",open(R+'src/game/storyCelData.ts').read())}
INK=(.06,.035,.025); WH=(.985,.965,.92); SH=(.80,.755,.69)
class Box:
    def __init__(s,pg,x,y): s.pg,s.x,s.y=pg,x,y; s.b=cv2.resize(pg[y:y+N,x:x+N,:3],None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC).clip(0,1); s.o=s.b.copy(); s.t=np.zeros(s.b.shape[:2],np.float32)
    def put(s,poly,col,bl=.25,a=1.):
        m=np.zeros(s.b.shape[:2],np.uint8); cv2.fillPoly(m,[np.round(np.array(poly)*K+K/2).astype(np.int32)],1); m=cv2.GaussianBlur(m.astype(np.float32),(0,0),bl*K)*a; s.b=s.b*(1-m[...,None])+np.array(col,np.float32)*m[...,None]; s.t=np.maximum(s.t,m)
    def claw(s,a,c,b,w,ink=0.,round_=False):
        t=np.linspace(0,1,50)[:,None]; q=(1-t)**2*np.array(a,float)+2*t*(1-t)*np.array(c,float)+t*t*np.array(b,float); d=np.gradient(q,axis=0); n=np.stack([-d[:,1],d[:,0]],1)/np.linalg.norm(d,axis=1)[:,None]; r=w*(1-t**2.4)**.75*(np.clip(t*8+.5,0,1)**.6 if round_ else 1)
        P=lambda e,z=0: np.vstack([q+n*(r*e+z),(q-n*(r*e+z))[::-1]])
        if ink: s.put(P(1,ink),INK,.3)
        s.put(P(1),WH,.22); g=q+n*r*.5*(1 if n[10,1]>0 else -1); s.put(np.vstack([g+n*r*.38,(g-n*r*.38)[::-1]]),SH,.35,.55)
    def fur(s,poly,col): # a white claw becomes a furry thumb: its light goes, its line stays
        m=np.zeros(s.b.shape[:2],np.uint8); cv2.fillPoly(m,[np.round(np.array(poly)*K+K/2).astype(np.int32)],1); m=cv2.GaussianBlur(m.astype(np.float32),(0,0),.4*K)[...,None]; l=s.b.mean(2,keepdims=True); s.b=s.b*(1-m)+np.minimum(s.b,np.array(col,np.float32)*np.clip(l/.8,0,1.06))*m; s.t=np.maximum(s.t,m[...,0])
    def done(s): # only where something was drawn
        n=cv2.resize(s.b,(N,N),interpolation=cv2.INTER_AREA); m=np.clip(cv2.resize(s.t,(N,N),interpolation=cv2.INTER_AREA)*1.6,0,1)[...,None]; p=s.pg[s.y:s.y+N,s.x:s.x+N]; p[...,:3]=p[...,:3]*(1-m)+n*m
def cure(pages):
    def B(k,x,y): a,X,Y,w,h=C[k]; return Box(pages[a],X+x,Y+y)
    b=B('lp.bow',39,242); b.put([(15,17),(28,19),(42,14),(42,21),(36,31),(26,38.5),(14,39),(9.5,33.5),(13,26)],INK); b.claw((20,18.5),(18,28),(11,34),2.9); b.claw((28.8,20),(27,30),(18,37.6),2.9); b.claw((37.3,18),(36,29),(26.5,37),2.7); b.done()
    b=B('lp.cap_in_hand',113,170); b.fur([(4,6),(13,6),(23,13),(23,16),(15,15),(4,12)],(.58,.50,.45)); b.put([(13.5,16.5),(25,17),(38,16.5),(43,20),(41,29),(34,38),(26,43),(17,44),(14,36)],INK); b.claw((15,21.3),(28,23.5),(41,19.5),3.4); b.claw((14.8,30.3),(30,32),(42,24),3.4); b.claw((17,39),(28,40),(38,31.5),3.); b.done()
    b=B('lp.hands_clasped',32,302); b.put([(6,38),(9,30),(17,20),(26,14.5),(31,18),(38,19.5),(46,20.5),(50,25),(48.5,30),(30,38.5)],INK); b.claw((26.5,18.3),(14.5,24),(9.5,36.5),3.5); b.claw((36.5,22.6),(24,27),(18.5,38),3.9); b.claw((46.5,25.3),(36,27.5),(28.5,37),3.9,0,True); b.done()
    b=B('lp.hands_clasped',115,302); b.put([(45.5,38),(44.5,30),(36,20),(27,14.5),(22,18),(15,19.5),(7,20.5),(3,25),(4.5,29.5),(25,37)],INK); b.claw((27,18.3),(38.5,24),(43.5,36),3.5); b.claw((16.5,22.6),(29,27),(34.5,37.5),3.9); b.claw((6.5,25),(17,27.5),(24.5,36.5),3.9,0,True); b.done()
    b=B('lp.hopeful',94,192); b.put([(6,12),(20,9),(34,9.5),(39,14),(46,22),(46.5,27),(30,38),(16,45),(12,42),(9,28)],INK); b.claw((8.5,17.2),(24,11.5),(41,17.5),4.3); b.claw((11.5,28),(28,20.8),(44.5,22.8),4.7); b.claw((14.8,39),(30,33),(45,26.3),4.7); b.fur([(24,39),(31,38.5),(31,44),(24,44)],(.55,.44,.39)); b.done()
    b=B('lp.salute_nervous',85,70); b.fur([(10,39),(15,38),(21,38.5),(20,43),(13,49),(10,48)],(.50,.42,.37)); b.done()
    b=B('lp.shrug',11,94); b.fur([(33,10),(42,10),(52,15),(52,21),(45,22),(40,17),(33,15)],(.60,.51,.46)); b.done()
    b=B('lp.shrug',282,88); b.fur([(0,16),(8,11),(18,12),(20,17),(12,19),(9,24),(0,22)],(.60,.51,.46)); b.done()
    # the salute: as in the front page's Pell (pell3.py)
    b=B('lp.salute_a',73,62); o=np.array((DX-73,DY-62)); P=lambda q:[(45+x/19+o[0],58+y/19+o[1]) for x,y in q]; F=(.36,.285,.245)
    b.put(P([(560,575),(700,490),(960,335),(1075,262),(1139,300),(1139,400),(1040,480),(900,590),(800,690),(700,780),(630,800),(560,700)]),F,.5); b.put(P([(1139,395),(1060,470),(950,565),(905,640),(960,640),(1010,590),(1139,480)]),(.44,.36,.31),.6); b.put(P([(1030,255),(1139,225),(1139,330),(1075,330)]),INK,.45)
    a,c,e=P([(652,668),(800,500),(1068,352)]); b.claw(a,c,e,1.85,1.2,True); b.done()
def paste(im,bg=(120,165,190)): b=Image.new('RGBA',im.size,bg+(255,)); b.alpha_composite(im); return b.convert('RGB')
if __name__=='__main__':
    im={a:Image.open(R+f'src/assets/characters/cels-{a}.webp').convert('RGBA') for a in {v[0] for v in C.values()}}; a,X,Y,w,h=C['lp.salute_a']; bb=im[a].crop((X,Y,X+w,Y+h)).getbbox(); DX,DY=bb[0],bb[1]; print(C.keys(),bb)
    pg={a:np.asarray(i).astype(np.float32)/255 for a,i in im.items()}; cure(pg); nw={a:Image.fromarray((p*255).round().clip(0,255).astype(np.uint8),'RGBA') for a,p in pg.items()}
    L=[('lp.bow',39,242),('lp.cap_in_hand',113,170),('lp.hands_clasped',32,302),('lp.hands_clasped',115,302),('lp.hopeful',94,192),('lp.salute_a',73,62),('lp.salute_nervous',85,70),('lp.shrug',11,94),('lp.shrug',282,88)]
    o=Image.new('RGB',(1900,1130)); 
    for q,(k,x,y) in enumerate(L):
        a,X,Y,w,h=C[k]
        for j,s in enumerate((im,nw)): o.paste(paste(s[a].crop((X+x,Y+y,X+x+52,Y+y+52))).resize((206,206),3),(q%3*420+j*208,q//3*212))
    for q,k in enumerate(['lp.bow','lp.cap_in_hand','lp.hands_clasped','lp.hopeful','lp.salute_a','lp.salute_nervous','lp.shrug']):
        a,X,Y,w,h=C[k]; t=paste(nw[a].crop((X,Y,X+w,Y+h))); t.thumbnail((268,480)); o.paste(t,(q*271,645))
    o.save('/tmp/claude-0/s/955264230877/scratchpad/l.png')
    if 'write' in sys.argv:
        for a,i in nw.items(): i.save(f'new-{a}.png')
