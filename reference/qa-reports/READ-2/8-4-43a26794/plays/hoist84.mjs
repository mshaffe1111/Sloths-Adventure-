// how forgiving is the tall flower: real touches, both flicks, gap and offset varied. node reach84.mjs <flower x> <floor y> <row>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire('/tmp/claude-0/s/006933365555/scratchpad/wt76/package.json')('playwright'); const dist='/tmp/claude-0/s/006933365555/scratchpad/wt87/tools/testlink/dist-toy-w84level';
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'}; const f=http.createServer((q,r)=>{const p=path.join(dist,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html')); if(!fs.existsSync(p)){r.statusCode=404;r.end();return;} r.setHeader('content-type',T[path.extname(p)]??'application/octet-stream'); fs.createReadStream(p).pipe(r);}); await new Promise(o=>f.listen(0,'127.0.0.1',o));
const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),p=await c.newPage(),cdp=await c.newCDPSession(p),T0=Date.UTC(2026,0,1,12);
await p.clock.install({time:T0}); await p.clock.pauseAt(T0+1000); await p.goto(`http://127.0.0.1:${f.address().port}/index.html`); for(let i=0;i<300;i++){await p.clock.runFor(34); await new Promise(o=>setTimeout(o,20)); if(await p.evaluate(()=>(window.__toy?.engine?.()?.gameTime??0)>0.1))break;}
const run=async(ms)=>{let top=1e9;for(let t=0;t<ms;t+=17){await p.clock.runFor(17); top=Math.min(top,await p.evaluate(()=>window.__toy.engine().player.y));}return top;};
const flick=async(hold)=>{const s=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts}); await s('touchStart',[{id:2,x:292,y:633}]); await s('touchMove',[{id:2,x:292,y:600}]); await run(17); await s('touchMove',[{id:2,x:292,y:569}]); const t=await run(hold); await s('touchEnd',[]); return t;};

// one leap up to the next bough (75-80 px higher), thumb held to the end or let go in the air; does he get up when he meets its end?
const st=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts}).catch(()=>{}), P=()=>p.evaluate(()=>{const q=window.__toy.engine().player;return [Math.round(q.x),Math.round(q.y),q.grounded,Math.round(q.vx||0)];});
for(const [name,edge,dir,top] of [['8360>8250',8360,-1,2270],['13530>13630',13530,1,2200]]) for(const letgo of [1,2]) for(const off of [25,60,95,130]) {
 const x0=edge-dir*(off+80); await p.evaluate(([x,y])=>{const e=window.__toy.engine(),q=e.player;q.x=x;q.y=y-2;q.vx=0;q.vy=0;},[x0,dir<0?2350:2275]); await run(500);
 const L1={id:1,x:97,y:633}; await st('touchStart',[L1]); L1.x+=44*dir; await st('touchMove',[L1]); let g=0; while(g++<80){await run(17); const q=await P(); if((edge-q[0])*dir<off) break;}
 const from=await P(); const R1={id:2,x:292,y:633}; await st('touchStart',[L1,R1]); R1.y-=33; await st('touchMove',[L1,R1]); await run(17); R1.y-=31; await st('touchMove',[L1,R1]); await run(300); await st('touchEnd',[L1]); 
 let tr=[],end; for(let i=0;i<60;i++){ if(letgo&&i===(letgo===1?6:14)) await st('touchEnd',[]); await run(17); const q=await P(); tr.push(q); if(q[2]&&i>2){end='UP '+q.slice(0,2); if(q[1]!==top) end='floor '+q.slice(0,2); break;} if(q[1]>2420){end='FELL, deepest side x '+Math.round(q[0]);break;} }
 console.log(`${name} thumb ${letgo?('let go '+(letgo===1?0.1:0.24)+' s after the flick'):'held'} from ${off} px before the end: ${end}; near the lip: ${tr.filter(q=>q[1]>top-20&&q[1]<top+90).map(q=>q.slice(0,2).join(',')).slice(0,7).join(' ')}`); await st('touchEnd',[]); await run(900);
}
await b.close(); process.exit(0);
