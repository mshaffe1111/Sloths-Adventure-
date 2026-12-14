/**
 * DIRECT-39 job 5's stills of 3-9 (the new petals and the x 19250 landing) "Everyone Who Hurried" on the real page at phone size, upright 390x844 and sideways 844x390, 2x, JPG q85:
 *   node reference/qa-reports/DIRECT-39/shoot39.mjs <out dir> [port]
 * The harness is tools/engine/wantshoot.mjs's, friendsshoot.mjs's and helpshoot.mjs's (a fake clock stepped a frame at a time); each moment
 * is reached by the engine's own step from a place set as the game sets it (a want's phase or a led one's place set only where the bots'
 * own runs prove the real way there: castBots 3-9). Each shot's line prints the state it shows.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..', '..');
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('playwright');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const [outDir = path.join(here, 'pics'), portArg] = args;
const port = Number(portArg || 5439);
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
const F = 1070;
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
  const orients = [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((o) => !only || o.id === only);
  for (const orient of orients) {
    const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
    const T0 = Date.UTC(2026, 11, 12, 16);
    await page.clock.install({ time: T0 });
    await page.clock.pauseAt(T0 + 1000);
    await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
      await page.clock.runFor(200);
      if (await page.evaluate(() => typeof window.__play === 'function')) break;
      await sleep(1000);
    }
    for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
    const read = (fn, arg) => page.evaluate(fn, arg);
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
    const clear = async () => {
      for (let i = 0; i < 6; i++) {
        const t = page.getByText("Tap here when you've read it", { exact: false });
        const b = page.locator('.dg-bub');
        const tv = (await t.count()) && (await t.first().isVisible().catch(() => false));
        const bv = (await b.count()) && (await b.first().isVisible().catch(() => false));
        if (!tv && !bv) break;
        await (tv ? t : b).first().click({ force: true }).catch(() => {});
        await step(400);
      }
    };
    const state = () => read(() => {
      const e = window.__engine();
      const wants = (e.wants?.runs ?? []).map((r) => `${r.row.id}:${r.s.phase}${r.s.rounds ? `/${r.s.rounds}` : ''}${r.wall?.broken ? '(open)' : ''}${r.part && r.s.phase === 'calm' ? `[${r.part}]` : ''}`).join(' ');
      const leads = (e.leads ?? []).map((q) => `${q.row.id}:${q.l.phase}@${Math.round(q.l.x)}`).join(' ');
      const cast = (e.cast?.members ?? []).map((m) => `${m.e.kitWant ?? m.e.type}:${m.s.phase}@${Math.round(m.s.x ?? m.e.x)}`).join(' ');
      const f = e.pieces?.find((q) => q.kind === 'friends')?.chimneys?.[0];
      return { px: Math.round(e.player.x), py: Math.round(e.player.y), hanging: !!e.player.hanging, wants, leads, cast, chimney: f ? f.run.pieces.map((q) => q.phase).join(',') : null };
    });
    // (a card frame waits for ITS line on screen, then shoots; it says loudly when the line never came)
    const cardShot = async (name, text) => {
      let seen = false;
      for (let i = 0; i < 120 && !seen; i++) {
        seen = await page.getByText(text, { exact: false }).first().isVisible().catch(() => false);
        if (seen) break;
        // (another card in front of it in her queue: tapped away, as a reader would, so this one comes up)
        const b = page.locator('.dg-bub').first();
        if (i % 10 === 9 && (await b.isVisible().catch(() => false))) await b.click({ force: true }).catch(() => {});
        await step(100);
      }
      console.log(seen ? `card ${name}: "${text}"` : `NO CARD ${name}: "${text}" never shown`);
      if (!seen) console.log('  (what is up:', JSON.stringify(await read(() => { const e = window.__engine(); const hs = (e.proto?.hints ?? []).filter((h) => h.x > e.player.x - 2500 && h.x < e.player.x + 300).map((h) => ({ x: h.x, shown: h.shown, t: h.text.slice(0, 24), story: h.story })); return { hint: e.stageHint, hud: document.documentElement.dataset.hudCard ?? null, bubs: [...document.querySelectorAll('.dg-bub')].map((b) => b.textContent.slice(0, 80)), px: Math.round(e.player.x), grounded: e.player.grounded, hs }; })), ')');
      await shot(name, true);
    };
    const shot = async (name, keepCard = false) => {
      if (!keepCard) await clear();
      const file = path.join(outDir, `${name}-${orient.id}.jpg`);
      await page.screenshot({ path: file, type: 'jpeg', quality: 85 });
      console.log('shot', path.basename(file), JSON.stringify(await state()));
    };
    const stand = (x, y, facing = 1) => read(([x, y, f]) => { const e = window.__engine(); const p = e.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = true; p.climbing = false; p.hanging = false; p.facing = f; e.lives = 9; p.invincibleTimer = 0; p.hp = p.maxHp; }, [x, y, facing]);
    const settle = (ms = 1600) => step(ms);
    const walk = async (to, y, px = 24) => { for (let i = 0; i < 400; i++) { const done = await read(([to, y, px]) => { const p = window.__engine().player; if (Math.abs(p.x - to) < px) return true; p.x += Math.sign(to - p.x) * px; p.y = y; p.vx = 0; p.facing = to > p.x ? 1 : -1; return false; }, [to, y, px]); if (done) break; await step(34); } };
    const W = (id, fn) => read(([id, src]) => { const e = window.__engine(); const r = e.wants.runs.find((q) => q.row.id === id); return new Function('e', 'r', src)(e, r); }, [id, fn]);
    const calm = (ids) => read((ids) => { const e = window.__engine(); for (const w of e.wants.runs) if (ids.includes(w.row.id) && w.s.phase !== 'calm') { w.s.phase = 'calm'; w.calmAt = e.gameTime; if (w.wall) w.wall.broken = true; } }, ids);

    // ---- open 3-9: the card
    for (let tries = 0; tries < 3; tries++) {
      await page.evaluate(() => window.__play('3-9'));
      for (let i = 0; i < 6; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => window.__engine?.()?.currentStage?.config?.id === '3-9')) break;
    }
    await shot('00-card', true);
    await step(6000);
    await clear();

    // ---- job 5: every want calmed (the walls up, as a player who helped them has them), then each new petal on its floor, and the
    //      lit ledge's left rim at x 19250 with the far ledge's glow pool under it
    await calm(['bat', 'mum', 'sal', 'sal2', 'cub']);
    for (const [x, y, name] of [[8600, F, 'p08600'], [10200, F, 'p10200'], [11350, F, 'p11350'], [14200, F, 'p14200'], [15700, F, 'p15700'], [18300, F, 'p18300']]) {
      await stand(x - 120, y);
      await settle(1600);
      await shot(name);
    }
    await stand(19290, 725, -1);
    await settle(1600);
    await shot('x19250-ledge');
    await stand(19210, 820, 1);
    await settle(1600);
    await shot('x19250-landing');
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
