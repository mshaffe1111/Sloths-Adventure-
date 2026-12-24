import urllib.request,re,sys
C=int(sys.argv[1]);pad=C in(5432,5434)
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
post('1','shots')
def lr(d):
  a,b=(('150,280','215,280') if pad else ('90,640','150,640'))
  if d<0:a,b=(('215,280','140,280') if pad else ('150,640','90,640'))
  return f'D1,{a} M1,{b},60'
J=lambda h:f'D2,792,347 W{h} U2' if pad else f'D2,300,700 M2,300,620,50 W{max(0,h-60)} U2'
def do(s):
  r=post(s);return [(int(a),int(b)) for a,b in re.findall(r'x(-?\d+) y(-?\d+)',r)]
post("(window.__play('6-7'),1)",'ev');do('W5500');q=do('W100');print(C,'start',q[-1])
log=[];t=0
for i in range(60):
  l=do(f'{lr(-1)} W350 U1 W30');t+=400;x,y=l[-1]
  if log and abs(log[-1][0]-x)<12: # stopped by something: hop it
    l=do(f'{lr(-1)} W60 {J(260)} W40 {J(260)} W500 U1 W200');t+=1200;x,y=l[-1]
  log.append((x,y))
  if y>1900 or x<2140:break
print(C,'left from the start:',log[::2],'last',log[-1])
