"""fly2.py <live|held> <off> <on> <late ms> <secs> [from wave]: off = px past the crown's end he shuts, on = px before the valley's bottom he opens; late = everything that much later"""
import urllib.request,re,sys,time,json
def go(m): return urllib.request.urlopen('http://127.0.0.1:'+PORT+'',data=m.encode(),timeout=60).read().decode()
PORT=sys.argv.pop(1)
mode,off,on,late,secs=sys.argv[1],*map(int,sys.argv[2:6])
Z='e.pieces.find(z=>z.crests)'
def rd(x):
    a=go('read JSON.stringify('+x+')'); return json.loads(json.loads(a.split(' = ',1)[1].split('\n')[0]))
C=rd(f'{Z}.crests.map(c=>[c.x,c.y,(c.flat||[48,48])[0],(c.flat||[48,48])[1],c.land?1:0])')
W=rd('e.currentStage.swoop.waves.map(w=>[w.deep,w.nest?1:0])')
S=lambda: rd(f'[{Z}.f.x,{Z}.f.y,{Z}.f.mode,{Z}.crest,{Z}.lost,{Z}.done,!!{Z}.back,{Z}.way?1:0,{Z}.slide?1:0]')
B=f'({Z}.back||{Z}.done)'
E=[]
held=False; t0=time.time(); go('live') if mode=='live' else 0; log=[]; last=None; tries={}
g0=float(go('read 1').split(' s')[0])
while time.time()-t0<secs:
    x,y,m,k,lost,done,back,way,sl=S()
    if done: break
    if not E or E[-1][1:]!=[k,lost]: E.append([round(time.time()-t0,1),k,lost])
    if back: 
        if held: go('up b'); held=False
        go('wait 120'); continue
    if k>=len(C)-1: go('wait 100'); continue
    if m=='perch':
        while k<len(C)-2 and x>C[k+1][0]-C[k+1][2]-6: k+=1
        go(f'down b .75 .78; until 1500 {Z}.f.mode!="perch"' if not held else f'until 1500 {Z}.f.mode!="perch"'); held=True
    tries[k]=tries.get(k,0)+1
    cx,cy,a,b,_=C[k]; nx,ny,na,nb,land=C[k+1]; e=cx+b; s=nx-na; v=(e+s)/2
    if not held: go('down b .75 .78'); held=True
    import random; w=f'; wait {random.randint(late-80,late+80)}'
    for _ in range(6):
        go(f'until 4000 {Z}.f.x>{e+off}||{B}||{Z}.f.mode=="perch"'); q=S()
        if q[2]!='perch' or q[6] or q[5] or q[3]!=k: break
        go(f'up b; wait {random.randint(250,500)}; down b .75 .78; until 1500 {Z}.f.mode!="perch"')
    if S()[3]!=k: go('up b'); held=False; continue
    go(f'read 1{w}; up b'); held=False
    fl=max(cy,ny)+W[k][0]; go(f'until 2500 {Z}.f.y>{fl-(on+110 if W[k][1] else on)}||{B}{w}; down b .75 .78'); held=True
    r=f'until 5000 {Z}.f.x>{nx+nb-5}||{Z}.f.mode=="perch"||{B}'
    if land: go(f'until 4000 {Z}.f.mode=="glide"&&{Z}.f.x>{nx-na+20}||{B}')
    if land: go(f'until 4000 {Z}.f.mode=="perch"||{B}||{Z}.f.x>{nx+nb}')
    else: go(f'until 3000 {Z}.f.x>{s+20}||{B}')
    st=S(); 
    if st[2]=='perch' and held: go('up b'); held=False
if held: go('up b')
go('hold') if mode=='live' else 0
g1=float(go('read 1').split(' s')[0]); st=S(); print('crest',st[3],'of',len(C)-1,'lost',st[4],'done',st[5],f'{g1-g0:.0f} s game','tries by wave',tries)
print('t,crest,lost',E); print(go('hold; shot end')[-60:]) if mode=='live' else 0
