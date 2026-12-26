/**
 * 8-6's FLYING PLAYED BY TOUCH on the real page (ENG-SWIM): one real finger (the browser's own touch events), moved by the people of swoopPeople.ts.
 *   node tools/inspect/swoopPlay.mjs <out dir> [--fixture swoop|swoop-six|swoop-land|swoop-on] [--hand 0.3|0.5] [--seed n] [--follow] [--beat <folded s>,<held s>] [--every n] [--from s] [--max s] [--live] [--misses] [--page <url>] [--way whole]
 *   ONLY=upright|sideways DPR=1|2 PORT=n
 * One engine step at a time, a still every n steps (from --from s on); --live: in real time, the engine on its own clock, a still at the start and the end. --page: the toy's built page
 * (tools/testlink/build.py --toy w86, served) in place of the dev server's.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const req = createRequire(import.meta.url), { chromium } = req('playwright'), { buildSync } = req('esbuild');
const here = path.dirname(fileURLToPath(import.meta.url));
const out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; }, has = (k) => process.argv.includes(`--${k}`);
const hand = arg('hand', '0.3'), every = Number(arg('every', 6)), most = Number(arg('max', 120)), from = Number(arg('from', 0)), seed = Number(arg('seed', 1)), live = has('live');
const people = buildSync({ entryPoints: [path.join(here, 'swoopPeople.ts')], bundle: true, write: false, format: 'iife', globalName: 'SWOOP_PEOPLE' }).outputFiles[0].text;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].filter((o) => !process.env.ONLY || o[0] === process.env.ONLY).map(async ([id, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: Number(process.env.DPR || 1), isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(`${people};window.SWOOP_PEOPLE=SWOOP_PEOPLE;window.__fly=()=>window.__toy?.engine?.()??(typeof window.__engine==='function'?window.__engine():null);`);
  const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
  page.on('pageerror', (e) => { bad++; console.log(id, 'pageerror', e.message.slice(0, 300)); });
  await page.goto(arg('page') ?? `http://127.0.0.1:${process.env.PORT || 5211}/?lessons=off#fixture=${arg('fixture', 'swoop')}`, { timeout: 120000 });
  await page.waitForFunction(() => window.__fly()?.pieces?.some((q) => q.kind === 'swoop'), null, { timeout: 60000 });
  await page.waitForTimeout(2500);
  if (live) await page.screenshot({ path: path.join(out, `${id}-open.png`) }); else await page.evaluate(() => { window.__fly().isPaused = true; });
  await page.evaluate(([late, seed, follow, beat]) => { const P = window.SWOOP_PEOPLE; if (beat) { window.__hand = P.clock(...beat.split(',').map(Number)); return; } const who = Object.values(P.PEOPLE).find((p) => p.late === late); window.__hand = P.person(who, seed, follow); }, [Number(hand), seed, has('follow'), arg('beat', '')]);
  let down = false, n = 0;
  const touch = async (on) => { if (on === down) return; down = on; await cdp.send('Input.dispatchTouchEvent', { type: on ? 'touchStart' : 'touchEnd', touchPoints: on ? [{ x: width * 0.78, y: height * 0.82, id: 1 }] : [] }); };
  const t0 = Date.now();
  for (let k = 0; ; k++) {
    const s = await page.evaluate((go) => { const e = window.__fly(); if (go) { e.isPaused = true; e.update(1 / 30); e.render(); } const q = e.pieces.find((z) => z.kind === 'swoop'), want = q.done ? false : window.__hand(q, e.gameTime); return { want, done: q.done, crest: q.crest, lost: q.lost, woken: q.woken, bumps: q.bumps, fps: e.fps ?? 0 }; }, !live);
    const t = live ? (Date.now() - t0) / 1000 : k / 30;
    if (!live && k % every === 0 && t >= from) await page.screenshot({ path: path.join(out, `${id}-${String(n++).padStart(4, '0')}.png`) });
    if (s.done || t > most) {
      console.log(id, `hand ${hand}${has('follow') ? ', follows her' : ''}: ${s.done ? `DONE in ${t.toFixed(1)} s` : `not there after ${t.toFixed(0)} s, crest ${s.crest}`}, tries lost ${s.lost}, woke somebody ${s.woken}, bumps ${s.bumps}`);
      // (each miss: which crown he was making for, how far from its middle, and how he came: for reading a hand that sticks somewhere)
      if (has('misses')) console.log(await page.evaluate(() => { const q = window.__fly().pieces.find((z) => z.kind === 'swoop'); return q.log.filter((z) => ['fold', 'open', 'catch', 'thump', 'flank', 'climb', 'soft'].includes(z.what) && z.x > q.crests[Math.min(q.crest, q.crests.length - 2)].x + 40).map((z) => { const c = q.crests[q.crest + (q.done ? 0 : 1)]; return `${z.what}@${(z.x - c.x).toFixed(0)},${(c.y - z.y).toFixed(0)}/${z.t.toFixed(2)}`; }).slice(-40).join(' '); }));
      if (!s.done) bad++;
      if (live) { await page.waitForTimeout(700); await page.screenshot({ path: path.join(out, `${id}-end.png`) }); }
      break;
    }
    await touch(s.want);
    if (live) await page.waitForTimeout(6);
  }
  await touch(false);
  await ctx.close();
}));
await browser.close();
console.log('EXIT', bad ? 1 : 0);
process.exit(bad ? 1 : 0);
