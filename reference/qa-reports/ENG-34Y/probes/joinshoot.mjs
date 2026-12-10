/**
 * ENG-34Y (the merge of 34C/34D/34E): tools/engine/replayshoot.mjs (ENG-34D's) copied, with one addition: THE RING TRACE. Inside the
 * page, the engine's own HumMusic (engine.humMusic) has its ring and hear wrapped before the play: every ring call is logged with its
 * game time and whether it came from inside hear (a note he plays, judged live) or straight from the onHum routing (the exit replay,
 * engine.ts startHum), beside the judged notes (the thread piece's played record) and the replay's plan. Stills and play are 34D's.
 *   node reference/qa-reports/ENG-34Y/probes/joinshoot.mjs <out dir> [port]
 * (34D's header follows)
 *
 * ENG-34D: stills of the EXIT REPLAY and the clear card's TALLY on the hum toy (copied from humshoot.mjs, ENG-34B's, its set-up kept):
 *   node tools/engine/replayshoot.mjs <out dir> [port]
 * The creep is set off half a beat late (every note SOFT: it replays PALE, tallies 0/6), the climb taken on ONE (TRUE: GOLD, 4/4), then
 * he walks to the door: 1 the replay mid-way as the player sees it (the camera on him at the door); 2 the same moment with the view put
 * over the creep's threads (the engine's own render, the clock held: how the pale ones look); 3 the clear card with a gold and a pale
 * tally. Upright 400x880 and sideways 880x400.
 *
 * (humshoot.mjs's own header follows)
 * Stills of the HUM THREAD's toy row (src/game/threadFixtureStage.ts humToyLayout, `window.__play('3-93')`; ENG-34B) on the real page
 * at phone size, upright 400x880 and sideways 880x400, Normal:
 *   node tools/engine/humshoot.mjs <out dir> [port]
 * The game runs on a fake clock stepped one frame at a time and he is played with the keys (held right on the root, up on the climb),
 * so every still is a frame the game really draws after real play, judged by the real judge:
 *   1 asleep     the creep's six threads dark, him hanging still at the root's end
 *   2 ring       a try set off half a beat late: a SOFT note's ring opening on the first thread
 *   3 bead       back on the ledge, then a try set off on ONE: a TRUE note's bead running up the first thread, the thread waking
 *   4 gold       the phrase played clean: all six threads gold
 *   5 score      standing still on the climb's listening ledge: the climb thread asleep, then woken by the score
 *   6 climb      the knotted climb taken on ONE, a bead from a knot; 7 the climb gold at its top
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..', '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [outDir = path.join(root, 'reference/qa-reports/ENG-34Y/pics'), portArg] = process.argv.slice(2);
const port = Number(portArg || 5397);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });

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
  for (const orient of [{ id: 'upright', viewport: { width: 400, height: 880 } }, { id: 'sideways', viewport: { width: 880, height: 400 } }]) {
    const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
    const T0 = Date.UTC(2026, 9, 30, 12);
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
      await page.evaluate(() => window.__play('3-93'));
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!window.__engine?.())) break;
    }
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
    const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
    const read = (fn, arg) => page.evaluate(fn, arg);
    const until = async (fn, n = 600, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
    const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, pieces: e.pieces.map((p) => p.kind), bar: !!e.pieceHost.bar } : null; });
    console.log(orient.id, JSON.stringify(info));
    if (!info || info.stage !== '3-93') throw new Error('no hum toy');
    /** tap Dot's line away (a box over the threads is no picture of them): the game's own 'tap here when you've read it' */
    //  (`ms`: the game time it may take; a shot's own takes one frame at most, so a still's moment is kept)
    const dismissDot = async (ms = 1000 / 30) => {
      for (let i = 0; i < 6; i++) {
        const box = page.getByText("Tap here when you've read it", { exact: false });
        if (!(await box.count()) || !(await box.first().isVisible().catch(() => false))) return;
        await box.first().click({ timeout: 2000 }).catch(() => {});
        await page.clock.runFor(ms);
        await sleep(150);
      }
    };
    const shot = async (name) => {
      await dismissDot();
      const file = path.join(outDir, `${name}-${orient.id}.png`);
      await page.screenshot({ path: file });
      console.log('shot', path.basename(file), JSON.stringify(await read(() => {
        const e = window.__engine(); const tp = e.pieces.find((p) => p.kind === 'thread');
        const look = (h) => (h.gold ? 'G' : h.woke ? 'L' : 'd') + (h.bead > 0 ? 'b' : '') + (h.ring > 0 ? 'r' : '');
        return { t: +e.gameTime.toFixed(2), x: Math.round(e.player.x), y: Math.round(e.player.y), hums: tp.runs.filter((r) => r.hum).map((r) => look(r.hum)).join(' '), last: tp.played.slice(-1).map((n) => `${n.how} ${n.verdict} ${Math.round(n.off * 1000)}ms`)[0] };
      })));
    };
    const stand = async (x, y, settle = 2600) => {
      await read(({ x, y }) => { const e = window.__engine(); const p = e.player; Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false }); e.lives = 9; }, { x, y });
      await step(settle);
    };
    /** hang him still at the creep root's near end (as realPlay.ts hang does) */
    const hangAtRoot = async () => {
      await read(() => { const e = window.__engine(); const r = e.ropes.find((q) => q.look === 'root'); const p = e.player; Object.assign(p, { x: r.x0, y: r.y + 86, vx: 0, vy: 0, grounded: false, hanging: true, climbing: false }); e.ropeId = r.id; });
      await frame();
    };
    /** step until game time is `shift` s past a ONE of the stage's bar (within half a frame) */
    const toOne = (shift) => until((s) => { const e = window.__engine(); const b = e.pieceHost.bar; const k = Math.round((e.gameTime - s) / b.bar); return k > 0 && Math.abs(e.gameTime - s - k * b.bar) <= 1 / 60 + 1e-9; }, 400, shift);
    const creep = () => read(() => window.__engine().pieces.find((p) => p.kind === 'thread').runs.filter((r) => r.hum && r.th.note?.phrase === 'creep').map((r) => r.th.x));
    const xs = await creep();
    const beat = await read(() => window.__engine().pieceHost.bar.beat);

    // THE RING TRACE (ENG-34Y): the engine's HumMusic, its ring and hear wrapped on the instance (hear's own ring calls are a live note's)
    await read(() => {
      const e = window.__engine(); const m = e.humMusic;
      if (!m) throw new Error('no hum music on the toy');
      const tr = (window.__ringTrace = { rings: [], heardReplay: 0, hears: 0 });
      let inHear = 0;
      const ring = m.ring.bind(m), hear = m.hear.bind(m);
      m.hear = (ev, g) => { tr.hears++; if (ev.kind === 'note' && ev.replay) tr.heardReplay++; inHear++; try { return hear(ev, g); } finally { inHear--; } };
      m.ring = (n, g) => { tr.rings.push({ from: inHear ? 'hear (live)' : 'routing (replay)', thread: n.thread, knot: n.knot ?? 0, verdict: n.verdict, replay: !!n.replay, g, at: e.gameTime, layers: m.layers }); return ring(n, g); };
    });
    // (Dot's first line on this stage is tapped away before any still)
    await step(1500);
    await dismissDot(400);
    // the creep set off half a beat late: every note SOFT
    await stand(1600, 770, 200);
    await hangAtRoot();
    await toOne(beat / 2);
    await page.keyboard.down('ArrowRight');
    await until((x) => window.__engine().player.x >= x, 900, xs[5] + 40);
    await page.keyboard.up('ArrowRight');
    // the climb taken on ONE: every note TRUE
    await stand(3066, 770, 1200);
    await toOne(0);
    await page.keyboard.down('ArrowUp');
    await until(() => { const p = window.__engine().player; return p.grounded && p.y < 500; }, 600);
    await page.keyboard.up('ArrowUp');
    // to the door
    await page.keyboard.down('ArrowRight');
    await until(() => window.__engine().exitTotemReached, 900);
    await page.keyboard.up('ArrowRight');
    const rp = () => read(() => { const tp = window.__engine().pieces.find((p) => p.kind === 'thread'); const r = tp.replayRun; return r ? { next: r.next, of: r.plan.length, looks: [...r.looks].map(([k, v]) => `${k}:${v}`).join(' ') } : null; });
    console.log('at the door', JSON.stringify(await rp()));
    // 1 mid-replay at the door: the creep's six replayed (pale), two of the climb's four (gold)
    await until(() => { const r = window.__engine().pieces.find((p) => p.kind === 'thread').replayRun; return r && r.next >= 8; }, 400);
    await shot('1-replay-door');
    console.log('replay', JSON.stringify(await rp()));
    // 2 the same moment, the view put over the creep (the clock held: the engine's own render, then the view given back)
    const cam = await read((xs) => { const e = window.__engine(); const c = e.camera; const was = { x: c.x, y: c.y }; const mid = (xs[0] + xs[5]) / 2; c.x = mid - c.viewportWidth / (2 * (e.zoom || 1)); c.y = Math.max(0, 770 - c.viewportHeight / (e.zoom || 1) * 0.7); e.render(); return was; }, xs);
    await page.screenshot({ path: path.join(outDir, `2-replay-creep-${orient.id}.png`) });
    console.log('shot', `2-replay-creep-${orient.id}.png`, JSON.stringify(cam));
    await read((was) => { const c = window.__engine().camera; c.x = was.x; c.y = was.y; }, cam);
    // THE RING TRACE, the replay done: each judged note (his last takes, in order) beside the replay's ring call for it
    await until(() => { const r = window.__engine().pieces.find((p) => p.kind === 'thread').replayRun; return r && r.next >= r.plan.length && r.now >= r.end; }, 600);
    const trace = await read(() => {
      const e = window.__engine(); const tp = e.pieces.find((p) => p.kind === 'thread'); const tr = window.__ringTrace; const r = tp.replayRun;
      return { judged: tp.played.map((n) => ({ thread: n.thread, knot: n.knot ?? 0, verdict: n.verdict, t: n.t, phrase: n.phrase ?? null })), plan: r.plan.map((q) => ({ thread: q.take.thread, knot: q.take.knot ?? 0, verdict: q.take.verdict, at: q.at })), rings: tr.rings, heardReplay: tr.heardReplay, hears: tr.hears, layers: e.humMusic.layers };
    });
    const live = trace.rings.filter((x) => x.from.startsWith('hear')), back = trace.rings.filter((x) => !x.from.startsWith('hear'));
    console.log(`RING TRACE ${orient.id}: judged notes ${trace.judged.length}, live ring calls (inside hear) ${live.length}, replay ring calls (the routing) ${back.length}, replayed notes handed to hear ${trace.heardReplay}, band layers now ${trace.layers}`);
    console.log(`  #  judged (his take: thread:knot verdict @t)          | replay plan (@at)             | replay ring call (@g, game time at the call, layers)`);
    const takes = trace.plan;
    for (let i = 0; i < Math.max(trace.judged.length, back.length); i++) {
      const j = trace.judged[i], p = takes[i], b2 = back[i];
      const js = j ? `${j.phrase ?? '-'} ${j.thread}:${j.knot} ${j.verdict.padEnd(4)} @${j.t.toFixed(3)}` : '';
      const ps = p ? `${p.thread}:${p.knot} ${p.verdict.padEnd(4)} @${p.at.toFixed(3)}` : '';
      const bs = b2 ? `${b2.thread}:${b2.knot} ${b2.verdict.padEnd(4)} @${b2.g.toFixed(3)} (t ${b2.at.toFixed(3)}, layers ${b2.layers})` : '';
      console.log(`  ${String(i + 1).padStart(2)} ${js.padEnd(46)} | ${ps.padEnd(29)} | ${bs}`);
    }
    const same = back.length === takes.length && back.every((x, i) => x.thread === takes[i].thread && x.knot === takes[i].knot && x.verdict === takes[i].verdict && Math.abs(x.g - takes[i].at) < 1e-9);
    console.log(`  the replay's ring calls = the plan (his judged notes' last takes), same order, marks and times: ${same ? 'YES' : 'NO'}; replay notes to hear: ${trace.heardReplay}`);
    // 3 the card: it comes as the replay ends
    await until(() => !!document.querySelector('.clr-hum'), 600);
    await step(4000);
    const file = path.join(outDir, `3-card-${orient.id}.png`);
    await page.screenshot({ path: file });
    console.log('shot', path.basename(file), await read(() => document.querySelector('.clr-hum')?.outerHTML ?? 'no tally row'));
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
