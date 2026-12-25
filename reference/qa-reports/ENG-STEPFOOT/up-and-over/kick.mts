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
const LX=()=>U(50,130),RX=()=>U(230,320),Y=()=>U(560,700);
// a thumb's kick is an arc: across by `w`, up by `h` at its end, more of the rise early (bow > 0) or late (bow < 0)
const arc=(c:any,id:number,w:number,h:number,bow:number,ms:number)=>{const q=c.p.get(id)!,m=Math.max(2,Math.round(ms/16));for(let i=1;i<=m;i++){const u=i/m,r=bow>0?1-(1-u)**(1+bow):u**(1-bow);c.t+=16;c.e.push({t:c.t,k:'m',id,x:q[0]+w*u,y:q[1]-h*r});}c.p.set(id,[q[0]+w,q[1]-h]);};
const tab=(two:boolean)=>{for(const [rl,rh] of [[0,.2],[.2,.4],[.4,.55],[.55,.7],[.7,.85],[.85,1.2]])for(const [ml,mh] of [[40,90],[90,150],[150,220]]){const c0={A:{k:0,j:0,o:0},B:{k:0,j:0,o:0}} as any;let lost=0,ex='';const T=1500;
 for(let i=0;i<T;i++){const c=new Sc(),d=rnd()<.5?1:-1,w=U(50,110);if(two){c.d(1,LX(),Y()).m(1,U(30,60),0,120).w(300,2);}c.k('a').d(2,RX(),Y()).w(U(0,30));arc(c,2,d*w,w*U(rl,rh),U(-.6,1.2),U(ml,mh));c.u(2).w(200).k('b');if(two)c.u(1);
  const r=[A,B].map(X=>{const L=play(X,c,{});return n(L,'kick',c.marks.a,c.marks.b)?'k':n(L,'jump ',c.marks.a,c.marks.b)?'j':'o';});c0.A[r[0]]++;c0.B[r[1]]++;if(r[0]==='k'&&r[1]!=='k')lost++;}
 const p=(q:any)=>`${(q.k/T*100).toFixed(1)}/${(q.j/T*100).toFixed(1)}/${(q.o/T*100).toFixed(1)}`;console.log(two?'one runs':'lone    ',`rises ${rl}-${rh} of its width, ${ml}-${mh} ms: kick/jump/neither old ${p(c0.A)}  new ${p(c0.B)}  kicks lost ${lost}`);}};
tab(false);tab(true);
