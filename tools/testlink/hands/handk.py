"""handk.py <port> <name> <late ms> <every ms> <flees 0|1|2> <high 0|1>: the hedge by touch on the stepped clock: every time is the game's own. flees 0 never, 1 always, 2 from the second arm on; high: hops and bites up there"""
import urllib.request,sys,json
P,N,L,E,F,HI=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:7])
def go(m): return urllib.request.urlopen('http://127.0.0.1:'+P,data=m.encode(),timeout=60).read().decode()
H="e.pieces.find(z=>z.kind=='thornHedge')"
def js(x): return json.loads(json.loads(go(f'read JSON.stringify({x})').split(' = ',1)[1].split('\n')[0]))
def st(): return js(f"[p.x,{H}.it.mood,{H}.it.arms,{H}.near,{H}.it.through,p.hp]")
hp0=st()[5]; fled=-1; W=0
for step in range(140):
    x,m,arms,near,through,hp=st()
    if through or hp<=0: break
    if m=='red' and F and fled!=arms and not(F==2 and arms==0):
        fled=arms; go(f"wait {L}; down a .7 .8; move a -45 0 40; until 2500 p.x<470; up a; until 3000 {H}.it.mood=='back'||{H}.it.mood=='still'"); continue
    if not near: go(f"down a .25 .8; move a 45 0 40; until 1500 {H}.near; up a; wait 100"); continue
    # a bite, then a wait that ends as soon as the eyes go red
    was=m; go(f"tap b .75 .8 45; until {max(20,E-60)} {H}.it.mood=='red'&&'{was}'!='red'")
x,m,arms,near,through,hp=st(); lg=js(H+'.log'); b=[q['t'] for q in lg if q['what'].startswith('bite')]
print(f"{P} {N}: through={through} arms={arms} hearts {hp0}->{hp} first bite to through {lg[-1]['t']-b[0]:.1f} s, bites {len(b)}, struck {[q['what'][8:]+'@'+str(q['t']) for q in lg if q['what'].startswith('struck')]}")
