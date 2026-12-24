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


const st=(c:any,id:number,dx:number,dy:number,ms:number)=>{const n=Math.max(1,Math.round(ms/17)),q=c.p.get(id);for(let i=1;i<=n;i++){c.t+=17;c.e.push({t:c.t,k:'m',id,x:q[0]+dx*i/n,y:q[1]+dy*i/n});}c.p.set(id,[q[0]+dx,q[1]+dy]);};

for(const [nm,X] of [[process.argv[5],A],[process.argv[6],B]] as any){for(const d2 of [20,30,60,-30,-60,-100]){const c=new Sc();c.d(1,280,633);st(c,1,0,-56,51);c.w(34);st(c,1,60,0,85);c.w(400).k('a');st(c,1,d2,0,85);c.w(500).u(1);const L=play(X,c,{});console.log(nm,'right half, up and over at once (dead); 0.4 s later the same finger pushes',d2,'more:',L.filter(e=>e.t>=c.marks.a).map(e=>e.t-c.marks.a+':'+e.a).join(','));}
 for(const [W,xs] of [[844,[100,420,424,600,780]]] as any)console.log(nm,'sideways phone, up 56 in 51 ms, over at once: ',xs.map((x0:number)=>{const c=new Sc();c.d(1,x0,280);st(c,1,0,-56,51);c.w(34).k('a');st(c,1,60,0,85);c.w(500).u(1);return x0+':'+(play(X,c,{W}).some(e=>e.a==='move right')?'heard':'DEAD');}).join(' '));
 const u:string[]=[];for(const up of [34,51,60,68,85])for(const px of [40,56,80])u.push(`${px}px/${up}ms ${(()=>{const c=new Sc();c.d(1,280,640);c.m(1,0,-px,up);c.w(34).k('a');c.m(1,60,0,85);c.w(600).u(1);return play(X,c,{}).some(e=>e.a==='move right')?'ok':'DEAD'})()}`);console.log(nm,u.join('  '));}
