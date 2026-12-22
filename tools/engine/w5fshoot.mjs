/**
 * Stills of 5-5'S PIECES (ENG-W5F; src/game/w5Dare.ts, w5DareLook.ts; the toys src/game/direct/dareHarness.ts) on the real page at phone size,
 * upright 390x844 and sideways 844x390, 2x: every state of each piece. One page server, four pages at a time, each kept for its toys.
 *   node tools/engine/w5fshoot.mjs <out dir> [posts,steam,breath,baskets,dare] [port] [easy]
 * Each shot's line: his place and the piece's state.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir, which = 'posts,steam,breath,baskets,dare', portArg, mode] = process.argv.slice(2);
const port = Number(portArg || 5575), setting = mode === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TOYS = { posts: '5-75', steam: '5-76', breath: '5-77', baskets: '5-78', dare: '5-79' };

/** the pot's clock put `into` s into a phase of its cycle (the pieces' own times) */
const setPot = (i, phase, into) => {
  const d = window.__engine().pieces.find((q) => q.kind === 'dare'), s = d.laid.steams[i], b = s.breath;
  const at = { rest: 0, rattle: b.rest, high: b.rest + b.rattle + b.rise, low: b.rest + b.rattle + b.rise + b.high + b.ease, thin: b.rest + b.rattle + b.rise + b.high + b.ease + b.low };
  d.steams[i] = { ...d.steams[i], t: at[phase] + into - b.offset + 1000 * (Object.values(b).reduce((x, y) => x + y, 0) - b.offset) };
};
const state = (h) => h.read(() => { const d = window.__engine().pieces.find((q) => q.kind === 'dare'); return { posts: d.posts.map((s) => `${s.phase} ${s.hold.toFixed(2)}`), ...d.count, cp: Math.round(window.__engine().checkpoint.x) }; });
const SCENES = {
  async posts(h) {
    const x = 620;
    await h.stand(x - 330, 900, 1500); await h.shot('1-golden-post-ahead', state);
    await h.stand(x - 14, 900, 1500); await h.shot('2-standing-at-it-saved', state);
    await h.page.keyboard.down('ArrowDown'); await h.step(600); await h.shot('3-holding-the-crouch', state);
    await h.step(500); await h.shot('4-the-orchid-to-his-satchel', state);
    await h.page.keyboard.up('ArrowDown'); await h.step(1500); await h.shot('5-the-post-after', state);
  },
  async steam(h) {
    await h.stand(880, 900, 1400); await h.shot('1-steady-teapot-from-the-bank', state);
    await h.stand(1130, 1080, 900); await h.shot('2-him-beside-the-pot', state);
    await h.air(1235, 830, 500); await h.shot('3-riding-up', state);
    await h.air(1250, 520, 700); await h.shot('4-at-the-top', state);
    await h.key('ArrowRight', 500, true); await h.shot('5-drifting-off-onto-the-ledge', state);
  },
  async breath(h) {
    const at = async (phase, into, name) => { await h.stand(840, 900, 700); await h.read(setPotSrc, [0, phase, into]); await h.step(200); await h.shot(name, state); };
    await at('rest', 0.7, '1-resting'); await at('rattle', 0.15, '2-lid-rattling'); await at('rattle', 0.55, '2b-lid-rattling-harder'); await at('rattle', 0.8, '2c-about-to-pour'); await at('high', 1, '3-pouring-high'); await at('low', 0.4, '4-pouring-low'); await at('thin', 1.4, '5-thinning');
    await h.read(setPotSrc, [0, 'high', 0.2]); await h.air(1140, 760, 900); await h.shot('6-riding-the-high-steam', state);
  },
  async baskets(h) {
    await h.stand(930, 900, 1400); await h.shot('1-the-row-from-the-lip', state);
    await h.stand(1200, 880, 700); await h.shot('2-him-on-a-basket', state);
    await h.air(1380, 850, 200, true); await h.shot('3-gliding-to-the-next', state);
    await h.stand(1560, 960, 700); await h.shot('4-him-on-the-low-basket', state);
  },
  async dare(h) {
    await h.stand(520, 900, 1300); await h.page.keyboard.down('ArrowDown'); await h.step(1200); await h.page.keyboard.up('ArrowDown'); await h.step(600);
    await h.stand(2300, 900, 1200); await h.page.keyboard.down('ArrowDown'); await h.step(1200); await h.page.keyboard.up('ArrowDown'); await h.step(600); await h.shot('0-two-orchids-in-his-satchel', state);
    await h.page.keyboard.down('ArrowRight'); await h.step(400); await h.shot('0b-running-with-them', state); await h.page.keyboard.up('ArrowRight');
    const w = await h.read(() => window.__engine().pieces.find((q) => q.kind === 'dare').laid.posts[2]);
    // (Tips lets two cards start in any 30 s, dotGuide.ts TIPS_BUSY, and the first post's two were just now)
    await h.stand(w.x - 760, w.y, 30000); await h.page.keyboard.down('ArrowRight');
    // (Dot's card as it comes and goes, by the page itself)
    let was = '';
    for (let i = 0; i < 24; i++) { await h.step(200); const c = await h.read(() => [...document.querySelectorAll('.dg-bub')].map((q) => q.textContent).join(' | ')); if (c !== was) console.log('card', h.id, i * 0.2, JSON.stringify(was = c)); if (i === 5) await h.page.keyboard.up('ArrowRight'); if (/plant/.test(c) && i > 6) break; } await h.shot('1-the-wilted-post-he-carries-one', state);
    await h.stand(w.x + 12, w.y, 900); await h.page.keyboard.down('ArrowDown'); await h.step(600); await h.shot('2-planting', state);
    await h.step(900); await h.shot('3-the-orchid-to-the-post', state);
    await h.page.keyboard.up('ArrowDown'); await h.step(1500); await h.shot('4-awake-it-saves-him', state);
  },
};
const setPotSrc = `([i, phase, into]) => (${setPot.toString()})(i, phase, into)`;

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** one page an orientation, kept for all its toys (the boot is most of the time) */
async function run(toys, orient) {
  const tag = `${toys} ${orient.id}`;
  const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${tag}: ${e.message.slice(0, 200)}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${tag} console: ${m.text().slice(0, 300)}`); });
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
  if (setting === 'easy') await page.evaluate(async () => (await import('/src/game/difficulty.ts')).setDifficulty('easy'));
  const read = (fn, arg) => page.evaluate(typeof fn === 'string' ? `(${fn})(${JSON.stringify(arg)})` : fn, typeof fn === 'string' ? undefined : arg);
  const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
  const put = (x, y, grounded) => read(([x, y, grounded]) => { const e = window.__engine(); Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.w5?.calm(); }, [x, y, grounded]);
  let toy = toys[0];
  const h = {
    id: orient.id, page, read, step,
    async stand(x, y, settle) { await put(x, y, true); await step(settle); },
    /** in the air with the leaf held (Space down), `ms` on; `drift`: going right */
    async air(x, y, ms, drift) {
      await page.keyboard.up('Space');
      await put(x, y, false);
      await read(() => { const p = window.__engine().player; p.vy = 60; p.jumpsLeft = 0; });
      await page.keyboard.down('Space');
      if (drift) await page.keyboard.down('ArrowRight');
      await step(ms);
      if (drift) await page.keyboard.up('ArrowRight');
    },
    async key(k, ms) { await page.keyboard.down(k); await step(ms); await page.keyboard.up(k); },
    async shot(name, st) {
      const file = path.join(outDir, `pics-${toy}`, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
      await page.screenshot({ path: file });
      shots++;
      const p = await read(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y), g: p.grounded }; });
      console.log('shot', `pics-${toy}/${path.basename(file)}`, JSON.stringify(p), JSON.stringify(await st(h)));
    },
  };
  for (toy of toys) {
    await step(500);
    const toyId = TOYS[toy];
    fs.mkdirSync(path.join(outDir, `pics-${toy}`), { recursive: true });
    for (let i = 0; i < 40 && !(await page.evaluate(() => typeof window.__play === 'function')); i++) { await page.clock.runFor(200); await sleep(250); }
    await page.evaluate((id) => window.__play(id), toyId);
    for (let i = 0; i < 60 && (await read(() => (typeof window.__engine === 'function' ? window.__engine()?.currentStage.config.id : undefined))) !== toyId; i++) { await page.clock.runFor(250); await sleep(100); }
    if ((await read(() => (typeof window.__engine === 'function' ? window.__engine()?.currentStage.config.id : undefined))) !== toyId) throw new Error(`no toy ${toyId}`);
    await step(5500);
    await SCENES[toy](h);
    for (const k of ['Space', 'ArrowDown', 'ArrowRight']) await page.keyboard.up(k);
  }
  await ctx.close();
}

try {
  // (the page once first, so the server has everything built before three pages ask at the same time)
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 180000 }).catch(() => {});
  for (let t0 = Date.now(); Date.now() - t0 < 120000; await sleep(500)) if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break;
  // (and a toy played there, so the server has met every import: it reloads the page when it meets a new one)
  for (let k = 0; k < 2; k++) {
    await page.evaluate((id) => window.__play?.(id), TOYS[which.split(',')[0]]).catch(() => {});
    await sleep(5000);
    await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 }).catch(() => {});
    await sleep(2500);
  }
  await page.close();
  // (two pages an orientation, the toys dealt between them: never more pages than cores)
  const all = which.split(','), deal = [all.filter((_, i) => i % 2 === 0), all.filter((_, i) => i % 2 === 1)].filter((q) => q.length);
  const SIZES = [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }];
  await Promise.all(SIZES.flatMap((o) => deal.map((toys) => run(toys, o).catch((e) => { console.log(`again: ${toys} ${o.id} (${e.message.slice(0, 60)})`); return run(toys, o).catch(() => run(toys, o)); }).catch((e) => errors.push(`${toys} ${o.id}: ${e.message.slice(0, 300)}`)))));
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
