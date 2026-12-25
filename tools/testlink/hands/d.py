"""d.py <port> <out> cmds: R>x L>x | HR HL HU (one hop running/up) | JR JL (hop at edge) QR QL (double at edge) | DR DL DU (double now) | F>x F<x (run, hop at x, hang, let go) | FU (hop up into flower, hang, let go) | HL... | W<ms> | P (picture) | S<n>x<ms> series"""
import urllib.request,re,sys,json,random,os,glob
from PIL import Image,ImageDraw
S='/tmp/hands/'; P,O=sys.argv[1:3]
def go(m): return urllib.request.urlopen('http://127.0.0.1:'+P,data=m.encode(),timeout=110).read().decode()
D="e.pieces.find(z=>z.kind=='dream')"
def js(x): return json.loads(json.loads(go(f'read JSON.stringify({x})').split(' = ',1)[1].split('\n')[0]))
def st(): return js(f"[Math.round(p.x),Math.round(p.y),{D}.world,{D}.hangs?{D}.hangs.i:-1,!!p.grounded,Math.round({D}.tapir.x),Math.round({D}.tapir.y),{D}.falls,+e.gameTime.toFixed(1),!!e.over]")
late=lambda: f"wait {random.randint(240,340)}; "
fl=lambda: f"down b .75 .8; move b 0 -70 30; wait {random.randint(70,170)}; up b"
def run(d): return f"down a {.25 if d>0 else .7} .8; move a {45*d} 0 50"
shots=[]
def pic():
    n=f"{TAG}{len(shots)}"; shots.append(n); return f"hold; shot {n}; live"
TAG=sys.argv[3]
go('live')
for c in sys.argv[4:]:
    d=1 if 'R' in c or '>' in c else -1; k=c[0]; r=''
    m=re.match(r'^([RL])[<>](-?\d+)$',c)
    if m: d=1 if m[1]=='R' else -1; r=go(late()+run(d)+f"; until 7000 (p.x-({m[2]}))*{d}>-(Math.abs(p.vx)*0.07); up a; wait 120")
    elif c in('HR','HL'): r=go(late()+run(d)+"; wait 40; "+fl()+"; wait 60; until 2000 p.grounded; up a; wait 120")
    elif c in('DR','DL'): r=go(late()+run(d)+"; wait 40; "+fl()+"; wait 110; "+fl()+f"; until 2500 p.grounded||{D}.hangs; up a; wait 120")
    elif c=='HU': r=go(late()+fl()+"; wait 60; until 2000 p.grounded; wait 120")
    elif c=='DU': r=go(late()+fl()+"; wait 130; "+fl()+f"; until 2500 p.grounded||{D}.hangs; wait 120")
    elif c in('JR','JL','QR','QL'):
        a=js(f"(q=>q?[q.x,q.x+q.width]:0)(e.platforms.filter(q=>!q.broken&&p.x>q.x-20&&p.x<q.x+q.width+20&&Math.abs(q.y-p.y)<14).sort((a,b)=>b.width-a.width)[0])") or [st()[0]]*2
        ex=a[1] if d>0 else a[0]
        r=go(late()+run(d)+f"; until 7000 (p.x-({ex}))*{d}>-34; "+fl()+("; wait 130; "+fl() if k=='Q' else '')+f"; wait 60; until 2500 p.grounded||{D}.hangs; up a; wait 120")
    elif c=='FU' or re.match(r'^F[<>]',c):
        if c=='FU': r=go(late()+fl()+f"; until 1500 {D}.hangs||(p.grounded&&p.vy>=0); wait 200")
        else: r=go(late()+run(d)+f"; until 7000 (p.x-({c[2:]}))*{d}>0; "+fl()+f"; until 1800 {D}.hangs||p.grounded; up a; wait 100")
        s=st(); print('  caught by',s[3],end=' ')
        r=go(f"wait 700; {pic()}; until 6000 !{D}.hangs; until 2500 p.grounded; wait 250")
    elif k=='W': r=go(f"wait {c[1:]}")
    elif c=='P': r=go(pic())
    elif k=='S': n,t=map(int,c[1:].split('x')); r=go('; '.join(f"wait {t}; {pic()}" for _ in range(n)))
    else: r=go(c)
    e=re.findall(r'(STOPPED.*|never .*)',r); print(c,st(),*e,flush=True)
go('hold')
if shots:
    W=int(os.environ.get('W','200')); col=int(os.environ.get('C','9')); im=[]
    for n in shots:
        f=sorted(glob.glob(f'{S}{O}/*-{n}.png'),key=os.path.getmtime)[-1]; i=Image.open(f).convert('RGB'); i=i.resize((W,int(i.height*W/i.width))); i=i.crop((0,0,W,int(i.height*(.85 if i.height>i.width else 1)))); ImageDraw.Draw(i).text((4,4),n,fill=(255,80,80)); im.append(i)
    o=Image.new('RGB',(W*min(col,len(im)),im[0].height*-(-len(im)//col)))
    for j,i in enumerate(im): o.paste(i,(j%col*W,j//col*im[0].height))
    o.save(S+O+'/v.jpg',quality=86)
