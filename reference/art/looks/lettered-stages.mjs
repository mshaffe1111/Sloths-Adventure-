// node places.mjs <port> <tree> <tag> <stage> <guardian name> <map world> <out>
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [port, tree, tag, stage, name, mapW, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const IDS = JSON.parse(execSync('npx tsx tools/perf/clipseed.ts', { cwd: tree, maxBuffer: 1e8 }).toString());
const src = fs.readFileSync(tree + '/tools/perf/clipcheck.mjs', 'utf8'); const i = src.indexOf('async function seed('), j = src.indexOf('\n}\n', i) + 2; const seed = new Function('IDS', 'return ' + src.slice(i, j))(IDS);
const b = await chromium.launch(); const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await ctx.route(/script\.google\.com/, (r) => r.abort());
const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 200))); const U = `http://127.0.0.1:${port}/?lessons=off`;
await p.goto(U, { timeout: 180000 }); await p.waitForFunction(() => typeof window.__story === 'function', null, { timeout: 180000 }); await seed(p, 'done'); await p.evaluate(()=>{ for (const id of ['4-D','5-M','S-1']) localStorage.setItem('sloth_lvl_'+id, JSON.stringify({completed:true,stars:3,highScore:5000,bestTime:150})); localStorage.setItem('x','1'); });
await p.evaluate(() => { localStorage.setItem('sloth_lvl_S-1', JSON.stringify({ completed: true, stars: 3, highScore: 5000, bestTime: 150 })); });
const click = async (s) => { await p.locator(s).first().evaluate((e) => e.click()); await wait(500); };
const home = async () => { await p.goto(U); await p.waitForSelector('.ttl-leaf-satchel', { timeout: 60000 }); await wait(500); };

const step=async(n,f)=>{try{await f();}catch(e){console.log('MISS',n,e.message.split('\n')[0].slice(0,150));}};
const pic=(n)=>p.screenshot({path:out+'/ls-'+n+'.png'});
await p.evaluate(()=>{ for (const k of Object.keys(localStorage)) if (/^sloth_lvl_/.test(k)) {} }).catch(()=>{});
for (const [n,w,h] of [['sideS',568,320]]) { await p.setViewportSize({width:w,height:h});
 await step('pause',async()=>{ await p.goto(U); await p.waitForFunction(()=>typeof window.__play==='function'); await wait(300); await p.evaluate(()=>window.__play('5-M')); await wait(6000); const m=p.locator('button[aria-label*="enu" i],button[aria-label*="ause" i]').first(); await m.evaluate(e=>e.click()); await wait(900); await pic('pause-'+n); });

 await step('map',async()=>{ await home(); await click('.ttl-leaf >> nth=0'); await p.waitForSelector('.wm-head',{timeout:30000}); await wait(600); for (let k=0;k<12;k++) { if (/Mist Cascades/.test(await p.locator('.wm-head').innerText())) break; const t=await p.locator('.wm-head').innerText(); const m=t.match(/world (\d+)/i); await click(+((m||[])[1]||1)<4?'.wm-arrow[aria-label="Next world"]':'.wm-arrow[aria-label="Previous world"]'); }
  for (const id of ["Dot's stage"]) { const nd=p.locator('.map-node[aria-label^="'+id+'"]').first(); if (!/\bsel\b/.test(await nd.getAttribute('class'))) await nd.evaluate(e=>e.click()); await wait(600); await pic('map4-'+n); }
  await click('.wm-arrow[aria-label="Next world"]'); await wait(700); const nd=p.locator('.map-node[aria-label^="Meeca"]').first(); if (!/\bsel\b/.test(await nd.getAttribute('class'))) await nd.evaluate(e=>e.click()); await wait(600); await pic('map5-'+n); });
 await step('journal',async()=>{ await home(); await click('.ttl-leaf-satchel'); await wait(1000); await click('.sh-tab:has-text("Journal")'); await wait(800); for (let k=0;k<60&&(await p.locator('.jb-arrow[aria-label="Turn back a page"]:not([disabled])').count());k++) { await p.locator('.jb-arrow[aria-label="Turn back a page"]').first().evaluate(e=>e.click()); await wait(40); }
  for (let k=0;k<60;k++) { await wait(120); const T=(await p.locator('.jb-page').allInnerTexts()).join(' '); if (/On the March North/.test(T)) { const el=p.locator('text=/On the March North/').last(); await el.evaluate(e=>e.scrollIntoView({block:'center'})); await wait(200); await pic('journal-'+n); break; } await p.locator('.jb-arrow:not([aria-label="Turn back a page"]):not([disabled])').last().evaluate(e=>e.click()); } });
 await step('medals',async()=>{ await home(); await click('.ttl-leaf-satchel'); await wait(1000); await click('.sh-tab:has-text("Trophies")'); await wait(900); for (const [k,t] of [['a','Not One Scratch'],['b','Her Own Way']]) { const c=p.locator('button',{hasText:t}).first(); await c.evaluate(e=>{e.scrollIntoView({block:'center'});e.click();}); await wait(700); await pic('medal'+k+'-'+n); const x=p.locator('[aria-label*="lose"]').last(); if (await x.count()) await x.evaluate(e=>e.click()); await wait(400); } });
}
await b.close();