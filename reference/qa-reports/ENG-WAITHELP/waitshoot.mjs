/**
 * ENG-WAITHELP's stills and first-timer trace at a World 4 wait place on the real page (the dev server of the tree given), a fresh save:
 *   0 before  Pokey pinned just before the piece (on his way in) until the level's own cards there are said and read
 *   a-off     pinned a little off the place, kept still 3.2 s (or until the line is on Dot's card): the mark, Dot at the place, the card
 *   b-place   then pinned in the place until the piece has worked (+1.2 s): done, no card
 * upright 412x915 and sideways 915x412 at 2x. The trace: game time from his still off the place to the row's line on Dot's card
 * (window.__dotGuide().queue.cur), and from the place to the piece done. Frame numbers are a software renderer's (headless Chromium).
 * `stories-off`: "Story lines in stages" off (sloth_wayside_off).
 *   node reference/qa-reports/ENG-WAITHELP/waitshoot.mjs <tree root> <out dir> <label> <piece> [normal|easy] [port] [stories-on|stories-off]
 * pieces: knot45 (4-5's first knot, row 1), tangle45 (4-5's tangle, row 2), knot49 (4-9's first ground knot, row 3),
 * frond43 (4-3's first frond, row 4)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

/** each piece: its stage; before / off / place (x, feet; `net`: the net whose box holds this point, he hangs there); first: pinned here
 *  until `ready` (the tangle: she must be caught first); `done`: the piece has worked; `words`: the row's line */
const PIECES = {
  knot45: { stage: '4-5', before: { x: 2300, y: 3720 }, off: { x: 2560, y: 3430, net: true }, place: { x: 2680, y: 3430, net: true },
    done: 'e.w4.knots[0].phase !== "tied"', words: 'Not there! Hang still on the glowing spot.' },
  tangle45: { stage: '4-5', before: { x: 12400, y: 2300 }, first: { x: 12940, y: 2300 }, ready: 'e.w4.knots[4].phase === "caught"',
    off: { x: 12720, y: 2230, net: true }, place: { x: 12898, y: 2109, net: true },
    done: 'e.w4.knots[4].phase === "free"', words: 'Over here! Hang still right beside me.' },
  knot49: { stage: '4-9', before: { x: 6700, y: 3244 }, off: { x: 7220, y: 3244 }, place: { x: 7384, y: 3244 },
    done: 'e.w4.knots[0].phase !== "tied"', words: 'Not there! Stand still on the glowing spot.' },
  frond43: { stage: '4-3', before: { x: 700, y: 1500 }, off: { x: 860, y: 1500 }, place: { x: 1040, y: 1500 },
    done: 'e.w4.frondDone(0)', words: 'Stand still right here, by the frond.' },
};

