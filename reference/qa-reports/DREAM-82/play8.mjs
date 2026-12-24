/** 8-2's toy by real touches: two thumbs, as a child holds a phone. args: up|side, hand's delay (s), way, pictures' folder */
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire(process.cwd() + '/package.json')('playwright');
const [,, face='up', late='0.3', way='door', dir='', every='250', max='60'] = process.argv; const [W,H] = face==='up'?[390,844]:[844,390]; if (dir) fs.mkdirSync(dir,{recursive:true});
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ viewport:{width:W,height:H}, deviceScaleFactor: 1.5, isMobile:true, hasTouch:true }), page = await ctx.newPage();
page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0,300)));
await page.goto(process.env.URL8 ?? 'http://127.0.0.1:5270/', { timeout: 120000 }); await page.waitForFunction(() => window.__toy?.engine()?.pieces?.some(q => q.kind==='dream'), null, { timeout: 90000 });
if (way !== 'door') { await page.evaluate((w)=>{ window.__toy.way?.(w); }, way); await page.waitForTimeout(1500); }
const cdp = await ctx.newCDPSession(page), send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
const look = () => page.evaluate(() => { const e = window.__toy.engine(), h = e.pieces.find(q => q.kind==='dream'), p = e.player; return { t:e.gameTime, x:p.x, y:p.y, g:p.grounded, vy:p.vy, w:h.world, hang:h.hangs?.i ?? null, off:h.off, falls:h.falls, doors:h.doors, over:!!e.isVictory || !!e.exitTotemReached, plan: h.plan?.(p.x,p.y) ?? null, log:h.log.length }; });
let held = null, k = 0, want = null, since = 0; const L = (d) => ({ x: W*0.24 + d*50, y: H*0.82, id: 1 });
const steer = async (d) => { if ((held?.d ?? 0) === d) return; if (held) { await send('touchEnd', [L(held.d)]); held = null; } if (d) { await send('touchStart',[{...L(0)}]); await send('touchMove',[L(d*0.5)]); await send('touchMove',[L(d)]); held = { d }; } };
const flick = async (long=200) => { const R = (dy) => ({ x: W*0.78, y: H*0.82 - dy, id: 2 }), o = held ? [L(held.d)] : []; await send('touchStart',[...o,R(0)]); await send('touchMove',[...o,R(24)]); await send('touchMove',[...o,R(56)]); await page.waitForTimeout(long); await send('touchEnd', [R(56)]); };
export { page, look, steer, flick };
const T0 = Date.now(); let last = -1, pic = 0; const shots = dir ? setInterval(async () => { if (Date.now()-pic < +every) return; pic = Date.now(); const i = String(k++).padStart(3,'0'); await page.screenshot({ path: `${dir}/${face}-${i}.jpg`, type:'jpeg', quality: 72 }).catch(()=>{}); }, 60) : null;
const { hand } = await import(process.env.HAND ?? './hand8.mjs');
await hand({ page, look, steer, flick, late: +late * 1000, way, max: +max * 1000 });
clearInterval(shots); await page.waitForTimeout(600); console.log(face, late, JSON.stringify(await page.evaluate(() => { const e = window.__toy.engine(), h = e.pieces.find(q => q.kind==='dream'); return { t: +e.gameTime.toFixed(1), falls: h.falls, doors: h.doors, log: h.log.map(q => `${q.t.toFixed(1)} ${q.what} ${q.at}`) }; })));
await b.close();
