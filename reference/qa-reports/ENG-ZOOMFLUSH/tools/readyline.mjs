// (ENG-ZOOMFLUSH: copied unchanged from ENG-SPIRE3/tools for the lead’s load-time item, base vs head)
// ENG-SPIRE3 job 2: the stage's start, as the game reports it under its card (stageReady.ts's "ready <id>: ... N ms" line, the dev
// server's console), and the time from the page's load to 'sloth-stage-live'. node readyline.mjs <url> <stage> <WxH> <reps>
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, stage = '4-9', size = '412x915', reps = '3'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const b = await chromium.launch();
for (let i = 0; i < Number(reps); i++) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  let ready = '';
  pg.on('console', (m) => { const t = m.text(); if (t.startsWith(`ready ${stage}:`)) ready = t; });
  await pg.addInitScript(() => { window.__live = -1; addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); }); });
  await pg.goto(url, { timeout: 120000 }); await pg.waitForTimeout(1500);
  await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
  await pg.goto(`${url}?autostart=1&level=${stage}`, { timeout: 180000 });
  await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 100 });
  const live = await pg.evaluate(() => Math.round(window.__live));
  console.log(`READY ${stage} ${size} rep ${i + 1}: live at ${live} ms from navigation; ${ready || 'no ready line'}`);
  await ctx.close();
}
await b.close();
