// node check.cjs <states.json>: 1. rule() against models/both.py in every place of every hall; 2. the right order, walked by a hand, quick and slow; 3. hands that try anything. No picture.
const fs=require('fs'),vm=require('vm');const nop=()=>{},ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:nop,set:(o,k,v)=>(o[k]=v,true)});
function game(seed){let a=seed;const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=rnd;
  const g=vm.createContext({document:{getElementById:()=>({getContext:()=>ctx,addEventListener:nop,clientWidth:390,clientHeight:620})},devicePixelRatio:1,ResizeObserver:class{observe(){}},requestAnimationFrame:nop,Math:M,console});
  vm.runInContext(fs.readFileSync(__dirname+'/game.js','utf8')+';this.X={get P(){return P},get G(){return G},get Q(){return Q},get R(){return R},get g(){return g},set g(v){g=v},get L(){return L},get won(){return won},get stat(){return stat},get hall(){return hall},get WD(){return WD},reset,rule,step,I,flick,x0,pieceAt,at,way,col,draw,setQ(a){Q=a}}',g);g.X.rnd=rnd;return g.X}
const D=1/60;
if(process.argv[2]){const st=JSON.parse(fs.readFileSync(process.argv[2])),X=game(1);let n=0,bad=0;st.forEach((list,h)=>{X.reset(h);for(const[cols,c,f,kind]of list){const Q=[];cols.forEach((a,k)=>a.forEach(g=>Q.push({c:k,g,y:0})));X.setQ(Q);const r=X.rule(X.at(c,f)),k=r.kind==='stuck'?'back':r.kind;n++;if(k!==kind){bad++;console.log('DIFFERS',h,JSON.stringify(cols),c,f,kind,k)}}});console.log(`1 rule() against both.py: ${n} rides, ${bad} differ`)}
// walk to v; react: how long he looks first
function run(X,f,max,on){let k=0;while(!f()&&k<max/D){X.step(D);on&&on();k++}return k*D}
function wait(X,s){X.I.dx=0;run(X,()=>0,s)}
function go(X,v){const d=Math.sign(v-X.P.x);X.I.dx=d;run(X,()=>d*(X.P.x-v)>=0||X.R||X.won>0,6);X.I.dx=0}
function rideCol(X,c,react){wait(X,react);const n=X.stat.rides.length;if(X.col(X.P.x)===c&&X.G.every(s=>X.col(s.x)===c))X.flick();else{const from=X.P.x<X.x0(c)+95?1:-1;go(X,X.x0(c)+(from>0?160:30))}
  const a=run(X,()=>X.R,9),b=run(X,()=>!X.R&&X.stat.rides.length>n,9);return[a,b]}
const ORDER=['B','ABCCC','CBAAC'];
for(const react of[.3,1.2])for(let h=0;h<3;h++){const X=game(3);X.reset(h);let T=0;const st=X.step;let clock=0;X.step=0;const Y=new Proxy(X,{get:(o,k)=>k==='step'?d=>{clock+=d;st(d)}:o[k]});let log=[];
  [...ORDER[h]].forEach((q,i)=>{const c='ABC'.indexOf(q);let r;if(i===0&&h){const a=run(Y,()=>Y.R,12),b=run(Y,()=>!Y.R,9);r=[a,b]}else r=rideCol(Y,c,react);log.push(q+' '+r.map(v=>v.toFixed(1)).join('+'))});wait(Y,react);go(Y,Y.L.out[0]<0?18:Y.WD-18);run(Y,()=>Y.won>0,5);
  console.log(`2 hall ${[3,6,8][h]}, looks ${react} s first: rides ${Y.stat.rides}| wait+ride ${log.join(', ')} | ${Y.won>0?'HOME in '+clock.toFixed(0)+' s':'NOT HOME'}, wrong ${Y.stat.wrong}, falls ${Y.stat.falls}`)}
for(let h=0;h<3;h++){const r=[];let off=0,falls=0,stuckT=0;for(let k=0;k<60;k++){const X=game(100+k);X.reset(h);let T=0,home=0;while(T<1500){const a=X.rnd();X.I.dx=a<.4?1:a<.8?-1:0;const len=.15+X.rnd()*.9;if(X.rnd()<.25)X.flick();for(let i=0;i<len/D;i++){X.step(D);T+=D;for(const s of X.G)if(s.x>0&&s.x<X.WD&&X.way(s.x)===null)off++}X.I.dx=0;const w=X.rnd()*1.6;for(let i=0;i<w/D;i++){X.step(D);T+=D}if(X.won>0){home=1;break}}r.push(home?T:1e9);falls+=X.stat.falls;if(!home)stuckT++}r.sort((a,b)=>a-b);console.log(`3 hall ${[3,6,8][h]}, tries anything, 60 hands: home ${60-stuckT}, the middle one ${r[30]>1e8?'never':r[30].toFixed(0)+' s'}, falls ${(falls/60).toFixed(1)} each, a sentry over nothing ${off} times`)}

// 4. what a wrong ride costs: hall 8, C again on the second floor (no hand there), and A once too often (it gets up again)
{const X=game(5);X.reset(2);run(X,()=>X.R,12);run(X,()=>!X.R,9);wait(X,.5);X.flick();const a=run(X,()=>X.R,5),b=run(X,()=>X.R.ph==='home',9),d=run(X,()=>!X.R,9);console.log(`4 no hand: hop ${a.toFixed(1)}, seen that it closes on air ${b.toFixed(1)}, back up ${d.toFixed(1)}, in all ${(a+b+d).toFixed(1)} s`)}
{const X=game(5);X.reset(1);run(X,()=>X.R,12);run(X,()=>!X.R,9);wait(X,.5);let T=0;for(let i=0;i<2;i++){wait(X,.4);X.flick();T+=.4+run(X,()=>X.R,5)+run(X,()=>!X.R,9)}console.log(`4 the wrong way up, and down again (hall 6, A twice): ${X.stat.rides}: ${T.toFixed(1)} s`)}
