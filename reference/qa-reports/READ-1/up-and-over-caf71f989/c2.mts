const [,,oldR,newR,N='3000']=process.argv;const A=(await import(oldR+'/src/game/touchGestures.ts') as any).TouchGestures,B=(await import(newR+'/src/game/touchGestures.ts') as any).TouchGestures;
let s=11;const rnd=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};const U=(a:number,b:number)=>a+rnd()*(b-a);
type Ev={t:number,k:'d'|'m'|'u',id:number,x:number,y:number};
class Sc{t=1000;e:Ev[]=[];p=new Map<number,[number,number]>();marks:Record<string,number>={};
 d(id:number,x:number,y:number){this.p.set(id,[x,y]);this.e.push({t:this.t,k:'d',id,x,y});this.t+=16;return this;}
 w(ms:number){this.t+=Math.round(ms/16)*16;return this;}
 path(id:number,ms:number,f:(u:number)=>[number,number]){const q=this.p.get(id)!,n=Math.max(2,Math.round(ms/16));let l=q;for(let i=1;i<=n;i++){this.t+=16;const g=f(i/n);l=[q[0]+g[0],q[1]+g[1]];this.e.push({t:this.t,k:'m',id,x:l[0],y:l[1]});}this.p.set(id,l);return this;}
 m(id:number,dx:number,dy:number,ms:number){return this.path(id,ms,u=>[dx*u,dy*u]);}
 u(id:number){const q=this.p.get(id)!;this.e.push({t:this.t,k:'u',id,x:q[0],y:q[1]});this.p.delete(id);this.t+=16;return this;}
 k(n:string){this.marks[n]=this.t;return this;}}
const play=(G:any,sc:Sc,env:any)=>{const L:{t:number,a:string}[]=[];let t=0;const o=(a:string)=>L.push({t,a});
 const sink:any={move:(d:string)=>o('move '+d),duck:(v:boolean)=>o('duck '+(v?1:0)),jumpPress:(l:any)=>o('jump '+(l??0)),jumpRelease:()=>o('jumpup'),punch:()=>o('punch'),punchCancel:()=>o('unpunch'),kick:(d:any)=>o('kick '+d)};
 const px=new Proxy(sink,{get:(q,k)=>q[k]??((...a:any[])=>o(String(k)+' '+a.join(',')))});
 const base={steerHand:()=>'left',assist:()=>false,air:()=>false,megaReady:()=>false,refined:()=>true,kickNear:()=>false,onVine:()=>false,onSwing:()=>false,onRope:()=>false,onNet:()=>false,thumbs:()=>null,inCover:()=>false};
 const land={t:-1};const fly=env.fly;const e2={...base,...env};if(fly)e2.air=()=>{const j=[...L].reverse().find(q=>q.a.startsWith('jump ')&&!q.a.startsWith('jumpup'));return !!j&&t-j.t<650;};delete e2.fly;
 const g=new G(px,()=>env.W??390,e2 as any);let i=0;const end=sc.t+800;
 for(t=1000;t<end;t+=16){while(i<sc.e.length&&sc.e[i].t<=t){const e=sc.e[i++];if(e.k==='d')g.down(e.id,e.x,e.y,t);else if(e.k==='m')g.move(e.id,e.x,e.y,t);else g.up(e.id,e.x,e.y,t);}if(g.active)g.tick(t);}
 return L;};
