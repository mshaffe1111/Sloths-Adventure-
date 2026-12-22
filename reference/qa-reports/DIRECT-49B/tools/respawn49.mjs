// DIRECT-49B: a respawn at a flag, stepped in the REAL page (vite dev, ?autostart=1&level=4-9): he walks over the flag (the game sets its
// checkpoint), is put back by the engine's own respawnAtCheckpoint('pit'), then stands with no input: every frame's x, vx and windV for
// 5 s, and stills at 0.2, 1.5 and 4 s. The lead's 5:20 PM: "he must not be set down moving in wind".
//   node respawn49.mjs <outdir> <port> <WxH> <setting> <flagX> [flagX...]
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [out, port, size, setting, ...xs] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.addInitScript(([d]) => {
  try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_story_w3', '1'); } catch {}
  (async () => { for (let k = 0; k < 600; k++) { try { const em = await import('/src/game/engine.ts'); const U = em.GameEngine.prototype.update; em.GameEngine.prototype.update = function (dt) { window.__E = this; const r = U.call(this, dt); if (window.__rec) { const p = this.player; window.__rec.push([+p.x.toFixed(1), +p.y.toFixed(1), +p.vx.toFixed(2), +(this.windV ?? 0).toFixed(2), p.grounded ? 1 : 0]); } return r; }; return; } catch { await new Promise((r) => setTimeout(r, 50)); } } })();
}, [setting]);
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=4-9&lessons=off`, { timeout: 300000 });
for (let k = 0; k < 1500; k++) { if (await page.evaluate(() => !!window.__E && (window.__E.inputGrace ?? 0) <= 0).catch(() => false)) break; await sleep(200); }
const tap = async () => page.evaluate(() => { const c = document.querySelector('.dg-bub'); if (c) c.click(); }).catch(() => {});
await sleep(1500); await tap();
const res = [];
for (const fx of xs.map(Number)) {
  const y = await page.evaluate(([x]) => { const e = window.__E; const cp = (e.currentStage.checkpoints ?? []).find((c) => Math.abs(c.x - x) < 5); return cp ? cp.y : null; }, [fx]);
  // (he is set down 150 px before the flag on its floor and walks over it, as a player does)
  const ry = y ?? (await page.evaluate(([x]) => { const e = window.__E; const f = e.currentStage.platforms.filter((q) => q.x <= x && x <= q.x + q.width && q.y < 2400).sort((a, b) => a.y - b.y); return 1320; }, [fx]));
  await page.evaluate(([x, y]) => { const e = window.__E, p = e.player; p.x = x - 150; p.y = y - 60; p.vx = 0; p.vy = 0; }, [fx, ry]);
  await sleep(800);
  await page.keyboard.down('ArrowRight'); await sleep(700); await page.keyboard.up('ArrowRight'); await sleep(600);
  // (a spot with no flag yet (a proposed place): the checkpoint is set there by hand, on the ring's floor, as touching a flag would)
  if (y === null) await page.evaluate(([x]) => { const e = window.__E, p = e.player; e.checkpoint = { ...(e.checkpoint ?? {}), x, y: p.y }; }, [fx]);
  const cp = await page.evaluate(() => { const c = window.__E.checkpoint; return c ? { x: Math.round(c.x), y: Math.round(c.y) } : null; });
  await tap();
  await page.evaluate(() => { window.__rec = []; window.__E.respawnAtCheckpoint('pit'); });
  const shots = [];
  for (const t of [0.2, 1.5, 4]) { await sleep((t - (shots.length ? [0.2, 1.5, 4][shots.length - 1] : 0)) * 1000); const f = `${out}/respawn-${fx}-${t}s.png`; await page.screenshot({ path: f }); shots.push(f); }
  await sleep(1000);
  const rec = await page.evaluate(() => { const r = window.__rec; window.__rec = null; return r; });
  const x0 = rec[0]?.[0], dxs = rec.map((r) => +(r[0] - x0).toFixed(1));
  res.push({ flag: fx, checkpoint: cp, frames: rec.length, startX: x0, maxDrift: Math.max(...dxs.map(Math.abs)), endDrift: dxs[dxs.length - 1], maxVx: Math.max(...rec.map((r) => Math.abs(r[2]))), maxWindV: Math.max(...rec.map((r) => Math.abs(r[3]))), groundedAll: rec.slice(30).every((r) => r[4] === 1), rec });
  console.log(`RESPAWN ${setting} ${size} flag ${fx}: checkpoint ${JSON.stringify(cp)}; ${rec.length} frames from x ${x0}: max drift ${res.at(-1).maxDrift} px, end drift ${res.at(-1).endDrift}, max |vx| ${res.at(-1).maxVx}, max |windV| ${res.at(-1).maxWindV}, grounded after 1 s ${res.at(-1).groundedAll}`);
}
fs.writeFileSync(`${out}/respawn-${setting}-${size}.json`, JSON.stringify({ res, errs }));
console.log(`page errors ${errs.length}`);
await b.close();
