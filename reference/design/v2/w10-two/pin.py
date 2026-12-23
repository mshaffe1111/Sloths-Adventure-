# a square net panel, hung by its top two corners. Pull one pin: it swings on the other. Where does a sloth holding it end up?
import math
g=2500. # physics.ts PHYS.gravDown
def swing(s,m,px,py,damp):  # pivot = top-right corner (0,0), y down; sloth mass m (panel=1) at panel point (px<=0,py>=0)
    I=2/3*s*s+m*(px*px+py*py); th=0.;w=0.;dt=1/240;t=0
    pts=[(-s/2,s/2,1.),(px,py,m)]
    best=0
    while True:
        # rotate by -th (towards +x): (x,y)->(x cos+ y sin, -x sin + y cos)
        c,n=math.cos(th),math.sin(th)
        tq=sum(mm*g*(-(x*c+y*n)) for x,y,mm in pts)  # falls while the weight is left of the pin
        w+=(tq/I-damp*w)*dt; th+=w*dt; t+=dt
        if w<0 or t>6 or th>=math.pi/2: break
    c,n=math.cos(th),math.sin(th)
    return t,math.degrees(th),px*c+py*n,-px*n+py*c
for s in (280,320,360):
  for damp in (0,.15):
    print('net',s,'damp',damp)
    for name,p in (('high, by the pulled pin',(-s,40)),('low, under the pulled pin',(-s,s-40)),('middle',(-s/2,s/2)),('low, under the pin that stays',(-20,s-40)),('high, by the pin that stays',(-20,40))):
        t,a,x,y=swing(s,.35,p[0],p[1],damp); print(f'  {name:32s} {t:4.2f} s  turned {a:3.0f} deg  from ({p[0]:.0f},{p[1]:.0f}) to ({x:.0f},{y:.0f}): {x-p[0]:.0f} across, {p[1]-y:+.0f} up')
