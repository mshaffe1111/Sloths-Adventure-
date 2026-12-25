/**
 * THE NIGHT TREE BY REAL TOUCHES (8-8; ENG-W6LIGHTS): the toy's own page running at its own pace, treeHand.ts looking at it `react` steps late, and two fingers doing what it wants through the browser: one steers,
 * the other flicks up. It sets nothing in the game. TOY=night-tree npx vite -c tools/testlink/vite.testlink.config.ts --port 5214, then
 *   node tools/inspect/treeTouch.mjs <out dir> [w88|quiet|light7|first] [react 9] [most seconds 240] [easy]        ONLY=upright|sideways
 * (one flick for one jump: the hand asks until it sees him rise; and it has got used to the three steps a touch takes.)
 * THUMB=6: the hand's own thumbs 0.2 s late besides, and sloppy; not home in time: his last minute, a line every 4 s.
 * How long till he sleeps in the last hollow, flicks that did not jump, what happened. Red: a page error, or no end.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, what = 'w88', react = '9', most = '240', easy] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch(); let bad = 0;
for (const [name, W, H] of [['upright', 390, 844], ['sideways', 844, 390]].filter(([n]) => !process.env.ONLY || process.env.ONLY === n)) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${process.env.PORT || 5214}/`, { timeout: 180000 });
  const up = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 180000 }); await up();
  if (easy) { await page.tap('.ft-chip'); await page.getByText('Normal').tap(); await up(); }
  if (what !== 'w88') { await page.tap('.ft-chip'); await page.locator('.ft-pick > button').nth(['w88', 'quiet', 'crown', 'light7', 'nest', 'first'].indexOf(what)).tap(); await up(); }
  await page.waitForTimeout(400);
  // (the hand looks after every step of the game, as it does in the count; what it wants is read from outside)
  await page.evaluate(async ([react, seed, thumb]) => { const m = await import('/tools/inspect/treeHand.ts'), e = window.__toy.engine(), P = e.pieces.find((q) => q.kind === 'nightTree'), hand = new m.TreeHand(P, react, false, seed, false), was = e.update.bind(e); hand.lag = 3; hand.thumb = thumb; if (thumb) hand.sloppy = { x: 25, vy: 180 }; window.__want = { n: 0, press: 0 }; let last = -99, sky = false; e.update = (dt) => { was(dt); const q = hand.pad(e.player), w = window.__want; w.n++; if (w.n % 30 === 0) { const T = P.tree, who = T.beasts.filter((b) => b.mode !== 'bed').map((b) => `${b.kind} ${b.mode} ${b.up}`).join(', '); (window.__W ??= []).push(`${w.n / 30} s: he ${Math.round(e.player.x - T.r.x)},${Math.round(T.r.floor - e.player.y)}; ${who || 'all in bed'}`); } w.l = !!q.left; w.r = !!q.right; w.j = !!(q.jump || q.press); if (q.press && (e.player.grounded ? w.n - last > 9 : !sky)) { w.press++; last = w.n; sky = !e.player.grounded; } if (e.player.grounded) sky = false; }; window.__P = P; window.__e = e; }, [Number(react), Number(process.env.SEED || 5), Number(process.env.THUMB || 0)]);
  const cdp = await ctx.newCDPSession(page), on = new Map(), send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts }), all = () => [...on].map(([id, [x, y]]) => ({ id, x, y }));
  const sx = W * 0.22, sy = H * 0.8, fx = W * 0.78, fy = H * 0.85; let seen = 0, flicks = 0, lost = 0, since = 0; const t0 = Date.now(); const slow = []; let steer = 0, done = false, jumpsAt = null;
  while ((Date.now() - t0) / 1000 < Number(most)) {
    const w = await page.evaluate(() => ({ ...window.__want, his: window.__P.log.filter((e) => e.what === 'his').length, vy: window.__e.player.vy, g: window.__e.player.grounded })), dir = w.l ? -1 : w.r ? 1 : 0;
    if (w.his >= (what === 'w88' ? 3 : what === 'first' ? 2 : 1)) { done = true; break; }
    if (dir !== steer) { if (dir) { if (!on.has(1)) { on.set(1, [sx, sy]); await send('touchStart', all()); } on.set(1, [sx + dir * 48, sy]); await send('touchMove', all()); } else if (on.has(1)) { const [x, y] = on.get(1); on.delete(1); await send('touchEnd', [{ id: 1, x, y }]); } steer = dir; }
    if (jumpsAt && Date.now() - jumpsAt.t > 260) { if (!jumpsAt.ok) lost++; jumpsAt = null; } else if (jumpsAt && w.vy < -80) jumpsAt.ok = true;
    if (w.press > seen) { seen = w.press; if (on.has(2)) { const [x, y] = on.get(2); on.delete(2); await send('touchEnd', [{ id: 2, x, y }]); } on.set(2, [fx, fy]); await send('touchStart', all()); const f0 = Date.now(); for (const k of [1, 2]) { on.set(2, [fx, fy - k * 33]); await send('touchMove', all()); } slow.push(Date.now() - f0); flicks++; jumpsAt = { t: Date.now(), ok: false }; since = Date.now(); }
    else if (on.has(2) && !w.j && Date.now() - since > 60) { const [x, y] = on.get(2); on.delete(2); await send('touchEnd', [{ id: 2, x, y }]); }
    await page.waitForTimeout(12);
  }
  const log = await page.evaluate(() => { const o = {}; for (const e of window.__P.log) o[e.what] = (o[e.what] || 0) + 1; return JSON.stringify(o); }), n = await page.evaluate(() => window.__want.n), sec = (Date.now() - t0) / 1000;
  // (how long each tree took; how many bumps moved nobody; the longest he went without one over)
  const trees = await page.evaluate(() => { const L = window.__P.log, t0 = L[0]?.t ?? 0, ends = L.filter((e) => e.what === 'his').map((e) => e.t), of = (t) => ends.findIndex((q) => t <= q); const o = ends.map((e, i) => ({ s: Math.round(e - (i ? ends[i - 1] : t0)), idle: 0, long: 0 })); let last = t0; L.forEach((e, i) => { const k = of(e.t); if (k < 0) return; if (e.what === 'bump' && !L.slice(i + 1, i + 4).some((q) => q.t - e.t < 0.05 && ['over', 'cross', 'startled', 'flutter', 'eye', 'woken'].includes(q.what))) o[k].idle++; if (['over', 'copies', 'lulled', 'his'].includes(e.what)) { o[k].long = Math.max(o[k].long, Math.round(e.t - last)); last = e.t; } }); return o.map((q) => `${q.s} s (${q.idle} bumps at nobody, ${q.long} s the longest without one over)`).join(' + '); });
  console.log(`      trees: ${trees}`);
  if (!done) console.log(`${name}, his last minute:\n  ` + (await page.evaluate(() => window.__W.slice(-60).filter((_, i) => i % 4 === 0))).join('\n  '));
  await page.waitForTimeout(600); await page.screenshot({ path: `${out}/${name}-${what}-${react}-end.png` });
  if (!done || errors.length) bad++;
  console.log(`${done ? '     ' : 'RED  '}${name} ${what}${easy ? ' easy' : ''} looks ${(react / 30).toFixed(1)} s late: ${done ? 'all in bed, he too' : 'NOT ENDED'} after ${(n / 30).toFixed(0)} s of play (${sec.toFixed(0)} s real); ${flicks} flicks, ${lost} without a jump, a flick takes ${slow.sort((a, b) => a - b)[slow.length >> 1]} ms (a person's 60 to 90); ${log} ${errors.slice(0, 2)}`);
  await ctx.close();
}
await browser.close(); process.exit(bad ? 1 : 0);
