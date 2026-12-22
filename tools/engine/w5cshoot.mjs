/**
 * Stills of THE POLITE CHAIRS (ENG-W5C; 5-2's pieces) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node tools/engine/w5cshoot.mjs <out dir> <toys, comma: chair,chairs,dining,cushion,ladder; the shared sit look: beds,softfloor,trolley,live51> [port] [easy]
 * (w5bshoot.mjs's harness; one page server, the two ways up at the same time.) Each shot's line: his place and the chairs' states.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir, toyArg = 'chair', portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5490), easy = which === 'easy';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TOYS = { chair: '5-60', chairs: '5-61', dining: '5-62', cushion: '5-63', ladder: '5-64', carry: '5-65', lip: '5-66', beds: '5-85', softfloor: '5-81', trolley: '5-83', live51: '5-1' };
const F = 900;

/** each toy's scenes: h the page helpers, st(i, k) chair k of stretch i as the page has it */
const SCENES = {
  /** sat on each soft piece (the lap threads, the sink; ENG-W5C's shared sit look), then with two threads snapped */
  async beds(h) {
    for (const [name, x] of [['1-moss-bed', 2650], ['2-bolster', 3020], ['3-rug', 1240]]) {
      const y = await h.read((x) => Math.min(...window.__engine().platforms.filter((q) => q.soft && x > q.x && x < q.x + q.width).map((q) => q.y)), x);
      await h.stand(x - 10, y, 60);
      await h.sit(name);
    }
  },
  async softfloor(h) { await h.stand(950, F, 60); await h.sit('1-soft-floor'); },
  async live51(h) {
    const c = await h.read(() => { const q = window.__engine().currentStage.proto.w5.chairs.find((k) => !k.wrapped); return { x: q.x, y: q.y }; });
    await h.stand(c.x - 12, c.y, 60);
    await h.sit('1-live-5-1-soft-chair');
  },
  async trolley(h) {
    await h.stand(1160, F, 200);
    await h.until(() => h.read(() => window.__engine().platforms.some((q) => q.soft && !q.broken)), 40000);
    const s = await h.read(() => { const q = window.__engine().platforms.find((k) => k.soft && !k.broken); return { x: q.x + q.width / 2, y: q.y }; });
    await h.read((s) => Object.assign(window.__engine().player, { x: s.x - 6, y: s.y, vx: 0, vy: 0, grounded: true }), s);
    await h.sit('1-trolley-seat');
  },
  async chair(h) {
    await h.stand(960, F, 200);
    await h.hold('ArrowRight', async () => (await h.him()).x > 1120, 3000);
    await h.shot('1-bows-as-he-passes');
    await h.hold('ArrowRight', async () => (await h.him()).x > 1330, 3000);
    await h.until(async () => (await h.st(0, 0)).phase === 'hop', 6000);
    await h.step(200);
    await h.shot('2-hops-out-behind-him');
    await h.until(async () => { const c = await h.st(0, 0); return c.phase === 'hop' && c.hop === 'creep' && c.t > 0.15; }, 6000);
    await h.key('ArrowLeft', 50);
    await h.step(550);
    await h.shot('3-he-looks-it-is-furniture');
    await h.key('ArrowRight', 50);
    await h.until(async () => (await h.st(0, 0)).phase === 'tell', 15000);
    await h.step(300);
    await h.shot('4-right-behind-him-the-warning-bow');
    await h.until(async () => (await h.soft()) === 'held', 6000);
    await h.shot('5-sat');
    for (let i = 0; i < 6; i++) await h.key(i % 2 ? 'ArrowRight' : 'ArrowLeft', 200);
    await h.until(async () => (await h.soft()) === 'free', 6000);
    await h.step(200);
    await h.shot('6-popped-off-its-front-an-embarrassed-hop-back');
    await h.stand(2700, F, 300);
    await h.shot('7-one-on-the-road-its-seat-toward-him');
    await h.on(1, 0);
    await h.shot('8-standing-on-the-wooden-back');
  },
  async chairs(h) {
    await h.stand(1900, F, 200);
    await h.until(async () => (await Promise.all([0, 1, 2].map((k) => h.st(0, k)))).every((c) => c.phase === 'hop' && c.hop !== 'out' && c.t > 0.1 && c.t < 0.3), 15000);
    await h.shot('1-three-behind-him-on-one-beat');
    await h.key('ArrowLeft', 50);
    await h.step(700);
    await h.shot('2-he-turns-three-furniture');
    await h.stand(3690, F, 200);
    await h.until(async () => (await h.st(1, 0)).phase === 'tell' || (await h.soft()) !== 'free', 20000);
    await h.key('ArrowLeft', 50);
    await h.step(1500);
    await h.shot('3-the-stump-filled-facing-the-chair');
  },
  async dining(h) {
    const pieces = await h.read(() => window.__engine().w5.chairs.rows.dining);
    const top = (i) => ({ x: (pieces[i].x0 + pieces[i].x1) / 2, y: pieces[i].y - pieces[i].up });
    const seat = pieces.findIndex((p) => p.kind === 'seat'), tall = pieces.findIndex((p) => p.kind === 'back' && p.up === 112);
    await h.stand(top(0).x, top(0).y, 500);
    await h.shot('1-on-a-tabletop');
    await h.stand(top(seat - 1).x, top(seat - 1).y, 500);
    await h.shot('2-on-a-wooden-back');
    await h.stand(top(tall).x, top(tall).y, 500);
    await h.shot('3-on-a-tall-back');
    await h.stand(top(seat).x, top(seat).y, 100);
    await h.key('ArrowRight', 60);
    await h.until(async () => (await h.soft()) === 'held', 4000);
    await h.shot('4-the-trap-seat');
  },
  async cushion(h) {
    await h.stand(1090, F - 60, 60);
    await h.until(async () => (await h.him()).vy < -200, 3000);
    await h.shot('1-the-cushion-throws-him');
    await h.stand(2520, F, 900);
    await h.shot('2-one-waiting-on-the-far-bank');
    await h.stand(4080, F, 100);
    await h.key('ArrowRight', 260);
    await h.step(400);
    await h.shot('3-the-napkin');
  },
  async ladder(h) {
    await h.stand(1950, 1100, 200);
    await h.until(async () => (await h.st(0, 0)).phase === 'hop' && (await h.st(0, 0)).x > 1690, 30000);
    await h.shot('1-his-back-turned-it-comes');
    await h.until(async () => (await h.st(0, 0)).latched, 60000);
    await h.step(300);
    await h.key('ArrowLeft', 50);
    await h.step(500);
    await h.shot('2-under-the-ledge');
    await h.on(0, 0);
    await h.shot('3-on-its-back');
    await h.page.keyboard.down('ArrowRight');
    await h.page.keyboard.down('Space'); await h.step(300); await h.page.keyboard.up('Space'); await h.step(34);
    await h.page.keyboard.down('Space'); await h.step(300); await h.page.keyboard.up('Space');
    await h.step(500);
    await h.page.keyboard.up('ArrowRight');
    await h.step(300);
    await h.shot('4-up');
  },
  async carry(h) {
    await h.stand(1460, F, 200);
    await h.key('ArrowRight', 60); // (a seat takes him only once he has moved)
    const hop = () => h.read(() => { const w = window.__engine().w5, c = w.chairs.view[0].st.chairs[0]; return w.held && c.phase === 'hop' && c.hop === 'carry' && c.t > 0.12 && c.t < 0.26; });
    await h.until(hop, 40000);
    await h.shot('1-it-hops-back-with-him');
    await h.until(() => h.read(() => { const w = window.__engine().w5; return !w.held; }), 20000);
    await h.shot('2-tipped-out-where-it-started');
  },
  async lip(h) {
    const at = () => h.st(1, 0);
    await h.stand(1940, 1100, 200);
    await h.step(2500);
    await h.shot('1-he-faces-it-it-stands-still');
    await h.key('ArrowLeft', 50);
    await h.until(async () => (await at()).x < 2045 && (await at()).phase === 'stand', 40000);
    await h.shot('2-his-back-turned-it-is-at-the-edge');
    await h.read(() => Object.assign(window.__engine().player, { x: 1965, y: 990, vx: 0, vy: 0, grounded: false, facing: 1 }));
    await h.step(34);
    await h.read(() => Object.assign(window.__engine().player, { x: 2012, y: 838, vx: 0, vy: 60, grounded: false, facing: 1 }));
    await h.until(() => h.read(() => window.__engine().w5.chairs.tossing), 4000);
    await h.step(200);
    await h.shot('3-its-seat-tosses-him');
    await h.until(async () => Math.abs((await at()).x - 2149) < 2, 20000);
    await h.shot('4-back-where-it-started');
  },
};

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '', shots = 0;
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
const ORIENT = [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }];

