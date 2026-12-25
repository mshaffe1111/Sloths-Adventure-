import { TouchRig, stroke } from './touchRig.ts';
import fs from 'node:fs';
const ONLY=(process.env.ONLY??'').split(',').filter(Boolean).map(Number);const N=Number(process.argv[2]??300),out=process.argv[3];
let s=5;const seed=(n:number)=>{s=n*7919+13;};const rnd=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};const U=(a:number,b:number)=>a+rnd()*(b-a);
const res:Record<string,string[]>={};
for(const how of ['falling past the vine, flick','stands at the vine, flick','runs at the vine, same thumb flicks'].filter(h=>!process.env.HOW||h.startsWith(process.env.HOW)))for(const half of (process.env.HALF??'right,left').split(',')){const key=how+' | '+half+' half';res[key]=[];
 for(const i of ONLY.length?ONLY:[...Array(N).keys()]){seed(i*3+(half==='left'?1:0));
  const W=rnd()<.5?390:844,R=new TouchRig('1-5',1,W),e=R.r.e as any,vs=R.r.vines.filter(v=>[6140,6340].includes(Math.round(v.x))),v=vs[i%vs.length],p=R.p as any;
  const d=rnd()<.5?-1:1,x0=half==='right'?W*U(.62,.88):W*U(.14,.36),y0=U(600,680)*(W===390?1:.42);
  R.r.stand(v.x,584);R.clear();R.run(U(100,2600));// the vine sways on
  const floor=p.y;let t=0;const pts:Array<[number,number,number]>=[];
  if(how.startsWith('falling')){p.x=v.x;p.y=v.topY+(v.bottomY-v.topY)*.6;p.vx=0;p.vy=0;p.grounded=false;}
  else if(how.startsWith('runs')){const from=d;p.x=v.x-from*150;R.run(60);R.clear();pts.push([0,x0,y0],[90,x0+from*45,y0]);t=90+U(230,330);pts.push([t,x0+from*45,y0]);}
  else {p.x=v.x+U(-14,14);R.run(60);R.clear();}
  const base=pts.at(-1)??[0,x0,y0] as [number,number,number];if(!pts.length)pts.push(base);
  const up=U(55,95),ms=U(50,150),b=U(-15,15),stay=U(250,900);pts.push([t+ms,base[1]+b,base[2]-up],[t+ms+stay,base[1]+b,base[2]-up]);
  R.push(stroke(1,pts,false,rnd()<.3?16:8));const wait=U(120,420),gap=U(80,300);let got=0,q0=R.now;
  while(R.now-q0<t+ms+900&&!got){R.run(34);if(p.climbing||p.isVineSwinging)got=R.now;}
  const lat=got?got-q0-t:0;if(got)R.run(wait);const keeps=!!(p.climbing||p.isVineSwinging),L=pts.at(-1)!;R.push([{t:0,k:'u',id:1,x:L[1],y:L[2]}]);
  R.run(gap);const on2=!!(p.climbing||p.isVineSwinging),x1=p.x;
  const lx=half==='right'?W*U(.62,.88):W*U(.14,.36);R.push(stroke(2,[[0,lx,y0],[U(10,50),lx,y0],[60+U(60,140),lx+d*U(40,70),y0-U(45,80)]],true,8));
  R.run(700);const off=!(p.climbing||p.isVineSwinging),dx=(p.x-x1)*d;
  res[key].push(!got?'never takes hold':!keeps?'loses hold, thumb still':!on2?'loses hold as it lifts':off&&dx>50?'leaps that way':off&&dx<-50?'WRONG WAY':off?'comes off, straight down':'stays on it');}}
fs.writeFileSync(out,JSON.stringify(res));
for(const k in res){const c:Record<string,number>={};for(const r of res[k])c[r]=(c[r]??0)+1;console.log(k.padEnd(56),Object.entries(c).sort().map(([a,b])=>`${a} ${b}`).join(' | '));}
