/**
 * THE SOFT LIGHTS KEPT WHILE THE ZOOM MOVES SHOW THE SAME PICTURE (src/game/stillView.ts, softStamp.ts; REL-51, 12-23). A stage is walked as pairwalk.mjs
 * walks it; every so many frames of which the zoom has moved the SAME frame is drawn again with each soft light painted for the very view and stretched straight
 * over it, as before, and the whole screens are compared pixel for pixel. Each road's frame is drawn until two in a row are alike (the ground's squares take a frame or
 * two to be made at a new zoom): what differs then is the lights' alone. A frame that will not settle is left out and counted.
 *   node tools/perf/softcheck.mjs <port of a dev server> <upright|sideways> <stage> [stills dir] [frames apart]
 *   AT=733: only the frames round the walk's 733rd (the widest view, say): walked to from 300 before it
 * THE MEASURE. These pictures are painted small, with the browser's fine grain in their gradients, so the old road never drew the same pixels twice
 * either: each frame's view, a hair wider than the last, had a grain of its own. So the old road is drawn a third time as it was a frame on (its view half a
 * hundredth wider) and what the new road differs by is read beside what the old differed by from itself. PASS: over the walk no pixel more than 3 over the
 * most the old road's own differed, and those off by more than 2 of 255 either no more than 1.5 times the old road's own or under half a hundredth of the
 * screen (grain, scattered: 5-8's 0.16% beside 0.09%).
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, how, id, dir = '', apart = '45'] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch(), ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
// (the two roads in one page: the old one while window.__was is up)
const old = { 'softStamp.ts': ['if (!m || !(m.a > 0)', 'if (window.__was || !m || !(m.a > 0)'], 'stillView.ts': [/(function stillView\([^)]*\) \{)/, '$1 if (window.__was) return { vw: vw * window.__was, vh: vh * window.__was, seen: vw }; if (window.__hold) return of;'] };
for (const [file, [from, to]] of Object.entries(old)) await ctx.route((u) => u.pathname.endsWith(`/src/game/${file}`), async (r) => {
  const a = await r.fetch(), was = await a.text(), body = was.replace(from, to);
  if (body === was) { console.log(`softcheck: ${file} has changed, the old road is not in it: FAIL`); process.exit(4); }
  await r.fulfill({ response: a, body });
});
const p = await ctx.newPage();
await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
for (let i = 0; i < 600 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
let ok = false;
for (let k = 0; k < 10 && !ok; k++) { await p.evaluate((s) => window.__play(s, 1), id).catch(() => {}); await sleep(3500); ok = await p.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false); }
if (!ok) { console.log(`softcheck ${id}: NOT BUILT`); process.exit(2); }
await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 25000 }).catch(() => {});
await sleep(1500);
const n = await p.evaluate(() => {
  const e = window.__engine(); window.requestAnimationFrame = () => 0; e.isPaused = false;
  const W = e.currentStage.config.levelWidth, H = e.currentStage.config.levelHeight, solid = e.platforms.filter((q) => q.type === 'solid' && q.width > 60), path = [];
  const floorAt = (x, y) => solid.filter((q) => q.x <= x && q.x + q.width >= x).sort((a, c) => Math.abs(a.y - y) - Math.abs(c.y - y))[0]?.y ?? y;
  let x = e.player.x, y = e.player.y; const end = Math.min(W - 700, (e.currentStage.exitTotemX ?? W) - 500);
  if (H > W * 0.6) for (const [u, v] of e.platforms.filter((q) => q.width > 40 && q.y < e.player.y + 60).sort((a, c) => c.y - a.y).map((q) => [q.x + q.width / 2, q.y])) { const k = Math.max(1, Math.round(Math.hypot(u - x, v - y) / 9.5)); for (let i = 1; i <= k; i++) path.push([x + (u - x) * i / k, y + (v - y) * i / k]); x = u; y = v; }
  else for (; x < end; x += 9.5) { const f = floorAt(x, y); y += Math.max(-30, Math.min(30, f - y)); path.push([x, y]); }
  const px = () => e.ctx.getImageData(0, 0, e.ctx.canvas.width, e.ctx.canvas.height).data.slice();
  const far = (a, c) => { let most = 0, over1 = 0, over2 = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - c[i]), Math.abs(a[i + 1] - c[i + 1]), Math.abs(a[i + 2] - c[i + 2])); if (d > most) most = d; if (d > 1) over1++; if (d > 2) over2++; } return { most, over1, over2, of: a.length / 4 }; };
  window.__soft = (from, k, apart) => { // walk on; the first frame of which the zoom has moved for a while, `apart` on from the last, is drawn both ways
    let still = window.__still ?? 0;
    for (let i = from; i < Math.min(path.length, from + k); i++) {
      const z = e.zoom, [qx, qy] = path[i]; if (e.lives < 9) e.lives = 9; if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); }
      Object.assign(e.player, { x: qx, y: qy, vx: i ? (qx - path[i - 1][0]) * 30 : 0, vy: 0, grounded: true, climbing: false, hanging: false });
      e.update(1 / 30); Object.assign(e.player, { x: qx, y: qy }); e.render(); still = window.__still = e.zoom === z ? 0 : still + 1;
      if (i - from < apart || still < 6) continue;
      // (drawn until it is the same twice; the soft lights held as they are in a moving view: they would take the view as standing)
      const settle = () => { let a = px(); for (let k = 0; k < 5; k++) { e.render(); const c = px(), d = far(a, c); a = c; if (d.most <= 1) return [a, d]; } return [a, null]; };
      window.__hold = true; const [now, again] = settle(); window.__was = 1; e.render(); const [was, also] = settle();
      window.__was = 1.005; e.render(); const [next, on] = settle(); window.__was = 0; e.render(); const [back] = settle(); window.__hold = false;
      // (the ground was made anew between the two: not the lights'. STILL=1: only the pixels that are the same drawn again at the end are compared)
      const own = window.__mask; if (own) for (let q = 0; q < now.length; q += 4) if (Math.max(Math.abs(now[q] - back[q]), Math.abs(now[q + 1] - back[q + 1]), Math.abs(now[q + 2] - back[q + 2])) > 1) { window.__masked++; for (const d of [was, next, back]) { d[q] = now[q]; d[q + 1] = now[q + 1]; d[q + 2] = now[q + 2]; } }
      if (!own && (!again || !also || !on || far(now, back).most > 1)) return { i, unsettled: true };
      const r = { i, x: Math.round(qx), y: Math.round(qy), zoom: +e.zoom.toFixed(4), own: far(next, was), lights: far(now, was) };
      window.__stills = [now, was].map((d) => { const c = document.createElement('canvas'); c.width = e.ctx.canvas.width; c.height = e.ctx.canvas.height; c.getContext('2d').putImageData(new ImageData(d, c.width, c.height), 0, 0); return c.toDataURL('image/png'); });
      return r;
    }
    return { i: from + k, end: from + k >= path.length };
  };
  for (let i = 0; i < 45; i++) window.__soft(0, 1, 9);
  return path.length;
});
let seen = 0, loose = 0, most = 0, ownMost = 0, two = 0, ownTwo = 0, one = 0, ownOne = 0, of = 1, widest = 9, wideAt = '';
if (dir) fs.mkdirSync(dir, { recursive: true });
if (process.env.STILL) await p.evaluate(() => { window.__mask = true; window.__masked = 0; });
const AT = +(process.env.AT ?? 0), last = AT ? AT + 12 : n;
if (AT) await p.evaluate(([a, k]) => window.__soft(a, k, 1e9), [Math.max(0, AT - 300), 296]);
for (let i = AT ? AT - 4 : 0; i < last; ) {
  const r = await p.evaluate(([a, k, d]) => window.__soft(a, k, d), [i, AT ? 4 : 300, AT ? 0 : +apart]);
  i = r.i + 1;
  if (r.unsettled) loose++;
  if (!r.lights) { if (r.end) break; continue; }
  seen++; of = r.lights.of; most = Math.max(most, r.lights.most); ownMost = Math.max(ownMost, r.own.most); one += r.lights.over1; ownOne += r.own.over1; two += r.lights.over2; ownTwo += r.own.over2;
  if (process.env.EACH) console.log(`  x ${r.x} y ${r.y} zoom ${r.zoom}: most ${r.lights.most}, over 1 ${r.lights.over1}, over 2 ${r.lights.over2} px; the old road from itself: ${r.own.most}, ${r.own.over1}, ${r.own.over2}`);
  // (stills: some along the way, and the pair at the widest view there was)
  const names = dir ? [seen % 4 === 1 && `x${r.x}`, r.zoom < widest && 'widest'].filter(Boolean) : [];
  if (r.zoom < widest) { widest = r.zoom; wideAt = `x ${r.x} y ${r.y}, zoom ${r.zoom}: most ${r.lights.most}, over 2 ${r.lights.over2} px`; }
  if (names.length) { const pair = await p.evaluate(() => window.__stills); for (const n of names) pair.forEach((s, k) => fs.writeFileSync(`${dir}/${id}-${how}-${n}-${k ? 'was' : 'now'}.png`, Buffer.from(s.split(',')[1], 'base64'))); }
}
const masked = await p.evaluate(() => window.__masked ?? 0);
await b.close();
const pc = (v) => `${((100 * v) / of / Math.max(1, seen)).toFixed(2)}%`, bad = !seen || most > ownMost + 3 || (two > ownTwo * 1.5 && two > (of * seen) / 200);
console.log(`softcheck ${id} ${how}: ${seen} frames with the zoom moving drawn both ways (${loose} left out: the ground was being made anew). New road from old: most ${most} of 255, ${pc(one)} of the screen by over 1, ${pc(two)} by over 2; the old road from itself a frame on: ${ownMost}, ${pc(ownOne)}, ${pc(ownTwo)}: ${bad ? 'FAIL' : 'PASS'}`);
if (dir) console.log(`  the widest pair: ${wideAt}`);
if (process.env.STILL) console.log(`  (left out as not the same twice, all frames together: ${masked} px)`);
process.exit(bad ? 1 : 0);
