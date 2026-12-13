/**
 * ENG-LIP: stills of each place the lip fix moved, on a built page (vite build in development mode, so window.__engine and __play exist;
 * a fresh load, never a hot reload), upright 390x844 and sideways 844x390, 2x, JPG:
 *   node tools/engine/lipshoot.mjs <build dir> <label> <places.jsonl> <out dir> [port]
 * Each place is a PLACE line of the parting trace (the run's frames from a step or two before he leaves the floor to the frame the base and
 * the fix part): the stage is played at its layout and setting, he is set where that run stood on the floor (x, the floor's top, his speed),
 * the camera given a second to settle with him held there, then the run's own thumb is replayed frame by frame through engine.update (the
 * clock paused: no frame is drawn but the one shot) and the still is taken a few frames past the parting. The base build shows him put back
 * on the lip; the fixed build, going on down. Each still's line names where he is and whether he stands on the floor he left.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [buildDir, label, placesFile, outDir, portArg] = process.argv.slice(2);
if (!buildDir || !label || !placesFile || !outDir) { console.error('usage: node tools/engine/lipshoot.mjs <build dir> <label> <places.jsonl> <out dir> [port]'); process.exit(2); }
const port = Number(portArg || 5411);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const places = fs.readFileSync(placesFile, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
const AFTER = 5; // frames past the parting
const searching = !!process.env.LIPSHOOT_OFFSETS_OUT;
const offsetsIn = {};
if (process.env.LIPSHOOT_OFFSETS) for (const l of fs.readFileSync(process.env.LIPSHOOT_OFFSETS, 'utf8').split('\n').filter(Boolean)) { const o = JSON.parse(l); offsetsIn[o.name] = { dx: o.dx, frame: o.frame }; }
const offsetsOut = {};

const preview = spawn('npx', ['vite', 'preview', '--outDir', path.resolve(buildDir), '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
preview.stdout.on('data', (d) => (vout += d));
preview.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|http:\/\//.test(vout.replace(/\x1b\[[0-9;]*m/g, '')); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let failed = 0;
try {
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
    for (const setting of ['normal', 'easy']) {
      // (World 1's places first: after another world's stage the page's 1-1 plays its stand-in, not the listed seed; a page that misses a
      //  place's layout is reloaded once, below)
      const mine = places.filter((q) => q.setting === setting).sort((a, b) => (a.stage.startsWith('1-') ? 0 : 1) - (b.stage.startsWith('1-') ? 0 : 1));
      if (!mine.length) continue;
      const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await ctx.route(/script\.google\.com/, (r) => r.abort());
      await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* */ } }, setting);
      const boot = async () => {
        const pg = await ctx.newPage();
        pg.on('pageerror', (e) => errors.push(`${orient.id} ${setting}: ${e.message.slice(0, 200)}`));
        await pg.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 180000 });
        for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
          if (await pg.evaluate(() => typeof window.__play === 'function')) break;
          await sleep(1000);
        }
        await sleep(8000);
        return pg;
      };
      let page = null;
      // (no fake clock: the page runs in real time, so the seed lists load inside the app's wait, SEED_LIST_WAIT_MS, as on a phone; a
      //  fast-forwarded clock ran the wait out first and every listed stage built its stand-in. The engine's own frame loop is stopped
      //  before the scene is set, below, and the frames stepped by hand)
      page = await boot();
      for (const q of mine) {
        const name = `${q.stage}-${q.setting}-v${q.variant}-x${Math.round(q.rows[q.rows.length - 1].x)}`;
        let ok = false;
        for (let tries = 0; tries < 4 && !ok; tries++) {
          if (tries === 2) { await page.close(); page = await boot(); }
          // (the page plays layout variant q+1 for ?layout=q, layoutMemory.ts / stageGenerator.ts rollLayoutVariant: the bots' variant v)
          await page.evaluate(([id, v]) => { history.replaceState(null, '', `?lessons=off&layout=${v - 1}`); window.__play(id, v); }, [q.stage, q.variant]);
          for (let i = 0; i < 24 && !ok; i++) {
            await sleep(500);
            // (and the bot's layout: a listed stage's seed list loads on demand, and a play before it is in builds its stand-in; played again)
            ok = await page.evaluate(([id, bid, top]) => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine; return e?.currentStage?.config?.id === id && !!e?.platforms?.length && (top == null || e.platforms.some((z) => z.id === bid && z.y === top)); }, [q.stage, q.block, q.top]);
          }
        }
        if (!ok) { const seen = await page.evaluate((bid) => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine; const b = e?.platforms?.find((z) => z.id === bid); return { id: e?.currentStage?.config?.id, seed: e?.currentStage?.gen2?.seed, block: b && [Math.round(b.x), b.y], url: location.search }; }, q.block); console.log(`FAIL ${label} ${orient.id} ${name}: the stage did not load as the bot's (${JSON.stringify(seen)})`); failed++; continue; }
        // (the stage's title card and its fade, in real time, before the scene is set)
        await sleep(7000);
        // (the start, nudged: the bot's sub-pixel state is not carried into the page, and the base's catch has a window of a few pixels.
        //  The base run tries the trace's x and then up to 8 px either side until its build puts him back on the floor he left, and writes
        //  the nudge (LIPSHOOT_OFFSETS_OUT); the fix's run starts from the same nudged x (LIPSHOOT_OFFSETS))
        const given = offsetsIn[name];
        const tries = given !== undefined ? [given.dx] : searching ? [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8] : [0];
        // (the still is taken on the frame the base build put him back on the floor he left (the fix's run: that same frame), so the two
        //  show the catch, not two runs that have both gone on; with no catch, AFTER frames past the parting)
        const stopGiven = given !== undefined ? given.frame : null;
        const res = await page.evaluate(([q, after, tries, stopGiven]) => {
          // (the engine sets window.__engine to itself as it is made; App's dev hook makes it a function again on its next render)
          const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine;
          // (its frame loop stopped: no frame runs but the ones stepped here; the page's next play starts a new one)
          e.isRunning = false;
          if (e.animFrameId !== null) cancelAnimationFrame(e.animFrameId);
          const p = e.player;
          const block = e.platforms.find((z) => z.id === q.block);
          if (!block) return { err: `block #${q.block} not on the stage` };
          // (the same layout as the bot's run, or no still: the floor's top must be the one the trace names)
          if (q.top != null && block.y !== q.top) return { err: `block #${q.block} has top ${block.y}, the trace's ${q.top}: not the bot's layout` };
          const r0 = q.rows[0];
          // (a place carrying the pup: it is in his hands, as the kit holds it, so he walks at the carry pace)
          if (q.pup && e.kit) { const k = e.kit; const ri = k.rooms.findIndex((r) => r.traders.some((t) => t.spec.keep)); if (ri >= 0) { k.held = { room: ri, item: 0 }; k.rooms[ri].items[0].mode = 'held'; } }
          let dx = 0;
          // (facing the way the run goes: the camera looks ahead of him, so both builds frame the place alike)
          const goes = q.rows.find((r) => r.L || r.R || Math.abs(r.vx) > 1);
          const face = goes ? (goes.L || (!goes.R && goes.vx < 0) ? -1 : 1) : 1;
          const set = () => { p.facing = face; p.x = r0.x + dx; p.y = block.y; p.vx = 0; p.vy = 0; p.grounded = true; p.climbing = false; p.hanging = false; p.isVineSwinging = false; p.invincibleTimer = 0; e.lives = 9; e.standingOnId = block.id; };
          const inp = e.input.state;
          const press = (r) => { inp.left = !!r.L; inp.right = !!r.R; inp.up = !!r.J; inp.jumpHeld = !!(r.JH ?? r.J); };
          const play = (stopAt) => {
            press({});
            // (5 s held there: the camera eases to him the same way in both builds, whatever ran before)
            for (let i = 0; i < 150; i++) { set(); e.update(1 / 30); }
            set(); p.vx = r0.vx;
            let left = false, back = 0;
            // (a jump is a press, not a held key: the frame his run left the ground going up fast is the frame it was pressed)
            for (let k = 1; k < q.rows.length + after; k++) {
              const r = q.rows[Math.min(k, q.rows.length - 1)];
              press(r);
              if (k < q.rows.length && r.vy < -300 && q.rows[k - 1].vy >= 0) { inp.jumpPressed = true; e.input.jumpBufferTimer = 0.16; e.input.jumpBuffer = 0.16; }
              e.update(1 / 30);
              if (!p.grounded) left = true;
              else if (left && !back && e.standingOnId === block.id && p.y === block.y) back = k;
              if (stopAt && k >= stopAt) break;
            }
            press({});
            return back;
          };
          let back = 0, used = tries[0];
          if (stopGiven != null) { dx = used; back = play(stopGiven); }
          else {
            for (const t of tries) { dx = t; used = t; back = play(null); if (back) break; }
            if (!back && tries.length > 1) { dx = tries[0]; used = dx; }
            back = play(back || null);
          }
          e.render();
          return { dx: used, putBack: !!back, frame: stopGiven ?? (back || null), x: Math.round(p.x), y: Math.round(p.y), grounded: p.grounded, on: e.standingOnId, onLeft: e.standingOnId === block.id, top: block.y, blockX: [Math.round(block.x), Math.round(block.x + block.width)] };
        }, [q, AFTER, tries, stopGiven]);
        if (searching && !res.err && !(name in offsetsOut)) { offsetsOut[name] = res.dx; fs.appendFileSync(process.env.LIPSHOOT_OFFSETS_OUT, JSON.stringify({ name, dx: res.dx, putBack: res.putBack, frame: res.frame }) + '\n'); }
        if (res.err) { console.log(`FAIL ${label} ${orient.id} ${name}: ${res.err}`); failed++; continue; }
        const file = path.join(outDir, `${name}-${label}-${orient.id}.jpg`);
        await page.screenshot({ path: file, type: 'jpeg', quality: 80 });
        console.log(`shot ${path.basename(file)} ${JSON.stringify(res)} (${q.case}; parting t ${q.partT}; the bot run: base ${q.base} | fix ${q.head})`);
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-preview.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
console.log(`EXIT ${failed ? 1 : 0}`);
process.exit(failed ? 1 : 0);
