/**
 * ENG-36H strip: 9 frames 0.1 s apart (0 to 0.8 s: the glide, then the box fading in), upright 390x844 at 1x JPEG (2x PNG takes over 0.15 s a frame), across the count's box appearing with Dot's card up.
 *   node stripshoot.mjs <repoRoot> <outDir> <port> [stage] [up|side]
 * The fern toy never shows Dot, so this plays a stage where she talks (1-1, lessons on) and, as a TEST HARNESS ONLY, gives the engine a
 * stand-in count chip (engine.countChip patched in the page: "Grandma's things", 5 things, the thimble found) so the HUD shows the real
 * box; the count rises by one pickup. Nothing in the game is changed. Logs each frame's time, the box's rect, her card's and her own.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const [root, outDir, portArg, stage = '1-1', orient = 'up'] = process.argv.slice(2);
const VP = orient === 'side' ? { width: 844, height: 390 } : { width: 390, height: 844 };
const { chromium } = createRequire(path.join(root, 'package.json'))('playwright');
const port = Number(portArg);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: VP, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); } catch { /* none */ } });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${port}/?layout=1`, { timeout: 300000 });
for (let t = Date.now(); Date.now() - t < 300000; ) {
  if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break;
  await sleep(1000);
}
await sleep(3000);
let ok = false;
for (let tries = 0; tries < 6 && !ok; tries++) {
  await page.evaluate((s) => window.__play(s), stage).catch(() => {});
  await sleep(5000);
  ok = await page.evaluate(() => !!window.__engine?.()?.currentStage).catch(() => false);
}
if (!ok) { console.log('no engine'); process.exit(2); }
await page.evaluate(() => {
  const e = window.__engine();
  const U = Object.getPrototypeOf(e).update;
  const x = e.player.x, y = e.player.y;
  e.update = function (dt) { const p = this.player; U.call(this, dt); p.x = x; p.y = y; p.vx = 0; if (this.lives < 5) this.lives = 9; };
  // (the harness's stand-in chip: the HUD reads it when the count changes)
  e.countChip = () => ({ words: "Grandma's things", of: 5, things: [{ id: 'thimble', name: 'thimble', found: true }, { id: 'spectacles', name: 'spectacles', found: false }, { id: 'buttontin', name: 'button tin', found: false }, { id: 'brooch', name: 'brooch', found: false }, { id: 'locket', name: 'locket', found: false }], order: ['thimble'] });
});
// her card up and settled
let card = false;
for (let t = Date.now(); Date.now() - t < 60000 && !card; ) {
  card = await page.evaluate(() => { const b = document.querySelector('.dg-bub.in'); return !!b && b.getBoundingClientRect().height > 20; }).catch(() => false);
  if (!card) await sleep(200);
}
console.log('card up', card);
await sleep(1200);
const rect = (s) => `(() => { const el = document.querySelector('${s}'); if (!el) return null; const b = el.getBoundingClientRect(); return b.width ? [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] : null; })()`;
const probe = () => page.evaluate(`({ t: Math.round(performance.now()), box: ${rect('.vh-count-chip')}, boxOpacity: (() => { const el = document.querySelector('.vh-count-chip'); return el ? +getComputedStyle(el).opacity : null; })(), card: ${rect('.dg-bub')}, dot: ${rect('.dg-dot.on .dg-spr')}, perch: ${rect('.dg-perch.on')} })`);
console.log('before', JSON.stringify(await probe()));
await page.evaluate(() => { window.__engine().player.fruitsCollected++; });
const t0 = Date.now();
for (let i = 0; i < 9; i++) {
  const due = t0 + i * 100;
  while (Date.now() < due) await sleep(5);
  const at = await probe();
  await page.screenshot({ path: path.join(outDir, `strip-${stage}-${orient}-${i}.jpg`), type: 'jpeg', quality: 85 });
  console.log(`frame ${i} +${Date.now() - t0}ms`, JSON.stringify(at));
}
await sleep(3500);
console.log('after the box', JSON.stringify(await probe()));
await page.screenshot({ path: path.join(outDir, `strip-${stage}-${orient}-after.png`) });
await browser.close();
vite.kill();
console.log('DONE');
// (npx's vite child outlives vite.kill(): exit, or the process waits on it forever)
process.exit(0);
