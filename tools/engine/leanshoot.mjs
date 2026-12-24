/**
 * Stills of THE LEAN TOY (ENG-W6HERD; direct/leanHarness.ts) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node tools/engine/leanshoot.mjs <out dir> <scene: breath|room|catch|brink|arms|nose|run|waits|left|heavy> [port] [easy]
 * (faceshoot.mjs's harness.) Each shot's line: his place and every stone's state.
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
const [outDir, toyName = 'breath', portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5591);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const toyId = { catch: '7-71', brink: '7-72', arms: '7-72', nose: '7-72', run: '7-72', waits: '7-72', left: '7-72', heavy: '7-57' }[toyName] ?? '7-70';

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0, frames = 0;

const state = (h) => () => h.read(() => {
  const e = window.__engine(), f = e.pieces.find((q) => q.kind === 'roller');
  return { stones: f.stones.map((q) => `${q.s.id} ${q.r.phase} ${q.r.t.toFixed(2)} x ${Math.round(q.r.x)}`), pushing: e.player.pushing, view: [Math.round(e.camera.x), Math.round(e.camera.y)], zoom: +e.zoom.toFixed(3) };
});
/** run until stone `i` is in `phase` (and `t` s into it) */
const till = async (h, i, phase, t = 0, cap = 9000) => {
  for (let k = 0; k < cap / 34; k++) {
    if (await h.read(([i, p, t]) => { const r = window.__engine().pieces.find((q) => q.kind === 'roller').stones[i].r; return r.phase === p && r.t >= t; }, [i, phase, t])) return;
    await h.step(34);
  }
  throw new Error(`stone ${i} never ${phase}`);
};
const SCENES = {
  /** 7-7 whole (DIRECT-62; direct/heavyHarness.ts): room 1 by keys as a child goes at it (up the vine, on the way he walks, off the wrong edge, its laugh); each door; the rest and the step up */
  async heavy(h) {
    const st = state(h), kb = h.page.keyboard, doors = await h.read(() => window.__engine().pieces.find((q) => q.kind === 'roller').rows.map((q) => q.edges.bounds)), arms = await h.read(() => window.__engine().pieces.find((q) => q.kind === 'roller').rows.at(-1).edges.arms);
    const until = async (f, a, cap = 9000) => { for (let k = 0; k < cap / 34; k++) { if (await h.read(f, a)) return true; await h.step(34); } return false; };
    await h.shot('00-the-hand', st);
    await kb.down('ArrowRight'); await till(h, 0, 'roll', 0.3, 12000); await h.shot('01-he-leans', st); await till(h, 0, 'in', 0, 12000); await kb.up('ArrowRight'); await h.step(900); await h.shot('02-in-its-hollow', st);
    await h.stand(doors[1][0] - 60, 1000, 900);
    await kb.down('ArrowRight'); await until((x) => window.__engine().player.x > x, doors[1][0] + 128); await kb.up('ArrowRight');
    await kb.down('ArrowUp'); await until(() => window.__engine().player.y < 764 || window.__engine().player.grounded && window.__engine().player.y < 800, 0); await kb.up('ArrowUp');
    await kb.down('ArrowRight'); await kb.down('Space'); await h.step(100); await kb.up('Space'); await until(() => window.__engine().pieces.find((q) => q.kind === 'roller').stones[1].r.phase === 'think', 0); await h.shot('10-room-1-he-leans', st);
    await till(h, 1, 'fall', 0, 12000); await kb.up('ArrowRight'); await till(h, 1, 'laugh', 0.4); await h.shot('11-room-1-the-laugh', st);
    for (let k = 2; k < doors.length; k++) { const up = k === doors.length - 1 ? 160 : 0; await h.stand(doors[k][0] - 44, 1000 - up, 1200); await h.key('ArrowRight', 260); await h.step(1500); await h.shot(`${k}5-room-${k}-one-step-in`, st); }
    for (const [n, dx] of [['80-before-the-curtain', -430], ['81-in-the-curtain', -230], ['82-it-fades', -140]]) { await h.stand(arms.x + dx, arms.floor, 700); await h.shot(n, st); }
    await h.step(1200); await h.shot('83-the-arms', st);
    await h.read(() => { const e = window.__engine(), q = e.pieces.find((k) => k.kind === 'roller'), s = q.stones.at(-1), a = q.rows.at(-1).edges.arms; q.ways[q.rows.length - 1].k = 1; Object.assign(s.r, { x: a.x - 26 - 200, y: a.floor - 52, loose: true, phase: 'roll', v: 120, dir: 1 }); }); await h.stand(arms.x + 120, arms.floor, 6500); await h.shot('84-NOT', st);
    await h.key('ArrowRight', 900); await h.step(300); await h.shot('85-the-way-out', st);
  },
  /** the breath of one row, a picture every eighth of it, and the roll */
  async breath(h) {
    const st = state(h);
    await h.stand(260, 940, 600);
    await h.shot('a0-asleep', st);
    await h.page.keyboard.down('ArrowRight');
    await till(h, 0, 'think');
    for (let k = 1; k < 8; k++) { await till(h, 0, 'think', k * 0.25 - 0.02); await h.shot(`a${k}-think`, st); }
    await till(h, 0, 'roll', 0.15); await h.shot('a8-goes', st);
    await till(h, 0, 'roll', 0.8); await h.shot('a9-rolls', st);
    await h.page.keyboard.up('ArrowRight');
  },
  /** the room: the first mistake and its laugh, the big one into the gap, the little one over its back and home; and its other faces */
  async room(h) {
    const st = state(h), kb = h.page.keyboard, right = async (i, phase, t) => { await kb.down('ArrowRight'); await till(h, i, phase, t); };
    await h.stand(300, 940, 300);
    await right(0, 'fall', 0.1); await h.shot('b1-off-the-ledge', st);
    await right(0, 'think', 0.6); await h.shot('b2-yawns', st);
    await till(h, 0, 'wake', 0.25); await kb.up('ArrowRight'); await h.shot('b3-wakes', st);
    await till(h, 0, 'laugh', 0.4); await h.shot('b4-laughs', st);
    await till(h, 0, 'home', 0.12); await h.shot('b5-trundles-home', st);
    await till(h, 0, 'sleep', 0.5);
    await h.stand(1355, 1000, 300);
    await right(1, 'think', 1.2); await h.shot('b6-the-big-one-looks-at-the-little-one', st);
    await right(1, 'roll', 0.35); await h.shot('b7-tumbles', st);
    await right(1, 'in', 0.3); await kb.up('ArrowRight'); await h.shot('b8-a-floor', st);
    await h.stand(1220, 1000, 300);
    await right(0, 'roll', 1.75); await h.shot('b9-over-its-back', st);
    await right(0, 'in', 0.3); await kb.up('ArrowRight'); await h.step(900); await h.shot('b10-home', st);
  },
  /** shove and catch (toy 7-71): its rooms, one after another */
  async catch(h) {
    const st = state(h), kb = h.page.keyboard, X = await h.read(() => window.__engine().pieces.find((q) => q.kind === 'roller').rows.map((l) => l.catch.bounds[0]));
    const shove = async (i, key = 'ArrowRight') => { await kb.down(key); await till(h, i, 'think'); await kb.up(key); };
    // 1
    await h.stand(X[0] + 70, 920, 600); await h.shot('r1-the-room', st);
    await shove(0); await till(h, 0, 'fall', 0.12); await h.shot('r1-down-the-step', st); await till(h, 0, 'sleep', 0.4); await h.shot('r1-the-wall-stopped-it', st);
    // 2
    await h.stand(X[1] + 60, 1000, 1200); await shove(1); await h.stand(X[1] + 432, 1000, 300); await till(h, 1, 'roll', 0.9); await h.shot('r2-here-it-comes', st); await till(h, 1, 'sleep', 0.3); await h.shot('r2-caught', st);
    // 5
    await h.stand(X[2] + 590, 1000, 1200); await shove(3, 'ArrowLeft'); await till(h, 3, 'roll', 0.5); await h.shot('r5-the-big-one-back', st); await till(h, 3, 'sleep', 0.3);
    await h.stand(X[2] + 60, 920, 300); await shove(2); await h.stand(X[2] + 350, 920, 300); await till(h, 2, 'sleep', 0.3); await h.shot('r5-on-its-back', st);
    // 7
    await h.stand(X[4] - 20, 1000, 1200); await h.shot('r7-the-room', st);
    await shove(6); await h.stand(X[4] + 370, 1000, 500); await shove(7); await h.shot('r7-wakes-the-big-one', st);
    await till(h, 7, 'roll', 0.25); await h.shot('r7-both-on-their-way', st);
    await h.stand(X[4] + 676, 1000, 200); await till(h, 7, 'in', 0.6); await h.shot('r7-filled-in-time', st);
    await till(h, 6, 'sleep', 0.3); await h.shot('r7-caught', st);
  },
  /** the lean with edges (toy 7-72): 7-7's rooms as they start, and what happens in 1, 2, 3 and on the slope */
  async brink(h) {
    const st = state(h), kb = h.page.keyboard, X = await h.read(() => window.__engine().pieces.find((q) => q.kind === 'roller').rows.map((l) => l.edges.bounds[0]));
    const no = await h.read(() => window.__engine().pieces.find((q) => q.kind === 'roller').stones.map((q) => `${q.row}:${q.s.id}`)), of = (row, id) => no.indexOf(`${row}:${id}`);
    const lean = async (i, x, up, d, phase, t) => { await h.stand(x, 1000 - up, 250); await kb.down(d > 0 ? 'ArrowRight' : 'ArrowLeft'); await till(h, i, phase, t); }, off = () => Promise.all([kb.up('ArrowRight'), kb.up('ArrowLeft')]);
    const push = async (i, x, up, d) => { await lean(i, x, up, d, 'fall', 0); await off(); await till(h, i, 'sleep', 0.2); };
    for (let k = 0; k < 6; k++) { await h.stand(X[k] - 60, 1000, 3000); await kb.down('ArrowRight'); await h.step(300); await kb.up('ArrowRight'); await h.step(500); await h.shot(`${k + 1}-starts`, st); }
    // 1: the wrong promise, its laugh, and the right one
    let L = of(0, 'little'); await lean(L, X[0] + 313, 240, 1, 'think', 1.2); await h.shot('1a-leans', st); await off(); await till(h, L, 'sleep', 0.6);
    await push(L, X[0] + 407, 240, -1); await h.shot('1b-down-beside-the-ledge', st);
    await lean(L, X[0] + 168, 0, -1, 'in', 0.1); await off(); for (const [k, t] of [['1c-rolls-in', 0.1], ['1d-turns-over', 0.4], ['1e-breathes-in', 1.15], ['1f-breathes-out', 1.7], ['1g-and-the-wall', 2.4], ['1h-asleep', 5]]) { await till(h, L, 'in', t); await h.shot(k, st); }
    // 2: into the hole with it, the laugh, back; the big one a floor
    L = of(1, 'little'); let B = of(1, 'big1');
    await lean(L, X[1] + 73, 240, 1, 'tip', 0.1); await h.shot('2a-over-the-edge', st); await off(); await till(h, L, 'sleep', 1); await h.shot('2b-that-was-no-good', st);
    await till(h, L, 'laugh', 0.4); await h.shot('2c-laughs', st); await till(h, L, 'home', 0.25); await h.shot('2d-that-row-back', st); await till(h, L, 'sleep', 0.2);
    await lean(L, X[1] + 73, 240, 1, 'fall', 0); await off(); await till(h, L, 'laugh', 0); await till(h, L, 'sleep', 0.1); await h.step(400); await h.shot('2x-the-right-one-stirs', st);
    await push(B, X[1] + 501, 0, -1); await h.shot('2e-a-floor', st);
    // 3: on his back
    B = of(2, 'big1'); L = of(2, 'little');
    await push(B, X[2] + 421, 240, -1); await h.stand(X[2] + 216, 920, 900); await h.shot('3a-he-stands-on-its-back', st);
    await push(B, X[2] + 261, 0, -1); await push(L, X[2] + 567, 240, -1); await h.stand(X[2] + 120, 1000, 600); await lean(L, X[2] + 153, 0, 1, 'think', 0.5); await h.shot('3b-leans-from-its-back', st); await off();
    // the slope
    const S = X.length - 1; L = of(S, 'little'); await h.stand(X[S] - 20, 840, 3000); await h.shot('s1-starts', st);
    await lean(L, X[S] + 73, 160, 1, 'roll', 0.9); await off(); await h.step(300); await h.shot('s2-gets-away', st); await h.stand(X[S] + 600, 962, 100); await h.shot('s3-ahead-of-it', st);
    await h.stand(X[S] + 806, 1000, 100); await till(h, L, 'in', 0.6); await h.shot('s4-there', st);
  },
  /** the little one's run (toy 7-72's room 'run'): one lean a floor, and the look up at him */
  async run(h) {
    const st = state(h), kb = h.page.keyboard, G = await h.read(() => { const f = window.__engine().pieces.find((q) => q.kind === 'roller'), i = f.rows.findIndex((l) => l.edges.runs); return { X: f.rows[i].edges.bounds[0], i: f.stones.findIndex((q) => q.row === i) }; });
    const lean = async (x, up, d, n) => { await h.stand(G.X + x, 1000 - up, 700); const key = d > 0 ? 'ArrowRight' : 'ArrowLeft'; await kb.down(key); await till(h, G.i, 'roll', 0); await kb.up(key); await till(h, G.i, 'roll', 0.35); await h.shot(`${n}-by-himself`, st); await till(h, G.i, 'fall', 0.12); await h.shot(`${n}-falls`, st); await till(h, G.i, 'sleep', 0.3); await h.shot(`${n}-lies`, st); };
    await lean(490, 480, -1, 1); await lean(230, 240, 1, 2);
    await h.stand(G.X + 410, 1000, 700); await kb.down('ArrowLeft'); await till(h, G.i, 'roll', 0); await kb.up('ArrowLeft'); await till(h, G.i, 'roll', 1); await h.shot('3-by-himself', st);
    for (const [k, t] of [['4-turns-over', 0.4], ['5-looks-up', 1.2], ['6-breathes-in', 1.95], ['7-the-wall', 3]]) { await till(h, G.i, 'in', t); await h.shot(k, st); }
  },
  /** Pokey stands in his way (toy 7-72's room 'run'): he waits a breath, hops over him and rolls on; and from the ledge over him */
  async waits(h) {
    const st = state(h), kb = h.page.keyboard, G = await h.read(() => { const f = window.__engine().pieces.find((q) => q.kind === 'roller'), i = f.rows.findIndex((l) => l.edges.runs); return { X: f.rows[i].edges.bounds[0], i: f.stones.findIndex((q) => q.row === i) }; });
    const lean = async (x, up, d) => { await h.stand(G.X + x, 1000 - up, 700); const key = d > 0 ? 'ArrowRight' : 'ArrowLeft'; await kb.down(key); await till(h, G.i, 'roll', 0); await kb.up(key); };
    await lean(490, 480, -1); await till(h, G.i, 'sleep', 0.3); await lean(230, 240, 1); await h.stand(G.X + 370, 1000, 100); await h.step(900); await h.shot('1-waits-on-the-ledge', st); await till(h, G.i, 'tip', 0.1); await h.shot('2-over-the-edge', st); await till(h, G.i, 'sleep', 0.4); await h.shot('3-lies-beside-him', st);
    await lean(410, 0, -1); await h.stand(G.X + 180, 1000, 100); await h.step(1500); await h.shot('4-waits-at-his-feet', st); await till(h, G.i, 'home', 0.06); await h.shot('5-hops', st); await h.step(170); await h.shot('6-over-him', st); await h.step(170); await h.shot('7-down', st); await till(h, G.i, 'in', 0.3); await h.shot('8-home', st);
  },
  /** the end, with nobody brought and from Pokey's own side (toy 7-72's last room): he sits up and looks after him; the giant points back; the hand takes him from far up the way and from under Pokey */
  async left(h) {
    const st = state(h), kb = h.page.keyboard, G = await h.read(() => { const f = window.__engine().pieces.find((q) => q.kind === 'roller'), i = f.rows.findIndex((l) => l.edges?.arms), l = f.rows[i], a = l.edges.arms; return { i: f.stones.findIndex((q) => q.row === i), row: i, X: l.edges.bounds[0], x: a.x, floor: a.floor, way: a.way }; });
    const lay = (x) => h.read(([G, x]) => { const f = window.__engine().pieces.find((q) => q.kind === 'roller'), r = f.stones[G.i].r, w = G.way, y = w.y0 + (w.y1 - w.y0) * Math.max(0, Math.min(1, (x - w.x0) / (w.x1 - w.x0))); f.ways[G.row].k = 1; f.arms[G.row] = Object.assign(f.arms[G.row], { still: 0, lift: 0, shut: 0, k: 0 }); Object.assign(r, { x: x - 26, y: y - 52, gone: true, loose: true, phase: 'roll', v: 120, dir: 1, t: 0 }); }, [G, x]);
    const at = (d) => G.floor - (d < -260 ? (G.way.y1 - G.way.y0) * (1 - (G.x + d - G.way.x0) / (G.way.x1 - G.way.x0)) : 0), arms = () => h.read((row) => ({ ...window.__engine().pieces.find((q) => q.kind === 'roller').arms[row] }), G.row), until = async (f) => { for (let k = 0; k < 400 && !f(await arms()); k++) await h.step(34); };
    await h.stand(G.X + 73, 840, 300); await kb.down('ArrowRight'); await till(h, G.i, 'roll', 0.9); await kb.up('ArrowRight'); await h.stand(G.X + 806, 1000, 100); await till(h, G.i, 'in', 3.2); await h.shot('1-the-wall-is-down', st);
    await kb.down('ArrowRight'); await h.step(420); await kb.up('ArrowRight'); await h.step(500); await h.shot('2-he-sits-up', st); await kb.down('ArrowRight'); await h.step(500); await kb.up('ArrowRight'); await h.step(300); await h.shot('3-and-looks-after-him', st);
    if (process.env.NO) { const him = await h.read((i) => window.__engine().pieces.find((q) => q.kind === 'roller').stones[i].r.x + 52, G.i), no = () => h.read((i) => window.__engine().pieces.find((q) => q.kind === 'roller').stones[i].no ?? -1, G.i), till2 = async (t) => { for (let k = 0; k < 90 && !(await no() >= t && await no() < t + 0.12); k++) await h.step(34); }; await h.stand(him + 24, 1000, 700); await h.shot('n1-back-with-him', st); await kb.down('ArrowLeft'); for (const [n, t] of [['n2-no', 0.03], ['n3-no', 0.17], ['n4-down-there', 0.7], ['n5-down-there', 1.03]]) { await till2(t); await h.shot(n, st); } await kb.up('ArrowLeft'); return; }
    await h.stand(G.x - 120, G.floor - 14, 1200); await h.shot('4-the-giant', st); await until((o) => o.point > 0.5); await h.shot('5-the-hand-lifts', st); await until((o) => o.ask > 2.4); await h.shot('6-back-there', st); await until((o) => o.ask > 3.4); await h.shot('7-and-you', st);
    await h.stand(G.x + 130, G.floor, 200); await until((o) => o.ask > 2.4); await h.shot('8-from-the-other-side', st);
    await lay(G.x - 300); await h.stand(G.x - 90, G.floor - 14, 34); await h.stand(G.x - 420, at(-420), 34); await till(h, G.i, 'in', 0.8); await h.shot('9-from-far-up', st); await until((o) => o.lift > 0.5); await h.shot('10-it-closes', st); await until((o) => o.shut > 0.75); await h.shot('11-the-word', st);
    await h.read((G) => { const f = window.__engine().pieces.find((q) => q.kind === 'roller'); Object.assign(f.arms[G.row], { still: 0, lift: 0, shut: 0, k: 0 }); }, G); await h.stand(G.x - 90, G.floor - 14, 1000); await until((o) => o.still > 1.7); await h.shot('12-on-the-palm', st); await until((o) => o.lift > 0.15); await h.shot('13-set-down', st); await until((o) => o.lift > 0.6); await h.shot('14-before-it', st);
  },
  /** on his nose, as it gets away on the slope (toy 7-72) */
  async nose(h) {
    const st = state(h), kb = h.page.keyboard, G = await h.read(() => { const f = window.__engine().pieces.find((q) => q.kind === 'roller'), i = f.rows.findIndex((l) => l.edges.slope); return { X: f.rows[i].edges.bounds[0], i: f.stones.findIndex((q) => q.row === i) }; });
    await h.stand(G.X + 73, 840, 3000); await kb.down('ArrowRight'); const at = [0.06, 0.15, 0.3, 0.48, 0.62, 0.72]; let k = 0;
    for (let n = 0; n < 400 && k < at.length; n++) { await h.step(34); const t = await h.read(() => window.__engine().pieces.find((q) => q.kind === 'roller').nose.t); if (t >= at[k]) await h.shot(`nose-${at[k++]}`, st); }
    await kb.up('ArrowRight');
  },
  /** the arms (toy 7-72's last room): from the shove to the wall. FILM=1: a frame a step from 5 s before the bump, for the film */
  async arms(h) {
    const st = state(h), kb = h.page.keyboard, film = !!process.env.FILM, G = await h.read(() => { const f = window.__engine().pieces.find((q) => q.kind === 'roller'), i = f.rows.findIndex((l) => l.edges?.arms), l = f.rows[i], a = l.edges.arms; return { i: f.stones.findIndex((q) => q.row === i), row: i, X: l.edges.bounds[0], x: a.x, floor: a.floor, x0: a.way.x0, y0: a.way.y0 }; });
    const ways = () => h.read((row) => window.__engine().pieces.find((q) => q.kind === 'roller').ways[row].k, G.row), arms = () => h.read((row) => { const f = window.__engine().pieces.find((q) => q.kind === 'roller'), o = f.arms[row], z = f.stones.find((s) => s.row === row); return { ...o, sx: z.r.x + 26, phase: z.r.phase }; }, G.row);
    await h.stand(G.X + 73, 840, 300); await kb.down('ArrowRight'); await till(h, G.i, 'roll', 0.9); await kb.up('ArrowRight'); await h.stand(G.X + 806, 1000, 100); await till(h, G.i, 'in', 0.2); for (let k = 0; k < 60 && (await ways()) < 1; k++) await h.step(100);
    await h.stand(G.X + 760 - 26 - 22, 1000, 500); await h.shot('a0-once-more', st); await kb.down('ArrowRight'); await till(h, G.i, 'roll', 1.95); await kb.up('ArrowRight'); await h.shot('a1-away', st);
    // (over it with a hop, and he runs)
    const he = () => h.read(() => window.__engine().player.x), to = async (x) => { await kb.down('ArrowRight'); while ((await he()) < x) { await h.step(34); if (film) await h.frame(); } };
    await h.stand((await arms()).sx + 70, (await h.read(([x, G]) => { const f = window.__engine().pieces.find((q) => q.kind === 'roller'), a = f.rows[G.row].edges.arms, u = Math.max(0, Math.min(1, (x - a.way.x0) / (a.way.x1 - a.way.x0))); return a.way.y0 + (a.way.y1 - a.way.y0) * u; }, [(await arms()).sx + 70, G])), 34);
    await to(G.x - 420); await h.shot('a2-down-the-way', st); await to(G.x - 60); await kb.down('ArrowUp'); await to(G.x + 100); await kb.up('ArrowUp'); await kb.up('ArrowRight'); await h.step(300); await h.shot('a3-his-place-is-taken', st);
    let shot = 0; const at = [[(o) => o.sx > G.x - 90, 'a4-over-the-open-hand'], [(o) => o.phase === 'in' && o.still > 1, 'a5-nothing'], [(o) => o.lift > 0.3, 'a6-the-hand'], [(o) => o.lift > 0.7, 'a7-over'], [(o) => o.lift >= 1 && o.shut > 0.2, 'a8-closed'], [(o) => o.shut > 1.2, 'a9-the-word'], [(o) => o.k >= 1, 'a10-the-wall']];
    for (let k = 0; k < 700 && shot < at.length; k++) { await h.step(34); if (film) await h.frame(); const o = await arms(); if (at[shot][0](o)) await h.shot(at[shot++][1], st); }
  },
};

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
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((o) => !process.env.ONLY || o.id === process.env.ONLY)) {
    const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${orient.id} console: ${m.text().slice(0, 300)}`); });
    const T0 = Date.UTC(2026, 11, 21, 22);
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
      await page.evaluate((id) => window.__play(id), toyId);
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!window.__engine?.())) break;
    }
    const read = (fn, arg) => page.evaluate(fn, arg);
    const stage = await read(() => window.__engine()?.currentStage.config.id);
    console.log(orient.id, setting, stage);
    if (stage !== toyId) throw new Error(`no toy ${toyId}`);
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
    const h = {
      page, read, step,
      async stand(x, y, settle = 1200) {
        await read(([x, y]) => { const e = window.__engine(); const p = e.player; Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.w5?.calm(); }, [x, y]);
        await step(settle);
      },
      async key(k, ms) { await page.keyboard.down(k); await step(ms); await page.keyboard.up(k); },
      async frame() { await page.screenshot({ path: path.join(outDir, `f-${orient.id}-${String(frames++).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 90 }); },
      async shot(name, state) {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.jpg`);
        await page.screenshot({ path: file, type: 'jpeg', quality: 88 });
        shots++;
        const p = await read(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y), g: p.grounded }; });
        console.log('shot', path.basename(file), JSON.stringify(p), state ? JSON.stringify(await state()) : '');
      },
    };
    // (the stage's intro card has its few seconds first)
    await step(5500);
    await SCENES[toyName](h);
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
