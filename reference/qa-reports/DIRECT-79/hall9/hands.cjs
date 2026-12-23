// hands that judge: they see the part come, guess how far to go (wrong by `off`), look at the tilt `late` s behind, and correct
const R=require('./rule.cjs');const {B,PARTS,brow,step,levelAt,breathOf,gripAt,levelOf}=R;for(const a of process.argv.slice(2)){const[k,v]=a.split('=');if(k==='w'){v.split(',').forEach((q,i)=>PARTS[i][2]=+q);continue}B[k]=k==='wide'?v.split(',').map(Number):isNaN(v)?v:+v};
const _=0,HANDS={sure:{off:18,late:.2,lead:.9},ordinary:{off:45,late:.35,lead:.5},child:{off:75,late:.55,lead:.2},'never looks':{off:0,late:9,lead:0,dead:1},'waits in the middle':{off:0,late:0,lead:0,mid:1},'only follows the tilt':{off:0,late:.35,lead:0,tilt:1}};
function play(name,seed,easy){const h=HANDS[name];let r=seed*7919+13;const rnd=()=>(r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296,g=()=>(rnd()+rnd()+rnd()+rnd()-2)*1.73;
 const s=brow(easy),dt=1/60;let n=-1,aim=0,err=0,saw=[],idle=0,run=0,long=0,skill=1,lost=0;const per=[0,0,0,0,0];
 while(!s.done&&s.t<240){const side=s.three.reduce((a,q)=>a+Math.sign(q.x-s.x),0)>0?1:-1;
  saw.push([s.t,s.tilt]);while(saw.length>1&&saw[1][0]<=s.t-h.late)saw.shift();const tilt=saw[0][1];
  if(s.lost>lost){per[Math.min(4,s.n)]++;lost=s.lost;skill*=.6;n=-1}
  if(s.part&&s.n!==n&&s.part.t>breathOf(s)-h.lead){n=s.n;const d=PARTS[n][1];err=g()*h.off*skill;aim=levelAt(n,B.three==='outside'?d:-d)+err}
  if(s.part&&s.part.t<breathOf(s)-h.lead&&n!==s.n)aim=0*48+ (side<0?48:-48);
  if(h.tilt)aim=s.x-tilt*160;else if(s.part&&s.part.t>breathOf(s)+.5&&n===s.n&&s.y>s.n*B.notch+6){aim=levelAt(n,side,gripAt(s)+30*h.late)+err;err+=-tilt*110*dt/.5}else if(s.part&&s.part.t>breathOf(s)+.5&&Math.abs(tilt)>levelOf(s)*.8)aim+=-tilt*110*dt/.35;
  if(h.mid)aim=s.part&&s.part.t>breathOf(s)-1&&s.part.t<breathOf(s)+1.6?PARTS[s.n][1]*B.edge:0;aim=Math.max(-B.edge,Math.min(B.edge,aim));const m=aim-s.x,dir=h.dead||s.back>0?0:Math.abs(m)<(s.moving?6:24)?0:Math.sign(m);s.moving=dir;step(s,dt,dir);
  if(!dir){idle+=dt;run+=dt;long=Math.max(long,run)}else run=0}
 return{t:s.t,lost:s.lost,done:!!s.done,idle,long,per}}
const N=300,m=(P,f)=>P.reduce((a,p)=>a+f(p),0)/P.length;
for(const easy of[false,true])for(const n of Object.keys(HANDS)){const P=Array.from({length:N},(_,k)=>play(n,k+1,easy)),ok=P.filter(p=>p.done);console.log((easy?'Easy   ':'Normal ')+n.padEnd(22),`home ${ok.length}/${N}`,ok.length?`${m(ok,p=>p.t).toFixed(0)} s, lost ${m(ok,p=>p.lost).toFixed(1)} (none ${ok.filter(p=>!p.lost).length}), at the five ${[0,1,2,3,4].map(i=>m(ok,p=>p.per[i]).toFixed(1)).join(' ')}, thumb off ${(100*m(ok,p=>p.idle/p.t)).toFixed(0)} %, longest ${m(ok,p=>p.long).toFixed(1)}`:'')}
