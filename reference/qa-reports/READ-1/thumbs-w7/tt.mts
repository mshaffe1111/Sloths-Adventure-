const [,, root,N='20000',seed0='1']=process.argv; const {TouchGestures}=await import(root+'/src/game/touchGestures.ts');
let s=+seed0;const rnd=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};const pick=<T,>(a:T[])=>a[Math.floor(rnd()*a.length)];
const bad:Record<string,{n:number,of:number,ex:string[]}>={L:{n:0,of:0,ex:[]},R:{n:0,of:0,ex:[]},J:{n:0,of:0,ex:[]},STUCK:{n:0,of:0,ex:[]}};
for(let c=0;c<+N;c++){let t=1000,dir='none',jumps=0;const sink:any={move:(d:string)=>dir=d,duck(){},jumpPress:()=>jumps++,jumpRelease(){},punch(){},punchCancel(){},kick(){},mega(){},climb(){},feedback(){}};
 const G:any=new TouchGestures(sink,()=>390,{steerHand:()=>'left',assist:()=>false,air:()=>false,megaReady:()=>true,refined:()=>true,kickNear:()=>true,onVine:()=>false,onSwing:()=>false,onRope:()=>false} as any);
 const pos=new Map<number,[number,number]>();const h:string[]=[];
 const W=(ms:number)=>{for(let i=0;i<ms;i+=30){t+=30;if(G.active)G.tick(t);}};
 const M=(id:number,x:number,y:number,ms:number)=>{const q=pos.get(id)!;const n=Math.max(2,Math.round(ms/16));for(let i=1;i<=n;i++){t+=16;G.move(id,q[0]+(x-q[0])*i/n,q[1]+(y-q[1])*i/n,t);}pos.set(id,[x,y]);};
 const D=(id:number)=>{const p:[number,number]=id===1?[60+rnd()*60,600+rnd()*80]:[280+rnd()*60,600+rnd()*80];pos.set(id,p);G.down(id,p[0],p[1],t);t+=16;h.push(`${id===1?'L':'R'} down`);};
 const U=(id:number)=>{const q=pos.get(id)!;G.up(id,q[0],q[1],t);pos.delete(id);t+=16;h.push(`${id===1?'L':'R'} up`);if(!pos.size){W(30);bad.STUCK.of++;if(dir!=='none'){bad.STUCK.n++;if(bad.STUCK.ex.length<4)bad.STUCK.ex.push(h.join(' > '));}}};
 const n=3+Math.floor(rnd()*7);
 for(let k=0;k<n;k++){const id=pick([1,2]);const w=pick([40,120,300,700]);W(w);h.push(`(${w})`);
  if(!pos.has(id)){D(id);continue;}
  const q=pos.get(id)!,nm=id===1?'L':'R';const a=pick(['push','push','flickup','slideup','up','slidedown']);
  if(a==='up')U(id);
  else if(a==='push'){const lo=id===1?20:210,hi=id===1?185:375;let d=pick([-1,1]);if(q[0]+d*70<lo||q[0]+d*70>hi)d=-d;if(q[0]+d*70<lo||q[0]+d*70>hi)continue;W(150);M(id,q[0]+d*70,q[1],280);W(120);h.push(`${nm} push ${d>0?'right':'left'}`);
    const want=d>0?'right':'left';if(id===1){bad.L.of++;if(dir!==want){bad.L.n++;if(bad.L.ex.length<400)bad.L.ex.push(h.join(' > ')+` [${dir}]`);}}
    else if(!pos.has(1)){bad.R.of++;if(dir!==want){bad.R.n++;if(bad.R.ex.length<400)bad.R.ex.push(h.join(' > ')+` [${dir}]`);}}}
  else if(a==='flickup'){const j=jumps;W(60);M(id,q[0],Math.max(300,q[1]-75),64);h.push(`${nm} flick up`);const stay=rnd()<.5;if(!stay)U(id);W(30);const key=stay?'JS':'J';(bad as any)[key]??={n:0,of:0,ex:[]};const B=(bad as any)[key];B.of++;if(jumps===j){B.n++;if(B.ex.length<400)B.ex.push(h.join(' > '));}else if(stay)M(id,q[0],q[1],120);}
  else if(a==='slideup'){M(id,q[0],Math.max(300,q[1]-60),350);h.push(`${nm} slide up`);}
  else {M(id,q[0],Math.min(760,q[1]+50),300);h.push(`${nm} slide down`);}
 }
 for(const id of [...pos.keys()])U(id);
}
for(const [k,b] of Object.entries(bad)){b.ex.sort((x,y)=>x.length-y.length);console.log(k,`${b.n}/${b.of}`);for(const x of b.ex.slice(0,5))console.log('    ',x);}