async function shootToy(toy, orient) {
  const dir = path.join(outDir, `pics-${toy}`), toyId = TOYS[toy];
  fs.mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  if (easy) await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${toy} ${orient.id}: ${e.message.slice(0, 200)}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${toy} ${orient.id} console: ${m.text().slice(0, 300)}`); });
  const T0 = Date.UTC(2026, 11, 22, 15);
  await page.clock.install({ time: T0 });
  await page.clock.pauseAt(T0 + 1000);
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
  for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
    await page.clock.runFor(200);
    if (await page.evaluate(() => typeof window.__play === 'function')) break;
    await sleep(500);
  }
  for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
  if (easy) await page.evaluate(async () => (await import('/src/game/difficulty.ts')).setDifficulty('easy'));
  for (let tries = 0; tries < 3; tries++) {
    await page.evaluate((id) => window.__play(id), toyId);
    for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(200); }
    if (await page.evaluate(() => !!window.__engine?.())) break;
  }
  const read = (fn, arg) => page.evaluate(fn, arg);
  const stage = await read(() => window.__engine()?.currentStage.config.id);
  if (stage !== toyId) throw new Error(`no toy ${toyId} (${stage})`);
  const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(8); } };
  const h = {
    page, read, step,
    him: () => read(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y), vy: Math.round(p.vy), f: p.facing }; }),
    soft: () => read(() => window.__engine().w5.softNow.phase),
    st: (s, k) => read(([s, k]) => { const { x, face, phase, hop, t, pose, latched } = window.__engine().w5.chairs.view[s].st.chairs[k]; return { x: Math.round(x), face, phase, hop, t: +t.toFixed(2), pose, latched }; }, [s, k]),
    async until(f, max) { for (let t = 0; t < max; t += 100) { if (await f()) return true; await step(100); } console.log(`WAITED OUT (${toy} ${orient.id}): ${String(f).slice(0, 120)}`); return false; },
    async hold(k, f, max) { await page.keyboard.down(k); await h.until(f, max); await page.keyboard.up(k); },
    async stand(x, y, settle) {
      await read(([x, y]) => { const e = window.__engine(); Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.w5?.calm(); }, [x, y]);
      await step(settle);
    },
    /** put him on chair k's wooden back, where it stands now (no fresh start) */
    async on(s, k) {
      await read(([s, k]) => { const e = window.__engine(), { row, st } = e.w5.chairs.view[s], c = st.chairs[k]; Object.assign(e.player, { x: c.x - c.face * 24, y: row.y - 84, vx: 0, vy: 0, grounded: true }); }, [s, k]);
      await step(500);
    },
    async sit(name) {
      await h.key('ArrowRight', 40);
      await h.until(async () => (await h.soft()) === 'held', 4000);
      await h.shot(name);
      await h.key('ArrowLeft', 130);
      await h.key('ArrowRight', 60);
      await h.shot(`${name}-two-threads-snapped`);
    },
    async key(k, ms) { await page.keyboard.down(k); await step(ms); await page.keyboard.up(k); },
    async shot(name) {
      const file = path.join(dir, `${name}-${orient.id}${easy ? '-easy' : ''}.png`);
      await page.screenshot({ path: file });
      shots++;
      const chairs = await read(() => (window.__engine().w5.chairs?.view ?? []).map((v) => v.st.chairs.map((c) => `${Math.round(c.x)}${c.face > 0 ? '>' : '<'} ${c.phase}${c.phase === 'hop' ? ':' + c.hop : ''}${c.pose ? ' pose ' + c.pose : ''}${c.latched ? ' latched' : ''}`)));
      console.log('shot', `${toy}/${path.basename(file)}`, JSON.stringify(await h.him()), await h.soft(), JSON.stringify(chairs));
    },
  };
  await step(5500); // (the stage's intro card has its few seconds first)
  await SCENES[toy](h);
  await ctx.close();
}
try {
  const warm = await browser.newPage();
  await warm.goto(`http://127.0.0.1:${port}/`, { timeout: 180000 });
  for (let t0 = Date.now(); Date.now() - t0 < 300000; ) { if (await warm.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(500); }
  await warm.close();
  for (const toy of toyArg.split(',')) await Promise.all(ORIENT.map((o) => shootToy(toy, o)));
} catch (e) { errors.push(String(e.message).slice(0, 300)); } finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
