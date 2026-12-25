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
const RX=()=>U(240,350),LX=()=>U(50,140),Y=()=>U(560,700);
const flick=(c:Sc,id:number,up:number,ms:number,curl:number)=>c.path(id,ms,u=>[curl*u*u*u,-up*(1-(1-u)*(1-u))]);
for(const fly of [false,true]){const E={fly};const g=fly?'air ':'';
 cmp(g+'right half: flick with its own curl 10-55, lifts in 0-130 ms',()=>{const c=new Sc();c.d(1,RX(),Y());c.w(U(0,60));flick(c,1,U(45,110),U(45,150),U(-55,55));c.w(U(0,130)).u(1).k('e');return c;},E,{'one jump':L=>jumps(L)===1,'he never moves':L=>cnt(L,'move left')+cnt(L,'move right')===0,'no kick, punch, duck':L=>cnt(L,'kick')+cnt(L,'punch')+cnt(L,'duck 1')===0});
 cmp(g+'right half: flick, curl 10-55, stays resting 0.3-0.9 s',()=>{const c=new Sc();c.d(1,RX(),Y());flick(c,1,U(45,110),U(45,150),U(-55,55));c.w(U(300,900)).u(1);return c;},E,{'one jump':L=>jumps(L)===1,'he never moves':L=>cnt(L,'move left')+cnt(L,'move right')===0});
 cmp(g+'right half: flick straight, back DOWN 40-90 in .1-.4 s, rests',()=>{const c=new Sc();c.d(1,RX(),Y());flick(c,1,U(45,100),U(50,130),U(-12,12));c.w(U(0,120)).m(1,U(-15,15),U(40,90),U(100,400)).w(400).u(1);return c;},E,{'one jump':L=>jumps(L)===1,'no duck':L=>cnt(L,'duck 1')===0,'he never moves':L=>cnt(L,'move left')+cnt(L,'move right')===0});
 cmp(g+'right half: three flicks, never lifted',()=>{const c=new Sc();c.d(1,RX(),Y());for(let i=0;i<3;i++){flick(c,1,70,U(60,120),U(-15,15));c.w(U(40,200)).m(1,0,70,U(80,200)).w(U(100,700));}c.u(1);return c;},E,{'3 jumps':L=>jumps(L)===3,'2 or more':L=>jumps(L)>=2,'no duck':L=>cnt(L,'duck 1')===0});
 cmp(g+'runs right, flicks, arc home 15-55, stays and runs on',()=>{const c=new Sc();c.d(1,LX(),Y());c.m(1,U(30,60),0,U(60,140)).w(U(200,700));flick(c,1,U(45,95),U(50,140),-U(15,55));c.k('f').w(700).k('g').u(1);return c;},E,{'one jump':L=>jumps(L)===1,'runs right all through':(L,c)=>dirMs(L,'right',c.marks.f,c.marks.g)>=c.marks.g-c.marks.f-20,'never turns left':L=>cnt(L,'move left')===0});
 cmp(g+'runs right, flicks, arc home AND back down (a hook)',()=>{const c=new Sc();c.d(1,LX(),Y());c.m(1,U(30,60),0,U(60,140)).w(U(200,700));flick(c,1,U(45,95),U(50,140),-U(10,30));c.m(1,-U(5,30),U(25,60),U(60,200)).k('f').w(700).k('g').u(1);return c;},E,{'one jump':L=>jumps(L)===1,'runs right all through':(L,c)=>dirMs(L,'right',c.marks.f,c.marks.g)>=c.marks.g-c.marks.f-20,'never turns left':L=>cnt(L,'move left')===0,'no duck':L=>cnt(L,'duck 1')===0});
}
for(const kn of [true]){const E={kickNear:()=>true};
 cmp('kick near: stroke 45-110 sideways, first rising 8-35, lifts',()=>{const c=new Sc(),d=rnd()<.5?-1:1,dx=U(45,110)*d,up=U(8,35);c.d(1,U(190,300),Y());c.path(1,U(60,170),u=>[dx*u*u,-up*Math.sin(Math.min(1,u*1.3)*Math.PI*.5)]);c.w(U(0,40)).u(1);return c;},E,{'a kick':L=>cnt(L,'kick')===1,'no jump':L=>jumps(L)===0,'no run':L=>cnt(L,'move left')+cnt(L,'move right')===0});
 cmp('kick near: the same, hooked up steeply 30-60 first',()=>{const c=new Sc(),d=rnd()<.5?-1:1,dx=U(60,120)*d,up=U(30,60);c.d(1,U(190,300),Y());c.path(1,U(90,200),u=>[dx*u*u*u,-up*Math.min(1,u*2)]);c.w(U(0,40)).u(1);return c;},E,{'a kick':L=>cnt(L,'kick')===1,'a jump':L=>jumps(L)>=1,'neither':L=>jumps(L)===0&&cnt(L,'kick')===0});
 cmp('kick near: straight flick up, lifts',()=>{const c=new Sc();c.d(1,RX(),Y());flick(c,1,U(45,110),U(45,150),U(-25,25));c.w(U(0,80)).u(1);return c;},E,{'one jump':L=>jumps(L)===1,'no kick':L=>cnt(L,'kick')===0});}
const E={fly:true};
cmp('right flicks and stays; left lands .05-.5 s later, runs; right flicks again',()=>{const c=new Sc();c.d(1,RX(),Y());flick(c,1,70,U(60,130),U(-20,20));c.w(U(50,500)).d(2,LX(),Y()).m(2,50,0,U(60,150)).k('r').w(U(700,900)).m(1,0,60,120).w(120).k('j');flick(c,1,70,U(60,130),U(-20,20));c.w(400).u(1).w(200).k('z').u(2);return c;},E,{'runs right':(L,c)=>dirMs(L,'right',c.marks.r,c.marks.z)>=c.marks.z-c.marks.r-40,'2 jumps':L=>jumps(L)===2,'no duck, punch':L=>cnt(L,'duck 1')+cnt(L,'punch')===0});
cmp('left runs, lifts; right flicks; left lands again and runs on',()=>{const c=new Sc();c.d(2,LX(),Y()).m(2,50,0,100).w(400).u(2).w(U(0,250)).d(1,RX(),Y());flick(c,1,70,U(60,130),U(-25,25));c.w(U(0,250)).d(2,LX(),Y()).m(2,50,0,100).k('r').w(500).k('z').u(1).w(200).u(2);return c;},E,{'runs right':(L,c)=>dirMs(L,'right',c.marks.r,c.marks.z)>=c.marks.z-c.marks.r-60,'1 jump':L=>jumps(L)===1,'never left':L=>cnt(L,'move left')===0});
cmp('right flicks and stays; the left TAPS to punch',()=>{const c=new Sc();c.d(1,RX(),Y());flick(c,1,70,U(60,130),U(-20,20));c.w(U(200,600)).d(2,LX(),Y()).w(U(40,90)).u(2).w(300).u(1);return c;},E,{'a punch':L=>cnt(L,'punch')===1,'1 jump':L=>jumps(L)===1});
