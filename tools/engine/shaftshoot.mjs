/**
 * Stills of the shaft hall (ENG-38B; src/game/direct/shaftHarness.ts, `window.__play('3-82')`) on the real page at phone size, upright
 * 390x844 and sideways 844x390, 2x: node tools/engine/shaftshoot.mjs <out dir> [port]
 * (beadshoot.mjs's harness, ENG-38A.) The dark ledge before and after the bead lands on it, the cradle dead / latched / its gate up / the
 * bead rolling home, the eye pairs before and as the span by them lights, and the climb. Each shot's line names the bead, the lit
 * ledges, the cradles and the gates.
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-38B/pics'), portArg] = process.argv.slice(2);
const port = Number(portArg || 5399);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const LOW = 1800, RISE = 140, STEP = 150, BASE = 1800;
const COLS = [BASE, BASE - STEP, BASE - 2 * STEP, BASE - 3 * STEP, BASE - 2 * STEP, BASE - STEP, BASE, BASE + STEP];
const LEDGE = COLS.map((x, k) => ({ x, y: LOW - RISE * (k + 1) }));
const CRADLE = 760;

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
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
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
    const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
    const T0 = Date.UTC(2026, 11, 11, 16);
    await page.clock.install({ time: T0 });
    await page.clock.pauseAt(T0 + 1000);
    await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
      await page.clock.runFor(200);
      if (await page.evaluate(() => typeof window.__play === 'function')) break;
      await sleep(1000);
    }
    for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
    for (let tries = 0; tries < 3; tries++) {
      await page.evaluate(() => window.__play('3-82'));
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!window.__engine?.())) break;
    }
    const read = (fn, arg) => page.evaluate(fn, arg);
    const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, beads: e.kit?.rooms?.length } : null; });
    console.log(orient.id, JSON.stringify(info));
    if (!info || info.stage !== '3-82' || !info.beads) throw new Error('no shaft toy');
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
    const state = () => read(() => {
      const e = window.__engine(); const room = e.kit.rooms.find((r) => r.items.some((q) => q.variant === 'bead')); const b = room.items.find((q) => q.variant === 'bead');
      const eyes = e.pieces?.find((q) => q.kind === 'eyes')?.runs?.map((q) => q.phase).join(',');
      return { bead: b.mode, x: Math.round(b.x), y: Math.round(b.y), lit: room.ledges.map((l) => (l.lit ? 1 : 0)).join(''), cradles: room.cradles.map((c) => (c.lit ? 'C' : 'c')).join(''), gates: room.gates.map((g) => (g.open ? 'O' : '-')).join(''), eyes, px: Math.round(e.player.x), py: Math.round(e.player.y) };
    });
    /** Dot's line waits for a tap ("Tap here when you've read it"): tapped away, so the shot shows the room */
    const clear = async () => {
      for (let i = 0; i < 4; i++) {
        const t = page.getByText("Tap here when you've read it", { exact: false });
        if (!(await t.count()) || !(await t.first().isVisible().catch(() => false))) break;
        await t.first().click({ force: true }).catch(() => {});
        await step(400);
      }
    };
    const shot = async (name) => {
      await clear();
      const file = path.join(outDir, `${name}-${orient.id}.png`);
      await page.screenshot({ path: file });
      console.log('shot', path.basename(file), JSON.stringify(await state()));
    };
    const stand = async (x, y, facing = 1) => {
      await read(([x, y, f]) => { const e = window.__engine(); const p = e.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = true; p.climbing = false; p.facing = f; e.lives = 9; }, [x, y, facing]);
    };
    /** the bead: 'held' (in his hands), or lying at x on the platform under (x, y), or on ledge k (its middle) */
    const bead = (how) => read((how) => {
      const e = window.__engine(); const k = e.kit; const ri = k.rooms.findIndex((r) => r.items.some((q) => q.variant === 'bead')); const room = k.rooms[ri];
      const ii = room.items.findIndex((q) => q.variant === 'bead'); const b = room.items[ii];
      if (how.held) { k.held = { room: ri, item: ii }; b.mode = 'held'; return; }
      if (k.held && k.held.room === ri && k.held.item === ii) k.held = null;
      const pl = how.ledge !== undefined ? room.ledges[how.ledge].plat : e.platforms.find((q) => q.x <= how.x && q.x + q.width >= how.x && Math.abs(q.y - how.y) < 2);
      b.mode = 'rest'; b.plat = pl.id; b.x = how.ledge !== undefined ? pl.x + pl.width / 2 : how.x; b.y = pl.y;
    }, how);
    const toss = async (kind, f) => read(async ([kind, f]) => {
      const e = window.__engine(); const { throwStart } = await import('/src/game/puzzleKit.ts');
      const k = e.kit; const ri = k.held.room; const b = k.rooms[ri].items[k.held.item]; k.held = null;
      b.body = throwStart(kind, e.player.x, e.player.y, f); b.mode = 'fly'; b.acc = 0; b.knocked = new Set(); b.flipped = new Set(); b.thrown = true;
    }, [kind, f]);
    // (the stage card first, gone; and Dot's first line in the dark)
    await step(6000);
    await clear();
    // 1-2: the cradle dead, he beside it with the bead; then the bead set in: latched, the gate going up, the bead rolling home
    await stand(CRADLE - 70, LOW);
    await bead({ held: true });
    await step(900);
    await shot('1-cradle-dead');
    await bead({ x: CRADLE, y: LOW });
    await step(200);
    await shot('2a-cradle-latched-rolling');
    await step(500);
    await shot('2b-gate-lifting');
    await step(1000);
    await shot('3-gate-up-bead-home');
    // 4-5: the eye pairs before (the shaft dark, the bead in his hands at its foot) and as the span by the low pair lights (bead on ledge 2)
    // (he stands under ledge 2 facing the shaft's dark left side, where the low pair watches; the view settled on him first)
    await stand(LEDGE[2].x, LOW, -1);
    await bead({ held: true });
    await step(3000);
    await shot('4-eyes-before');
    await bead({ ledge: 2 });
    // (the pair leaving, as a sequence: it narrows, slides away from the light, fades and is gone; never a pop)
    await step(100);
    await shot('5a-eyes-leaving-0.1s');
    await step(300);
    await shot('5b-eyes-leaving-0.4s');
    await step(350);
    await shot('5c-eyes-leaving-0.75s');
    await step(600);
    await shot('5d-eyes-gone-1.35s');
    // (the shaft from below: he at its foot, the bead lit on its first ledge, the painted shaft behind)
    await stand(LEDGE[0].x - 150, LOW, 1);
    await bead({ ledge: 0 });
    await step(1200);
    await shot('9-shaft-from-below');
    // 6-7: the dark ledge before and after the bead lands: on ledge 3 with the bead, ledge 4 over him dark; tossed, it lands on 4 and lights it
    // (at the shaft's foot with the bead in his hands: ledge 0 over him dark; tossed up, it lands on it and lights it)
    await stand(LEDGE[0].x - 152, LOW, 1);
    await bead({ held: true });
    await step(1600);
    await shot('6-ledge-dark');
    await toss('up', 1);
    await step(1300);
    await shot('7-ledge-lit-landed');
    // 8: the climb: from ledge 4, the bead lit on ledge 5, mid double jump on the way up to it
    await bead({ ledge: 5 });
    await stand(LEDGE[4].x - 30, LEDGE[4].y, 1);
    await step(600);
    await read(() => { const e = window.__engine(); const p = e.player; p.vy = -620; p.vx = 160; p.grounded = false; });
    await step(330);
    await shot('8-climb');
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
