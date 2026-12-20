/**
 * ENG-48A stills of 4-8's capuchin toys in the REAL game (the dev server; the engine, the art and the stage are the game's own), upright
 * 390x844 and sideways 844x390 at 2x, on the setting asked. Run from a worktree's root (cwd). Each spot is `name:x[:mode[:t][:drop]]`:
 * Pokey held standing at x (or climbing at the climb when mode is `climb@<y>`), then the shot waits (up to 30 s) for the toy's first monkey
 * to be in `mode` for at least `t` s; `drop` first knocks the toy's first fruit down (as his punch does). Prints what each still caught.
 *   node reference/qa-reports/ENG-48A/tools/shoot48.mjs <toy id> <out dir> <normal|easy> <spot> ...
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = process.cwd();
const [stage, outDir, setting, ...spots] = process.argv.slice(2);
const port = Number(process.env.PORT || 5198);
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
    await page.evaluate((s) => window.__play(s, 1), stage).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate((s) => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === s); }, stage).catch(() => false);
  }
  if (!ok) { console.log(stage, o.id, 'NOT BUILT'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await sleep(2000);
  await page.evaluate(() => {
    const e = window.__engine();
    const R = Object.getPrototypeOf(e).render;
    e.render = function () {
      const pin = window.__pin, p = this.player;
      if (pin && p) {
        if (pin.climb) { p.x = pin.x; p.y = pin.y; p.vx = 0; p.vy = 0; p.climbing = true; p.grounded = false; }
        else { p.x = pin.x; p.y = pin.y; p.vx = 0; p.vy = 0; p.grounded = true; p.climbing = false; }
        p.facing = pin.face ?? 1;
        if (this.lives < 5) this.lives = 9;
        p.hp = p.maxHp;
      }
      R.call(this);
    };
  });
  for (const spot of spots) {
    const [name, xs, mode = '', ts = '0', drop] = spot.split(':');
    const x = Number(xs);
    const info = await page.evaluate(([x, mode]) => {
      const e = window.__engine(), p = e.player;
      const under = e.platforms.filter((q) => !q.broken && x >= q.x && x <= q.x + q.width).sort((a, c) => c.y - a.y)[0];
      const climb = mode.startsWith('climb@') ? Number(mode.slice(6)) : null;
      const y = climb ?? (under ? under.y : 600);
      Object.assign(p, { x, y, vx: 0, vy: 0 });
      window.__pin = climb !== null ? { x, y, climb: true } : { x, y };
      return { y };
    }, [x, mode]);
    if (drop) await page.evaluate(() => { const f = window.__engine().w4?.fruit?.[0]; if (f && f.state === 'hang') { f.state = 'fall'; f.vy = 0; } });
    const want = mode.startsWith('climb@') ? '' : mode;
    let caught = !want;
    for (let t0 = Date.now(); Date.now() - t0 < 30000 && !caught; ) {
      caught = await page.evaluate(([m, t]) => {
        const e = window.__engine();
        if (m.startsWith('gate-')) {
          // (the toy's first winch-gate on its horn clock: gate-warn / gate-jerk / gate-calm, at least t s in)
          const c = e.currentStage.winchGates[0].clock, u = (((e.gameTime + c.offset) % c.period) + c.period) % c.period;
          const ph = u < c.warn ? 'warn' : u < c.warn + c.jerk ? 'jerk' : 'calm', since = ph === 'warn' ? u : ph === 'jerk' ? u - c.warn : u - c.warn - c.jerk;
          return 'gate-' + ph === m && since >= t;
        }
        const s = e.w4.monkeys[0];
        return s.mode === m && s.t >= t;
      }, [want, Number(ts)]);
      if (!caught) await sleep(20);
    }
    if (!want) await sleep(1200);
    const at = await page.evaluate(() => { const e = window.__engine(), s = e.w4?.monkeys?.[0]; return { px: Math.round(e.player.x), py: Math.round(e.player.y), monkey: s ? `${s.mode}@${Math.round(s.x)} t${s.t.toFixed(2)}` : null, fruit: e.w4?.fruit?.[0]?.state ?? null, horns: e.w4?.hornRocks?.length ?? null, g: +e.gameTime.toFixed(2) }; });
    const f = path.join(outDir, `${stage}-${setting}-${name}-${o.id}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 72 });
    console.log('shot', f, JSON.stringify(at), caught ? '' : `NOT CAUGHT (${want} t>=${ts})`);
    if (!caught) bad++;
  }
  await ctx.close();
}
await browser.close();
vite.kill();
console.log(`EXIT ${bad ? 1 : 0}`);
process.exit(bad ? 1 : 0);
