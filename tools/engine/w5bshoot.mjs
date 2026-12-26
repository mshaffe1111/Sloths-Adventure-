/**
 * Stills of 5-1'S OTHER PIECES (ENG-W5B) on the real page at phone size, upright 390x844 and sideways 844x390, 2x, from their toys:
 *   node tools/engine/w5bshoot.mjs <out dir> <toy: trolley|glide|props|orchids|rows|own|meet|voice|figure|cup|seam|acts> [port] [easy]
 * (A server already on the port is used, and `ORIENT=upright`, `sideways` or `small` (320x782) takes one way only: keep one server up, run the two ways at once.)
 * (softshoot.mjs's harness.) Each shot's line: his place and the piece's state.
 *   trolley (5-83)  rolling; stopped with its seat out; him walked into it (on bark); him standing on its seat; him sat in its seat; him on its top; home, half seen behind the ferns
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
const [outDir, toyName = 'trolley', portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5483);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const TOYS = { pop: process.env.STAGE ?? '5-4', trolley: '5-83', glide: '5-84', props: '5-85', overlap: '5-85', orchids: '5-86', own: '5-86', cup: '5-85', seam: '5-4', acts: process.env.STAGE ?? '5-1', voice: '5-48', figure: '5-48', meet: '5-83', rows: '5-87', pond: '5-88', pool: '5-89', stumps: '5-82' };
const toyId = TOYS[toyName];

const up = await fetch(`http://127.0.0.1:${port}/`).then((r) => r.ok, () => false);
const vite = up ? null : spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite?.stdout.on('data', (d) => (vout += d));
vite?.stderr.on('data', (d) => (vout += d));
for (let i = 0; vite && i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** each toy's scenes: (h) => shots, h the page helpers */
const SCENES = {
  /** the lead 12-21: him walked up against each prop and stopped, from the side where he overlaps its painting most (its solid is only its
   *  measured span, w5Kit.ts propSpan), and the pot from its round side too */
  async overlap(h) {
    const st = () => h.read(() => { const p = window.__engine().player; return { x: Math.round(p.x), vx: Math.round(p.vx), g: p.grounded }; });
    const info = (i) => h.read(async (i) => { const K = await import('/src/game/w5Kit.ts'); const pr = window.__engine().currentStage.proto.w5.props[i]; const sp = K.propSpan(pr); return { x0: +sp.x0.toFixed(1), x1: +sp.x1.toFixed(1), piece: K.propPiece(pr), y: pr.y }; }, i);
    const walk = async (i, side, name) => {
      const q = await info(i);
      await h.stand(side < 0 ? q.x0 - 150 : q.x1 + 150, q.y, 600);
      await h.key(side < 0 ? 'ArrowRight' : 'ArrowLeft', 1600);
      await h.step(400);
      await h.shot(name, async () => ({ ...(await st()), ...q }));
    };
    await walk(0, 1, 'o1-pot-walked-up-from-its-soil-side');
    await walk(0, -1, 'o2-pot-walked-up-from-its-round-side');
    await walk(1, -1, 'o3-cup-walked-up-from-its-saucer-side');
    await walk(2, 1, 'o4-rugB-walked-up-from-its-right');
    // (rug A: the toy's one rug draws take B by its x; moved 76 px left IN THE SHOOT ONLY it draws take A, its solid moved with it)
    await h.read(async () => {
      const K = await import('/src/game/w5Kit.ts');
      const e = window.__engine(), pr = e.currentStage.proto.w5.props[2], old = K.propSpan(pr);
      const q = e.platforms.find((p) => p.art === 'kit' && Math.abs(p.x - old.x0) < 1 && Math.abs(p.y - (pr.y - K.HOP_PROP.rug.h)) < 1);
      pr.x -= 76;
      const sp = K.propSpan(pr);
      Object.assign(q, { x: sp.x0, width: sp.x1 - sp.x0 });
    });
    await walk(2, -1, 'o5-rugA-walked-up-from-its-left');
  },
  async rows(h) {
    const R = { firefly: 260, carving: 640, table: 1120, floor: 900 };
    const state = () => h.read(() => { const w = window.__engine().w5; return { firefly: +w.fireflyAt.toFixed(2), t: +window.__engine().gameTime.toFixed(2) }; });
    // the firefly at the view's left edge (his one pass, as he reaches its x)
    await h.stand(R.firefly - 60, R.floor, 300);
    await h.key('ArrowRight', 400);
    await h.step(1600);
    await h.shot('1-firefly-left-edge', state);
    // the carving (as the player cut it: a fresh save here, her own words) and the table with its card readable
    await h.stand(R.carving - 200, R.floor, 1200);
    await h.shot('2-carving', state);
    await h.stand(R.table - 150, R.floor, 1500);
    await h.shot('3-table-card', state);
  },
  async pool(h) {
    const state = () => h.read(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y) }; });
    await h.stand(700, 900, 1400);
    await h.shot('1-teaching-pool-dot-line', state);
  },
  async pond(h) {
    const state = () => h.read(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y) }; });
    await h.stand(840, 900, 1200);
    await h.shot('1-bloom-over-the-pond', state);
  },
  async orchids(h) {
    const shy = await h.read(() => window.__engine().currentStage.proto.w5.shy);
    const state = () => h.read(() => window.__engine().w5.shyView.map((v) => +v.open.toFixed(2)));
    // the first orchid: open as he comes, closing as he reaches it, closed as he passes
    await h.stand(shy[0].x - 330, shy[0].y, 1600);
    await h.shot('1-orchid-open', state);
    await h.page.keyboard.down('ArrowRight');
    for (let i = 0; i < 40 && (await h.read((x) => window.__engine().player.x < x, shy[0].x - 120)); i++) await h.step(50);
    await h.step(200);
    await h.shot('2-orchid-closing', state);
    for (let i = 0; i < 40 && (await h.read((x) => window.__engine().player.x < x, shy[0].x + 30)); i++) await h.step(50);
    await h.page.keyboard.up('ArrowRight');
    await h.step(300);
    await h.shot('3-orchid-closed', state);
    // and the pair behind him opening again as he walks on
    await h.stand(shy[2].x + 300, shy[2].y, 1800);
    await h.shot('4-orchids-open-again-behind-him', state);
  },
  async props(h) {
    const props = await h.read(() => window.__engine().currentStage.proto.w5.props);
    const state = () => h.read(() => ({ soft: window.__engine().w5.softNow.phase }));
    const at = (i, dx, up = 0) => h.stand(props[i].x + dx, props[i].y - up, 900);
    // each prop with him beside it (the pot, the cup, the rug, and the pair up the step), and him on the pot's top and on the rug
    await at(0, -120); await h.shot('1-prop-pot', state);
    await at(1, -110); await h.shot('2-prop-cup', state);
    await at(2, -140); await h.shot('3-prop-rug', state);
    // (on the pot's solid span's middle (w5Kit.ts propSpan: its cols 7-39 of 62), not its picture's middle, which is the span's end)
    await at(0, -8, 50); await h.shot('4-him-on-the-pot', state);
    await at(2, -20, 40);
    await h.key('ArrowRight', 100);
    for (let i = 0; i < 20 && (await h.read(() => window.__engine().w5.softNow.phase)) !== 'held'; i++) await h.step(100);
    await h.step(400);
    await h.shot('5-him-sat-on-the-rug', state);
    for (let k = 0; k < 8 && (await h.read(() => window.__engine().w5.held)); k++) await h.key(k % 2 ? 'ArrowRight' : 'ArrowLeft', 200);
    await at(4, -130); await h.shot('6-props-up-the-step', state);
    // the soft beds: the moss bed and the bolster, him on each
    const beds = await h.read(() => window.__engine().currentStage.proto.w5.beds);
    await h.stand(beds[0].x - 200, beds[0].y, 1200); await h.shot('7-moss-bed', state);
    await h.stand(beds[1].x - 60, beds[1].y - beds[1].up, 1200); await h.shot('8-him-on-the-bolster', state);
  },
  async stumps(h) {
    const st = await h.read(() => window.__engine().currentStage.proto.w5.stumps);
    const state = () => h.read(() => window.__engine().player.x);
    await h.stand(st[0].x - 180, st[0].y, 1400); await h.shot('1-bare-stump-sparkle', state);
    await h.stand(st[0].x - 20, st[0].y, 2400); await h.shot('2-stump-petal-out', state);
    await h.stand(st[1].x - 180, st[1].y, 1400); await h.shot('3-bare-stump-B', state);
  },
  async glide(h) {
    // (the stage again from its start: the glide-in plays on entering; its first, middle and landing frames)
    const state = () => h.read(() => { const e = window.__engine(); return { arriving: !!e.arriving, t: +e.gameTime.toFixed(2), cam: [Math.round(e.camera.x), Math.round(e.camera.y)] }; });
    await h.page.evaluate((id) => window.__play(id), toyId);
    for (let i = 0; i < 30 && !(await h.read(() => !!window.__engine()?.arriving)); i++) { await h.page.clock.runFor(50); await sleep(100); }
    await h.step(300);
    await h.shot('1-glide-in-first', state);
    await h.step(1000);
    await h.shot('2-glide-in-middle', state);
    for (let i = 0; i < 40 && (await h.read(() => !window.__engine().player.grounded)); i++) await h.step(100);
    await h.step(200);
    await h.shot('3-glide-in-landed', state);
  },
  /** ENG-W5T: an orchid with its own number (5-86's last): he runs past it; how open it is at each distance behind him, the still taken as
   *  the last of it is on the screen */
  async own(h) {
    const o = await h.read(() => { const q = window.__engine().currentStage.proto.w5.shy; return { ...q[q.length - 1], k: q.length - 1 }; });
    const at = () => h.read((o) => { const e = window.__engine(); return { behind: Math.round(e.player.x - o.x), open: +e.w5.shyView[o.k].open.toFixed(2), fromLeft: Math.round(o.x - e.camera.x) }; }, o);
    if (process.env.OPENS) await h.read(([k, n]) => { window.__engine().currentStage.proto.w5.shy[k].opens = n; }, [o.k, Number(process.env.OPENS)]);
    await h.stand(o.x - 420, o.y, 1200);
    await h.page.keyboard.down('ArrowRight');
    let shot = false;
    for (let i = 0; i < 160; i++) {
      await h.page.clock.runFor(34);
      const s = await at();
      if (s.behind > -40) console.log('  run', JSON.stringify(s));
      if (!shot && s.behind >= 122) { await h.shot('run-past-its-own', at); shot = true; }
      if (s.behind > 170) break;
    }
    await h.page.keyboard.up('ArrowRight');
    // (and he walks past it and stops there)
    await h.stand(o.x - 200, o.y, 900);
    await h.page.keyboard.down('ArrowRight');
    while ((await at()).behind < 90) await h.page.clock.runFor(34);
    await h.page.keyboard.up('ArrowRight');
    await h.step(1200);
    await h.shot('stopped-just-past-its-own', at);
  },
  /** ENG-W5T: the Butler's own line: his card and its tail at his face, as Pokey comes, beside him, and once he has hopped him */
  async voice(h) {
    const b = await h.read(() => window.__engine().currentStage.proto.w5.butlers[0]);
    const card = () => h.read(() => { const el = document.querySelector('.dg-bub.in'); const e = window.__engine(); return { text: el?.querySelector('p')?.textContent, tag: el?.querySelector('.dg-tag')?.textContent, tail: el?.querySelector('.dg-ptail')?.style.display, x: Math.round(e.player.x), butler: Math.round(e.currentStage.proto.w5.butlers[0].x - e.camera.x) }; });
    await h.stand(b.x - 420, b.y, 1200);
    await h.page.keyboard.down('ArrowRight');
    while ((await h.read(() => window.__engine().player.x)) < b.x - 170) await h.page.clock.runFor(34);
    await h.page.keyboard.up('ArrowRight');
    await h.step(1100);
    await h.shot('voice-1-his-line', card);
    await h.stand(b.x + 90, b.y, 500);
    await h.shot('voice-2-past-him', card);
  },
  /** ENG-W5T: a cup that rocks once as he lands on it: over, back, and still; his feet on it all along */
  async cup(h) {
    const c = await h.read(async () => { const K = await import('/src/game/w5Kit.ts'); const pr = window.__engine().currentStage.proto.w5.props.find((q) => q.rocks); const s = K.propSpan(pr); return { mid: (s.x0 + s.x1) / 2, y: pr.y, top: pr.y - K.HOP_PROP.cup.h }; });
    const st = () => h.read(() => { const e = window.__engine(); const pr = e.currentStage.proto.w5.props.find((q) => q.rocks); return { lean: +e.w5.cupLean(pr, e.gameTime).toFixed(3), y: +e.player.y.toFixed(2), x: +e.player.x.toFixed(1), g: e.player.grounded }; });
    await h.stand(c.mid - 260, c.y, 1200);
    await h.read((c) => { Object.assign(window.__engine().player, { x: c.mid + 6, y: c.top - 40, vx: 0, vy: 0, grounded: false }); }, c);
    let max = 0, shots = 0;
    for (let i = 0; i < 40; i++) {
      await h.page.clock.runFor(34);
      const s = await st();
      if (s.g) console.log('  rock', JSON.stringify(s));
      if (shots === 0 && s.lean > 0.06) { await h.shot('cup-1-over', st); shots = 1; }
      else if (shots === 1 && s.lean < -0.02) { await h.shot('cup-2-back', st); shots = 2; }
      max = Math.max(max, Math.abs(s.lean));
    }
    await h.shot('cup-3-still', st);
  },
  /** ENG-W5T: a stage's trolleys (STAGE=5-1) with him before each: out on its road, and parked at its home: nothing tall stands before it */
  /** ENG-W5T: a pop off a soft floor (STAGE, AT=x,floor,facing;...): sat, then six frames 100 ms apart from the frame it lets go */
  async pop(h) {
    await h.read(() => { for (const q of window.__engine().currentStage.proto.hints) q.shown = true; });
    for (const [n, at] of (process.env.AT ?? '1950,1035,1').split(';').entries()) {
      const [x, y, dir] = at.split(',').map(Number);
      await h.stand(x, y, 300);
      await h.key(dir > 0 ? 'ArrowRight' : 'ArrowLeft', 100);
      const phase = () => h.read(() => window.__engine().w5.softNow.phase);
      for (let i = 0; i < 40 && (await phase()) !== 'held'; i++) await h.step(100);
      await h.step(300);
      await h.shot(`pop-${n + 1}-0-sat`);
      for (let i = 0; i < 60 && (await phase()) === 'held'; i++) await h.key(i % 2 ? 'ArrowLeft' : 'ArrowRight', 67);
      for (let i = 1; i <= 6; i++) { await h.shot(`pop-${n + 1}-${i}`); await h.step(100); }
      await h.step(900);
      await h.shot(`pop-${n + 1}-7-after`);
    }
  },
  async acts(h) {
    const trs = await h.read(() => { for (const q of window.__engine().currentStage.proto.hints) q.shown = true; return window.__engine().w5.trolleyView.map(({ tr }) => ({ x0: tr.x0, x1: tr.x1, y: tr.y, home: tr.home, rail: !!tr.rail })); });
    const put = (i, s) => h.read(([i, s]) => { const w = window.__engine().w5; w.trolleySt[i] = { ...w.trolleySt[i], t: 0, seat: 0, met: true, ...s }; }, [i, s]);
    for (let i = 0; i < trs.length; i++) {
      const tr = trs[i], home = tr.home < 0 ? tr.x0 : tr.x1 - 91;
      if (tr.rail) continue;
      await h.stand(tr.x0 - 40, tr.y, 900);
      await put(i, { phase: 'roll', x: (tr.x0 + tr.x1) / 2 - 45, dir: 1 });
      await h.step(100);
      await h.shot(`acts-${i + 1}-out`);
      await put(i, { phase: 'home', x: home, dir: -tr.home });
      await h.step(60);
      await h.shot(`acts-${i + 1}-parked`);
    }
  },
  /** ENG-W5T: the Seamstress where the engine's own stages have her (5-4), at her sheet, knitting: two moments */
  async seam(h) {
    const m = await h.read(() => window.__engine().currentStage.proto.w5.seamstresses?.[0]);
    if (!m) throw new Error('no Seamstress on this stage');
    await h.read(() => { for (const q of window.__engine().currentStage.proto.hints) q.shown = true; });
    await h.stand(m.x - 150, m.y, 1500);
    await h.shot('seam-1-knitting', () => h.read(() => document.querySelector('.dg-bub.in p')?.textContent ?? 'no card'));
    await h.step(450);
    await h.shot('seam-2-needles-on');
  },
  /** ENG-W5T: figures in the scene: Pokey beside her and in front of her, two moments of her knitting, and the smaller butler */
  async figure(h) {
    const f = await h.read(() => window.__engine().currentStage.proto.w5.figures);
    // (put down past the toy's lines: they are not said late over her)
    await h.read(() => { for (const q of window.__engine().currentStage.proto.hints) q.shown = true; });
    await h.stand(f[0].x - 110, f[0].y, 1500);
    await h.shot('figure-1-beside-her');
    await h.step(450);
    await h.shot('figure-2-she-knits-on');
    await h.stand(f[0].x + 10, f[0].y, 700);
    await h.shot('figure-3-he-walks-in-front');
    await h.stand(f[1].x - 90, f[1].y, 900);
    await h.shot('figure-4-a-smaller-one');
  },
  /** ENG-W5T: a parked trolley sets out the first time he sees it: he arrives while it is parked */
  async meet(h) {
    const tr = await h.read(() => { const t = window.__engine().w5.trolleyView[0].tr; return { x0: t.x0, x1: t.x1, y: t.y }; });
    const at = () => h.read(() => { const e = window.__engine(), v = e.w5.trolleyView[0].st; return { phase: v.phase, off: Math.round(v.x - e.player.x), t: +v.t.toFixed(2) }; });
    await h.stand(tr.x1 - 1400, tr.y, 200);
    await h.read(() => { const s = window.__engine().w5; s.trolleySt[0] = { ...s.trolleySt[0], phase: 'home', x: s.trolleyView[0].tr.x1 - 91.2, t: 0, seat: 0, met: false }; });
    await h.page.keyboard.down('ArrowRight');
    for (let i = 0; i < 200 && (await at()).phase === 'home'; i++) await h.page.clock.runFor(34);
    console.log('  set out', JSON.stringify(await at()));
    for (let i = 0; i < 200 && (await at()).off > 230; i++) await h.page.clock.runFor(34);
    await h.page.keyboard.up('ArrowRight');
    await h.shot('meet-1-out-as-he-comes', at);
    await h.step(1500);
    await h.shot('meet-2-its-lesson', at);
  },
  async trolley(h) {
    const tr = await h.read(() => window.__engine().w5.trolleyView.map(({ tr }) => ({ x0: tr.x0, x1: tr.x1, y: tr.y })));
    const st = (i = 0) => h.read((i) => { const e = window.__engine(); const v = e.w5.trolleyView[i].st; return { x: Math.round(v.x), phase: v.phase, seat: v.seat, him: e.w5.softNow.phase }; }, i);
    const t0 = tr[0];
    // 1: rolling (him back on the bark, out of its reach; it comes out of its home toward him)
    await h.stand(t0.x0 - 60, t0.y, 400);
    // (rolling, and well clear of him: its whole beat goes round if it is already near)
    for (let i = 0; i < 400; i++) {
      const s = await st();
      if (s.phase === 'roll' && s.x - (t0.x0 - 60 + 19) > 230) break;
      await h.step(100);
    }
    await h.shot('1-trolley-rolling', st);
    // 2: stopped within reach, its seat out on his side
    for (let i = 0; i < 200 && (await st()).phase !== 'wait'; i++) await h.step(100);
    await h.step(200);
    await h.shot('2-trolley-stopped-seat-out', st);
    // 2b: walking into the offered seat: he stops against it, on the bark (it is a step over the lip's hoist)
    const here = await h.read(() => window.__engine().player.x);
    await h.key('ArrowRight', 700);
    await h.shot('2b-walked-into-the-seat-stops-on-bark', st);
    await h.read((x) => { const p = window.__engine().player; Object.assign(p, { x, vx: 0 }); }, here);
    // 3: onto its seat and still: he sits in it (it stays)
    // (onto the cushion: set on it, a step, then still)
    const seat = await h.read(() => { const e = window.__engine(); const v = e.w5.trolleyView[0]; const q = e.platforms.find((p) => p.id === v.tr.seatId); return { x: q.x, y: q.y }; });
    await h.read((q) => { const p = window.__engine().player; Object.assign(p, { x: q.x + 12, y: q.y, vx: 0, vy: 0, grounded: true }); }, seat);
    await h.key('ArrowRight', 60);
    // 2c: standing on the cushion, before he sits (drawn 3 px into it, the lead 12-21: he floated over it)
    await h.step(130);
    await h.shot('2c-him-standing-on-its-seat', st);
    for (let i = 0; i < 30 && (await h.read(() => window.__engine().w5.softNow.phase)) !== 'held'; i++) await h.step(100);
    await h.step(600);
    await h.shot('3-him-sat-in-its-seat', st);
    // 4: on its top, riding
    const s4 = await st();
    await h.stand(s4.x + 46, t0.y - 57, 1800);
    await h.shot('4-him-on-its-top', st);
    // 5: home, half seen behind the ferns (him clear of its mouth, so the camera holds it)
    for (let i = 0; i < 400 && (await st()).phase !== 'home'; i++) {
      const s = await st();
      if (s.phase === 'wait' || s.phase === 'offer') await h.stand(s.x - 260, t0.y, 100);
      else await h.step(200);
      await h.read(() => { const p = window.__engine().player; if (p.y < 880) Object.assign(p, { y: 900, grounded: true }); });
    }
    await h.stand(t0.x1 - 96 - 220, t0.y, 1500);
    await h.shot('5-trolley-home-behind-the-ferns', st);
  },
};

try {
  if (vite) {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 180000 }).catch(() => {});
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
      if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break;
      await sleep(1000);
    }
    await sleep(4000);
    await page.close();
  }
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }, { id: 'small', viewport: { width: 320, height: 782 } }].filter((o) => (process.env.ORIENT ? o.id === process.env.ORIENT : o.id !== 'small'))) {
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
      async shot(name, state) {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        shots++;
        const p = await read(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y), g: p.grounded }; });
        console.log('shot', path.basename(file), JSON.stringify(p), state ? JSON.stringify(await state()) : '');
      },
    };
    // (the stage's intro card has its few seconds first; the glide-in replays its stage itself)
    if (toyName !== 'glide') await step(5500);
    await SCENES[toyName](h);
    await ctx.close();
  }
} finally {
  await browser.close();
  try { if (vite) process.kill(-vite.pid); } catch { /* */ }
}
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
