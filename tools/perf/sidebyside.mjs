/**
 * TWO BUILDS SIDE BY SIDE, FRAME AGAINST FRAME (ENG-LIGHT, 2026-12-22): is this checkout slower to draw than that one? Whole runs minutes apart disagree
 * by half on these machines; here both are open at once and he is moved down the same road in turns of 60 frames, the two swapping who goes first.
 *
 *   1. npx tsx tools/perf/sidebyside.road.mts 5-1 /tmp/road51.json            (a test bot's way through the level; run once, in either checkout)
 *   2. node tools/perf/sidebyside.mjs <checkout A> <checkout B> upright "5-1:/tmp/road51.json;5-2:/tmp/road52.json" [frames a level, all if left out]
 *
 * A is what it was (main), B what it is. Read the last figure, B beside A: 1.00 is no change. Run it with nothing else on the machine (two pages and two
 * dev servers: about 4.5 GB); one level at a time if it is short. Each time is a frame drawn to its last pixel by this machine's processor: good for
 * comparing two builds, not a phone's own figure. `--out <file.json>` keeps every pair of frames. Both sides are held at the full picture quality: left to
 * itself the game steps its own quality down when frames run slow, one page and not the other, and a level read 0.56 beside itself.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const args = process.argv.slice(2), o = args.indexOf('--out'), out = o >= 0 ? args.splice(o, 2)[1] : null;
const [dirA, dirB, orient, spec, most] = args;
if (!spec || !['upright', 'sideways'].includes(orient)) {
  console.log('node tools/perf/sidebyside.mjs <checkout A> <checkout B> <upright|sideways> "<level>:<road.json>;..." [frames] [--out file.json]');
  process.exit(2);
}
const { chromium } = createRequire(path.join(process.cwd(), 'x.js'))('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TURN = 60, EVERY = 2, SETTLE = 12;
const sides = [['A', path.resolve(dirA), 5641], ['B', path.resolve(dirB), 5642]], servers = [], pages = {};
const at = (a, u) => { const l = [...a].sort((i, j) => i - j); return l.length ? l[Math.min(l.length - 1, Math.ceil(l.length * u) - 1)] : NaN; };
let bad = 0;

async function open(browser, port) {
  const ctx = await browser.newContext({ viewport: orient === 'sideways' ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { bad++; console.log('PAGE ERROR', e.message.slice(0, 200)); });
  // (two checkouts can share one node_modules and so one vite cache: the first load of the second may be cut short, and is asked for again)
  for (let i = 0; i < 4; i++) {
    await p.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    if (await p.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 60000 }).then(() => true, () => false)) return p;
  }
  throw new Error(`the page on ${port} never came up`);
}
async function play(p, level) {
  for (let i = 0; i < 6; i++) {
    await p.evaluate((s) => window.__play(s), level);
    await sleep(9000);
    if (await p.evaluate((s) => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return e?.currentStage?.config.id === s; }, level)) return;
  }
  throw new Error(`${level} did not open`);
}
/** he is put at each step of the road, the game stepped and drawn; every EVERY-th frame timed to its last pixel */
const stretch = (p, seg, from) => p.evaluate(async ([seg, from, EVERY]) => {
  const e = window.__engine(), c = e.ctx, got = [];
  cancelAnimationFrame(e.animFrameId);
  const put = (q) => Object.assign(e.player, { x: q[0], y: q[1], vx: 0, vy: 0, grounded: !!q[2], climbing: !!q[3], hanging: false, facing: q[4], invincibleTimer: 9 });
  for (let i = 0; i < seg.length; i++) {
    if (e.quality !== 0 || e.resizeDue) { e.quality = 0; e.resizeDue = false; e.resizeCanvas(); }
    put(seg[i]);
    e.lives = 9;
    e.paused = false;
    e.update(1 / 30);
    put(seg[i]);
    if ((from + i) % EVERY) { e.render(); continue; }
    c.getImageData(0, 0, 1, 1);
    const t = performance.now();
    e.render();
    c.getImageData(0, 0, 1, 1);
    got.push([from + i, seg[i][0], performance.now() - t]);
    if (i % 30 === 0) await new Promise((z) => setTimeout(z, 0));
  }
  return { got, drawn: `${c.canvas.width}x${c.canvas.height}` };
}, [seg, from, EVERY]);

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  for (const [who, cwd, port] of sides) {
    const v = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
    servers.push(v);
    let said = '';
    v.stdout.on('data', (d) => (said += d));
    v.stderr.on('data', (d) => (said += d));
    for (let i = 0; i < 120 && !/ready in/.test(said); i++) await sleep(500);
    pages[who] = await open(browser, port);
  }
  const kept = {};
  for (const part of spec.split(';')) {
    const [level, file] = [part.slice(0, part.indexOf(':')), part.slice(part.indexOf(':') + 1)], road = JSON.parse(fs.readFileSync(file, 'utf8')), got = { A: new Map(), B: new Map() }, size = { A: new Set(), B: new Set() };
    for (const p of Object.values(pages)) await play(p, level);
    // (fewer frames than the road has: turns spread evenly along it, the first frames after each jump not counted)
    const turns = Math.ceil(road.length / TURN), want = most ? Math.min(turns, Math.ceil((Number(most) * EVERY) / (TURN - SETTLE))) : turns, jump = want < turns;
    for (let n = 0; n < want; n++) {
      const from = Math.floor((n * turns) / want) * TURN;
      for (const who of n % 2 ? ['B', 'A'] : ['A', 'B']) {
        const r = await stretch(pages[who], road.slice(from, from + TURN), from);
        size[who].add(r.drawn);
        for (const [f, x, ms] of r.got) if (f >= 90 && (!jump || f - from >= SETTLE)) got[who].set(f, { x, ms });
        const close = pages[who].getByRole('button', { name: 'Close', exact: true });
        if (n % 4 === 0 && (await close.count())) await close.last().click({ timeout: 3000 }).catch(() => {});
      }
    }
    const pairs = [...got.B].filter(([f]) => got.A.has(f)).map(([f, q]) => ({ f, x: q.x, a: got.A.get(f).ms, b: q.ms }));
    kept[level] = pairs;
    if (size.A.size !== 1 || size.B.size !== 1 || [...size.A][0] !== [...size.B][0]) { bad++; console.log(`NOT COMPARABLE: A was drawn at ${[...size.A]}, B at ${[...size.B]}`); }
    const say = (k) => `typical ${at(pairs.map((q) => q[k]), 0.5).toFixed(1)} ms, p95 ${at(pairs.map((q) => q[k]), 0.95).toFixed(1)}, over 70 ms ${pairs.filter((q) => q[k] > 70).length}`;
    console.log(`== ${level} ${orient}, ${pairs.length} frames each, drawn at ${[...size.A]} and ${[...size.B]}. A: ${say('a')}. B: ${say('b')}. B BESIDE A, frame by frame: ${at(pairs.map((q) => q.b / q.a), 0.5).toFixed(3)}x`);
    const part8 = Array.from({ length: 8 }, (_, i) => pairs.slice(Math.floor((pairs.length * i) / 8), Math.floor((pairs.length * (i + 1)) / 8)));
    console.log(`   along the road: ${part8.filter((q) => q.length).map((q) => `${at(q.map((k) => k.b / k.a), 0.5).toFixed(2)} at x ${q[q.length >> 1].x}`).join(', ')}`);
  }
  if (out) fs.writeFileSync(out, JSON.stringify(kept));
} catch (e) {
  bad++;
  console.log('FAILED', String(e).slice(0, 500));
} finally {
  await browser.close().catch(() => {});
  for (const v of servers) try { process.kill(-v.pid); } catch { /* gone already */ }
}
process.exit(bad ? 1 : 0);
