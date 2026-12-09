/**
 * ENG-34P: stills of 3-4's PAINTED pieces on the bar's toy row (copied from barshoot.mjs, ENG-34A's; its set-up kept): the listening
 * ledge's glow on ONE and between beats with him on it, a drip swelling (early and late in its tell), falling and splashing beside him,
 * the lit caps lit, dimming, dark and sunk. Real game frames at phone size, upright 390x844 and sideways 844x390 at 2x (JPEG).
 *   node tools/engine/paint34shoot.mjs <outDir> <slot id> [normal|easy] [port]
 * (barshoot.mjs's own header follows)
 *
 * Stills of the bar's toy row (ENG-34A; src/game/direct/barHarness.ts, the row barRows.test.ts and barBots play): real game frames at
 * phone size, upright 390x844 and sideways 844x390 at 2x (JPEG): the listening ledge and the first liana on its ONE, a drip's tell and
 * its fall, the lit caps lit, shivering and dark. The drip and the cap are drawn by the stand-ins (the pod's, podfall/fieldPlay; the pad
 * piece's lily, riverArt drawPad) until their paintings.
 *   node tools/engine/barshoot.mjs <outDir> <slot id> [normal|easy] [port]
 * The toy's id is no stage the page can start, so the page lends it a slot: tools/engine/barBoot.ts, imported before /src/main.tsx.
 * Pokey is pinned where the shot wants him; the world runs on the engine's own steps and is HELD on the frame a shot asks for, so every
 * still is a frame the game drew. No stage is named in this file: it is handed one.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const [outDir, slot, settingArg, portArg] = process.argv.slice(2);
if (!outDir || !slot) { console.error('usage: node tools/engine/paint34shoot.mjs <outDir> <slot id> [normal|easy] [port]'); process.exit(2); }
const setting = settingArg || 'normal';
const port = Number(portArg || 5198);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);

/** where he is pinned and the frame to hold on (read in the page: `rd(id, shift)` a stage clock's read, `e` the engine) */
const SHOTS = [
  { id: '1-ledge-on-ONE', pin: 460, when: 'e.gameTime > 3 && (e.gameTime % e.pieceHost.bar.bar) < 1 / 30' },
  { id: '2-ledge-beat-3-late', pin: 460, when: 'e.gameTime > 3 && Math.abs(((e.gameTime / e.pieceHost.bar.bar) % 1) - 0.7) < 0.012' },
  { id: '3-drip-idle', pin: 4700, when: '(r = rd("toy-drip", 0), r.phase === "off" && r.u > 0.5)' },
  { id: '4-drip-swell-early', pin: 4700, when: '(r = rd("toy-drip", 0), r.phase === "warn" && r.u > 0.1 && r.u < 0.2)' },
  { id: '5-drip-swell-late', pin: 4700, when: '(r = rd("toy-drip", 0), r.phase === "warn" && r.u > 0.9)' },
  { id: '6-drip-falling', pin: 4700, when: '(r = rd("toy-drip", 0), r.phase === "on" && r.into > 0.3 && r.into < 0.36)' },
  { id: '7-drip-splash', pin: 4700, when: '(r = rd("toy-drip", 0), r.phase === "on" && r.into > 0.64 && r.into < 0.7)' },
  { id: '8-caps-lit', pin: 6070, when: '(r = rd("toy-cap", 0), r.phase === "off" && r.u > 0.5)' },
  { id: '9-caps-dimming', pin: 6070, when: '(r = rd("toy-cap", 0), r.phase === "warn" && r.u > 0.45 && r.u < 0.55)' },
  { id: '10-caps-dark', pin: 6070, when: '(r = rd("toy-cap", 0), r.phase === "warn" && r.u > 0.97)' },
  { id: '11-caps-sunk', pin: 6070, when: '(r = rd("toy-cap", 0), r.phase === "on" && r.u > 0.4)' },
];

