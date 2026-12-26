"""handh.py <port> <out> <late ms> <every ms> <flees 0/1/2> <secs>: plays the hedge by touch, live: walks up, bites, and as the eyes go red (after <late>) runs for the roots. 0: never flees, 2: flees from the second arm on"""
import urllib.request,sys,json,time,random
P,O,L,E,F,SECS=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:7])
def go(m): return urllib.request.urlopen('http://127.0.0.1:'+P,data=m.encode(),timeout=60).read().decode()
H="e.pieces.find(z=>z.kind=='thornHedge')"
def js(x): return json.loads(json.loads(go(f'read JSON.stringify({x})').split(' = ',1)[1].split('\n')[0]))
def st(): return js(f"[p.x,{H}.it.mood,{H}.it.arms,{H}.near,{H}.it.through,p.hp,+e.gameTime.toFixed(2),{H}.it.rest]")
go('live; wait 600'); t0=time.time(); red=None; fled=-1
while time.time()-t0<SECS:
    x,m,arms,near,through,hp,t,rest=st()
    if through: break
    if m in('red','out') and F and not (F==2 and arms==0 and m=='red'):
        if fled!=arms or x>480:
            if fled!=arms and m=='red': go(f'wait {L}')
            fled=arms; go('down a .7 .8; move a -45 0 40; until 2500 p.x<470; up a')
        else: go('wait 60')
        continue
    if not near: go(f"down a .25 .8; move a 45 0 40; until 2500 {H}.near||{H}.it.mood=='red'; up a"); continue
    go(f'tap b .75 .8 45; wait {max(20,E-60)}')
go('up a; up b')
x,m,arms,near,through,hp,t,rest=st(); print(P,'late',L,'every',E,'flees',F,'| through',through,'arms',arms,'hp',hp,'t',t); print(' '.join(f"{q['t']}:{q['what']}" for q in js(H+'.log')))
