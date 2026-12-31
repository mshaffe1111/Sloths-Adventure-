// node places.mjs <port> <tree> <tag> <stage> <guardian name> <map world> <out>
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [port, tree, tag, stage, name, mapW, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const IDS = JSON.parse(execSync('npx tsx tools/perf/clipseed.ts', { cwd: tree, maxBuffer: 1e8 }).toString());
const src = fs.readFileSync(tree + '/tools/perf/clipcheck.mjs', 'utf8'); const i = src.indexOf('async function seed('), j = src.indexOf('\n}\n', i) + 2; const seed = new Function('IDS', 'return ' + src.slice(i, j))(IDS);
const b = await chromium.launch(); const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await ctx.route(/script\.google\.com/, (r) => r.abort());
const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 200))); const U = `http://127.0.0.1:${port}/?lessons=off`;
await p.goto(U, { timeout: 180000 }); await p.waitForFunction(() => typeof window.__story === 'function', null, { timeout: 180000 }); await seed(p, 'done');
await p.evaluate(() => { localStorage.setItem('sloth_lvl_S-1', JSON.stringify({ completed: true, stars: 3, highScore: 5000, bestTime: 150 })); });

const [,,,,,,,,,list='']=process.argv; let bad=0;
p.on('console',(m)=>{ if(m.type()==='error'&&!/favicon|ERR_FAILED|script.google/.test(m.text())) console.log('CON',m.text().slice(0,160)); });
for (const [n,w,h] of [['up',412,915],['side',844,390]].filter((x)=>x[0]===process.env.WAY)) for (const it of (process.env.LIST||'').split(',')) { const [st,scr]=it.split(':'); await p.setViewportSize({width:w,height:h}); await p.goto(U); await p.waitForFunction(()=>typeof window.__story==='function'); await wait(300); await p.evaluate(([a,b])=>window.__story(a,b),[st,scr]); await wait(1800);
 let k=0; for (;k<60;k++) { const nx=p.locator('button:visible').filter({hasText:/^\s*(Next|Onward|The End|Continue|Begin|Fight!?|Go in|Next scene)\s*$/}).last(); await wait(1100); await p.screenshot({path:out+'/st-'+n+'-'+st+'-'+scr+'-'+String(k).padStart(2,'0')+'.jpg',type:'jpeg',quality:70}); const was=await p.locator('body').innerText(); if(!(await nx.count())) { console.log('no next',st,scr,k,(await p.locator('button:visible').allInnerTexts()).join('|').slice(0,120)); break; } const lab=(await nx.innerText()).trim(); await nx.evaluate(e=>e.click()); await wait(350); if (await p.locator('body').innerText()===was) { await nx.evaluate(e=>e.click()).catch(()=>{}); } if (!/^Next$/.test(lab)) { console.log(n,st,scr,k+1,'pictures, last button',lab); break; } } }
await b.close();