import urllib.request,sys,json,time
P=sys.argv[1]
def go(m): return urllib.request.urlopen('http://127.0.0.1:'+P,data=m.encode(),timeout=60).read().decode()
D="e.pieces.find(z=>z.kind=='dream')"
def st(): return json.loads(json.loads(go(f"read JSON.stringify([Math.round(p.x),Math.round(p.y),{D}.world,!!p.grounded,+e.gameTime.toFixed(1),(q=>q?q.x:-1)(e.platforms.find(q=>q.id===e.pieces.length&&0))])").split(' = ',1)[1].split('\n')[0]))
B=[[x+4885,y,w] for x,y,w in [[6345,1400,1500],[7192,1291,190],[7113,1214,170],[7010,1138,170],[6908,1061,170],[6825,984,170],[6773,907,170],[6805,830,170],[6895,754,170],[6990,664,160],[7202,574,170]]]
HU="down b .75 .8; move b 0 -70 30; wait 130; up b"
go('live'); n=0; t0=time.time()
while time.time()-t0<54:
    s=st(); x,y,w=s[:3]
    if w!='hill': break
    i=max([k for k,b in enumerate(B) if abs(y-b[1])<34 and b[0]-20<x<b[0]+b[2]+20],default=0)
    if i==10: print('lid',s); break
    a,b=B[i],B[i+1]; lo,hi=max(a[0],b[0])+22,min(a[0]+a[2],b[0]+b[2])-22; n+=1
    if lo<hi:
        t=(lo+hi)/2
        if abs(x-t)>25:
            d=1 if t>x else -1; go(f"wait 250; down a {.25 if d>0 else .7} .8; move a {45*d} 0 50; until 2500 (p.x-({t}))*{d}>-Math.abs(p.vx)*0.09; up a; wait 200")
        go(f"wait 260; {HU}; wait 60; "+(f"wait 150; {HU}; " if b[1]<a[1]-95 else '')+"until 2000 p.grounded; wait 120")
    else:
        go(f"wait 260; down a .25 .8; move a 45 0 50; until 2500 p.x>{a[0]+a[2]-40}; {HU}; wait 140; {HU}; until 2500 p.grounded; up a; wait 120")
    print(i,'->',st()[:2],end=' ',flush=True)
print('\nhops',n,st())
