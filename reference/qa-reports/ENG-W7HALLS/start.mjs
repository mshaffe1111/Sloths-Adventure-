import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const S='/tmp/claude-0/s/017655336675/scratchpad/st/'; import fs from 'node:fs'; fs.mkdirSync(S,{recursive:true});
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
for (const [n,W,H] of [['up',390,844],['side',844,390]]) {
  const page = await (await b.newContext({ viewport:{width:W,height:H}, deviceScaleFactor:1, isMobile:true, hasTouch:true })).newPage();
  await page.addInitScript(() => { window.ENG = () => (typeof window.__engine === 'function' ? window.__engine() : window.__engine); });
  await page.goto('http://127.0.0.1:5260/?fixture=golem-hall');
  await page.waitForFunction(() => window.ENG?.()?.pieces?.some((q) => q.kind === 'hall') && window.ENG().player.grounded, null, { timeout: 60000 });
  await page.evaluate(() => { const key=(k,t)=>window.dispatchEvent(new KeyboardEvent(t,{key:k,code:k,bubbles:true})); key('ArrowRight','keydown'); const iv=setInterval(()=>{ const e=window.ENG(),h=e.pieces.find((q)=>q.kind==='hall'),s=h.runs[0],x=e.player.x-h.rows[0].x; if(x>330){ key('ArrowRight','keyup'); clearInterval(iv);} },16); });
  for (let k=0;k<12;k++) { await page.screenshot({path:`${S}${n}-${String(k).padStart(2,'0')}.png`}); console.log(n,k,await page.evaluate(()=>{const e=window.ENG(),h=e.pieces.find((q)=>q.kind==='hall'),s=h.runs[0]; return `${e.gameTime.toFixed(1)} x ${(e.player.x-h.rows[0].x).toFixed(0)} counts ${s?.counts?.toFixed(1)} met ${s?.met?.toFixed(1)} ride ${!!s?.ride} card ${document.documentElement.dataset.hudCard}`})); await page.waitForTimeout(430); }
}
await b.close();
