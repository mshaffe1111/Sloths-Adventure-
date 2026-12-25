import urllib.request,re,sys,json
P=sys.argv[1]
def go(m): return urllib.request.urlopen('http://127.0.0.1:'+P,data=m.encode(),timeout=60).read().decode()
Z='e.pieces.find(z=>z.crests)'; F=Z+'.f'
def st(): return json.loads(json.loads(go(f"read JSON.stringify([Math.round({F}.x),Math.round({F}.y),{F}.mode,{Z}.crest,{Z}.lost])").split(' = ',1)[1].split('\n')[0]))
C=json.loads(json.loads(go(f"read JSON.stringify([{Z}.crests.map(c=>[c.x,c.y,(c.flat||[48])[0],(c.flat||[0,48])[1]]),e.currentStage.swoop.waves.map(w=>w.deep)])").split(' = ',1)[1].split('\n')[0]))
for a in sys.argv[2:]:
    k,off,on=a.split('/'); k=int(k); c,n=C[0][k],C[0][k+1]; edge=c[0]+c[3]; fl=max(c[1],n[1])+C[1][k]
    go(f"read ({Z}.crest={k},{Z}.back=null,{Z}.lost=0,{F}.x={edge-52},{F}.y={c[1]},{F}.vx=0,{F}.vy=0,{F}.mode='perch',{F}.rested=true,{F}.stale=false,p.x={edge-52},p.y={c[1]},0); live; wait 700; down b .75 .78")
    if off=='hold': r=go(f"until 12000 {Z}.crest>{k}&&{F}.mode=='perch'||{Z}.lost>0||{F}.x>{n[0]+n[3]}; read 1")
    else: r=go(f"until 9000 {F}.x>{edge+int(off)}; wait 60; up b; until 4000 {F}.y>{fl-int(on)}||{Z}.back||{Z}.lost>0||{F}.mode=='perch'; wait 60; down b .75 .78; until 6000 {Z}.lost>0||{F}.x>{n[0]-n[2]+25}; read 1")
    print(a,st(),*re.findall('never.*',r),flush=True); go('up b; wait 2600')
go('hold')
