// DIRECT-54's hand on 7-9's gray halls: real keys, real time. node halls.cjs <scratch> <up|side> <think s> <hops 0|1> [only hall index]
const {chromium}=require('playwright');const [,,S,n,think,hops,only]=process.argv,[w,h]=n==='up'?[390,844]:[844,390];
const O=[[560,'d'],['c1','c2','d'],['c1','d'],['c2','l','c1','l','c0','d'],['w','c1','c2','h','h','d'],['w','c1','c0','h','c2','d'],['w','c1','c2','d']];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+S+'/hl/open7.html');await p.focus('#c');
const st=()=>p.evaluate(()=>({t,x:P.x,air:P.air,R:R?R.kind:'',fall:P.fall,link:P.link,won,rides:stat.rides,falls:stat.falls,pet:stat.pet||0,WD,out:L.out[0],py:PY(),pets:pets.filter(q=>!q.got).map(q=>[q.x,q.y]),moss:G.some(s=>s.hat>0)}));
let key=null;const set=async z=>{if(z===key)return;if(key)await p.keyboard.up(key);if(z)await p.keyboard.down(z);key=z};
let tot=0,stood=0;for(let i=0;i<O.length;i++){if(only!==undefined&&+only!==i)continue;await p.evaluate(i=>reset(i),i);let q=await st(),was=q,t0=q.t,idle=0,run=0,long=0,longAt=0,moss=0,mw=0,k=0,shot=-9;
 const tick=async()=>{q=await st();const d=q.t-was.t;if(!key&&!q.air&&!(q.link>0)&&d<.5){idle+=d;run+=d;if(run>long){long=run;longAt=q.t-t0}}else run=0;if(q.moss&&!mw)moss++;mw=q.moss;
  if(+hops&&!q.air&&!q.fall&&!q.won&&q.pets.some(z=>Math.abs(z[0]-q.x)<55&&z[1]<q.py-80&&z[1]>q.py-190))await p.keyboard.press('ArrowUp');
  if(q.t-shot>.55){shot=q.t;await p.screenshot({path:`${S}/hl/p-${n}-${hops}-${i}-${String(k++).padStart(3,'0')}.jpg`,type:'jpeg',quality:75})}was=q;return q};
 const rest=async s=>{const e=q.t+s;while(q.t<e)await tick()};
 const go=async x=>{const d=Math.sign(x-q.x),e=Date.now()+7000;while((x-q.x)*d>5&&!q.won&&!q.fall&&Date.now()<e){await set(d>0?'ArrowRight':'ArrowLeft');await tick()}await set(null)};
 const wait=async()=>{const r=q.rides,e=Date.now()+9000;while((q.rides===r||q.R)&&!q.won&&Date.now()<e)await tick()};
 for(const o of O[i]){await rest(+think);if(o==='w')await wait();else if(o==='h'){const r=q.rides;if(!q.R&&!q.air)await p.keyboard.press('ArrowUp');await wait()}else if(o==='d'){const x=q.out<0?0:q.WD;await go(x);const e=Date.now()+9000;while(!q.won&&Date.now()<e){await tick();if(!q.air&&!q.won&&Math.abs(x-q.x)>30)await go(x)}}
  else if(o==='l'){const e=Date.now()+6000;await set('ArrowRight');while(!(q.link>0)&&Date.now()<e)await tick();await set(null);while(q.link>0)await tick()}else if(typeof o==='number')await go(o);else{const m=22+o[1]*212+95;await go(m+Math.sign(m-q.x)*45);await wait()}}
 const T=q.t-t0,Z=q,I_=idle,L_=long,A_=longAt;tot+=T;stood+=idle;await rest(1.1);console.log(`${n} think ${think} hops ${hops} | hall ${[1,2,3,4,6,8,7][i]}: ${T.toFixed(1)} s, stands ${I_.toFixed(1)} (${Math.round(100*I_/T)} %), longest ${L_.toFixed(1)} at ${A_.toFixed(1)}; moss ${moss}; petals ${Z.pet}; rides ${Z.rides}; falls ${Z.falls}; ${Z.won?'home':'NOT HOME'}`)}
console.log(`${n} think ${think} hops ${hops} | all: ${tot.toFixed(0)} s, stands ${stood.toFixed(0)} (${Math.round(100*stood/tot)} %)`);await b.close()})()
