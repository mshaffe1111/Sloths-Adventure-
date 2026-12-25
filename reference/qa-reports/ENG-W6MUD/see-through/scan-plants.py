"""every cut figure in the game that a World 1 to 7 level or a screen draws: thick half-clear paint inside it (soft), and closed clear holes whose rim is no dark line (hole)"""
import csv,re,sys,json,os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS=None
R=list(csv.DictReader(open('reference/art/CATALOG-MASTER.csv')))
KW=('character','animal','pose','friend','villager','creature','enemy','follower','boss','capuchin','bird','little one','guardian','fish','frog','beetle','bat','snake','croc','monkey','turtle','otter','owl','spirit','companion','chick','cub')
rows=[];sk={}
for r in R:
    if not r['status'].startswith('in game'): sk[r['status'][:40]]=sk.get(r['status'][:40],0)+1; continue
    k=r['kind'].lower(); fig=(r['layer'].startswith('actor') or any(w in k for w in KW)) and 'set piece' not in k
    if fig or r['layer'] in ('ui','backdrop','fx') or r['layer'].startswith(('ui','back','fx','sky','far')) or any(w in k for w in ('glow','water','light','shadow','beam','fog','mist','spark','ripple','splash','icon','backdrop','under','fall','web','button','frame','panel')): continue
    if not re.search(r'\b[1-7]-',r['used_in']): continue
    rows.append(r)
print(len(rows),'rows of figures;',len({r['file'].split('#')[0].split(' ')[0] for r in rows}),'files')
by={}
for r in rows:
    f=r['file'].split('#')[0].split(' ')[0]; m=re.search(r'\((\d+),(\d+) (\d+)x(\d+)\)',r['file']); by.setdefault(f,[]).append((r,tuple(map(int,m.groups())) if m else None))
E8=np.ones((3,3))
def one(q):
    f,L=q; out=[]; nof=[]
    if not os.path.exists(f): return out,[f]
    im=Image.open(f)
    if im.mode!='RGBA':
        if 'A' not in im.getbands() and 'transparency' not in im.info: return out,nof
        im=im.convert('RGBA')
    A=np.asarray(im)
    W=[r for r,b in L if b is None]; L=[q for q in L if q[1] is not None]
    if W:
        # rows with no frame of their own: the sheet's figures by their own outlines
        t=max(1,round(max(im.size)/2000)); g=nd.binary_dilation(A[::t,::t,3]>20,E8,iterations=2); lb,_=nd.label(g,E8)
        for i,sl in enumerate(nd.find_objects(lb)):
            bx=(sl[1].start*t,sl[0].start*t,(sl[1].stop-sl[1].start)*t,(sl[0].stop-sl[0].start)*t)
            if bx[2]*bx[3]>1500: L.append((dict(W[0],id=W[0]['id'].split('#')[0]+'#blob%d'%i,used_in=W[0]['used_in']),bx))
    for r,b in L:
        x,y,w,h=b or (0,0,im.width,im.height); c=A[y:y+h,x:x+w]; 
        if c.size==0: nof.append(r['id']); continue
        a=c[:,:,3]; full=int((a>=250).sum())
        if full<150: continue
        st=max(1,round(max(w,h)/400))
        if st>1: c=np.asarray(Image.fromarray(c).resize((max(1,w//st),max(1,h//st)),Image.BOX)); a=c[:,:,3]; full=max(1,int((a>=250).sum()))
        lab,k=nd.label(np.pad(a<128,1,constant_values=True)); o=lab[0,0]; lab=lab[1:-1,1:-1]
        ins=lab!=o
        mid=(a>8)&(a<225); core=nd.binary_erosion(mid,E8)&ins; soft=nd.binary_dilation(core,E8)&mid
        # (not the open air's own soft edge)
        soft&=~nd.binary_dilation(lab==o,E8,iterations=2)
        lum=c[:,:,:3].astype(int)@[3,6,1]//10; hole=np.zeros_like(ins)
        for i,s in enumerate(nd.find_objects(lab),1):
            if i==o or s is None: continue
            y0,x0=max(0,s[0].start-4),max(0,s[1].start-4); y1,x1=s[0].stop+4,s[1].stop+4; m=lab[y0:y1,x0:x1]==i
            if m.sum()<6: continue
            q=nd.binary_dilation(m,E8,iterations=3)&(a[y0:y1,x0:x1]>=230)
            if q.sum()<8: continue
            rim=np.median(lum[y0:y1,x0:x1][q]); 
            
            if m.sum()>=25: hole[y0:y1,x0:x1]|=m
        out.append(dict(id=r['id'],f=f,b=[x,y,w,h],kind=r['kind'][:60],worlds=r['worlds'][:60],used=r['used_in'][:80],px=r['on_screen_px'][:12],full=full,soft=int(soft.sum()),hole=int(hole.sum())))
    print(f,len(L),flush=True); return out,nof
from multiprocessing import Pool
with Pool(4,maxtasksperchild=4) as P: Z=P.map(one,sorted(by.items(),key=lambda q:-len(q[1])),chunksize=1)
out=[x for z in Z for x in z[0]];nof=[x for z in Z for x in z[1]]
json.dump(out,open(sys.argv[1],'w')); print(len(out),'measured',len(nof),'not found',nof[:5])
s=[(o['soft']+o['hole'])/o['full'] for o in out]; print([ (t,sum(v>t for v in s)) for t in (.001,.003,.005,.01,.02,.05)])
