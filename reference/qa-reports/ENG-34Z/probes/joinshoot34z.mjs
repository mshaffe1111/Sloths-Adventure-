/**
 * ENG-34Z: the joined line on the real page (34L's dotlightshoot.mjs, which is 34Y's joinshoot.mjs set-up, copied; its gap lines left out,
 * its lines trace kept). The hum toy (`window.__play('3-93')`), upright 400x880 and sideways 880x400, 2x, played to the door:
 *   node reference/qa-reports/ENG-34Z/probes/joinshoot34z.mjs <out dir> [port] [prefix]
 *   a-listen   he stands still on the creep's ledge after its score has shown: Dot in its ring by the painted lit threads
 *   b-one      the frame of a ONE (her wings' bigger flash; the other ledge's glow on the same beat); b2-beat an off-beat's
 *   r-rung     after the 3rd let-go off the root into the creep's water (three put-backs at one piece): the rung's line, in view, from
 *              her place in the light (the bubble's box and Dot's logged: IN VIEW or not)
 *   c-mid      mid-creep, set off on ONE (TRUE notes: the threads go gold), after his third note
 *   (the climb set off half a beat late: SOFT, pale in the replay; 34D's rule: gold for a clean phrase, pale for a soft one)
 *   d0-leave / d-flight / d-flight-creep (the same moment, the view put over the creep) / d2-back: the replay and her flight
 *   e-card     the clear card (the door's call gone at the touch: the engine's exitItemRef.touched logged)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = process.cwd();
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [outDir = path.join(root, 'reference/qa-reports/ENG-34Z/pics'), portArg, prefix = ''] = process.argv.slice(2);
const port = Number(portArg || 5431);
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
    const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, zoom: e.zoom, vw: e.camera.viewportWidth } : null; });
    console.log(orient.id, JSON.stringify(info));
    if (!info || info.stage !== '3-93') throw new Error('no hum toy');
    const dismissDot = async (ms = 1000 / 30) => {
      for (let i = 0; i < 6; i++) {
        const box = page.getByText("Tap here when you've read it", { exact: false });
        if (!(await box.count()) || !(await box.first().isVisible().catch(() => false))) return;
        await box.first().click({ timeout: 2000 }).catch(() => {});
        await page.clock.runFor(ms);
        await sleep(150);
      }
    };
    const where = () => read(() => {
      const e = window.__engine(); const el = document.querySelector('.dg-dot'); const root = document.querySelector('.dg-root');
      const r = document.querySelector('.dg-spr.main')?.getBoundingClientRect(); const v = e.guideView ? e.guideView({ popups: [] }) : null;
      const z = e.zoom || 1, cx = e.camera.x, cy = e.camera.y, p = e.player;
      const wing = document.querySelector('.dg-wing'); const ws = wing ? getComputedStyle(wing) : null;
      return {
        t: +e.gameTime.toFixed(2), beat: e.pieceHost.bar ? Math.floor(e.gameTime / e.pieceHost.bar.beat + 1e-9) % e.pieceHost.bar.beats : null,
        pokey: { sx: Math.round((p.x + p.width / 2 - cx) * z), sy: Math.round((p.y - cy) * z), wx: Math.round(p.x) },
        dot: r ? { shown: !!el.classList.contains('on') && root?.dataset.off !== '1', x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) } : null,
        wing: ws ? { op: ws.opacity, tf: ws.transform } : null,
        door: !!e.exitTotemReached,
      };
    });
    const shot = async (name) => {
      const file = path.join(outDir, `${prefix}${name}-${orient.id}.png`);
      await page.screenshot({ path: file });
      console.log('shot', path.basename(file), JSON.stringify(await where()));
    };
    const stand = async (x, y, settle = 2600) => {
      await read(({ x, y }) => { const e = window.__engine(); const p = e.player; Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false }); e.lives = 9; }, { x, y });
      await step(settle);
    };
    const hangAtRoot = async () => {
      await read(() => { const e = window.__engine(); const r = e.ropes.find((q) => q.look === 'root'); const p = e.player; Object.assign(p, { x: r.x0, y: r.y + 86, vx: 0, vy: 0, grounded: false, hanging: true, climbing: false }); e.ropeId = r.id; });
      await frame();
    };
    const toOne = (shift) => until((s) => { const e = window.__engine(); const b = e.pieceHost.bar; const k = Math.round((e.gameTime - s) / b.bar); return k > 0 && Math.abs(e.gameTime - s - k * b.bar) <= 1 / 60 + 1e-9; }, 400, shift);
    const creep = () => read(() => window.__engine().pieces.find((p) => p.kind === 'thread').runs.filter((r) => r.hum && r.th.note?.phrase === 'creep').map((r) => r.th.x));
    const xs = await creep();
    // THE LINES TRACE (item 2): every line the engine hands Dot (onGuide) and every bubble that comes up, sampled each animation frame:
    // its words, whether the bubble is wholly on screen, and whether Dot (who says it: not Pokey's own thought) is on screen with it
    await read(() => {
      const e = window.__engine();
      const tr = (window.__lines = { said: [], seen: {} });
      const og = e.callbacks.onGuide;
      e.callbacks.onGuide = function (text, ...rest) { if (text) tr.said.push({ text, t: +e.gameTime.toFixed(2) }); return og?.call(this, text, ...rest); };
      const W = innerWidth, H = innerHeight;
      const tick = () => {
        const b = document.querySelector('.dg-bub:not(.dg-toast)');
        if (b) {
          const text = (b.querySelector('.dg-bub-body p')?.textContent ?? b.textContent ?? '').trim();
          const r = b.getBoundingClientRect(), d = document.querySelector('.dg-dot');
          const dr = d?.getBoundingClientRect();
          const who = b.querySelector('.dg-tag')?.textContent ?? '';
          const bubIn = r.left >= 0 && r.right <= W && r.top >= 0 && r.bottom <= H && r.width > 0;
          const dotIn = !!dr && d.classList.contains('on') && dr.left + dr.width / 2 >= 0 && dr.left + dr.width / 2 <= W && dr.top + dr.height / 2 >= 0 && dr.top + dr.height / 2 <= H;
          const k = text.slice(0, 60);
          const was = tr.seen[k] ?? (tr.seen[k] = { who, frames: 0, bubIn: 0, dotIn: 0 });
          was.frames++;
          if (bubIn) was.bubIn++;
          if (dotIn) was.dotIn++;
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await step(1500);
    await dismissDot(400);
    const bubbleAt = (name) => read((name) => {
      const b = document.querySelector('.dg-bub:not(.dg-toast)'); const d = document.querySelector('.dg-spr.main'); const dd = document.querySelector('.dg-dot');
      const br = b?.getBoundingClientRect(), dr = d?.getBoundingClientRect(); const W = innerWidth, H = innerHeight;
      const bub = br && br.width > 0 ? [Math.round(br.left), Math.round(br.top), Math.round(br.right), Math.round(br.bottom)] : null;
      const dot = dr && dd?.classList.contains('on') ? [Math.round(dr.left + dr.width / 2), Math.round(dr.top + dr.height / 2)] : null;
      const text = (b?.querySelector('.dg-bub-body p')?.textContent ?? b?.textContent ?? '').trim();
      const e = window.__engine(); const l = e.guideView({ popups: [] }).light;
      const inView = !!bub && bub[0] >= 0 && bub[2] <= W && bub[1] >= 0 && bub[3] <= H && !!dot && dot[0] >= 0 && dot[0] <= W && dot[1] >= 0 && dot[1] <= H;
      return `${name}: "${text.slice(0, 60)}" bubble ${JSON.stringify(bub)}, Dot ${JSON.stringify(dot)} on ${W}x${H}: ${inView ? 'IN VIEW' : 'NOT IN VIEW'}; her place x ${Math.round(l.x)} (light on ${l.on}), his middle ${Math.round(e.player.x + e.player.width / 2)}`;
    }, name);
    // a: listening on the creep's ledge, still, its score shown (4 s)
    await stand(1600, 770, 4000);
    await shot('a0-line');
    await dismissDot(400);
    await step(1500);
    await shot('a-listen');
    // b: the frame of a ONE, still on the ledge (her wings' glow at its peak), and an off-beat's (a smaller flash)
    const wingOp = () => +(getComputedStyle(document.querySelector('.dg-wing')).opacity || 0);
    await toOne(0);
    await until(wingOp, 60, undefined);
    await until(() => { const e = window.__engine(); const b = e.pieceHost.bar; return Math.floor(e.gameTime / b.beat + 1e-9) % b.beats === 0 && +getComputedStyle(document.querySelector('.dg-wing')).opacity > 0.8; }, 200);
    await shot('b-one');
    await until(() => { const e = window.__engine(); const b = e.pieceHost.bar; const o = +getComputedStyle(document.querySelector('.dg-wing')).opacity; return Math.floor(e.gameTime / b.beat + 1e-9) % b.beats !== 0 && o > 0.4 && o < 0.6; }, 200);
    await shot('b2-beat');
    // r: three let-gos off the root into the creep's water (each a put-back to the ledge: the teaching pool, splashToLedge), then the
    // rung's line (the third put-back at one piece). He sets off on ONE each time, creeps past his second note and lets go (down).
    const helps = [];
    for (let k = 1; k <= 3; k++) {
      await stand(1600, 770, 1200);
      await dismissDot(400);
      await hangAtRoot();
      await toOne(0);
      await page.keyboard.down('ArrowRight');
      await until((x) => window.__engine().player.x >= x + 40, 900, xs[1]);
      await page.keyboard.up('ArrowRight');
      await page.keyboard.down('ArrowDown');
      const back = await until(() => { const p = window.__engine().player; return p.grounded && p.x < 1700; }, 300);
      await page.keyboard.up('ArrowDown');
      helps.push(`put-back ${k}: ${back ? 'back on the ledge' : 'NOT back'} at x ${Math.round((await where()).pokey.wx)}`);
    }
    // (her line may wait behind a card already up (ruling B: a help line waits out an unread card, up to 45 s): the still is taken 1 s
    //  after the rung's words are on her card, and the wait is logged)
    const t3 = (await where()).t;
    const up = await until(() => /Slide your thumb/.test(document.querySelector('.dg-bub:not(.dg-toast)')?.textContent ?? ''), 1500);
    const tUp = (await where()).t;
    await step(1000);
    await shot('r-rung');
    console.log(`RUNG ${orient.id}: ${helps.join('; ')}; the line ${up ? `on her card ${(tUp - t3).toFixed(1)} s after the 3rd put-back` : 'NEVER on her card in 50 s'}; ${await bubbleAt('the rung line')}`);
    await dismissDot(400);
    await step(7000);
    // c: the creep set off on ONE, after his third note
    await stand(1600, 770, 200);
    await hangAtRoot();
    await toOne(0);
    await page.keyboard.down('ArrowRight');
    await until((x) => window.__engine().player.x >= x + 30, 900, xs[2]);
    await page.keyboard.up('ArrowRight');
    await dismissDot();
    await shot('c-mid');
    await page.keyboard.down('ArrowRight');
    await until((x) => window.__engine().player.x >= x, 900, xs[5] + 40);
    await page.keyboard.up('ArrowRight');
    // the climb set off HALF A BEAT LATE (every knot SOFT: pale in the replay), then to the door
    await stand(3066, 770, 1200);
    const half = await read(() => window.__engine().pieceHost.bar.beat / 2);
    await toOne(half);
    await page.keyboard.down('ArrowUp');
    await until(() => { const p = window.__engine().player; return p.grounded && p.y < 500; }, 600);
    await page.keyboard.up('ArrowUp');
    await page.keyboard.down('ArrowRight');
    await until(() => window.__engine().exitTotemReached, 900);
    await page.keyboard.up('ArrowRight');
    // d0: she leaves his shoulder as the replay starts (half way off it)
    const light = () => read(() => { const v = window.__engine().guideView({ popups: [] }); return v.light; });
    await until(() => { const l = window.__engine().guideView({ popups: [] }).light; return l.fly && l.home < 0.6; }, 400);
    await shot('d0-leave');
    console.log('light', JSON.stringify(await light()));
    // d: the replay part way (half its notes)
    await until(() => { const r = window.__engine().pieces.find((p) => p.kind === 'thread').replayRun; return r && r.next >= Math.ceil(r.plan.length / 2); }, 400);
    await shot('d-flight');
    console.log('light', JSON.stringify(await light()));
    console.log('door', JSON.stringify(await read(() => { const e = window.__engine(); return { reached: !!e.exitTotemReached, touched: !!e.exitItemRef?.touched }; })));
    // the same moment, the view put over the creep (the clock held: the engine's own render, then the view given back; 34Y's way)
    const cam = await read((xs) => { const e = window.__engine(); const c = e.camera; const was = { x: c.x, y: c.y }; const mid = (xs[0] + xs[5]) / 2; c.x = mid - c.viewportWidth / (2 * (e.zoom || 1)); c.y = Math.max(0, 770 - c.viewportHeight / (e.zoom || 1) * 0.7); e.render(); return was; }, xs);
    await page.screenshot({ path: path.join(outDir, `${prefix}d-flight-creep-${orient.id}.png`) });
    console.log('shot', `${prefix}d-flight-creep-${orient.id}.png`, JSON.stringify(cam));
    await read((was) => { const c = window.__engine().camera; c.x = was.x; c.y = was.y; }, cam);
    // d2: coming home (half way back to his shoulder)
    await until(() => { const l = window.__engine().guideView({ popups: [] }).light; const r = window.__engine().pieces.find((p) => p.kind === 'thread').replayRun; return l.fly && r.next >= r.plan.length && l.home > 0.4; }, 400);
    await shot('d2-back');
    console.log('light', JSON.stringify(await light()));
    // e: the card
    await until(() => !!document.querySelector('.clr-hum'), 600);
    await step(4000);
    await shot('e-card');
    const lines = await read(() => window.__lines);
    console.log(`LINES ${orient.id}: said ${lines.said.length}: ${lines.said.map((x) => `"${x.text.slice(0, 50)}" @${x.t}`).join(' | ')}`);
    for (const [k, x] of Object.entries(lines.seen)) console.log(`  on the card: "${k}" (${x.who || 'no tag'}) ${x.frames} frames, the bubble wholly on screen ${x.bubIn}, Dot on screen with it ${x.dotIn}`);
    const missed = lines.said.filter((x) => !Object.keys(lines.seen).some((k) => x.text.startsWith(k.slice(0, 30)) || k.startsWith(x.text.slice(0, 30))));
    console.log(`  said and never on the card: ${missed.length ? missed.map((x) => `"${x.text}"`).join(' | ') : 'none'}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
