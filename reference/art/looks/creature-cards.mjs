import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'); const [port,tree]=process.argv.slice(2), out='/tmp/claude-0/s/955264230877/scratchpad/jcs';
const IDS=JSON.parse(execSync('npx tsx tools/perf/clipseed.ts',{cwd:tree,maxBuffer:1e8}).toString()); const src=fs.readFileSync(tree+'/tools/perf/clipcheck.mjs','utf8'); const i=src.indexOf('async function seed('),j=src.indexOf('\n}\n',i)+2; const seed=new Function('IDS','return '+src.slice(i,j))(IDS);
const b=await chromium.launch();
for (const [w,h] of [[412,915],[915,412]]) { const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:true,isMobile:true,serviceWorkers:'block'}), p=await c.newPage(); p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
 const U=`http://127.0.0.1:${port}/?lessons=off`; await p.goto(U,{timeout:120000}); await p.waitForFunction(()=>typeof window.__play==='function',null,{timeout:120000}); await seed(p,'done'); await p.goto(U); await p.waitForTimeout(3000);
 const click=async(s)=>{const l=p.locator(s).first(); await l.waitFor({timeout:30000}); await l.evaluate(e=>e.click()); await p.waitForTimeout(400);};
 if(!(await p.locator('.ttl-leaf-satchel').count())) console.log('no satchel', (await p.locator('body').innerText()).slice(0,200));
 await click('.ttl-leaf-satchel'); await p.waitForTimeout(800); console.log(await p.locator('.sh-tab').allInnerTexts());
 await click('.sh-tab:has-text("Creatures")'); await p.waitForTimeout(1200); const T=await p.locator('.tr-card').allInnerTexts(); if(w<h) console.log(T.map(t=>t.split('\n')[0]).join(' | '));
 for (const re of [/eagle/i,/harpy/i,/jaguar/i,/butler/i]) { const k=T.findIndex(t=>re.test(t)); if(k<0){console.log('none',re.source);continue;} await p.locator('.tr-card').nth(k).evaluate(e=>e.scrollIntoView({block:'center'})); await p.waitForTimeout(500); await p.screenshot({path:`${out}/c-${w>h?"s":"u"}-${re.source}.jpg`,type:'jpeg',quality:92}); }
 await c.close(); }
await b.close();