const [root, outDir, label0, pieceId, setting = 'normal', portArg, storiesArg = 'stories-on'] = process.argv.slice(2);
const P = PIECES[pieceId];
if (!root || !outDir || !label0 || !P) { console.error('usage: waitshoot.mjs <tree root> <out dir> <label> <piece> [setting] [port] [stories-on|stories-off]'); process.exit(2); }
const storiesOff = storiesArg === 'stories-off';
const label = storiesOff ? `${label0}-storiesoff` : label0;
const port = Number(portArg || 5199);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// (its own process group, so the whole of it, npx and the vite under it, is stopped at the end: a vite left behind holds about 1 GB)
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
const stopVite = () => { try { process.kill(-vite.pid, 'SIGTERM'); } catch { /* gone */ } };
process.on('exit', stopVite);
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', () => {});
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
const rows = [];
let bad = 0;
const name = `${P.stage}-${pieceId}-${label}-${setting}`;
for (const o of [{ id: 'upright', viewport: { width: 412, height: 915 } }, { id: 'sideways', viewport: { width: 915, height: 412 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(([d, off]) => { try { localStorage.setItem('sloth_difficulty', d); if (off) localStorage.setItem('sloth_wayside_off', '1'); } catch { /* none */ } }, [setting, storiesOff]);
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2500);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate((id) => window.__play(id, 1), P.stage).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate((id) => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === id); }, P.stage).catch(() => false);
  }
  if (!ok) { console.log(o.id, 'NOT PLAYED'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await sleep(4000);
  await page.evaluate(() => {
    const e = window.__engine(), R = Object.getPrototypeOf(e).render;
    e.render = function () {
      const pin = window.__pin;
      if (pin) Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: pin.net === undefined, climbing: pin.net !== undefined, netId: pin.net, hanging: false, facing: 1 });
      R.call(this);
    };
    window.__card = () => window.__dotGuide?.()?.queue?.cur?.line?.text ?? null;
  });
  const netOf = (pt) => page.evaluate((s) => window.__engine().nets.find((n) => !n.off && s.x >= n.x0 && s.x <= n.x1 && s.y >= n.top && s.y <= n.bottom)?.id, pt);
  const pin = async (pt) => { const net = pt.net ? await netOf(pt) : undefined; await page.evaluate((p) => { window.__pin = p; Object.assign(window.__engine().player, { x: p.x, y: p.y }); }, { x: pt.x, y: pt.y, net }); return net; };
  // 0: on his way in, the level's own cards there said and read
  await pin(P.before);
  const seen = [];
  for (let i = 0; i < 120; i++) {
    await sleep(100);
    const c = await page.evaluate(() => window.__card());
    if (c && seen.at(-1) !== c) seen.push(c);
    if (i > 30 && !c) break;
  }
  // (the tangle: she is caught first, he standing at the knot's spot)
  let readyAfter = null;
  if (P.first) {
    await pin(P.first);
    const f0 = await page.evaluate(() => window.__engine().gameTime);
    for (let i = 0; i < 150; i++) {
      await sleep(100);
      const r = await page.evaluate((x) => { const e = window.__engine(); return { g: e.gameTime, ok: eval(x), card: window.__card() }; }, P.ready);
      if (r.card && seen.at(-1) !== r.card) seen.push(r.card);
      if (r.ok) { readyAfter = +(r.g - f0).toFixed(2); break; }
    }
    for (let i = 0; i < 60; i++) { await sleep(100); const c = await page.evaluate(() => window.__card()); if (c && seen.at(-1) !== c) seen.push(c); if (i > 20 && !c) break; }
  }
  // a: a little off the place, kept still
  const netA = await pin(P.off);
  const g0 = await page.evaluate(() => window.__engine().gameTime);
  let lineAt = null;
  for (let i = 0; i < 160; i++) {
    await sleep(100);
    const r = await page.evaluate(() => ({ g: window.__engine().gameTime, card: window.__card() }));
    if (r.card && seen.at(-1) !== r.card) seen.push(r.card);
    if (r.card === P.words && lineAt === null) lineAt = +(r.g - g0).toFixed(2);
    if (r.g - g0 >= 3.2 && (lineAt !== null || r.g - g0 >= 8)) break;
  }
  const dotOutA = await page.evaluate(() => window.__engine().w4?.dotOut?.());
  const cardAtA = await page.evaluate(() => window.__card());
  await page.screenshot({ path: path.join(outDir, `${name}-${o.id}-a-off.png`) });
  // b: in the place, until the piece has worked
  await pin(P.place);
  const h0 = await page.evaluate(() => window.__engine().gameTime);
  let doneAt = null, cardDownAt = null;
  for (let i = 0; i < 120; i++) {
    await sleep(100);
    const r = await page.evaluate((x) => { const e = window.__engine(); return { g: e.gameTime, done: eval(x), card: window.__card() }; }, P.done);
    if (r.done && doneAt === null) doneAt = +(r.g - h0).toFixed(2);
    if (r.card !== P.words && cardDownAt === null) cardDownAt = +(r.g - h0).toFixed(2);
    if (doneAt !== null && r.g - h0 >= doneAt + 1.2) break;
  }
  const cardAtB = await page.evaluate(() => window.__card());
  await page.screenshot({ path: path.join(outDir, `${name}-${o.id}-b-place.png`) });
  const row = { label, setting, piece: pieceId, shape: o.id, storiesOff, netAtOff: netA, readyAfter, lineOnCardAfter: lineAt, cardAtA, dotOutAtOff: dotOutA, doneAfter: doneAt, cardDownAfter: cardDownAt, cardAtB, cards: seen };
  rows.push(row);
  console.log(JSON.stringify(row));
  await ctx.close();
}
await browser.close();
stopVite();
fs.writeFileSync(path.join(outDir, `trace-${name}.json`), JSON.stringify(rows, null, 1) + '\n');
console.log(bad ? `${bad} NOT PLAYED` : 'all played');
process.exit(bad ? 1 : 0);
