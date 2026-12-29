"""slip.py <port> <ms> <other thumb held right 0|1> [step]: one tap that slips, 8 directions: does he bite?"""
import urllib.request,sys,json,math
P,MS,HELD=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ST=int(sys.argv[4]) if len(sys.argv)>4 else 4
def go(m): return urllib.request.urlopen('http://127.0.0.1:'+P,data=m.encode(),timeout=100).read().decode()
H="e.pieces.find(z=>z.kind=='guardian').g.rounds[0].H"
go("until 9000 e.pieces.find(z=>z.kind=='guardian').g.part=='plays'"); out={}
names=['right','r-down','down','l-down','left','l-up','up','r-up']
for k,n in enumerate(names):
    a=k*math.pi/4; bad=[]
    for r in range(0,41,ST):
        dx,dy=round(r*math.cos(a)),round(r*math.sin(a)); go(f"read ({H}.it.depth.fill(0),{H}.it.since=0,{H}.it.bites=0,{H}.it.mood='still',{H}.it.t=0,p.x=590,p.vx=0,p.facing=1,1)")
        if HELD: go("down a .25 .8; move a 45 0 40; wait 60")
        go(f"down b .75 .8; move b {dx} {dy} {min(70,MS-30)}; wait {MS-min(70,MS-30)}; up b; wait 420"); 
        if HELD: go('up a; wait 40')
        q=go(f"read {H}.it.bites"); b=int(q.split(' = ')[1].split('\n')[0]); 
        if b!=1: bad.append(f"{r}:{b}")
        go('wait 200')
    out[n]=bad
print(f"{MS} ms, other thumb {'held' if HELD else 'off'}: not one bite at (px:bites)",{k:v for k,v in out.items() if v})
