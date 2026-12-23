/**
 * A LEVEL WHOSE LIGHT GOES BY HEIGHT SHOWS THE LIGHT OF THE HEIGHT HE IS AT (5-7; REL-51, 12-23). On the real clock he is taken up the level's own ledges at
 * `speed` times his run; every frame the light asked for (the row's place by his height) is read beside the light the backdrop shows. (The evening's strips
 * waited for copies the dusk kept letting go: it stood at dusk from y 4,788 to 3,353 and then went to night in a second.)
 *   node tools/perf/risecheck.mjs <port of a dev server just started> <upright|sideways> <stage> [speed, 3] [cpu slowed by, 1]
 * PASS: the shown light is never more than half a passage behind for longer than 5 s, and every light of the row is shown.
 */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, how, id, speed = '3', rate = '1'] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch(), ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
for (let i = 0; i < 600 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
let ok = false;
for (let k = 0; k < 10 && !ok; k++) { await p.evaluate((s) => window.__play(s, 1), id).catch(() => {}); await sleep(5000); ok = await p.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false); }
if (!ok) { console.log(`risecheck ${id}: NOT BUILT`); process.exit(2); }
await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 25000 }).catch(() => {});
if (+rate > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +rate });
const r = await p.evaluate(async (speed) => {
  const e = window.__engine(), S = await import('/src/game/scenery.ts'), row = e.proto?.w5?.light;
  if (!row?.length) return null;
  const path = []; let x = e.player.x, y = e.player.y;
  for (const [u, v] of e.platforms.filter((q) => q.width > 40 && q.y < e.player.y + 60).sort((a, c) => c.y - a.y).map((q) => [q.x + q.width / 2, q.y])) { const k = Math.max(1, Math.round(Math.hypot(u - x, v - y) / 9.5)); for (let i = 1; i <= k; i++) path.push([x + (u - x) * i / k, y + (v - y) * i / k]); x = u; y = v; }
  const out = [], seen = new Set(); let u = 0, last = await new Promise(requestAnimationFrame), late = 0, worst = 0, most = 0, frames = 0, stops = null;
  while (u < path.length - 1) {
    const n = await new Promise(requestAnimationFrame), dt = Math.min(200, n - last); last = n; frames++;
    u = Math.min(path.length - 1, u + dt * 30 / 1000 * speed); const at = path[Math.floor(u)]; if (e.lives < 9) e.lives = 9;
    if (e.isPaused) { stops ??= `${Math.round(at[1])}: ${(document.querySelector('[role=dialog]')?.textContent ?? 'no dialog').slice(0, 90)}`; e.isPaused = false; } // (a card he would tap away: the light stands still behind it)
    Object.assign(e.player, { x: at[0], y: at[1], vx: 0, vy: 0, grounded: true, climbing: false, hanging: false });
    const want = e.w5?.lightView?.s ?? 0, l = S.lightSeen(); if (!l) continue;
    const i = row.findIndex((q) => q.mood === l.a), shown = i + (l.b !== l.a ? l.k : 0), lag = want - shown; if (l.k < 0.02 || l.a === l.b) seen.add(l.a); if (l.k > 0.98) seen.add(l.b);
    late = Math.abs(lag) > 0.5 ? late + dt : 0; worst = Math.max(worst, late); most = Math.max(most, Math.abs(lag));
    if (!out.length || Math.abs(out.at(-1).y - at[1]) >= 300) out.push({ y: Math.round(at[1]), want: +want.toFixed(2), shown: +shown.toFixed(2) });
  }
  return { out, worst: Math.round(worst), most: +most.toFixed(2), seen: [...seen], moods: row.map((q) => q.mood), frames, stops };
}, +speed);
await b.close();
if (!r) { console.log(`risecheck ${id}: no light row`); process.exit(2); }
console.log('  y: light asked for / shown (0 the first of the row):', r.out.map((q) => `${q.y}: ${q.want}/${q.shown}`).join('  '));
if (r.stops) console.log('  the game was paused by a card at y', r.stops);
const bad = r.worst > 5000 || r.moods.some((m) => !r.seen.includes(m));
console.log(`risecheck ${id} ${how}, ${speed} times his run, slowed ${rate} times, ${r.frames} frames: the shown light at most ${r.most} of a passage off, over half a one for ${(r.worst / 1000).toFixed(1)} s at the longest; shown: ${r.seen.join(', ')} of ${r.moods.join(', ')}: ${bad ? 'FAIL' : 'PASS'}`);
process.exit(bad ? 1 : 0);
