"""hill6.py <port> <out> held|live [stop]: climbs the sleeping sloth; stops on the last step before the eyelid with 'stop'"""
import urllib.request,sys,json,random
P,O,M=sys.argv[1:4]; STOP='stop' in sys.argv
def go(m):
    if M=='held': m=m.replace('live; ','').replace('live','hold')
    return urllib.request.urlopen('http://127.0.0.1:'+P,data=m.encode(),timeout=90).read().decode()
D="e.pieces.find(z=>z.kind=='dream')"
def st(): return json.loads(json.loads(go(f"read JSON.stringify([Math.round(p.x),Math.round(p.y),{D}.world,!!p.grounded,+e.gameTime.toFixed(1),{D}.falls])").split(' = ',1)[1].split('\n')[0]))
B=[[14432,1400,2100],[15539,1324,190],[15418,1248,230],[15262,1172,260],[15105,1096,240],[14974,1019,220],[14808,943,236],[15085,867,210],[15308,790,176],[15514,709,170]]
FL="down b .75 .8; move b 0 -70 30; wait 110; up b"
go(M); n=0
while n<30:
    x,y,w,g,t,f=st()
    if w!='hill': break
    i=max([k for k,b in enumerate(B) if abs(y-b[1])<30 and b[0]-22<=x<=b[0]+b[2]+22],default=-1)
    print(t,(x,y),i,end=' | ',flush=True)
    if i==9 or (STOP and i==8): break
    if i<0: print('off'); break
    a,b=B[i],B[i+1]; lo,hi=max(a[0],b[0])+15,min(a[0]+a[2],b[0]+b[2])-15; n+=1
    if hi-lo>20:
        c=(lo+hi)/2
        if abs(x-c)>18:
            d=1 if c>x else -1; go(f"wait {random.randint(200,340)}; down a {.25 if d>0 else .7} .8; move a {45*d} 0 50; until 4000 (p.x-({c}))*{d}>-Math.abs(p.vx)*0.07; up a; wait 200")
        go(f"wait {random.randint(200,340)}; {FL}; wait 60; until 2000 p.grounded; wait 120; shot k{n:02d}")
    else:
        go(f"wait {random.randint(200,340)}; down a .25 .8; move a 45 0 50; until 2500 p.x>{a[0]+a[2]-34}; {FL}; wait 60; until 2500 p.grounded; up a; wait 120; shot k{n:02d}")
go('hold'); print('\nhops',n,st())
