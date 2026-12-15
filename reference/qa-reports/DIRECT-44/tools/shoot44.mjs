/**
 * Stills of a DIRECT level (src/game/direct), beat by beat: the real game (the dev server, whose page has the handles to place him;
 * the engine, the art and the stage are the game's own), upright 390x844 and sideways 844x390 at 2x, on the setting asked.
 *   node tools/direct/shoot.mjs <stage id> <out dir> <normal|easy> <name:x[:hang|stand]> ...
 * `stand`: Pokey set on the highest floor under x and the game left running a moment. `hang`: he is held hanging on the root over x
 * (rope.ts: his feet HANG_DROP under it), the game running, and the shot waits (up to 40 s) for a prowler to walk within 150 px, so the
 * still shows the beat's question: the root, the prowler, the light. Prints what each still caught. No stage is named in this file.
 * SHOOT_ANY=1: any stage the game builds (a generated one too: a before/after of a live stage's look), not only a direct level.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

// (ENG-44A copy of tools/direct/shoot.mjs, run from a worktree's root (cwd): each spot `name:x:hang:<warn|jerk>` waits for the stage's
// first winch to be 0.5 s into that phase before the still (Dot looking up in the warn; the line jerking); his hang at HANG_DROP 86)
const root = process.cwd();
const [stage, outDir, setting, ...spots] = process.argv.slice(2);
if (!stage || !outDir || !['normal', 'easy'].includes(setting) || !spots.length) { console.error('usage: node tools/direct/shoot.mjs <stage> <out dir> <normal|easy> <name:x[:hang|stand]> ...'); process.exit(2); }
const port = Number(process.env.PORT || 5197);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);

const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) {
    if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break;
    await sleep(1000);
  }
  await sleep(2500);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate((s) => typeof window.__play === 'function' && window.__play(s, 1), stage).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate(([s, any]) => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return !!(e && e.currentStage?.config?.id === s && (any || e.currentStage.direct)); }, [stage, !!process.env.SHOOT_ANY]).catch(() => false);
  }
  if (!ok) { console.log(stage, setting, o.id, 'NOT BUILT as a direct level'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await sleep(2500);
  console.log('BUILT', o.id, await page.evaluate(() => { const e = window.__engine(); return JSON.stringify({ stage: e.currentStage.config.id, easy: e.easy, roots: e.ropes.length, animals: e.enemies.length, width: e.currentStage.config.levelWidth }); }));
  // (he is held where the still wants him on every frame; the game itself runs on)
  await page.evaluate(() => {
    const e = window.__engine();
    const R = Object.getPrototypeOf(e).render;
    e.render = function () {
      const pin = window.__pin, p = this.player;
      if (pin && p) {
        if (pin.rope) { p.hanging = true; this.ropeId = pin.rope.id; p.x = pin.x; p.y = pin.rope.y + 86; p.vx = 0; p.vy = 0; }
        else if (pin.hold) { p.x = pin.x; p.y = pin.y; p.vx = 0; p.vy = 0; p.grounded = true; p.hanging = false; }
        if (this.lives < 5) this.lives = 9;
        p.hp = p.maxHp;
      }
      R.call(this);
    };
  });
  let first = true;
  for (const spot of spots) {
    const [name, xs, mode = 'stand', phase] = spot.split(':');
    const x = Number(xs);
    const info = await page.evaluate(([x, mode, quiet]) => {
      const e = window.__engine(), p = e.player;
      if (quiet) for (const h of e.currentStage.proto?.hints ?? []) h.shown = true;
      const rope = mode === 'hang' ? e.ropes.find((r) => x >= r.x0 && x <= r.x1) : null;
      const under = e.platforms.filter((q) => !q.broken && x >= q.x && x <= q.x + q.width).sort((a, c) => a.y - c.y)[0];
      if (mode === 'hang' && !rope) return { error: `no root over x ${x}` };
      Object.assign(p, { x, y: rope ? rope.y + 86 : under ? under.y : 580, vx: 0, vy: 0, grounded: !rope, hanging: !!rope, climbing: false, facing: 1 });
      window.__pin = rope ? { x, rope } : { x, y: p.y, hold: true };
      return { y: Math.round(p.y), root: rope ? `${rope.x0}..${rope.x1}@${rope.y}` : null, prowlerNear: (e.cast?.members ?? []).some((m) => m.s.minX - 260 < x && m.s.maxX + 260 > x) };
    }, [x, mode, !first]);
    if (info.error) { console.log(name, 'ERROR', info.error); bad++; continue; }
    // (the first still is the arrival as a player meets it: Dot's line is left to speak)
    await sleep(first ? 3500 : 1800);
    if (!first) await page.evaluate(() => window.__engine().clearGuide?.());
    let near = !info.prowlerNear || mode !== 'hang';
    for (let t = Date.now(); Date.now() - t < 40000 && !near; ) {
      near = await page.evaluate((x) => (window.__engine().cast?.members ?? []).some((m) => Math.abs(m.s.x - x) < 150), x);
      if (!near) await sleep(200);
    }
    if (!first) await page.evaluate(() => window.__engine().clearGuide?.());
    if (phase) {
      for (let t0 = Date.now(); Date.now() - t0 < 30000; ) {
        const at = await page.evaluate((ph) => {
          const e = window.__engine();
          // (DIRECT-44: 'chime' / 'gust': the wind lane nearest him 0.5 s into its warn (the chimes swinging) or its gust)
          if (ph === 'chime' || ph === 'gust') {
            const px = e.player.x, z = (e.currentStage.zones ?? []).filter((q) => q.kind === 'wind').sort((a, b) => Math.abs((a.x0 + a.x1) / 2 - px) - Math.abs((b.x0 + b.x1) / 2 - px))[0];
            if (!z) return 'none';
            const idle = z.period - z.warn - z.active, c = (((e.gameTime - (z.offset ?? 0)) % z.period) + z.period) % z.period;
            const since = ph === 'chime' ? c - idle : c - idle - z.warn;
            return since > 0.5 && since < 0.7 ? 'yes' : 'no';
          }
          const w = e.currentStage.winches?.[0];
          if (!w) return 'none';
          const u = (((e.gameTime - w.offset) % w.period) + w.period) % w.period;
          const now = u < w.warn ? 'warn' : u < w.warn + w.jerk ? 'jerk' : 'calm', since = now === 'warn' ? u : u - w.warn;
          return now === ph && since > 0.5 && since < 0.7 ? 'yes' : 'no';
        }, phase);
        if (at !== 'no') { console.log(name, 'phase', phase, at); break; }
        await sleep(30);
      }
    }
    await sleep(phase ? 0 : 150);
    const at = await page.evaluate(() => { const e = window.__engine(); return { x: Math.round(e.player.x), y: Math.round(e.player.y), hanging: !!e.player.hanging, lit: !!e.castHero?.lit, hearts: e.player.hp, prowlers: (e.cast?.members ?? []).filter((m) => Math.abs(m.s.x - e.player.x) < 500).map((m) => `${m.s.phase}@${Math.round(m.s.x)}f${m.s.facing}`) }; });
    const f = path.join(outDir, `${stage}-${setting}-${name}-${o.id}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 72 });
    console.log('shot', f, JSON.stringify(at), near ? '' : 'NO PROWLER CAME NEAR (40 s)');
    // (after the arrival's still, Dot's tips are skipped as a player may: the later stills show the stage, not her card)
    // (DIRECT-44, the lead 12-15: Dot's card that waits for a tap is tapped away after the arrival's still, as a reader would, so it
    //  never sits over a later frame)
    await page.evaluate(() => { const b = document.querySelector('.dg-bub'); if (b) b.click(); }).catch(() => {});
    if (first) { const skip = page.getByText('Skip tips'); if (await skip.count().catch(() => 0)) await skip.first().click({ timeout: 3000 }).catch(() => {}); await sleep(500); }
    first = false;
  }
  await ctx.close();
}
await browser.close();
vite.kill();
process.exit(bad ? 1 : 0);
