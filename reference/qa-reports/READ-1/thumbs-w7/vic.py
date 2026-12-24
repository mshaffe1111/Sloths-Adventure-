import urllib.request,re,sys,json
C=int(sys.argv[1])
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
st=lambda r:(re.findall(r'\[(.*?)\]',r) or ['?'])[-1] or '-'
def btn(rx):
  r=json.loads(post("(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width>0).find(b=>/"+rx+"/i.test((b.ariaLabel||'')+' '+b.innerText));if(!b)return null;const r=b.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2),b.innerText]})()",'ev'));return r
tot=bad=0
for k in range(6):
  post("(window.__play('1-9'),1)",'ev');post('W5500')
  post('(window.__engine().reachExit(true),1)','ev');post('W9000')
  txt=post("document.body.innerText.replace(/\\s+/g,' ').slice(0,150)",'ev')
  last=[0,0,'none']
  for _ in range(14):
    if post("!!(window.__engine()&&window.__engine().boss)",'ev')=='true':break
    b=btn('next|continue|skip|^ *ok|play')
    if not b:break
    post(f'D9,{b[0]},{b[1]} W60 U9 W900');last=b;
  gap=(0,300,1000,2500,4000,6000)[k]
  s=post("window.__engine()&&window.__engine().currentStage?window.__engine().currentStage.spawnX:null",'ev')
  r=post(f'W{gap+1} D1,200,238 W46 M1,58,238,200 W120');a=st(r);r2=st(post('W4000'));l=st(post('U1 W300 D1,200,238 M1,300,238,200 W120'));u=st(post('U1 W300'))
  boss=post("!!(window.__engine()&&window.__engine().boss)",'ev')
  print(C,'gap',gap,'| end screen:',txt[:60],'| pressed',last[2][:20],'| push left',a,'4 s on',r2,'| again right',l,'| lifted',u,'| boss',boss,flush=True)
