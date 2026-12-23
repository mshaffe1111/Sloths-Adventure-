"""rooms.json: the rooms in px for the stones' builder. x from the room's left wall, heights over the lowest floor (the bottom of the holes is under 0). `keeps`: every arrangement from which the room can still be done, cell by cell"""
import json
from lev import LEVEL
out=[]
for r in LEVEL:
    q=r.solve();floors=[];ys=sorted({y for _,y in r.wall})
    # the ground: the row most of whose cells are solid under the lowest open row
    g=max(y for y in ys if y<=1 and sum((x,y) in r.wall for x in range(8))>=5)
    for y in ys:
        x=0
        while x<8:
            if (x,y) in r.wall and not r.solid(x,y+1):
                a=x
                while x<8 and (x,y) in r.wall and not r.solid(x,y+1):x+=1
                floors.append(dict(x0=a*80,x1=x*80,top=(y-g)*80,**({'thick':40} if y>g else {})))
            else:x+=1
    if any((x,g) not in r.wall for x in range(8)) and g==0: floors+=[dict(x0=x*80,x1=x*80+80,top=-80) for x in range(8) if (x,g) not in r.wall]
    px=lambda k,x,y:dict(k='little' if k=='L' else 'big',mid=x*80+40,on=(y-1-g)*80)
    keeps=sorted([[*(f"{k}{x*80+40},{(y-1-g)*80}" for k,x,y in a)] for a in q['alive']])
    out.append(dict(name=r.name,wide=640,high=(r.h-1-g)*80,floors=floors,stones=[px(*s) for s in r.st],hollow=dict(mid=r.go[0]*80+40,on=(r.go[1]-1-g)*80),way=[[('little' if m[0]=='L' else 'big'),m[1]*80+40,(m[2]-1-g)*80,'right' if m[3]>0 else 'left'] for m in q['path']],keeps=keeps))
json.dump(out,open('rooms.json','w'),indent=None)
for o in out[:2]:print(json.dumps({k:v for k,v in o.items() if k!='keeps'}),len(o['keeps']),o['keeps'][:14])
print([ (o['name'],len(o['keeps'])) for o in out])
for o in out:print(o['name'],o['floors'],o['hollow'])