const cnt=(L:any[],p:string)=>L.filter(e=>e.a.startsWith(p)).length;const jumps=(L:any[])=>L.filter(e=>/^jump /.test(e.a)).length;
const dirMs=(L:any[],d:string,a:number,b:number)=>{let cur='none',t0=a,sum=0;for(const e of L){if(!e.a.startsWith('move '))continue;const n=e.a.slice(5);if(e.t<=a){cur=n;continue;}if(e.t>b)break;if(cur===d)sum+=e.t-t0;t0=e.t;cur=n;}if(cur===d)sum+=b-t0;return sum;};
const pc=(x:number,n:number)=>(100*x/n).toFixed(1).padStart(5)+'%';
const NN=+N;
function cmp(name:string,mk:()=>Sc,env:any,tests:Record<string,(L:any[],c:Sc)=>boolean>){const n:any={};for(const k in tests)n[k]=[0,0,0,0];const ex:any={};
 for(let i=0;i<NN;i++){const c=mk();const a=play(A,c,env),b=play(B,c,env);for(const k in tests){const x=tests[k](a,c),y=tests[k](b,c);if(x)n[k][0]++;if(y)n[k][1]++;if(x&&!y){n[k][2]++;ex[k]??=[c,b];}if(!x&&y)n[k][3]++;}}
 for(const k in tests){console.log(`${name.padEnd(58)} | ${k.padEnd(30)} old ${pc(n[k][0],NN)} new ${pc(n[k][1],NN)}  lost ${n[k][2]} won ${n[k][3]}`);
  if(process.env.EX&&n[k][2]>NN*.01){const [c,b]=ex[k];console.log('     e.g.',c.e.filter((q:any,j:number)=>q.k!=='m'||j%2===0).map((q:any)=>`${q.k}${q.id}@${q.t-1000}:${Math.round(q.x)},${Math.round(q.y)}`).join(' ').slice(0,420),'=>',b.map((q:any)=>`${q.t-1000} ${q.a}`).join('; '));}}}

const REL=process.argv[5]?(await import(process.argv[5]+'/src/game/touchGestures.ts') as any).TouchGestures:null;
const fate=(L:any[],f:number,g:number)=>{const m=L.filter(e=>e.a.startsWith('move ')&&e.t>f-200&&e.t<g);const bad=m.find(e=>e.a!=='move right');return bad?`${bad.a.slice(5)==='none'?'stop':'TURN'}@${bad.t-f}`:'runs';};
for(const W of [390,844])for(const [nm,G] of [['live',REL],['old',A],['new',B]] as any){if(!G)continue;console.log('== phone',W,nm,'| runs right, flicks 60 up, bends home by .. px as it rises, stays on the glass: what he does, ms after the flick');
 for(const ms of [64,96,144,208])console.log('   flick',ms,'ms |',[10,20,25,28,30,32,36,40,45,50,60,80].map(a=>{const c=new Sc();c.d(1,110,600);c.m(1,50,0,100).w(400);c.path(1,ms,u=>[-a*u*u,-60*(1-(1-u)*(1-u))]);c.k('f').w(900).k('g').u(1);const L=play(G,c,{W,fly:true});return `${a}:${fate(L,c.marks.f,c.marks.g)}`;}).join('  '));}
console.log('');
for(const [nm,G] of [['old',A],['new',B]] as any){console.log('==',nm,'| the same, and then the thumb drifts forward again 10-20 px / settles');
 for(const fwd of [0,8,16,24,40])console.log('   forward',fwd,'px in 200 ms |',[25,30,36,45,60].map(a=>{const c=new Sc();c.d(1,110,600);c.m(1,50,0,100).w(400);c.path(1,96,u=>[-a*u*u,-60*(1-(1-u)*(1-u))]);c.k('f').m(1,fwd,20,200).w(700).k('g').u(1);const L=play(G,c,{fly:true});return `${a}:${fate(L,c.marks.f,c.marks.g)}`;}).join('  '));}
console.log('');
// a meant turn: a stroke of its own after the flick
for(const [nm,G] of [['old',A],['new',B]] as any){console.log('==',nm,'| runs right, flicks straight up, then a stroke of its own to the left: ms till left');
 for(const wait of [0,32,96,200])console.log('   after',wait,'ms |',[30,40,50,70,100].map(a=>{const c=new Sc();c.d(1,110,600);c.m(1,50,0,100).w(400);c.path(1,96,u=>[0,-60*(1-(1-u)*(1-u))]);c.w(wait).k('f').m(1,-a,0,100).w(900).k('g').u(1);const L=play(G,c,{fly:true});return `${a}:${fate(L,c.marks.f,c.marks.g)}`;}).join('  '));}
