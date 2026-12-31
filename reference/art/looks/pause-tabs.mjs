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
for (const [n,w,h] of [['568',568,320],['640',640,360],['667',667,375],['740',740,360],['801',801,390],['844',844,390]].filter(q=>q[0]===process.env.SZ)) { await p.setViewportSize({width:w,height:h}); await p.goto(U); await p.waitForFunction(()=>typeof window.__play==='function'); await wait(300); await p.evaluate(()=>window.__play('1-1')); await wait(5000); const m=p.locator('button[aria-label*="enu" i],button[aria-label*="ause" i]').first(); await m.evaluate(e=>e.click()); await wait(900); console.log(n,'cut tiles:',JSON.stringify(await p.locator('.pm-tile').evaluateAll(e=>e.map(x=>{const r=x.getBoundingClientRect(),b=x.querySelector('b').getBoundingClientRect();return [x.querySelector('b').innerText,Math.round(b.left-r.left),Math.round(r.right-b.right)]})))); console.log(n, JSON.stringify(await p.locator('.pm-tabs .st-tab').evaluateAll(e=>e.map(x=>{const r=x.getBoundingClientRect();const k=[...x.children].map(c=>c.getBoundingClientRect());return [x.innerText.trim(),Math.round(r.width)+'x'+Math.round(r.height),'over',Math.round(Math.max(...k.map(q=>q.right))-r.right),Math.round(r.left-Math.min(...k.map(q=>q.left))),x.scrollWidth-x.clientWidth,x.scrollHeight-x.clientHeight]})))); await p.screenshot({path:out+'/tb-'+n+'.png'}); }
await b.close();