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
const V={env:{onVine:()=>true}},Nt={env:{onVine:()=>true,onNet:()=>true}},Rp={env:{onVine:()=>true,onRope:()=>true}};
const side=(L:any[],a:number,b:number)=>n(L,'move r',a,b)+n(L,'move l',a,b);
const cases:any={
 'vine: climbs up leaning up to 26 degrees (0.2-0.6 s): climbs, no side, no leap':()=>{const c=new Sc(),q=U(45,95);c.d(1,LX()+40,Y()).w(U(0,300)).k('a').m(1,U(-.48,.48)*q,-q,U(200,600)).w(200).k('m').w(500,2).k('b').u(1);return{sc:c,...V,ok:(L:any[],m:any)=>at(L,'climb',m.m,'0')==='-1'&&side(L,m.a,m.b-20)===0&&n(L,'jump ',m.a,m.b)===0}},
 'vine: climbs up leaning 27-45 degrees (0.25-0.6 s)':()=>{const c=new Sc(),q=U(45,95);c.d(1,LX()+40,Y()).w(U(0,300)).k('a').m(1,(rnd()<.5?1:-1)*U(.52,1)*q,-q,U(250,600)).w(200).k('m').w(500,2).k('b').u(1);return{sc:c,...V,ok:(L:any[],m:any)=>at(L,'climb',m.m,'0')==='-1'&&side(L,m.a,m.b-20)===0&&n(L,'jump ',m.a,m.b)===0}},
 'vine: climbs down leaning up to 30 degrees: no side':()=>{const c=new Sc(),q=U(45,95);c.d(1,LX()+40,Y()).w(U(0,300)).k('a').m(1,U(-.58,.58)*q,q,U(150,600)).w(200).k('m').w(500,2).k('b').u(1);return{sc:c,...V,ok:(L:any[],m:any)=>at(L,'climb',m.m,'0')==='1'&&side(L,m.a,m.b-20)===0}},
 'vine: climbs up, then the thumb hooks over 20-45 px sideways: climbs on, no side':()=>{const c=new Sc(),q=U(45,80);c.d(1,LX()+40,Y()).m(1,U(-6,6),-q,U(150,400)).w(U(0,500),2).k('a').m(1,(rnd()<.5?1:-1)*U(20,45),-U(0,12),U(150,500)).w(300,2).k('b').u(1);return{sc:c,...V,ok:(L:any[],m:any)=>side(L,m.a,m.b-20)===0}},
 'vine: climb held, thumb creeps sideways 20-45 px in 1-3 s: no side':()=>{const c=new Sc(),q=U(45,80);c.d(1,LX()+40,Y()).m(1,0,-q,U(150,400)).w(100).k('a').m(1,(rnd()<.5?1:-1)*U(20,45),U(-8,8),U(1000,3000)).w(200,2).k('b').u(1);return{sc:c,...V,ok:(L:any[],m:any)=>side(L,m.a,m.b-20)===0}},
 'vine: hangs, thumb resting, wobbles 8 px for 3 s: nothing':()=>{const c=new Sc();c.d(1,LX()+40,Y()).w(300).k('a').w(3000,8).k('b').u(1);return{sc:c,...V,ok:(L:any[],m:any)=>side(L,m.a,m.b-20)===0&&n(L,'jump ',m.a,m.b)===0}},
 'vine: hangs, resting thumb rolls 18-30 px sideways in 150-400 ms: nothing':()=>{const c=new Sc();c.d(1,LX()+40,Y()).w(U(300,1500),2).k('a').m(1,(rnd()<.5?1:-1)*U(18,30),U(-5,5),U(150,400)).w(400,2).k('b').u(1);return{sc:c,...V,ok:(L:any[],m:any)=>side(L,m.a,m.b-20)===0}},
 'vine: a push 60 px sideways, held: he goes that way':()=>{const c=new Sc();c.d(1,LX()+40,Y()).w(U(0,600),2).k('a').m(1,60,U(-5,5),U(100,250)).w(300).k('b').w(100).u(1);return{sc:c,...V,ok:(L:any[],m:any)=>side(L,m.a,m.b)>0}},
 'vine: leap off by a quick flick up and over':()=>{const c=new Sc(),d=rnd()<.5?1:-1;c.k('a').d(1,U(130,260),Y()).w(U(0,60)).m(1,d*U(25,75),-U(45,90),U(60,140)).k('b').u(1);return{sc:c,...V,ok:(L:any[],m:any)=>L.some((e:any)=>e.t>=m.a&&e.t<=m.b+80&&/^jump -?1/.test(e.a))}},
 'vine: leap by a flat flick, 60-75 degrees over':()=>{const c=new Sc(),d=rnd()<.5?1:-1,q=U(55,95);c.k('a').d(1,U(130,260),Y()).w(U(0,60)).m(1,d*q,-q*U(.27,.57),U(60,140)).k('b').u(1);return{sc:c,...V,ok:(L:any[],m:any)=>L.some((e:any)=>e.t>=m.a&&e.t<=m.b+80&&/^jump/.test(e.a))}},
 'vine: climbing, the same thumb flicks up and over to leap':()=>{const c=new Sc(),d=rnd()<.5?1:-1;c.d(1,U(130,260),Y()).m(1,0,-45,250).w(U(100,900),2).k('a').m(1,d*U(30,70),-U(45,80),U(60,130)).k('b').u(1);return{sc:c,...V,ok:(L:any[],m:any)=>L.some((e:any)=>e.t>=m.a&&e.t<=m.b+80&&/^jump -?1/.test(e.a))}},
 'rope: a push 60 px sideways':()=>{const c=new Sc();c.d(1,LX()+40,Y()).w(U(0,600),2).k('a').m(1,60,U(-5,5),U(100,250)).w(300).k('b').w(100).u(1);return{sc:c,...Rp,ok:(L:any[],m:any)=>side(L,m.a,m.b)>0}},
 'net: slides any way climbs (side 60)':()=>{const c=new Sc();c.d(1,LX()+40,Y()).w(U(0,600),2).k('a').m(1,60,U(-5,5),U(100,250)).w(300).k('b').w(100).u(1);return{sc:c,...Nt,ok:(L:any[],m:any)=>side(L,m.a,m.b)>0}},
 'grabs a vine in mid-air with the steering thumb still pushed right 40-60, held 2 s: stays on it':()=>{const c=new Sc();let on=false;c.d(1,LX(),Y()).m(1,U(40,60),0,150).w(400).k('a').w(2000,3).k('b').u(1);const q:any={sc:c,env:{onVine:()=>q.on},on:false};q.sc=c;return{sc:c,env:{},ok:()=>true}},
};
for(const [name,f] of Object.entries(cases) as any){for(const land of [0,1])for(const help of [0,1]){let o=0,w=0,lost=0,won=0,other=0;let ex='';for(let i=0;i<+N/4;i++){const q=f();if(land){for(const e of q.sc.e){e.x=e.x>195?e.x+454:e.x;e.y=e.y-370;}}const env={...(q.env??{}),W:land?844:390,assist:()=>!!help};const a=play(A,q.sc,env),b=play(B,q.sc,env),x=q.ok(a,q.sc.marks),y=q.ok(b,q.sc.marks);o+=+x;w+=+y;if(x&&!y){lost++;ex||=b.map(e=>`${e.t-1000}:${e.a}`).join(' ').slice(0,170);}if(y&&!x)won++;if(JSON.stringify(a)!==JSON.stringify(b))other++;}
 const T=+N/4;console.log(`${lost>T*.003?'LOST':'    '} ${(o/T*100).toFixed(1).padStart(5)} -> ${(w/T*100).toFixed(1).padStart(5)} %  lost ${lost} won ${won} differs ${other}  ${land?'side':'up  '} help ${help?'on ':'off'} ${name}${lost>T*.003?'\n        '+ex:''}`);}}
