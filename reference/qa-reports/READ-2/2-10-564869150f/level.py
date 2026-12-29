# a hand that sees which way he leans and walks the other way; reaction one 100 ms step
from croc import *
import math
secs=float(sys.argv[3]); r=do('w50'); t0=r['t']; hp=r['hp']; ang=0; cur='h0'; L=lamps(r); lean=[]
def head(r):
    # height of the crown's eye white near his head, against the water line: how he lies, as eyes see it
    im=Image.open(f'J/{RUN}/now{r["n"]:03d}.jpg').convert('RGB').resize((390,844)); pts=[]
    for y in range(400,640,2):
        for x in range(150,390,2):
            a,b,c=im.getpixel((x,y))
            if a>248 and b>248 and c>248: pts.append((x,y))
    return pts
while r['t']-t0<secs:
    s=r['x']-1120
    if abs(s)>25: ang=math.degrees(math.atan((r["y"]-1160)/s))
    want='h0' if abs(ang)<3 else ('hr' if ang<0 else 'hl')
    prev=ang; r=do(('' if want==cur else want+' ')+'w100'); cur=want; lean.append(abs(ang)<6.5)
    l=lamps(r)
    if l!=L or r['hp']!=hp: print(r['t'],'lamps',l,'hp',r['hp']); L=l; hp=r['hp']
print('end',r['t'],r['x'],r['y'],round(ang,1),'level share',round(sum(lean)/len(lean),2))
