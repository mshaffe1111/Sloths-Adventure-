import json,re
exec(open('prep2.py').read().split('# the Golem looks down')[0])
J=json.loads(re.search(r'= (\{"snake".*?\});',open(S+'fr/src/game/journalCardsData.ts').read(),re.S).group(1)); print([k for k in J if 'sent' in k or 'flick' in k or 'stone' in k or 'idol' in k])
jc=load(A+'enemies/journal-cards.webp')
for k in J:
    if 'sent' in k or 'laugh' in k: f=J[k]; save('j-'+k,jc[f['y']:f['y']+f['h'],f['x']:f['x']+f['w']])
t=open(S+'fr/src/game/flickerAnimData.ts').read() if os.path.exists(S+'fr/src/game/flickerAnimData.ts') else ''.join(open(S+'fr/src/game/'+n).read() for n in os.listdir(S+'fr/src/game') if n.startswith('flicker') and 'Anim' in n)
m=re.search(r'"happy_\d+": \{"x": (\d+), "y": (\d+), "w": (\d+), "h": (\d+)',t); x,y,w,h=map(int,m.groups()); save('flicker',load(A+'characters/flicker-anim.webp')[y:y+h,x:x+w])
for n in('bud','bloom'): save('heart-'+n,load(A+f'flora/heartbloom-{n}.webp'))
c=open(S+'fr/src/game/storyCelData.ts').read(); a,x,y,w,h=map(int,re.search(r"'gv\.tea': \{ a: (\d+), x: (\d+), y: (\d+), w: (\d+), h: (\d+)",c).groups()); save('gv',load(A+f'characters/cels-{a}.webp')[y:y+h,x:x+w])
s=Image.new('RGB',(1700,420),(150,130,120)); X=0
for n in [q[:-4] for q in os.listdir(F) if q.startswith('j-')]+['flicker','heart-bud','heart-bloom','gv','cat2']: i=Image.open(F+n+'.png'); print(n,i.size); i.thumbnail((380,400)); s.paste(i,(X,0),i); X+=i.width+10
s.save(S+'l.png')
e=load(F+'eagle2.png'); h,w=e.shape[:2]; y,x=np.mgrid[0:h,0:w]; lim=h-13+3*np.sin(x/17.)+2*np.sin(x/7.3); e[...,3]*=np.clip((lim-y)/2.2,0,1); lab,n=nd.label(e[...,3]>.3); big=np.bincount(lab.ravel()); big[0]=0; e[...,3]*=blur((lab==big.argmax()).astype(np.float32),.8)*1.0; save('eagle3',e)
def plant(n,out): # the flower on a stem with two leaves, its foot in moss
    f=load(F+n+'.png'); k=230/f.shape[1]; f=size(pm(f),230,f.shape[0]*k); c=np.zeros((380,300,4),np.float32); INK=(.10,.08,.07)
    def lf(p,col): m=poly(380,300,p,.7); d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5); q=np.zeros_like(c); q[...,:3]=np.array(col)*(1.15-.4*np.clip((np.mgrid[0:380,0:300][0]-np.min(np.array(p)[:,1]))/90,0,1))[...,None]; t=np.clip((5-d)/1.5,0,1)[...,None]; q[...,:3]=q[...,:3]*(1-t)+np.array(INK)*t; q[...,3]=m; q=pm(q); c[:]=q+c*(1-q[...,3:])
    a=cur((150,180),(143,250),(150,360)); lf(np.vstack([a+[-9,0],(a+[9,0])[::-1]]),(.30,.50,.22)); lf(np.vstack([cur((148,336),(95,326),(40,290)),cur((40,290),(70,334),(148,354))]),(.34,.56,.24)); lf(np.vstack([cur((150,330),(205,318),(258,282)),cur((258,282),(226,330),(152,350))]),(.38,.60,.26))
    lf(np.vstack([cur((70,390),(92,356),(122,348),(150,340),(182,348),(210,354),(232,390))]),(.46,.52,.20))
    y0=196-f.shape[0]+ (14 if 'bud' in n else 6); y0=max(0,y0)+62; q=f; X=(300-230)//2; s=c[y0:y0+q.shape[0],X:X+230]; s[:]=q+s*(1-q[...,3:]); lf2=[lf(np.vstack([cur((150+a_,y0+f.shape[0]-16),(150+(a_+b_)/2*.9,y0+f.shape[0]+8),(150,y0+f.shape[0]+18)),cur((150,y0+f.shape[0]+18),(150+b_*.7,y0+f.shape[0]+4),(150+b_,y0+f.shape[0]-16))]),(.34,.54,.24)) for a_,b_ in((-34,-6),(6,34),(-15,15))]; fade=np.clip((376-np.mgrid[0:380,0:300][0])/10,0,1)[...,None]; c*=fade; o=c.copy(); o[...,:3]/=np.maximum(c[...,3:],1e-3); save(out,o)
plant('heart-bloom','heart-bloom2'); plant('heart-bud','heart-bud2')
a=load(A+'story/finds/snail.webp'); i=Image.fromarray((a[:,:a.shape[1]//2]*255).round().astype(np.uint8),'RGBA'); i.crop(i.getbbox()).save(F+'snail.png')
