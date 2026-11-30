/**
 * Stills of a stage's HURT BED (ENG-THORN box 3, R-165.604): real game frames, Pokey pinned on the lip beside the first `pit: 'hurt'`
 * piece, on Normal and on Easy (localStorage sloth_difficulty, the key the game reads: D62), upright 390x844 and sideways 844x390, dsf 1.
 *   node tools/engine/hurtshoot.mjs <tree root> <outDir> <draft id> [port] [dsf: 1, or 2 for a judging look]
 *   HURTSHOOT_PIN=lip: Pokey stands on the bed's own left lip, so his glow (World 3's dark: heroR) lights the bed: the LIT case; the
 *   default pins him on the storey above (the dark case). Every shot also writes <name>-bed.png, cropped to the bed (ENG-THORN-h).
 * Readies the draft in the page like draftshoot.mjs (draftBoot.ts first). Prints what the game BUILT for each shot: its seed, the bed's
 * art and size, and whether its zone is soft (Easy's moss) — never the label asked for. Shoot it on a frozen tree. No stage is named here.
 * A stage whose roll lays no hurt bed prints `none` and shoots nothing for that setting.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [root, outDir, id, portArg, dsfArg] = process.argv.slice(2);
const dsf = Number(dsfArg || 1);
const port = Number(portArg || 5197);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = ''; vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
for (const diff of ['normal', 'easy']) for (const o of [{ id: 'land', viewport: { width: 844, height: 390 } }, { id: 'port', viewport: { width: 390, height: 844 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: dsf, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(([d, df]) => { globalThis.__GEN2_DRAFT = d; try { localStorage.setItem('sloth_difficulty', df); } catch {} }, [id, diff]);
  await ctx.route(/\/src\/main\.tsx(\?.*)?$/, async (r) => { const resp = await r.fetch({ timeout: 300000 }); r.fulfill({ response: resp, body: `import "/tools/engine/draftBoot.ts";\n${await resp.text()}` }); });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(1000); }
  await sleep(3000);
  let ok = false;
  for (let tries = 0; tries < 3 && !ok; tries++) { await page.evaluate((s) => window.__play(s, 1), id); await sleep(5000); ok = await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine; return !!(e && e.currentStage); }); }
  if (!ok) { console.log(diff, o.id, 'no engine'); await ctx.close(); continue; }
  const info = await page.evaluate((mode) => {
    const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine;
    const s = e.currentStage;
    const h = (s.platforms || []).find((p) => p.pit === 'hurt');
    if (!h) return { none: true, seed: s.gen2?.seed };
    // (the storey whose end is at the bed's left edge; failing that, the nearest storey above the bed, 400 px or less, over its x: a hurt
    // shelf mid-shaft has no lip ending at its edge, and the first rule picked a piece 905 px up, the bed off screen: ENG-THORN-g, Easy)
    const above = (s.platforms || []).filter((p) => p.type === 'solid' && p.pit !== 'hurt' && p.y < h.y).sort((a, b) => b.y - a.y);
    const lip = above.find((p) => Math.abs(p.x + p.width - h.x) < 40 && h.y - p.y < 400) ?? above.find((p) => h.y - p.y < 400 && p.x < h.x + 40 && p.x + p.width > h.x - 40) ?? above.find((p) => Math.abs(p.x + p.width - h.x) < 40);
    const z = (s.heartFalls || []).find((q) => q.x0 === h.x);
    const side = (s.platforms || []).find((p) => p.type === 'solid' && p.pit !== 'hurt' && Math.abs(p.y - h.y) < 4 && Math.abs(p.x + p.width - h.x) < 4);
    const R = Object.getPrototypeOf(e).render;
    e.render = function () { const pin = window.__pin; if (pin && this.player) { const p = this.player; p.x = pin.x; p.y = pin.y; p.vx = 0; p.vy = 0; p.grounded = true; if (this.lives < 5) this.lives = 9; } R.call(this); };
    return { seed: s.gen2?.seed, flow: s.gen2?.graph?.flow, built: { engineDifficulty: e.difficulty ?? e.settings?.difficulty, stored: localStorage.getItem('sloth_difficulty'), zoneSoft: !!z?.soft }, bed: { x: h.x, y: h.y, w: h.width, h: h.height, art: h.floorArt }, lip: lip && { x: lip.x, y: lip.y, w: lip.width }, pin: mode === 'lip' && side ? { x: Math.round(h.x - 30), y: side.y } : lip ? { x: Math.round(lip.x + lip.width - 30), y: lip.y } : { x: h.x - 30, y: h.y - 60 } };
  }, process.env.HURTSHOOT_PIN || 'above');
  console.log(diff, o.id, 'BUILT', JSON.stringify(info));
  if (info.none) { await ctx.close(); continue; }
  await page.evaluate((p) => { window.__pin = p; }, info.pin);
  await sleep(3000);
  const f = path.join(outDir, `${id}-${diff}-${o.id}.png`);
  await page.screenshot({ path: f }); console.log('shot', f);
  // (the bed's box on screen, read from the game's own camera; a 120 px margin around it, kept on the page)
  const box = await page.evaluate((b) => {
    const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine;
    const r = document.querySelector('canvas').getBoundingClientRect(), k = e.zoom ?? 1;
    // (screen = (world - camera) x zoom, engine.ts worldToScreen)
    return { x: r.left + (b.x - e.camera.x) * k, y: r.top + (b.y - e.camera.y) * k, w: b.w * k, h: 1, vw: innerWidth, vh: innerHeight, k };
  }, info.bed);
  const m = 120, x0 = Math.max(0, box.x - m), y0 = Math.max(0, box.y - m * 1.3), x1 = Math.min(box.vw, box.x + box.w + m), y1 = Math.min(box.vh, box.y + m * 0.7);
  console.log('bed on screen', JSON.stringify(box));
  if (x1 - x0 > 20 && y1 - y0 > 20) await page.screenshot({ path: f.replace(/[.]png$/, '-bed.png'), clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } });
  await ctx.close();
}
await browser.close(); vite.kill(); process.exit(0);
