/**
 * Stills of THE RUDE PIECES (ENG-W5G) on the real page at phone size, upright 390x844 and sideways 844x390, 2x, from their toys:
 *   node tools/engine/w5gshoot.mjs <out dir> <toy: cloth|butlers|tugs|camp|tree> [port] [easy] [upright|sideways]
 * (w5bshoot.mjs's harness; a vite already on the port is used and left running.) Each shot's line: his place and the piece's state.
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
const [outDir, toyName = 'cloth', portArg, which, only] = process.argv.slice(2);
const port = Number(portArg || 5483);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const TOYS = { cloth: '5-50', butlers: '5-51', flower: '5-51', tugs: '5-52', camp: '5-53', tree: '5-54', tea: '5-65' };
const toyId = TOYS[toyName];

const up = await fetch(`http://127.0.0.1:${port}/`).then((r) => r.ok, () => false);
const vite = up ? null : spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite?.stdout.on('data', (d) => (vout += d));
vite?.stderr.on('data', (d) => (vout += d));
for (let i = 0; !up && i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** each toy's scenes: (h) => shots, h the page helpers */
const V = (h) => h.read(() => { const r = window.__engine().w5.rude, v = r.view; return { under: v.under, doze: r.dozing, pour: v.pourers.map((s) => [s.phase, Math.round(s.x)]), cup: v.cuppers.map((s) => s.phase), tug: v.tugs.map((s) => s.phase), th: v.thirsty.map((s) => [s.drunk, +s.up.toFixed(1)]), camp: v.camps.map((s) => s.phase) }; });
/** on till fn is true (fn runs in the page), at most ms */
const until = async (h, fn, ms = 9000, arg) => { for (let t = 0; t < ms; t += 50) { if (await h.read(fn, arg)) return true; await h.step(50); } return false; };
const SCENES = {
  async cloth(h) {
    const st = () => V(h);
    await h.stand(560, 900, 900); await h.shot('1-cloth-ahead', st);
    await h.page.keyboard.down('ArrowDown'); await h.page.keyboard.down('ArrowRight');
    await until(h, () => window.__engine().player.x > 690); await h.shot('2-going-under', st);
    await until(h, () => window.__engine().player.x > 830); await h.page.keyboard.up('ArrowDown'); await h.step(200); await h.shot('3-a-bump-under-it', st);
    // (and under a cup: it rides up on him and hops)
    await until(h, () => { const e = window.__engine(), c = e.w5.rude.view.w.cloths[0], a = c.x0 + 24, w = c.x1 - c.x0 - 48, n = Math.max(2, Math.floor(w / 130)); return [...Array(n).keys()].some((i) => { const d = a + ((i + 0.5) * w) / n - e.player.x; return d > -4 && d < 8; }); }, 6000); await h.shot('3b-the-cups-hop', st);
    await until(h, () => window.__engine().player.x > 1020); await h.shot('4-coming-out', st);
    await h.page.keyboard.up('ArrowRight');
    await h.stand(850, 828, 500); await h.key('ArrowRight', 100); await h.shot('5-on-the-cloth', st);
    await h.stand(2820, 900, 700); await h.key('ArrowDown', 60);
    await h.page.keyboard.down('ArrowDown'); await h.page.keyboard.down('ArrowRight');
    await until(h, () => window.__engine().player.x > 3080);
    await until(h, () => window.__engine().w5.rude.view.pourers[0].phase === 'lift'); await h.step(300); await h.shot('6-butler-lifts', st);
    await until(h, () => window.__engine().w5.rude.view.pourers[0].phase === 'tip'); await h.step(300); await h.shot('7-butler-tips', st);
    await until(h, () => window.__engine().w5.rude.view.pourers[0].phase === 'pour'); await h.step(350); await h.shot('8-butler-pours-a-beat-late', st);
    await h.page.keyboard.up('ArrowRight'); await h.page.keyboard.up('ArrowDown');
  },
  /** hot tea: seen as he tips, a heart as it falls; and the butler over the rail: read from the bank, ducked under, and caught standing */
  async tea(h) {
    const st = () => V(h);
    await h.stand(1000, 900, 300);
    await until(h, () => window.__engine().w5.rude.view.pourers[0].phase === 'tip', 12000); await h.step(350); await h.shot('1-hot-he-tips-and-it-steams', st);
    await until(h, () => window.__engine().w5.rude.view.pourers[0].phase === 'pour', 12000); await h.step(260); await h.shot('2-hot-a-heart', st);
    await h.stand(2440, 900, 1200);
    await until(h, () => window.__engine().w5.rude.view.pourers[1].phase === 'tip', 12000); await h.step(350); await h.shot('3-read-from-the-bank', st);
    await until(h, () => window.__engine().w5.rude.view.pourers[1].phase === 'pour', 12000); await h.step(700); await h.shot('4-he-pours-over-the-gap', st);
    for (const low of [true, false]) {
      await h.stand(2440, 900, 700); await until(h, () => window.__engine().w5.trolleyView[0].st.x === 2490, 9000);
      await until(h, () => window.__engine().w5.rude.view.pourers[1].phase === 'tip', 12000);
      await h.put(2535, 843);
      await until(h, () => window.__engine().player.x > 2880, 15000);
      if (low) await h.page.keyboard.down('ArrowDown');
      await until(h, () => window.__engine().player.x > 2952, 15000); await h.shot(low ? '5-ducked-under-it' : '6-standing-he-is-caught', st);
      if (low) { await until(h, () => window.__engine().player.x > 3020, 15000); await h.page.keyboard.up('ArrowDown'); }
    }
  },
  async butlers(h) {
    const st = () => V(h);
    await h.stand(1000, 900, 300);
    await until(h, () => window.__engine().w5.rude.view.pourers[0].phase === 'rest'); await h.shot('1-butler-rests', st);
    await until(h, () => window.__engine().w5.rude.dozing, 12000); await h.step(350); await h.shot('2-poured-on-he-sits', st);
    await h.stand(1700, 900, 300); await h.stand(1850, 900, 700); await h.shot('3-the-cup-held-out', st);
    await until(h, () => window.__engine().w5.rude.view.cuppers[0].phase === 'done'); await h.shot('4-he-took-the-hint', st);
    await h.stand(3240, 900, 500); await h.shot('5-the-thirsty-flower', st);
    for (let k = 0; k < 4 && (await h.read(() => window.__engine().w5.rude.view.thirsty[0].up < 0)); k++) {
      await h.put(3355, 900);
      await until(h, () => { const s = window.__engine().w5.rude.view.pourers[1]; return s.phase === 'tip' && Math.abs(s.x - 3355) < 36; }, 12000);
      await h.put(3260, 900);
      await until(h, () => window.__engine().w5.rude.view.pourers[1].phase === 'pour');
      if (k === 0) { await h.step(350); await h.shot('6-the-late-pour-on-the-flower', st); }
      await until(h, () => window.__engine().w5.rude.view.pourers[1].phase === 'rest');
    }
    await h.step(900); await h.shot('7-it-stands-up', st);
    await h.stand(4200, 670, 600); await h.shot('8-the-last-butler-offers', st);
    await until(h, () => window.__engine().w5.rude.view.cuppers[1].phase === 'bow'); await h.step(800); await h.shot('9-he-bows', st);
  },
  /** tea for the flower in four moments: it droops, the late pour falls on it, it stands up, it throws him over the ledge */
  async flower(h) {
    const st = () => V(h), F = 3355;
    await h.stand(F - 120, 900, 900); await h.shot('1-it-droops', st);
    for (let k = 0; k < 4 && (await h.read(() => window.__engine().w5.rude.view.thirsty[0].up < 0)); k++) {
      await h.put(F, 900);
      await until(h, () => { const s = window.__engine().w5.rude.view.pourers[1]; return s.phase === 'tip' && Math.abs(s.x - 3355) < 36; }, 12000);
      await h.put(F - 95, 900);
      await until(h, () => window.__engine().w5.rude.view.pourers[1].phase === 'pour');
      if (k === 0) { await h.step(350); await h.shot('2-the-late-pour-falls-on-it', st); }
      await until(h, () => window.__engine().w5.rude.view.pourers[1].phase === 'rest');
    }
    await h.step(900); await h.shot('3-it-stands-up', st);
    await h.page.keyboard.down('ArrowRight');
    await until(h, () => window.__engine().player.vy < -100, 3000); await until(h, () => window.__engine().player.vy > -260, 2000);
    await h.shot('4-and-throws-him-up', st);
    await h.page.keyboard.up('ArrowRight');
  },
  async tugs(h) {
    const st = () => V(h);
    await h.stand(700, 1100, 500); await h.shot('1-the-ribbon', st);
    await h.stand(930, 1100, 0); await until(h, () => window.__engine().w5.rude.view.tugs[0].phase === 'look'); await h.step(200); await h.shot('2-dot-looks-and-sighs', st);
    await until(h, () => window.__engine().w5.rude.view.tugs[0].phase === 'yank'); await h.step(150); await h.shot('3-she-yanks', st);
    await until(h, () => window.__engine().w5.rude.view.tugs[0].phase === 'out'); await h.shot('4-the-drawer-is-a-step', st);
    await h.put(1040, 1022, 500); await h.shot('5-him-on-the-drawer', st);
    await h.stand(2130, 885, 0); await until(h, () => window.__engine().w5.rude.view.tugs[1].phase === 'fly'); await h.step(350); await h.shot('6-dot-at-the-cloth', st);
    await until(h, () => window.__engine().w5.rude.view.tugs[1].phase === 'out'); await h.shot('7-the-bare-table', st);
    await h.put(2330, 813, 700); await h.shot('8-him-on-the-bare-table', st);
    await h.stand(3400, 690, 0); await until(h, () => window.__engine().w5.rude.view.tugs[2].phase === 'shake'); await h.step(300); await h.shot('9-dot-shakes-her-head', st);
    await h.stand(3992, 690, 300); await until(h, () => { const s = window.__engine().w5.trolleyView[0].st; return s.x === 4040 && s.phase !== 'roll'; }, 40000); await h.step(500); await h.shot('10-the-trolley-comes-in', st);
    await h.put(4086, 633); await until(h, () => window.__engine().player.x > 4320, 15000); await h.shot('11-driven-over-the-gap', st);
    await until(h, () => { const v = window.__engine().w5.trolleyView[0]; return v.st.x > v.tr.rail.x1 - 6; }, 15000); await h.shot('12-in-at-the-far-bank', st);
  },
  async camp(h) {
    const st = () => V(h);
    await h.stand(160, 1500, 900); await h.shot('1-the-bell-from-the-first-screen', st);
    await h.stand(540, 1500, 900); await h.shot('2-the-pot-with-his-name', st);
    await h.stand(1750, 1020, 900); await h.shot('3-the-bell-nearer', st);
    await h.stand(2680, 700, 900); await h.shot('4-two-sleepers', st);
    await h.stand(2925, 700, 300); await h.shot('5-the-empty-chair', st);
    await until(h, () => window.__engine().w5.rude.view.camps[0].phase === 'lift'); await h.step(450); await h.shot('6-the-note-lifts', st);
    await until(h, () => window.__engine().w5.rude.view.camps[0].phase === 'bring'); await h.step(350); await h.shot('7-dot-brings-it', st);
  },
  async tree(h) {
    const st = () => h.read(() => { const p = window.__engine().player; return { net: p.netId, c: p.climbing, cam: [Math.round(window.__engine().camera.x), Math.round(window.__engine().camera.y)], zoom: window.__engine().zoom }; });
    await h.stand(1210, 1500, 1500); await h.shot('1-the-foot-three-ways', st);
    await h.stand(1125, 1500, 300); await h.key('ArrowUp', 1500); await h.shot('2-up-the-net', st);
    await h.stand(1345, 1500, 300); await h.key('ArrowUp', 1500); await h.shot('3-up-the-vine', st);
    await h.stand(1575, 1315, 1500); await h.shot('4-on-the-boughs', st);
    await h.stand(1250, 1150, 1500); await h.shot('5-storey-one-the-trunk', st);
    await h.stand(1245, 1150, 300); await h.key('ArrowUp', 1500); await h.shot('6-storey-two-the-net', st);
    await h.stand(1340, 800, 1500); await h.shot('7-the-top', st);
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
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((o) => !only || o.id === only)) {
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
      /** set down without a fresh start (h.stand puts a stage's pieces back as a respawn does) */
      async put(x, y, settle = 0) { await read(([x, y]) => Object.assign(window.__engine().player, { x, y, vx: 0, vy: 0, grounded: true }), [x, y]); await step(settle); },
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
