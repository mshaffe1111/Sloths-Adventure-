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
const cases:any={
 'lazy flick (150-320 ms, 50-90 px) of the right, stays; the left comes down in it and pushes right: one jump, and he runs':()=>{const c=new Sc(),q=U(50,90),n1=U(.2,.9);c.k('a').d(2,RX(),Y()).w(U(0,60));const T=U(150,320);c.m(2,0,-q*n1,T*n1);c.d(1,LX(),Y());c.m(2,0,-q*(1-n1),T*(1-n1)).m(1,U(35,65),0,U(100,250)).w(150).k('b').w(200).u(2).u(1);return{sc:c,ok:(L:any[],m:any)=>n(L,'jump ',m.a,m.b)===1&&at(L,'move',m.b,'none')==='right'}},
 'the same, the left comes 30-200 ms after the flick':()=>{const c=new Sc();c.k('a').d(2,RX(),Y()).w(U(0,60)).m(2,0,-U(50,90),U(150,320)).w(U(30,200)).d(1,LX(),Y()).m(1,U(35,65),0,U(100,250)).w(150).k('b').w(200).u(2).u(1);return{sc:c,ok:(L:any[],m:any)=>n(L,'jump ',m.a,m.b)===1&&at(L,'move',m.b,'none')==='right'}},
 'the other way round: left flicks lazily, right comes and taps: one jump, one punch':()=>{const c=new Sc();c.k('a').d(1,LX(),Y()).w(U(0,60)).m(1,0,-U(50,90),U(150,320)).d(2,RX(),Y()).w(U(30,110)).u(2).w(250).k('b').u(1);return{sc:c,ok:(L:any[],m:any)=>n(L,'jump ',m.a,m.b)===1&&n(L,'punch',m.a,m.b)-n(L,'unpunch',m.a,m.b)>=1}},
 'right creeps up 25-45 slowly, the left comes to steer: runs, no jump':()=>{const c=new Sc();c.k('a').d(2,RX(),Y()).m(2,0,-U(25,45),U(500,1200)).d(1,LX(),Y()).m(1,U(35,65),0,U(100,250)).w(250).k('b').u(2).u(1);return{sc:c,ok:(L:any[],m:any)=>n(L,'jump ',m.a,m.b)===0&&at(L,'move',m.b,'none')==='right'}},
 'right rests, left comes to steer: no jump':()=>{const c=new Sc();c.k('a').d(2,RX(),Y()).w(U(100,900),3).d(1,LX(),Y()).m(1,U(35,65),U(-15,5),U(100,250)).w(250,3).k('b').u(2).u(1);return{sc:c,ok:(L:any[],m:any)=>n(L,'jump ',m.a,m.b)===0&&at(L,'move',m.b,'none')==='right'}},
 'right steers, left comes and flicks quickly: jump, runs on':()=>{const c=new Sc();c.d(2,U(230,280),Y()).m(2,U(40,60),0,150).w(300,2).k('a').d(1,LX(),Y()).m(1,0,-U(50,100),U(50,140)).w(100).k('b').w(100).u(1).w(100).u(2);return{sc:c,ok:(L:any[],m:any)=>n(L,'jump ',m.a,m.b)===1&&at(L,'move',m.b,'none')==='right'}},
};

// the same right-hand flick four ways: alone; with a left thumb that comes down in the middle of it; or just after; or was there, running, before
const go=(X:any,q:number,T:number,how:string,help:boolean,stay:boolean)=>{const c=new Sc();let m0=0;
 if(how==='before'){c.d(1,90,640).m(1,45,0,120).w(300);}
 c.k('a');c.d(2,300,650).w(30);const half=how==='middle';
 if(half){c.m(2,0,-q/2,T/2);c.d(1,90,640);c.m(2,0,-q/2,T/2);}else c.m(2,0,-q,T);
 if(!stay)c.u(2);
 if(how==='after'){c.w(40);c.d(1,90,640);}
 if(how==='middle'||how==='after')c.m(1,45,0,150);
 c.w(500).k('b');if(stay)c.u(2);if(how!=='alone')c.u(1);
 const L:any[]=play(X,c,{assist:()=>help}),j=L.find(e=>e.t>=c.marks.a&&e.a.startsWith('jump '));return j?String(j.t-c.marks.a):'-';};
for(const stay of [true,false])for(const [nm,X] of [['0.10.23',null],['aa0ab20bf',A],['e23be3af5',B]] as any){if(!X)continue;for(const how of ['alone','before','middle','after']){const row=[];for(const [q,T] of [[60,80],[60,120],[60,160],[60,200],[60,250],[60,320],[80,200],[80,300],[45,120],[45,200]])row.push(`${q}px/${T}ms ${go(X,q,T,how,false,stay)}`);console.log(stay?'stays ':'lifts ',nm,'| the left thumb:',how.padEnd(6),'| jump at ms:',row.join('  '));}}
