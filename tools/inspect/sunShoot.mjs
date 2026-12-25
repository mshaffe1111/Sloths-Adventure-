/**
 * THE SUN AND ITS LEAVES ON THE REAL PAGE, step by step, both ways up (8-1; ENG-W5T): TOY=w81 npx vite -c tools/testlink/vite.testlink.config.ts --port 5281, then
 *   node tools/inspect/sunShoot.mjs <out dir> [way number: 0 the whole level] [style] [seconds] [a still every n steps] [react]      by the page's own touches (sunHand.ts). ONLY=upright|sideways; AT=n: put on tree n's bough; style none: he does nothing; LOOKS=n: n steps on every leaf. In the quiet place he stands in the patch for 5 s. HASTY=0..1: so often he does not wait for the lights on the way out. FIND=1: he waits on the leaf under the find till it folds
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, way = '0', style = 'middle', secs = '12', every = '30', react = '9'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch(); let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].filter(([n]) => !process.env.ONLY || process.env.ONLY === n).map(async ([name, width, height]) => {
  const page = await (await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true })).newPage(); page.on('pageerror', (e) => { bad++; console.log(name, e.message.slice(0, 300)); });
  await page.goto(`http://127.0.0.1:${process.env.PORT || 5281}/`, { timeout: 180000 });
  const up = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 180000 }); await up();
  if (way !== '0') { await page.tap('.ft-chip'); await page.locator('.ft-pick > button').nth(Number(way)).tap(); await up(); }
  await page.waitForTimeout(500);
  await page.evaluate(async ([style, react, at, looks, finds, hasty]) => {
    const m = await import('/tools/inspect/sunHand.ts'), e = window.__toy.engine(), i = e.input, P = e.pieces.find((q) => q.kind === 'sun'); e.isPaused = true;
    if (at >= 0) { const T = P.sun.row.trees[at]; e.player.x = T.x; e.player.y = T.y; e.player.vx = e.player.vy = 0; for (let k = 0; k < 3; k++) e.update(1 / 30); P.sun.again(); }
    const hand = new m.SunHand(P, react, style, 1, style === 'new', looks); hand.hasty = hasty; let held = false, sat = 0, find = finds ? -1 : 999;
    window.__go = (k) => { for (let f = 0; f < k; f++) { const N = P.sun.row.nook, rests = N && sat < 150 && e.player.grounded && Math.abs(e.player.x - N.x) < 24 && Math.abs(e.player.y - N.y) < 8; if (rests) sat++; const X = P.sun.row.find, up = X && P.sun.leaves.filter((l) => l.row.of === X.tree && l.row.way === 'up').at(-1); if (X && find < 0 && e.player.grounded && Math.abs(e.player.x - up.row.x) < 60 && Math.abs(e.player.y - up.row.y) < 6) find = 0; if (find === 0 && up.is === 'folds') find = 1; else if (find > 0) find++;
      const q = style === 'none' || rests || find === 0 ? {} : find > 0 && find < 70 ? { press: find === 1 || find === 14, jump: find < 12 || (find > 13 && find < 28), right: e.player.x < X.x - 8, left: e.player.x > X.x + 8 } : hand.pad(e.player); i.triggerTouchMove(q.left ? 'left' : q.right ? 'right' : 'none'); i.triggerTouchClimb(q.up ? -1 : 0); if (q.press) { if (held) i.releaseTouchUp?.(); i.triggerTouchUp(0); held = true; } else if (held && !q.jump) { i.releaseTouchUp(); held = false; } e.update(1 / 30); } e.render(); return P.log.length; };
    window.__log = () => P.log.map((q) => `${q.t.toFixed(1)} ${q.what}`).join(', ');
  }, [style, Number(react), Number(process.env.AT ?? -1), Number(process.env.LOOKS ?? 0), !!process.env.FIND, Number(process.env.HASTY ?? 0)]);
  for (let n = 0; n * Number(every) < Number(secs) * 30; n++) { await page.screenshot({ path: path.join(out, `${name}-${String(n).padStart(3, '0')}.png`) }); await page.evaluate((k) => window.__go(k), Number(every)); }
  console.log(name, await page.evaluate(() => window.__log()));
}));
await browser.close(); process.exit(bad ? 1 : 0);
