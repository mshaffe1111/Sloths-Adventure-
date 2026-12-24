// th.mjs <port> <gesture|pad> <upright|sideways> <ctl> <name>
import { createRequire } from 'node:module';import http from 'node:http';import fs from 'node:fs';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/x.js')('playwright');
const [port,mode,orient,ctl,name]=process.argv.slice(2);const out=`${process.env.OUTD}/${name}`;fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const vp=orient==='upright'?{width:390,height:844}:{width:844,height:390};
const ctx=await b.newContext({viewport:vp,deviceScaleFactor:1,isMobile:true,hasTouch:true});await ctx.route(/script\.google\.com/,r=>r.abort());
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
await ctx.addInitScript((m)=>{Object.defineProperty(Event.prototype,'timeStamp',{get(){return performance.now();},configurable:true});window.__gt=()=>{const e=typeof window.__engine==='function'?window.__engine():null;return e?+e.gameTime?.toFixed(2):0;};
 try{localStorage.setItem('sloth_difficulty','normal');localStorage.setItem('sloth_lessons','["foe","nostomp","eagle","tough","gap","climb","climbdown","swing","rope","bounce","crumble","moving","water","fruit","heart","cage","idol","power","checkpoint","shrine"]');if(m==='pad')localStorage.setItem('sloth_ctl_style','pad');}catch{}},mode);
await p.clock.install();await p.goto(`http://127.0.0.1:${port}/`,{timeout:90000});const c=await ctx.newCDPSession(p);await p.clock.pauseAt(new Date(Date.now()+3000));await p.clock.runFor(1500);
let T=0,shots=true;const run=async ms=>{let left=ms;while(left>0){const d=Math.min(33,left);await p.clock.runFor(d);left-=d;T+=d;if(shots&&Math.floor(T/300)!==Math.floor((T-d)/300))await p.screenshot({type:'jpeg',quality:75,path:`${out}/f${(T/1000).toFixed(1).padStart(5,'0')}.jpg`});}};
const F=new Map();const te=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts});const pts=()=>[...F].map(([id,q])=>({id,x:q.x,y:q.y}));
const st=()=>p.evaluate(()=>{const e=window.__engine?.();if(!e?.player)return null;const q=e.player;return {t:+e.gameTime.toFixed(2),x:Math.round(q.x),y:Math.round(q.y),vx:Math.round(q.vx||0),vy:Math.round(q.vy||0),hp:q.hp,lv:e.lives,g:!!(q.grounded),cl:!!q.climbing,i:(s=>(s.left?"L":"")+(s.right?"R":"")+(s.up?"U":"")+(s.down?"D":"")+(s.jumpHeld?"J":""))(e.input.state),m:q.isMega||q.megaTimer>0?1:0,an:q.state||q.anim||""};});
// ops: D<id>,x,y down; M<id>,x,y[,ms] slide there over ms; U<id> lift; W<ms>
const op=async(tok,tr)=>{const k=tok[0],a=tok.slice(1).split(',').map(Number);
 if(k==='D'){F.set(a[0],{x:a[1],y:a[2]});await te('touchStart',pts());await run(16);}
 else if(k==='M'){const q=F.get(a[0]);const n=Math.max(1,Math.round((a[3]??90)/16)),x0=q.x,y0=q.y;for(let i=1;i<=n;i++){q.x=x0+(a[1]-x0)*i/n;q.y=y0+(a[2]-y0)*i/n;await te('touchMove',pts());await run(16);}}
 else if(k==='U'){const q=F.get(a[0]);if(q){F.delete(a[0]);await te('touchEnd',[{id:a[0],x:q.x,y:q.y}]);}await run(16);}
 else if(k==='W')await run(a[0]);
 const s=await st();tr.push(`${tok}→${s?`x${s.x} y${s.y} v${s.vx}/${s.vy} [${s.i}]${s.an}${s.g?'':' air'}${s.cl?' climb':''}`:'-'}`);};
let busy=Promise.resolve();
http.createServer((q,r)=>{let d='';q.on('data',x=>d+=x);q.on('end',()=>{busy=busy.then(async()=>{try{
 if(q.url==='/ev'){r.end(JSON.stringify(await p.evaluate(d)));return;}
 if(q.url==='/shots'){shots=d.trim()==='1';r.end('ok');return;}
 const tr=[];for(const tok of d.trim().split(/\s+/).filter(Boolean))await op(tok,tr);r.end(`T${(T/1000).toFixed(1)} `+tr.join('  ')+(errs.length?` ERRS ${errs.length} ${errs[0]}`:'')+'\n');}catch(e){r.end('ERR '+e.message);}});});}).listen(+ctl,'127.0.0.1');
