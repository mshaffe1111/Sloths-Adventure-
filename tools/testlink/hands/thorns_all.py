"""all.py <port> <name> <late ms> <every ms> <shots 0|1> [style] [easy] [from round]: S-1 whole, by touch, on the stepped clock. style: taps | sloppy (0.2 to 0.35 s, slips up to 40 px) | rests (the run thumb never comes off) | impatient"""
import urllib.request,sys,json,random,time
P,N,L,E,SH=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:6]); STY=sys.argv[6] if len(sys.argv)>6 else 'taps'; EASY='easy' in sys.argv; FROM=next((int(a[1:]) for a in sys.argv if a[0]=='r' and a[1:].isdigit()),0); random.seed(len(N)+L)
def go(m): return urllib.request.urlopen('http://127.0.0.1:'+P,data=m.encode(),timeout=100).read().decode()
G="e.pieces.find(z=>z.kind=='guardian').g"; H=G+".rounds[0].H"
def js(x): return json.loads(json.loads(go(f'read JSON.stringify({x})').split(' = ',1)[1].split('\n')[0]))
def st(): return js(f"[p.x,p.facing,{G}.i,{G}.part,{H}.it.mood,{H}.lash.mood,{H}.lash.two,{H}.lash.at,{H}.it.near(p.x,p.y,p.facing),!!{H}.carry,p.hp,{H}.t,{H}.lash.t,{H}.way.mood,{H}.way.struck,{H}.way.rootX,{H}.pulling,{H}.pawed]")
shots=set()
def shot(k,wait=0):
    if SH and k not in shots: shots.add(k); go((f'wait {wait}; ' if wait else '')+f'shot {k}')
def tap():
    if STY=='sloppy':
        ms=random.randint(200,350); a=random.random()*6.283; import math; r=random.randint(0,40); dx,dy=int(r*math.cos(a)),int(r*math.sin(a)); return f"down b .75 .8; move b {dx} {dy} 70; wait {ms-70}; up b"
    return "tap b .75 .8 45"
held=0
def run(d,until,ms=2500):
    """the run thumb goes that way till so; then off (or it rests)"""
    global held
    if held: go('up a'); held=0
    y=f"down a {'.25' if d>0 else '.7'} .8; move a {45*d} 0 40; until {ms} {until}"
    go(y+('; up a' if STY!='rests' else '')); held=STY=='rests'
def stand():
    global held
    if held: go('up a'); held=0
if EASY: go('click Menu; wait 100; click Easy; wait 300')
if FROM: go(f"click Menu; wait 100; click Round {['one','two','three'][FROM]}; wait 300")
seen=None; key2=None; t0=None; lives=0; hp0=5; lost=0; last=None
for k in range(1500):
    x,f,i,part,m,lm,two,at,near,carry,hp,t,lt,wm,ws,rx,pulling,pawed=st()
    if hp<hp0: lost+=hp0-hp
    hp0=hp
    if part=='over': break
    if part=='seam': stand(); shot(f'r{i+1}seam',500); go('wait 200'); (m=='grows' or i==1) and shot(f'r{i+1}shut',150); continue
    if part=='end': stand(); [shot(n,w) for n,w in (('e1',150),('e2',1500),('e3',900),('e4',900),('e5',1700))]; go('wait 400'); continue
    if part!='plays' or carry: go('wait 80'); continue
    if i==1:
        if wm in('red','out'):
            if seen!=(i,'red'): seen=(i,'red'); shot('r2red',500); go(f'wait {L}')
            if x>474: run(-1,'p.x<462')
            else: stand(); go('wait 40')
            shot('r2arm') if wm=='out' else None
            continue
        seen=None
        if wm in('back','open') and not ws:
            if key2!=t//6: key2=t//6; go(f'wait {L}')
            shot('r2open')
            if rx-x>62: run(1,f"{H}.way.rootX-p.x<60||{H}.way.mood=='shuts'",1500); shot('r2in')
            else: stand(); go(tap()+f"; until {max(20,E-60)} {H}.way.mood=='shuts'"); shot('r2root')
            continue
        if wm!='still': stand(); shot('r2shuts',150); go('wait 60'); continue
        if x<550: run(1,f"p.x>560||{H}.way.mood=='red'"); continue
        stand() if STY!='rests' else None
        go(tap()+f"; until {max(20,E-60)} {H}.way.mood=='red'"); shot('r2nib'); continue
    if lm=='paw':
        stand(); shot('paw',1100); shot('paw2',1400)
        if pulling: shot('pull'); go('wait 150'); continue
        go('wait 300'); go(tap()+'; wait 700'); shot('pull'); continue
    if i<2:
        red=m in('red','out')
        if red:
            if seen!=(i,'red'): seen=(i,'red'); go(f'wait {L}')
            if x>474: run(-1,'p.x<462')
            else: stand(); go('wait 60')
            shot(f'r{i+1}arm') if m=='out' else None
            continue
        seen=None
        if not near: run(1,f"{H}.it.near(p.x,p.y,p.facing)||{H}.it.mood=='red'"); continue
        stand() if STY!='rests' else None
        go(tap()+f"; until {max(20,E-60)} {H}.it.mood=='red'"); continue
    danger=lm in('red','out') or two=='light'
    if lm=='last':
        shot('r3last')
        if x>js(H+'.lash.row.from')+62: run(-1,f"p.x<{H}.lash.row.from+56")
        else: stand(); go(tap()+f'; wait {max(20,E-60)}')
        continue
    if danger:
        key=(js(H+'.lash.n'),lm if two!='light' else 'two')
        if lm=='red' and lt<0.45: shot('r3light'); 
        if seen!=key: seen=key; go(f'wait {L}')
        lt=js(H+'.lash.t')
        if lm=='red' and lt<0.5: go('wait 60'); continue
        shot('r3arm'); two=='light' and shot('r3two')
        if x<at+30: run(1,f'p.x>{at}+46')
        elif x>at+95: run(-1,f'p.x<{at}+70')
        else: stand(); go('wait 60')
        lm=='out' and shot('r3out')
        continue
    if lm=='stuck':
        shot('r3stuck')
        if x>at+72: run(-1,f"p.x<{at}+66")
        elif f>0: run(-1,"p.facing<0",400)
        else: go(tap()+f"; until {max(20,E-60)} {H}.lash.two=='light'||{H}.lash.mood!='stuck'"); shot('r3bite')
        continue
    stand(); go('wait 80')
c=js(G+'.count'); print(P,N,STY,'Easy' if EASY else 'Normal','part',part,f"{t:.0f} s in his room | "+' | '.join(f"{q['t']:.0f} s, struck {q['misses']}, hearts {q['hearts']}, lives {q['lives']}" for q in c),'| no bite',js(H+".log.filter(q=>q.what.startsWith('thorns: no')).length"))
