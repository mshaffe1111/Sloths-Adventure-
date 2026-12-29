/**
 * THE LAST BED OF 8-6, ONLY THAT, in real time on the real page by real touch (ENG-SWIM; the lead, 12-24: "at most one more try there on average, seeds 1 to 20, both hands, both ways up"): set down on the
 * last crest, each person flies on till he is down in the gap; the tries lost on the way.
 *   node tools/inspect/swoopLast.mjs --page <url> [--seeds 20]
 */
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const req = createRequire(import.meta.url), { chromium } = req('playwright'), { buildSync } = req('esbuild'), here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; }, seeds = Number(arg('seeds', 20));
const people = buildSync({ entryPoints: [path.join(here, 'swoopPeople.ts')], bundle: true, write: false, format: 'iife', globalName: 'SWOOP_PEOPLE' }).outputFiles[0].text;
const browser = await chromium.launch(); let bad = 0;
for (const [id, width, height] of [['upright', 390, 844], ['sideways', 844, 390]]) await Promise.all([0.3, 0.5].map(async (late) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.addInitScript(`${people};window.SWOOP_PEOPLE=SWOOP_PEOPLE;`);
  const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page); page.on('pageerror', (e) => { bad++; console.log(id, 'pageerror', e.message.slice(0, 200)); });
  await page.goto(arg('page')); await page.waitForFunction(() => window.__toy?.engine?.()?.pieces?.some((q) => q.kind === 'swoop'), null, { timeout: 60000 }); await page.waitForTimeout(1500);
  const lost = []; let down = false;
  const touch = async (on) => { if (on === down) return; down = on; await cdp.send('Input.dispatchTouchEvent', { type: on ? 'touchStart' : 'touchEnd', touchPoints: on ? [{ x: width * 0.78, y: height * 0.82, id: 1 }] : [] }); };
  for (let seed = 1; seed <= seeds; seed++) {
    await touch(false);
    const t0 = Date.now();
    await page.evaluate(([late, seed]) => { const q = window.__toy.engine().pieces.find((z) => z.kind === 'swoop'), n = q.crests.length - 2, c = q.crests[n], P = window.SWOOP_PEOPLE; q.crest = n; q.home = NaN; q.back = null; q.missed = 0; q.done = false; Object.assign(q.f, { mode: 'perch', x: c.x + 10, y: c.y, vx: 0, vy: 0, t: 0, stale: false, rested: true }); window.__was = q.lost; window.__hand = P.person(Object.values(P.PEOPLE).find((p) => p.late === late), seed); }, [late, seed]);
    for (;;) {
      const s = await page.evaluate(() => { const e = window.__toy.engine(), q = e.pieces.find((z) => z.kind === 'swoop'); return { home: q.crest === q.crests.length - 1, want: window.__hand(q, e.gameTime), lost: q.lost - window.__was }; });
      if (s.home || Date.now() - t0 > 60000) { lost.push(s.home ? s.lost : 99); break; }
      await touch(s.want); await page.waitForTimeout(6);
    }
  }
  const mean = lost.reduce((a, b) => a + b, 0) / lost.length; if (mean > 1) bad++;
  console.log(`${id}, ${late} s: tries lost at the last bed, seeds 1 to ${seeds}: ${lost.join(' ')}; ${mean.toFixed(2)} on average`);
  await ctx.close();
}));
await browser.close(); console.log('EXIT', bad ? 1 : 0); process.exit(bad ? 1 : 0);
