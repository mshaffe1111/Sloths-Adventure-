import subprocess,re,json,sys
PORT={'u':5481,'s':5482}
class H:
  def __init__(s,k): s.k=k;s.p=PORT[k];s.W,s.Ht=(390,844) if k=='u' else (844,390);s.held=0;s.log=[]
  def raw(s,ops):
    o=subprocess.run(['curl','-s','-m','110','-d',ops,f'http://127.0.0.1:{s.p}'],capture_output=True,text=True).stdout
    m=re.findall(r'x(-?\d+) y(-?\d+) v(-?\d+)/(-?\d+) \[(\w*)\](\w*)( air)?( climb)?',o)
    if 'ERR' in o: print(o[:200])
    s.T=float(re.match(r'T([\d.]+)',o).group(1)); 
    if m: a=m[-1]; s.x,s.y,s.vx,s.vy=map(int,a[:4]); s.air=bool(a[6]); s.an=a[5]
    return s
  def ev(s,js): return json.loads(subprocess.run(['curl','-s','-m','60','-d',js,f'http://127.0.0.1:{s.p}/ev'],capture_output=True,text=True).stdout or 'null')
  def walk(s,d):
    X,Y=int(s.W*.25),int(s.Ht*.7)
    if s.held==d: return s
    if s.held: s.raw('U1')
    s.held=d
    if d: s.raw(f'D1,{X},{Y} M1,{X+60*d},{Y},60')
    return s
  def jump(s,hold=0):
    X,Y=int(s.W*.78),int(s.Ht*.7); s.raw(f'D2,{X},{Y} M2,{X},{Y-80},60'+(f' W{hold}' if hold else '')+' U2'); return s
  def w(s,ms): return s.raw(f'W{ms}')
