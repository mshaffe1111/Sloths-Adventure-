"""vines.py <port> <out.json>: what the let-gos change, on 1-4's page: every stroke 12 times (3 phases x 4 angles or lengths)."""
import sys,json,math,os
sys.path.insert(0,'/tmp/claude-0/s/193650173721/scratchpad/tl/r/script'); from t import ask; from rows import Z,PLACES,sw,D,U
P,out=sys.argv[1:3]; R={}
def up(px,deg,ms,hold=10,i=1):
    a=math.radians(deg); return [D(i)]+sw(i,px*math.sin(a),-px*math.cos(a),ms)+[U(i,ms+hold)]
V=ask(P,{'js':"return e.vines.filter(v=>v.field&&v.vineType==='tree_climb').map(v=>[v.x,v.topY,v.bottomY])"})[-1]
G=ask(P,{'js':"const o=[];for(const v of e.vines)if(v.vineType==='tree_climb')for(const q of e.platforms)if(v.x>q.x+30&&v.x<q.x+q.width-30&&q.y-v.bottomY>-12&&q.y-v.bottomY<30&&v.bottomY-v.topY>150)o.push([v.x,q.y]);return o"})[-1]
print(len(V),'vines side by side,',len(G),'with their foot on a floor',flush=True)
def nb(v,d): return any(20<(q[0]-v[0])*d<95 and min(q[2],v[2])-max(q[1],v[1])>120 for q in V)
def hang(v): return [{'js':Z+f"p.x={v[0]};p.y={(v[1]+v[2])/2};p.vy=0;p.climbing=false;p.grounded=false;e.lastReleasedVineId=null;e.vineCooldownTimer=0"},{'w':34},{'ev':[[0,'down',2,0,0],[17,'move',2,0,-30],[34,'move',2,0,-64],[170,'up',2]],'after':300},{'w':300}]
def stand(g): return [{'js':Z+f"p.x={g[0]}+DX;p.y={g[1]};e.lastReleasedVineId=null;e.vineCooldownTimer=0".replace('DX','6')},{'w':400}]
long=[v for v in V if v[2]-v[1]>300]
LONE=[(v,d) for v in long for d in (-1,1) if not nb(v,d)][:4]; NEXT=[(v,d) for v in long for d in (-1,1) if nb(v,d)][:4]
def go(name,places,ev,least=600):
    c={}
    n0=len(places)
    for v,d,how in places:
        ask(P,*how,{'w':2500}); ask(P,{'w':2500})
        for k,e in enumerate(ev(d)):
            for ph in (1,6,11):
                for _ in range(4):
                    s=ask(P,{'seed':ph*7+k},*how,{'st':1})[-1]
                    if (s['c'] if how[-1].get('w')==300 else s['g']): break
                else: c['not there']=c.get('not there',0)+1; continue
                a,o=ask(P,{'phase':ph},{'st':1},{'ev':e,'after':least})[-2:]; z=o[-1]
                if how[-1].get('w')==300: w='lets go' if any(not q['c'] for q in o) and not z['c'] else 'next vine' if abs(z['x']-a['x'])>20 else 'climbs' if abs(z['y']-a['y'])>4 else 'stays'
                else: w='takes the vine' if any(q['c'] for q in o) else 'hops' if any(q['vy']<-60 for q in o) else 'nothing'
                c[w]=c.get(w,0)+1
    R[name]=c; print(f'{name:58}',c,flush=True)
one=[(LONE[0][0],0,hang(LONE[0][0]))]
go('a child climbs: 24 px leaning 35/50, 0.12 s',one,lambda d:[up(24,a,120) for a in (-50,-35,35,50)])
go('a child climbs: 34 px leaning 35/50, 0.12 s',one,lambda d:[up(34,a,120) for a in (-50,-35,35,50)])
go('a full flick up and over, 64 px leaning 45, 0.1 s',one,lambda d:[up(64,a,100) for a in (-45,45)])
go('the probe itself: climbs, 70 px leaning 12, 0.3 s',one,lambda d:[up(70,a,300) for a in (-12,12)])
for nm,pl in (('a vine that way',NEXT),('NO vine that way',LONE)):
    q=[(v,d,hang(v)) for v,d in pl]
    go(f'calm push 60 px in 0.3 s, held 0.3 s, {nm}',q,lambda d:[up(60,90*d,300,300)])
    go(f'short push 32 px in 0.2 s, held 0.3 s, {nm}',q,lambda d:[up(32,90*d,200,300)])
    go(f'quick full push 60 px in 0.1 s, held 0.2 s, {nm}',q,lambda d:[up(60,90*d,100,200)])
if G:
    q=[(g,0,stand(g)) for g in G[:2]]
    go("at a vine's foot: slow swipe up 70 px in 0.45 s",q,lambda d:[up(70,a,450,200) for a in (-20,0,20)])
    go("at a vine's foot: sloppy flick 60 px leaning 33, 0.25 s",q,lambda d:[up(60,a,250,40) for a in (-33,33)])
    go("at a vine's foot: quick flick 60 px in 0.09 s",q,lambda d:[up(60,a,90,40) for a in (-10,10)])
json.dump(R,open(out,'w'))
