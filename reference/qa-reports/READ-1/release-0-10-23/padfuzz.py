import urllib.request,random,re,sys
C,mode,N,seed=int(sys.argv[1]),sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);random.seed(seed)
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
LV,PX,PY=(sys.argv[5:8] if len(sys.argv)>5 else ('1-1','330','1310'))
if LV!='1-1':post("(window.__play('"+LV+"'),1)",'ev');post('W9000')
RESET='(()=>{const e=window.__engine(),q=e.player;q.x='+PX+';q.y='+PY+';e.lives=9;q.vx=0;q.vy=0;q.hp=q.maxHp;return 1})()'
B={'J':(792,347),'P':(713,312),'K':(777,268)}
bad=[];cnt={'push':0,'jump':0,'stuck':0}
try:
 for c in range(N):
   post(RESET,'ev');post('W60');h=[];pad=None;btn=None;ops=[]
   for k in range(random.randint(4,9)):
     w=random.choice([30,120,350,700]);
     a=random.choice(['pad','pad','btn','btn'])
     if a=='pad':
       if pad is None:
         pad=[random.randint(150,220),random.randint(220,330)];o=f'W{w} D1,{pad[0]},{pad[1]}';h.append(f'({w}) pad down');post(o);dirn=0
       else:
         b=random.choice(['push','push','up'])
         if b=='up':post(f'W{w} U1');h.append(f'({w}) pad up');pad=None
         else:
           d=random.choice([-1,1]);pad[0]=(300+random.randint(0,60)) if d>0 else (50+random.randint(0,40));r=post(f'W{w} M1,{pad[0]},{pad[1]},200 W120');h.append(f'({w}) push '+('right' if d>0 else 'left'));cnt['push']+=1
           st=re.findall(r'\[(.*?)\]',r)[-1]
           if ('R' if d>0 else 'L') not in st or ('L' if d>0 else 'R') in st:bad.append(('push',' > '.join(h),st,pad,r.strip()))
     else:
       if btn is None:
         q=random.choice('JJPK');x,y=B[q];x+=random.randint(-12,12);y+=random.randint(-12,12);r=post(f'W{w} D2,{x},{y} W34');btn=q;h.append(f'({w}) {q} down')
         if q=='J':
           cnt['jump']+=1
           if 'J' not in re.findall(r'\[(.*?)\]',r)[-1]:bad.append(('jump',' > '.join(h),r[-60:]))
       else:post(f'W{w} U2');h.append(f'({w}) {btn} up');btn=None
   for o in random.sample([x for x in (['U1'] if pad else [])+(['U2'] if btn else [])],(pad is not None)+(btn is not None)):post(o)
   r=post('W450');st=re.findall(r'\[(.*?)\]',r)[-1];cnt['stuck']+=1
   if st:bad.append(('stuck',' > '.join(h),st))
   post('W700')
except IndexError:print('ended after',c,'cases (boss beaten)')
print(cnt,'bad',len(bad))
for b in bad[:14]:print('  ',b)
