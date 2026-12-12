/**
 * Stills of THE IN-STAGE STORY PANEL (ENG-41A P1; src/game/direct/panelHarness.ts, `window.__play('4-81')`) on the real page at phone
 * size, upright 390x844 and sideways 844x390, 2x:
 *   node tools/engine/panelshoot.mjs <out dir> [port] [easy|both]
 * (lampshoot.mjs's harness: a fake clock stepped a frame at a time.) At each of the toy's panel spots he is set there (standing, or
 * holding the vine for the hang), the hold starts by itself, and the card is shot a second and a half in. Each shot's line reads the
 * card's box, his box and Dot's box on the screen and whether the card covers either (it must not). Then the Menu button is pressed
 * mid-hold: the game pauses and the hold waits; resumed, it goes on.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [outDir = path.join(root, 'reference/qa-reports/ENG-41A/pics'), portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5401);
const settings = which === 'easy' ? ['easy'] : which === 'both' ? ['normal', 'easy'] : ['normal'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
/** the toy's spots (panelHarness.ts PANEL_ROW): where he is set, and how */
const SPOTS = [
  { name: '1-hang', id: 'cost.hang', x: 736, y: 800, climb: true },
  { name: '2-ledge', id: 'cost.ledge', x: 1040, y: 700 },
  { name: '3-top', id: 'cost.top', x: 1700, y: 600 },
  { name: '4-sorry', id: 'cost.sorry', x: 1700, y: 600 },
  { name: '5-horn', id: 'cost.horn', x: 2250, y: 600 },
];

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let covers = 0;
let shots = 0;
let pauseOk = 0;
try {
  {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 180000 }).catch(() => {});
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
      if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break;
      await sleep(1000);
    }
    await sleep(4000);
    await page.close();
  }
  for (const setting of settings) {
    for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
      const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await ctx.route(/script\.google\.com/, (r) => r.abort());
      if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
      // (a draw that throws is caught by the engine's frame guard and logged, never a page error: read the console too)
      page.on('console', (m) => { if (m.type() === 'error') errors.push(`${orient.id} console: ${m.text().slice(0, 300)}`); });
      const T0 = Date.UTC(2026, 11, 12, 20);
      await page.clock.install({ time: T0 });
      await page.clock.pauseAt(T0 + 1000);
      await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
      for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
        await page.clock.runFor(200);
        if (await page.evaluate(() => typeof window.__play === 'function')) break;
        await sleep(1000);
      }
      for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
      if (setting === 'easy') await page.evaluate(async () => (await import('/src/game/difficulty.ts')).setDifficulty('easy'));
      for (let tries = 0; tries < 3; tries++) {
        await page.evaluate(() => window.__play('4-81'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const read = (fn, arg) => page.evaluate(fn, arg);
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, panels: (e.currentStage.panels ?? []).length } : null; });
      console.log(orient.id, setting, JSON.stringify(info));
      if (!info || info.stage !== '4-81' || !info.panels) throw new Error('no panel toy');
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      /** the card's, his and Dot's boxes on the screen (css px), and whether the card covers him or her */
      const boxes = () => read(() => {
        const e = window.__engine(); const z = e.zoom || 1; const p = e.player;
        const card = document.querySelector('.stage-panel')?.getBoundingClientRect();
        const dotEl = document.querySelector('.dg-dot');
        // (Dot on his claw is drawn on the stage, pieces/clawPiece.ts: her box round her place there; else the guide's own)
        const cl = e.pieces.find((q) => q.kind === 'claw')?.st;
        const dot = cl?.on ? { x0: (cl.x - 30 - e.camera.x) * z, x1: (cl.x + 30 - e.camera.x) * z, y0: (cl.y - 50 - e.camera.y) * z, y1: (cl.y + 6 - e.camera.y) * z, width: 1 } : dotEl?.getBoundingClientRect();
        // (his drawn body: about 90 px tall and 80 wide round his middle, POKEY_H, with a little room)
        const he = { x0: (p.x - 44 - e.camera.x) * z, x1: (p.x + 44 - e.camera.x) * z, y0: (p.y - 100 - e.camera.y) * z, y1: (p.y + 4 - e.camera.y) * z };
        const r = (b) => b && { x0: Math.round(b.left ?? b.x0), x1: Math.round(b.right ?? b.x1), y0: Math.round(b.top ?? b.y0), y1: Math.round(b.bottom ?? b.y1) };
        const hit = (a, b) => !!a && !!b && a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
        const c = r(card), h = r(he), d = dot && dot.width > 0 ? r(dot) : null;
        const band = innerHeight >= innerWidth ? 140 : 112;
        return { underHud: !c || c.y0 >= band || c.y1 > innerHeight - 30, holding: e.panelHolding, side: document.querySelector('.stage-panel')?.getAttribute('data-side'), card: c, hero: h, dot: d, coversHero: hit(c, h), coversDot: hit(c, d), text: document.querySelector('.stage-panel')?.getAttribute('aria-label')?.slice(0, 40) };
      });
      for (const s of SPOTS) {
        // set him short of the spot (standing; or low on the vine for the hang), let the view settle on him, then walk (or climb) in with
        // the real keys: the hold starts by itself when he is there
        const already = (await read(() => window.__engine().panelHolding)) === s.id;
        if (!already) await read(([x, y, climb]) => {
          const e = window.__engine(); const p = e.player;
          p.vx = 0; p.vy = 0; p.invincibleTimer = 0; p.facing = 1;
          if (climb) { const v = e.vines.find((q) => Math.abs(q.x - x) < 3); p.x = v.x; p.y = y + 90; p.grounded = false; p.climbing = true; p.climbingVineId = v.id; }
          else { p.x = x - 150; p.y = y; p.grounded = true; p.climbing = false; }
        }, [s.x, s.y, !!s.climb]);
        if (!already) await step(1600);
        const key = s.climb ? 'ArrowUp' : 'ArrowRight';
        await page.keyboard.down(key);
        for (let i = 0; i < 80 && !(await read(() => window.__engine().panelHolding)); i++) await step(100);
        await page.keyboard.up(key);
        await step(1500);
        const b = await boxes();
        const file = path.join(outDir, `${s.name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        shots++;
        if (b.coversHero || b.coversDot) covers++;
        if (!b.underHud) errors.push(`${s.name} ${orient.id}: the card runs under the HUD band`);
        console.log('shot', path.basename(file), JSON.stringify(b));
        if (b.holding !== s.id) errors.push(`${s.name} ${orient.id}: holding ${b.holding}, want ${s.id}`);
        if (s.name === '5-horn') {
          // LAST (so no still before it can carry its marks): the Menu button TAPPED mid-hold, as a thumb does: the game pauses, the
          // hold waits; resumed, it goes on. Then a still of the Menu button after the tap: no focus ring left on it
          const before = await read(() => { const e = window.__engine(); return { line: e.panelHold?.line, t: e.panelHold?.t }; });
          await page.locator('.vh-menu').first().tap({ force: true, timeout: 5000 }).catch((err) => errors.push(`menu: ${err.message.slice(0, 80)}`));
          await step(3000);
          const paused = await read(() => { const e = window.__engine(); return { isPaused: e.isPaused, line: e.panelHold?.line, t: e.panelHold?.t }; });
          await page.screenshot({ path: path.join(outDir, `5b-horn-paused-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`) });
          const ok = paused.isPaused && paused.line === before.line && Math.abs((paused.t ?? 0) - (before.t ?? 0)) < 0.2;
          if (ok) pauseOk++;
          console.log('pause', orient.id, JSON.stringify({ before, paused, ok }));
          // resume with the pause menu's own Resume button (a tap), as a player does
          await page.getByRole('button', { name: /resume|play/i }).first().tap({ timeout: 5000 }).catch(async () => { await read(() => window.__engine().resume()); });
          await step(800);
          const ring = await read(() => {
            const m = document.querySelector('.vh-menu');
            const cs = m && getComputedStyle(m);
            return { focused: document.activeElement === m, focusVisible: !!m?.matches(':focus-visible'), outline: cs ? `${cs.outlineStyle} ${cs.outlineWidth}` : null, holding: window.__engine().panelHolding };
          });
          await page.screenshot({ path: path.join(outDir, `5c-horn-after-tap-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`) });
          console.log('menu after a tap', orient.id, JSON.stringify(ring));
          if (ring.focusVisible) errors.push(`${orient.id}: a focus ring shows on the Menu button after a tap`);
        }
        // (the next panel may start straight after at the same spot: 'cost.top' then 'cost.sorry')
        for (let i = 0; i < 240 && (await read(() => window.__engine().panelHolding)) === s.id; i++) await step(100);
        if ((await read(() => window.__engine().panelHolding)) === s.id) errors.push(`${s.name} ${orient.id}: the hold did not end`);
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(`shots ${shots}, card covers him or Dot in ${covers}, pause held the hold ${pauseOk}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length || covers ? 1 : 0);
