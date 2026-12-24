// the same fingers through the old and the new recogniser: what did a good player have that he no longer gets?
const [,,oldR,newR,N='3000']=process.argv;const A=(await import(oldR+'/src/game/touchGestures.ts') as any).TouchGestures,B=(await import(newR+'/src/game/touchGestures.ts') as any).TouchGestures;
let s=7;const rnd=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};const U=(a:number,b:number)=>a+rnd()*(b-a);
type Ev={t:number,k:'d'|'m'|'u',id:number,x:number,y:number};
class Sc{t=1000;e:Ev[]=[];p=new Map<number,[number,number]>();marks:Record<string,number>={};
 d(id:number,x:number,y:number){this.p.set(id,[x,y]);this.e.push({t:this.t,k:'d',id,x,y});this.t+=16;return this;}
 w(ms:number,wob=0){const n=Math.round(ms/16);for(let i=0;i<n;i++){this.t+=16;if(wob&&rnd()<.4&&this.p.size){const id=[...this.p.keys()][Math.floor(rnd()*this.p.size)],q=this.p.get(id)!;this.e.push({t:this.t,k:'m',id,x:q[0]+U(-wob,wob),y:q[1]+U(-wob,wob)});}}return this;}
 m(id:number,dx:number,dy:number,ms:number){const q=this.p.get(id)!,n=Math.max(2,Math.round(ms/16));for(let i=1;i<=n;i++){this.t+=16;this.e.push({t:this.t,k:'m',id,x:q[0]+dx*i/n,y:q[1]+dy*i/n});}this.p.set(id,[q[0]+dx,q[1]+dy]);return this;}
 u(id:number){const q=this.p.get(id)!;this.e.push({t:this.t,k:'u',id,x:q[0],y:q[1]});this.p.delete(id);this.t+=16;return this;}
 k(n:string){this.marks[n]=this.t;return this;}}
const play=(G:any,sc:Sc,env:any)=>{const L:{t:number,a:string}[]=[];let t=0;const o=(a:string)=>L.push({t,a});
 const sink:any={move:(d:string)=>o('move '+d),duck:(v:boolean)=>o('duck '+(v?1:0)),jumpPress:(l:any)=>o('jump '+(l??0)),jumpRelease:()=>o('jumpup'),punch:()=>o('punch'),punchCancel:()=>o('unpunch'),kick:(d:any)=>o('kick '+(d??0)),mega:()=>o('mega'),climb:(d:number)=>o('climb '+d),feedback(){}};
 const base={steerHand:()=>'left',assist:()=>false,air:()=>false,megaReady:()=>false,refined:()=>true,kickNear:()=>true,onVine:()=>false,onSwing:()=>false,onRope:()=>false,onNet:()=>false,thumbs:()=>null,inCover:()=>false};
 const g=new G(sink,()=>env.W??390,{...base,...env} as any);let i=0;const end=sc.t+700;
 for(t=1000;t<end;t+=16){while(i<sc.e.length&&sc.e[i].t<=t){const e=sc.e[i++];if(e.k==='d')g.down(e.id,e.x,e.y,t);else if(e.k==='m')g.move(e.id,e.x,e.y,t);else g.up(e.id,e.x,e.y,t);}if(g.active)g.tick(t);}
 return L;};
const at=(L:any[],pre:string,t:number,def:string)=>{let v=def;for(const e of L)if(e.t<t&&e.a.startsWith(pre))v=e.a.slice(pre.length+1);return v;};
const n=(L:any[],pre:string,a:number,b:number)=>L.filter(e=>e.t>=a&&e.t<=b&&e.a.startsWith(pre)).length;
const LX=()=>U(50,130),RX=()=>U(260,350),Y=()=>U(560,700);


const DX=[14,18,24,30,40,60,80];
const run=(X:any,air:number,upMs:number,wait:number,dx:number,ms:number,steps:boolean)=>{const c=new Sc();c.d(1,120,640);
  if(steps){c.w(30);c.p.set(1,[120,580]);c.e.push({t:c.t,k:'m',id:1,x:120,y:580});c.t+=16;}else c.m(1,0,-60,upMs);
  c.w(wait).k('a');if(steps){c.p.set(1,[120+dx,580]);c.e.push({t:c.t,k:'m',id:1,x:120+dx,y:580});c.t+=16;}else c.m(1,dx,0,ms);c.w(900).u(1);
  let clock=0;const L:any[]=play(X,c,{air:()=>!!air}),m=L.find(e=>e.a==='move right'),j=L.filter(e=>e.a.startsWith('jump ')).length;return (m&&m.t<c.marks.a+1000?Math.round(m.t-c.marks.a):'-')+(j!==1?`(${j}j)`:'');};
for(const [nm,X] of [['0.10.23',A],['e23be3af5',B]] as any){console.log('==',nm);
 for(const air of [0,1])for(const [up,ms,st,l] of [[100,120,0,'quick up, quick lean'],[100,500,0,'quick up, lean in 0.5 s'],[100,900,0,'quick up, lean in 0.9 s'],[250,120,0,'up in 0.25 s, quick lean'],[500,120,0,'up in 0.5 s, quick lean'],[500,500,0,'up in 0.5 s, lean in 0.5 s'],[0,0,1,'each in one single jump of the finger']] as any)
  console.log(air?'second jump ready':'no jump in hand   ','|',l.padEnd(38),'|',DX.map(d=>`${d}:${run(X,air,up,60,d,ms,!!st)}`).join('  '));}
