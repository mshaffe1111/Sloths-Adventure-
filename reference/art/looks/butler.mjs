import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'); const [port,tree,tag]=process.argv.slice(2), out='/tmp/claude-0/s/955264230877/scratchpad/bug'; fs.mkdirSync(out,{recursive:true});
const IDS=JSON.parse(execSync('npx tsx tools/perf/clipseed.ts',{cwd:tree,maxBuffer:1e8}).toString()); const src=fs.readFileSync(tree+'/tools/perf/clipcheck.mjs','utf8'); const i=src.indexOf('async function seed('),j=src.indexOf('\n}\n',i)+2; const seed=new Function('IDS','return '+src.slice(i,j))(IDS);
const b=await chromium.launch();
for (const [w,h] of [[412,915],[915,412]]) { const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:true,isMobile:true,serviceWorkers:'block'}), p=await c.newPage(); p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
if(process.env.OLD) await p.route(/butler-poses/,r=>/\?import/.test(r.request().url())?r.continue():r.fulfill({path:process.env.OLD,contentType:'image/webp'}));
const U=`http://127.0.0.1:${port}/?lessons=off`; await p.goto(U,{timeout:120000}); await p.waitForFunction(()=>typeof window.__play==='function',null,{timeout:120000}); await seed(p,'done');
for (const lv of ['5-6','5-9']) { await p.goto(U); await p.waitForFunction(()=>typeof window.__play==='function'); await p.waitForTimeout(500);
 await p.evaluate((l)=>{window.__G=()=>typeof window.__engine==='function'?window.__engine():window.__engine;window.__play(l);},lv); await p.waitForFunction(()=>window.__G?.()?.player,null,{timeout:60000}); await p.waitForTimeout(3500);
 const L=await p.evaluate(()=>{const e=window.__G(); const seen=new Set(), r=[]; const go=(o,d,path)=>{ if(!o||typeof o!=='object'||seen.has(o)||d>4) return; seen.add(o); for(const k of Object.keys(o)){ const v=o[k]; if((k==='pourers'||k==='cuppers')&&Array.isArray(v)){ for(const q of v) r.push([k,Math.round(q.x??(q.x0+q.x1)/2),q.y,path]); } else if(v&&typeof v==='object'&&!(v instanceof Node)&&!ArrayBuffer.isView(v)) go(v,d+1,path+'.'+k);} }; go(e,0,'e'); return r;});
 console.log(lv,JSON.stringify(L)); const pick=[L.find(q=>q[0]==='pourers'),L.find(q=>q[0]==='cuppers')].filter(Boolean);
 for (const q of pick) { await p.evaluate(([,x,y])=>{const P=window.__G().player; clearInterval(window.__hp); window.__hp=setInterval(()=>{P.x=x-120;P.y=y-110;P.vx=0;P.vy=0;P.invulnerable=9;P.invulnerableTimer=9;},16);},q);
  for(let k=0;k<4;k++){ await p.waitForTimeout(k?900:2500); await p.screenshot({path:`${out}/${tag}-${lv}-${q[0]}-${w>h?'s':'u'}-${k}.jpg`,type:'jpeg',quality:92}); } } }
await c.close(); }
await b.close();
