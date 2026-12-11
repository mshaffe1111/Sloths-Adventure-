/**
 * Stills of the glow-bead (ENG-38A; src/game/direct/beadHarness.ts, `window.__play('3-83')`) on the real page at phone size, upright
 * 390x844 and sideways 844x390, 2x: node tools/engine/beadshoot.mjs <out dir> [port]
 * (lampshoot.mjs's harness: a fake clock stepped a frame at a time.) The bead's state is set through the kit as the game sets it (held,
 * lying on a floor or a ledge, flying from his hands on the game's own throw, puzzleKit.ts throwStart); each shot's line names it and
 * which ledges are lit.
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-38A/pics'), portArg] = process.argv.slice(2);
const port = Number(portArg || 5399);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const ROW = { low: 700, shelf: 490 };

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
      await page.evaluate(() => window.__play('3-83'));
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!window.__engine?.())) break;
    }
    const read = (fn, arg) => page.evaluate(fn, arg);
    const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, beads: e.kit?.rooms?.length } : null; });
    console.log(orient.id, JSON.stringify(info));
    if (!info || info.stage !== '3-83' || !info.beads) throw new Error('no bead toy');
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
    const state = () => read(() => {
      const e = window.__engine(); const room = e.kit.rooms.find((r) => r.items.some((q) => q.variant === 'bead')); const b = room.items.find((q) => q.variant === 'bead');
      return { bead: b.mode, x: Math.round(b.x), y: Math.round(b.y), lit: room.ledges.map((l) => (l.lit ? 1 : 0)).join(''), px: Math.round(e.player.x), py: Math.round(e.player.y) };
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
    // (the stage card first, gone; and Dot's first line in the dark)
    await step(6000);
    await clear();
    // 1: carried to the stair's foot: dim in his hands, the stair dark
    await stand(1120, ROW.low);
    await bead({ held: true });
    await step(900);
    await shot('1-carried');
    // 2: set down at the stair's foot: its light shows both ledges
    await bead({ x: 1180, y: ROW.low });
    await stand(1110, ROW.low);
    await step(900);
    await shot('2-set-down');
    // 3: tossed up: in the air over him on the game's own toss, then lying on the top ledge it lit
    await stand(1265, ROW.low);
    await bead({ held: true });
    await step(300);
    await read(async () => {
      const e = window.__engine(); const { throwStart } = await import('/src/game/puzzleKit.ts');
      const k = e.kit; const ri = k.held.room; const b = k.rooms[ri].items[k.held.item]; k.held = null;
      b.body = throwStart('up', e.player.x, e.player.y, 1); b.mode = 'fly'; b.acc = 0; b.knocked = new Set(); b.flipped = new Set(); b.thrown = true;
    });
    await step(270);
    await shot('3-tossed-flying');
    await step(900);
    await shot('4-tossed-landed');
    // 5: thrown forward from the shelf, in the air over the pit, then lying on the pit's first ledge it lit
    await stand(2520, ROW.shelf);
    await bead({ held: true });
    await step(300);
    await read(async () => {
      const e = window.__engine(); const { throwStart } = await import('/src/game/puzzleKit.ts');
      const k = e.kit; const ri = k.held.room; const b = k.rooms[ri].items[k.held.item]; k.held = null;
      b.body = throwStart('fwd', e.player.x, e.player.y, 1); b.mode = 'fly'; b.acc = 0; b.knocked = new Set(); b.flipped = new Set(); b.thrown = true;
    });
    await step(230);
    await shot('5-thrown-flying');
    await step(900);
    await shot('6-thrown-landed');
    // 7: the drip: the thread over the floor, the bead lying under it at the start
    await bead({ x: 420, y: ROW.low });
    await stand(260, ROW.low);
    await step(900);
    await shot('7-drip');
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
