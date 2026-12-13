/**
 * Stills of 3-9's want toys (ENG-39B; src/game/direct/pangolinHarness.ts 3-79 and salamanderHarness.ts 3-78) on the real page at phone size,
 * upright 390x844 and sideways 844x390, 2x: node tools/engine/helpshoot.mjs <out dir> [port]   (shaftshoot.mjs's harness, ENG-38B)
 * The pangolin mum standing, curling (her tell), her free roll, her ball under a jump, winded at her lane's end; the pup on the bank,
 * carried, she held sniffing, given and calmed (curled round it). The salamander waiting, following, dozing in the spores, turned back, home with its crack lit. Every animal and the
 * crack are the lead's painted pieces (w39Art.ts). Each shot's line names the state it shows.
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-39B/pics'), portArg] = process.argv.slice(2);
const port = Number(portArg || 5398);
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
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
    for (const toy of ['3-79', '3-78']) {
      const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await ctx.route(/script\.google\.com/, (r) => r.abort());
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`${orient.id} ${toy}: ${e.message.slice(0, 200)}`));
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
      for (let tries = 0; tries < 3; tries++) {
        await page.evaluate((id) => window.__play(id), toy);
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate((id) => window.__engine?.()?.currentStage?.config?.id === id, toy)) break;
      }
      const read = (fn, arg) => page.evaluate(fn, arg);
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const clear = async () => {
        for (let i = 0; i < 4; i++) {
          const t = page.getByText("Tap here when you've read it", { exact: false });
          if (!(await t.count()) || !(await t.first().isVisible().catch(() => false))) break;
          await t.first().click({ force: true }).catch(() => {});
          await step(400);
        }
      };
      const state = () => read(() => {
        const e = window.__engine();
        const m = e.cast?.members?.[0];
        const room = e.kit?.rooms?.find((r) => r.traders.some((t) => t.spec.keep));
        const q = e.leads?.[0];
        return { px: Math.round(e.player.x), py: Math.round(e.player.y), mum: m ? `${m.s.phase} x${Math.round(m.s.x)} rolls ${m.s.passes}` : null, pup: room ? `${room.items[0].mode} given ${room.traders[0].done}` : null, sal: q ? `${q.l.phase} x${Math.round(q.l.x)}` : null };
      });
      const shot = async (name) => {
        await clear();
        const file = path.join(outDir, `${toy}-${name}-${orient.id}.jpg`);
        await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
        console.log('shot', path.basename(file), JSON.stringify(await state()));
      };
      const stand = (x, y, facing = 1) => read(([x, y, f]) => { const e = window.__engine(); const p = e.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = true; p.climbing = false; p.facing = f; e.lives = 9; p.invincibleTimer = 0; p.hurtTimer = 0; }, [x, y, facing]);
      await step(6000);
      await clear();
      if (toy === '3-79') {
        const mum = (phase, x, facing, passes, t = 0) => read(([phase, x, facing, passes, t]) => { const s = window.__engine().cast.members[0].s; Object.assign(s, { phase, x, facing, passes, t, cool: phase === 'rest' ? 99 : 0 }); }, [phase, x, facing, passes, t]);
        await stand(1650, 580, 1);
        await mum('rest', 1900, 1, 0);
        await step(300);
        await shot('1-mum-standing');
        await mum('tell', 1900, 1, 0, 0.35);
        await step(200);
        await shot('2-mum-curling-tell');
        await mum('act', 2100, 1, 0);
        await stand(2250, 580, -1);
        await step(150);
        await shot('3-free-roll');
        // (at the top of his jump, 110 px up, her ball rolling left under him: staged there, since a jump not held is cut short)
        await stand(2400, 580, -1);
        await mum('act', 2400 + 20 + 300 * 0.07, -1, 1);
        await read(() => { const p = window.__engine().player; p.y = 470; p.vy = 0; p.grounded = false; });
        await step(70);
        await shot('4-ball-under-jump');
        await mum('recover', 1800, -1, 2, 0.2);
        await stand(2100, 580, -1);
        await step(150);
        await shot('5-winded-at-lane-end');
        await mum('rest', 1800, -1, 2);
        await stand(3120, 520, 1);
        await step(600);
        await shot('6-pup-on-bank');
        await read(() => { const e = window.__engine(); const k = e.kit; const ri = k.rooms.findIndex((r) => r.traders.some((t) => t.spec.keep)); k.held = { room: ri, item: 0 }; k.rooms[ri].items[0].mode = 'held'; });
        await stand(2700, 580, -1);
        await step(600);
        await shot('7-pup-carried');
        // (he carries the pup into her lane: she is held by her want, up on her hind legs, sniffing)
        await read(() => { const s = window.__engine().cast.members[0].s; Object.assign(s, { phase: 'tell', t: 0.2, x: 2300, facing: 1, held: true, cool: 99 }); });
        await stand(2420, 580, -1);
        await step(200);
        await shot('8-mum-held-sniffing');
        // (given: she curls round her pup, calmed, and her wall on the bank is gone)
        await read(() => { const e = window.__engine(); const k = e.kit; const ri = k.rooms.findIndex((r) => r.traders.some((t) => t.spec.keep)); k.held = null; const it = k.rooms[ri].items[0]; it.mode = 'gone'; it.taken = true; k.rooms[ri].traders[0].done = true; });
        await stand(2400, 580, -1);
        await step(1500);
        await shot('9-mum-calmed-curled');
      } else {
        await stand(700, 580, 1);
        await step(400);
        await shot('1-waiting');
        // (he walks on slowly; it follows behind him at its pace)
        await stand(980, 580, 1);
        await step(200);
        for (let i = 0; i < 40; i++) { await read(() => { const p = window.__engine().player; p.x += 9; p.facing = 1; }); await step(100); }
        await shot('2-following');
        await read(() => { const e = window.__engine(); const q = e.leads[0]; q.l.phase = 'doze'; q.l.was = 'follow'; q.l.x = 1600; q.l.y = 580; e.player.x = 1720; });
        // (the cloud in its active part: the doze shows in it)
        await read(() => { const e = window.__engine(); const z = e.currentStage.zones.find((q) => q.kind === 'spore'); const c = z.period; e.gameTime = Math.ceil(e.gameTime / c) * c - z.active * 0.5; });
        await step(200);
        await shot('3-dozing-in-spores');
        await read(() => { const e = window.__engine(); const q = e.leads[0]; q.l.phase = 'back'; q.l.facing = -1; q.l.x = 1900; q.l.y = 580; e.player.x = 2300; });
        await step(300);
        await shot('4-turned-back');
        await read(() => { const e = window.__engine(); const q = e.leads[0]; q.l.phase = 'home'; q.l.x = 2900; e.player.x = 2800; e.player.y = 610; });
        await step(600);
        await shot('5-home-crack-lit');
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
