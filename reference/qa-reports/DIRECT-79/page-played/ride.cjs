const {chromium}=require('playwright');const S=process.argv[2],n=process.argv[3],[w,h]=n=='up'?[390,844]:[844,390];
// orders: a column to walk to, or 'h' hop, 'd' the door
const RUNS=[['3',0,[ 'wait','d']],['6',1,['wait',1,2,'h','h','d']],['8',2,['wait',1,0,'h',2,'d']],['8bad',2,['wait','h',1]],['6bad',1,['wait','h']]];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:w,height:h}});await p.goto('file://'+S+'/push/open.html');await p.focus('#c');
const st=()=>p.evaluate(()=>({t,g,x:P.x,R:R?R.kind+R.ph:'',won,fall:P.fall,rides:stat.rides,calm,hall,WD,go:G.some(s=>s.go||s.wait>0)}));
for(const [name,i,ord] of RUNS){await p.evaluate(i=>reset(i),i);const t0=(await st()).t;let ride=0,walk=0,wait=0,k=0,last=t0,shot=0,line='';
 const snap=async(s)=>{if(s.t-shot>.45){shot=s.t;await p.screenshot({path:`${S}/pp/r-${n}-${name}-${String(k++).padStart(3,'0')}.png`})}};
 const tick=async(kind)=>{const s=await st();const d=s.t-last;last=s.t;if(s.R)ride+=d;else if(kind==='walk')walk+=d;else wait+=d;await snap(s);return s};
 for(const o of ord){let s=await st();const r0=s.rides;
  if(o==='h'){await p.keyboard.press('ArrowUp');}
  else if(o!=='wait'){const tx=o==='d'?(i===0?0:s.WD):22+o*212+95+Math.sign(22+o*212+95-s.x)*60,dir=Math.sign(tx-s.x);await p.keyboard.down(dir>0?'ArrowRight':'ArrowLeft');const T=Date.now();
    while(Date.now()-T<6000){s=await tick('walk');if(s.won||s.fall||(tx-s.x)*dir<4)break}await p.keyboard.up(dir>0?'ArrowRight':'ArrowLeft')}
  if(o==='d')break;const T=Date.now();while(Date.now()-T<6000){s=await tick('wait');if(s.rides!==r0&&!s.R)break}
  line+=` ${o}@${(s.t-t0).toFixed(1)}`}
 let s=await tick('wait');for(let j=0;j<4;j++){await p.waitForTimeout(300);shot=0;s=await tick('wait')}
 console.log(n,name,'order',line,'| rides',s.rides,'won',!!s.won,'| ride',ride.toFixed(1),'walk',walk.toFixed(1),'waiting',(wait-1.2).toFixed(1),'fall',s.fall)}
await b.close()})()