const browser = await chromium.launch();
const ORIENTS = [
  { id: 'port', viewport: { width: 390, height: 844 } },
  { id: 'land', viewport: { width: 844, height: 390 } },
];
let bad = 0;
for (const o of ORIENTS) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(([s, d]) => { globalThis.__BAR_SLOT = s; try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_wayside_off', '1'); } catch { /* none */ } }, [slot, setting]);
  await ctx.route(/\/src\/main\.tsx(\?.*)?$/, async (r) => {
    const resp = await r.fetch();
    r.fulfill({ response: resp, body: `import "/tools/engine/barBoot.ts";\n${await resp.text()}` });
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) {
    if (await page.evaluate(() => typeof window.__play === 'function')) break;
    await sleep(1000);
  }
  await sleep(3000);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate((s) => typeof window.__play === 'function' && window.__play(s, 1), slot).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!(e && e.currentStage && e.currentStage.tempo && e.currentStage.pods?.length); }).catch(() => false);
  }
  if (!ok) { console.log(slot, setting, o.id, 'no engine, or no bar toy on the built stage'); bad++; await ctx.close(); continue; }
  const info = await page.evaluate(() => {
    const e = window.__engine();
    const G = (window.__bar = { pin: null, when: null, held: false });
    const U = Object.getPrototypeOf(e).update;
    e.update = function (dt) {
      if (G.held) return;
      const p = this.player;
      if (G.pin !== null) { p.x = G.pin; p.y = 770; p.vy = 0; p.vx = 0; p.grounded = true; p.invincibleTimer = 9; if (this.lives < 5) this.lives = 9; }
      U.call(this, dt);
      if (G.pin !== null) { p.x = G.pin; p.y = 770; p.vy = 0; }
      if (G.when && G.when(this)) { G.held = true; G.when = null; }
    };
    const st = e.currentStage;
    return { laid: globalThis.__BAR_TOY, built: { setting: e.easy ? 'easy' : 'normal', vines: st.vines.length, pods: st.pods?.length ?? 0, caps: st.platforms.filter((q) => q.pad?.bar).length, tempo: !!st.tempo } };
  });
  const same = JSON.stringify(info.laid) === JSON.stringify(info.built);
  console.log(`${setting} ${o.id}: LAID ${JSON.stringify(info.laid)}; BUILT ${JSON.stringify(info.built)} ${same ? 'SAME' : 'DIFFERS'}`);
  if (!same) { bad++; await ctx.close(); continue; }
  for (let t = Date.now(); Date.now() - t < 20000; ) {
    if (!(await page.getByText(/This stage:/).count().catch(() => 0))) break;
    await sleep(500);
  }
  for (const sh of SHOTS) {
    await page.evaluate(({ pin, when }) => {
      const G = window.__bar;
      G.pin = pin;
      G.when = new Function('e', `let r; const rd = (id, s) => e.pieceHost.clock.read(id, s); return ${when};`);
      G.held = false;
    }, sh);
    let held = false;
    for (let t = Date.now(); Date.now() - t < 120000 && !held; ) {
      held = await page.evaluate(() => window.__bar.held);
      if (!held) await sleep(100);
    }
    for (let k = 0; k < 3; k++) {
      const card = page.getByText(/Tap here when you/);
      if (!(await card.count().catch(() => 0))) break;
      await card.first().click({ timeout: 3000 }).catch(() => {});
      await sleep(600);
    }
    await sleep(350);
    const at = await page.evaluate(() => { const e = window.__engine(); return { t: +e.gameTime.toFixed(2), pokey: Math.round(e.player.x), zoom: +e.zoom.toFixed(3) }; });
    const f = path.join(outDir, `p34-${setting}-${o.id}-${sh.id}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 86 });
    console.log('shot', f, held ? 'HELD' : 'NOT REACHED (120 s)', JSON.stringify(at));
    if (!held) bad++;
  }
  await ctx.close();
}
await browser.close();
try { process.kill(-vite.pid); } catch { /* gone */ }
process.exit(bad ? 1 : 0);
