"""pol.py <port> <out> <secs> <stop x> [pics]: plays 8-2 "Night Blooms" by touch, one rule per ledge"""
import urllib.request,re,sys,json,random,time
P,O=sys.argv[1:3]; SECS=float(sys.argv[3]); STOP=float(sys.argv[4]); PIC='pics' in sys.argv; HELD='held' in sys.argv
def go(m):
    if HELD: m=m.replace('live; ','').replace('live','hold')
    return urllib.request.urlopen('http://127.0.0.1:'+P,data=m.encode(),timeout=110).read().decode()
D="e.pieces.find(z=>z.kind=='dream')"
def js(x): return json.loads(json.loads(go(f'read JSON.stringify({x})').split(' = ',1)[1].split('\n')[0]))
def st(): return js(f"[Math.round(p.x),Math.round(p.y),{D}.world,{D}.hangs?{D}.hangs.i:-1,!!p.grounded,Math.round({D}.tapir.x),{D}.falls,+e.gameTime.toFixed(1)]")
late=lambda: f"wait {random.randint(240,340)}; "
fl=lambda: f"down b .75 .8; move b 0 -70 30; wait {random.randint(70,170)}; up b"
def run(d): return f"down a {.25 if d>0 else .7} .8; move a {45*d} 0 50"
H=f"{D}.hangs"
def do(c):
    d=1 if ('R' in c or '>' in c) else -1; k=c[0]
    m=re.match(r'^([RL])[<>](-?\d+)$',c)
    if m: return go(late()+run(1 if m[1]=='R' else -1)+f"; until 5000 (p.x-({m[2]}))*{1 if m[1]=='R' else -1}>-(Math.abs(p.vx)*0.07); up a; wait 120")
    if c in('HR','HL'): return go(late()+run(d)+"; wait 40; "+fl()+f"; wait 60; until 2000 p.grounded||{H}; up a; wait 120")
    if c in('DR','DL'): return go(late()+run(d)+"; wait 40; "+fl()+"; wait 110; "+fl()+f"; until 2500 p.grounded||{H}; up a; wait 120")
    if c=='HU': return go(late()+fl()+f"; wait 60; until 2000 p.grounded||{H}; wait 120")
    if c=='DU': return go(late()+fl()+"; wait 130; "+fl()+f"; until 2500 p.grounded||{H}; wait 120")
    m=re.match(r'^([JQ])([RL])$',c)
    if m:
        d=1 if m[2]=='R' else -1; ex=(EDGE[1] if d>0 else EDGE[0])
        return go(late()+run(d)+f"; until 5000 (p.x-({ex}))*{d}>-34; "+fl()+("; wait 130; "+fl() if m[1]=='Q' else '')+f"; wait 60; until 2500 p.grounded||{H}; up a; wait 120")
    m=re.match(r'^F([<>])(\d+)(D?)$',c)
    if m:
        d=1 if m[1]=='>' else -1
        return go(late()+run(d)+f"; until 5000 (p.x-({m[2]}))*{d}>0; "+fl()+("; wait 130; "+fl() if m[3] else '')+f"; until 1800 {H}||p.grounded; up a; wait 100")
    if k=='W': return go(f"wait {c[1:]}")
    return go(c)
near=lambda x: lambda s: ([f"R>{x-8}"] if s[0]<x-22 else [f"L<{x+8}"] if s[0]>x+22 else [])
exec(open('/tmp/hands/rules.py').read())
go('live'); t0=time.time(); n=0; last=None; same=0; seen=[]
while time.time()-t0<SECS:
    s=st(); x,y,w,h,g=s[:5]
    if x>STOP and h<0 and g and w=="awake": break
    if h>=0: go(f"wait 900; until 6000 !{H}; until 2500 p.grounded; wait 200"); print('  flower',h,'->',st()[:3],end='',flush=True); continue
    if not g: go('wait 150'); continue
    r=None
    for (ww,x0,yy,wd),f in RULES:
        if ww[0]==w[0] and abs(y-yy)<14 and x0-22<=x<=x0+wd+22: r=(x0,yy,wd,f); break
    if r is None and w=='awake' and abs(x-s[5])<106: r=(s[5]-88,y,176,TAP)
    if r is None: print('\nNO RULE',s); break
    EDGE=(r[0],r[0]+r[2]); c=r[3](s) if callable(r[3]) else r[3]
    key=(w,r[0],r[1]); seen.append(key); same=seen[-14:].count(key)
    if same>7: print('\nSTUCK',s,c); break
    print(f"\n{s[7]} {w[0]} {x},{y} tap {s[5]} {c}",end='',flush=True)
    for q in c:
        a=do(q)
        for l in a.split('\n'):
            if 'STOPPED' in l: print(' !',l.strip()[:80],end='')
        if js(f"!!{H}") : break
    if PIC: go(f'hold; shot z{n:03d}; live'); n+=1
go('hold'); print('\nend',st())
