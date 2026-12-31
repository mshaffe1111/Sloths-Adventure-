"""lone.py <port> <out.json> [field]: pushes on a level's own vines, real touches on its page. 3 vines, both sides, 2 phases = 12 strokes a row; at the foot 3 vines x 2 x 2."""
import sys,json,math
sys.path.insert(0,'/tmp/claude-0/s/193650173721/scratchpad/tl/r/script'); from t import ask; from rows import Z,sw,D,U
P,out=sys.argv[1:3]; R={}
def st(px,deg,ms,hold=10,i=1):
    a=math.radians(deg); return [D(i)]+sw(i,px*math.sin(a),-px*math.cos(a),ms)+[U(i,ms+hold)]
Q=ask(P,{'js':"return e.vines.filter(v=>v.vineType==='tree_climb'&&v.bottomY-v.topY>200).map(v=>{const q=e.platforms.find(q=>v.x>q.x+30&&v.x<q.x+q.width-30&&q.y-v.bottomY>-12&&q.y-v.bottomY<30);return [v.x,v.topY,v.bottomY,q?q.y:null]})"})[-1]
C="e.lives=3;e.lastReleasedVineId=null;e.vineCooldownTimer=0;"
def alive():
    for _ in range(12):
        if not ask(P,{"js":"e.lives=3;return !!e.down||!!e.isGameOver||e.inputGrace>0||e.irisOpen>0"})[-1]: return
        ask(P,{"w":600})
    print("STILL NOT PLAYING",flush=True)
FL={'ev':[[0,'down',2,0,0],[17,'move',2,0,-30],[34,'move',2,0,-64],[170,'up',2]],'after':250}
def hang(v): return [{'js':Z+C+f"p.x={v[0]};p.y={(v[1]+v[2])/2};p.grounded=false"},{'w':34},FL,{'w':300}]
def stand(v): return [{'js':Z+C+f"p.x={v[0]}+6;p.y={v[3]};p.grounded=true"},{'w':400}]
G=[v for v in Q if v[3] is not None]; use=[]
for v in [Q[i] for i in sorted({0,len(Q)//4,len(Q)//2,3*len(Q)//4,len(Q)-1})]:
    ask(P,*hang(v),{'w':2500}); ask(P,{'w':2500}); s=ask(P,*hang(v),{'st':1})[-1]; o=ask(P,{'ev':st(70,0,300),'after':300})[-1]
    if s['c'] and o[-1]['c'] and o[-1]['y']<s['y']-4 and len(use)<3: use.append(v)
print(len(Q),'climbs,',len(G),'with a foot on a floor; used',[(round(v[0]),round(v[1])) for v in use],flush=True)
ACC={}
def go(name,vs,how,ev,sides=(-1,1),foot=False):
    c,when=ACC.setdefault(name,({},[]))
    for v in vs:
        for d in sides:
            for ph in (1,9):
                alive()
                for _ in range(4):
                    s=ask(P,{'seed':ph*7+d},*how(v),{'st':1})[-1]
                    if s['g' if foot else 'c']: break
                else:
                    c['not there']=c.get('not there',0)+1
                    if c['not there']<3: print('   NOT THERE',round(v[0]),round(v[1]),'wants',round(v[0]),round((v[1]+v[2])/2),json.dumps(ask(P,{'js':"return [p.x|0,p.y|0,p.vx|0,p.vy|0,Object.keys(p).filter(k=>p[k]===true).join(),e.inputGrace,!!e.down,e.isGameOver,e.lives,e.pieces.filter(q=>q.holds?.()||q.holdsHim?.()||q.busy).map(q=>q.kind).join(),e.nearTreeVine&&e.nearTreeVine.x|0,e.lastReleasedVineId,e.vineCooldownTimer,e.input.state.up,e.boss?1:0,e.knocked]"})[-1]),flush=True)
                    for q in ({'w':34},{'w':34},{'w':100},{'w':300}):
                        if c['not there']<3: print('      then',json.dumps(ask(P,{'js':Z+C+f"p.x={v[0]};p.y={(v[1]+v[2])/2};p.grounded=false"},q,{'js':'return [p.x|0,p.y|0,p.vx|0,p.vy|0,p.climbing,p.grounded]'})[-1]),flush=True)
                    continue
                a,o=ask(P,{'phase':ph},{'st':1},{'ev':ev(d),'after':600})[-2:]; z=o[-1]; t=None
                if foot: w='takes the vine' if any(q['c'] for q in o) else 'hops' if any(q['vy']<-60 for q in o) else 'nothing'
                else:
                    i=next((i for i,q in enumerate(o) if not q['c']),None); t=None if i is None else o[i]['ms']; over=t and o[i]['y']<v[1]; w='climbs out over the top' if over else 'lets go' if t else 'next vine' if abs(z['x']-a['x'])>20 else 'climbs' if abs(z['y']-a['y'])>4 else 'stays'
                    if t: when.append(round(t))
                c[w]=c.get(w,0)+1
# (vine by vine from the bottom up: a level brings back to its flag whoever is found far below it, 6-8)
F=[v for v in use if v[3] is not None]+[v for v in G if v not in use]; F=F[:3]
for v in sorted({tuple(q) for q in use+F},key=lambda v:-v[2]):
    if list(v) in use:
        for n,e in (('calm push 60 px in 0.3 s, lifted',lambda d:st(60,90*d,300)),('calm push 60 px in 0.3 s, held 0.3 s',lambda d:st(60,90*d,300,300)),('short push 32 px in 0.2 s, lifted',lambda d:st(32,90*d,200)),('short push 32 px in 0.2 s, held 0.3 s',lambda d:st(32,90*d,200,300)),('full push 60 px in 0.1 s, lifted',lambda d:st(60,90*d,100)),('full push 60 px in 0.1 s, held 0.5 s',lambda d:st(60,90*d,100,500)),('flick up and over, 64 px leaning 45, 0.1 s',lambda d:st(64,45*d,100)),('a child climbs: 34 px leaning 35, 0.12 s',lambda d:st(34,35*d,120)),('climbs: 70 px leaning 12, 0.3 s',lambda d:st(70,12*d,300))): go(n,[list(v)],hang,e)
    if list(v) in F:
        for n,e in (("foot: slow swipe 70 px leaning 20, 0.45 s",lambda d:st(70,20*d,450,200)),("foot: sloppy flick 60 px leaning 33, 0.25 s",lambda d:st(60,33*d,250,40)),("foot: quick flick 60 px in 0.09 s",lambda d:st(60,10*d,90,40))): go(n,[list(v)],stand,e,foot=True)
for n,(c,w) in ACC.items(): R[n]=c; print(f'{n:50}',dict(sorted(c.items())),(f'after {min(w)}-{max(w)} ms' if w else ''),flush=True)
json.dump(R,open(out,'w'))
