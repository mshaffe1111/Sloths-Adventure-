// node check.cjs: 1. rule() against the old page; 3. hands that try anything; 4. what a wrong ride costs. No picture.
const fs=require('fs'),vm=require('vm');const nop=()=>{},ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:nop,set:(o,k,v)=>(o[k]=v,true)});
function game(seed,file=__dirname+'/game.js'){let a=seed;const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=rnd;
  const g=vm.createContext({document:{getElementById:()=>({getContext:()=>ctx,addEventListener:nop,clientWidth:390,clientHeight:620})},devicePixelRatio:1,ResizeObserver:class{observe(){}},requestAnimationFrame:nop,Math:M,console});
  vm.runInContext(fs.readFileSync(file,'utf8')+';this.X={get P(){return P},get G(){return G},get Q(){return Q},get R(){return R},get g(){return g},set g(v){g=v},get L(){return L},get won(){return won},get stat(){return stat},get hall(){return hall},get WD(){return WD},reset,rule,step,I,flick,x0,pieceAt,at,way,col,draw,setQ(a){Q=a}}',g);g.X.rnd=rnd;return g.X}
const D=1/60;
// 1. rule() against the old page's (which was held against models/both.py): every place halls 3, 6 and 8 can be in, every ride from it
{const A=game(1),B=game(1,__dirname+'/../w7-push-page/game.js');let n=0,bad=0;[[2,0],[4,1],[6,2]].forEach(([a,b])=>{A.reset(a);const key=q=>q.map(p=>p.c+':'+p.g).sort().join(' '),seen=new Set(),todo=[A.Q.map(q=>({c:q.c,g:q.g,y:0}))];
  while(todo.length){const q=todo.pop();if(seen.has(key(q)))continue;seen.add(key(q));for(let i=0;i<q.length;i++){const res=[[A,a],[B,b]].map(([X,h])=>{X.reset(h);const z=q.map(p=>({...p}));X.setQ(z);const r=X.rule(z[i]);return[r.kind,r.ps.map(p=>z.indexOf(p)).sort().join()]});n++;if(res[0].join()!==res[1].join())bad++;const[k,ps]=res[0];if(k==='down'||k==='up'){const z=q.map(p=>({...p}));ps.split(',').forEach(m=>z[m].g+=k==='down'?1:-1);todo.push(z)}}}});console.log(`1 rule() against the old page: ${n} rides, ${bad} differ`)}
// walk to v; react: how long he looks first
function run(X,f,max,on){let k=0;while(!f()&&k<max/D){X.step(D);on&&on();k++}return k*D}
function wait(X,s){X.I.dx=0;run(X,()=>0,s)}
function go(X,v){const d=Math.sign(v-X.P.x);X.I.dx=d;run(X,()=>d*(X.P.x-v)>=0||X.R||X.won>0,6);X.I.dx=0}
function rideCol(X,c,react){wait(X,react);const n=X.stat.rides.length;if(X.col(X.P.x)===c&&X.G.every(s=>X.col(s.x)===c))X.flick();else{const from=X.P.x<X.x0(c)+95?1:-1;go(X,X.x0(c)+(from>0?160:30))}
  const a=run(X,()=>X.R,9),b=run(X,()=>!X.R&&X.stat.rides.length>n,9);return[a,b]}
const N=[1,2,3,4,6,7,8];
for(let h=0;h<7;h++){const r=[];let off=0,falls=0,stuckT=0,moss=0;for(let k=0;k<60;k++){const X=game(100+k);X.reset(h);let T=0,home=0;while(T<1500){const a=X.rnd();X.I.dx=a<.4?1:a<.8?-1:0;const len=.15+X.rnd()*.9;if(X.rnd()<.25)X.flick();for(let i=0;i<len/D;i++){X.step(D);T+=D;if(X.won>0){home=1;break}for(const s of X.G)if(s.x>0&&s.x<X.WD&&X.way(s.x)===null)off++}X.I.dx=0;const w=X.rnd()*1.6;for(let i=0;i<w/D&&!home;i++){X.step(D);T+=D;if(X.won>0)home=1}if(home)break}r.push(home?T:1e9);falls+=X.stat.falls;if(!home)stuckT++}r.sort((a,b)=>a-b);console.log(`3 hall ${N[h]}, tries anything, 60 hands: home ${60-stuckT}, the middle one ${r[30]>1e8?'never':r[30].toFixed(0)+' s'}, falls ${(falls/60).toFixed(1)} each, a sentry over nothing ${off} times`)}
// 4. what a wrong ride costs: hall 8, C again on the second floor
{const X=game(5);X.reset(6);X.flick();run(X,()=>X.R,12);run(X,()=>!X.R,9);wait(X,.5);X.flick();const a=run(X,()=>X.R,5),b=run(X,()=>X.R.ph==='home',9),d=run(X,()=>!X.R,9);console.log(`4 no hand: hop ${a.toFixed(1)}, seen that it closes on air ${b.toFixed(1)}, back up ${d.toFixed(1)}, in all ${(a+b+d).toFixed(1)} s`)}
