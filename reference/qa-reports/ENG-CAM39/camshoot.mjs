/**
 * ENG-CAM39's stills: a wanting animal near him, standing on the ground, on the real page at phone size, upright 390x844 and sideways
 * 844x390, 2x. node reference/qa-reports/ENG-CAM39/camshoot.mjs <tree> <out dir> <port> <label> [--direct]
 *   toys (default): 3-81 the bat (he at 820 and 1000; the bat at 1200), 3-80 the cub (he at 1300 and 1420; the cub's bough 210 up)
 *   --direct: 3-9 (a scratch merge with t-direct-39): beat 2's bat (he at 3700, DIRECT-39's 02-bat-tell spot) and beat 7's cub on its
 *             high ledge (he at 14420, DIRECT-39's 07-cub-arena spot, and 14620), the earlier wants calmed as DIRECT-39 had them
 * Each shot prints a NUMBERS line: the subject's drawn top (the cub: its rim, engine.ts drawAura at 0.8 its size, the rim picture 1.5
 * that, each way; the bat: its grip + 4 less its roost frames' anchor 214 at 0.33 = 70.6, batArt.ts) in css px vs the HUD band
 * (cameraFollow.ts HUD_BAND: 112 sideways, 140 upright), and his feet in css px vs the view's foot (its css height). It reads only the
 * engine's state, never the fix's own functions, so the same script measures the base. (wantshoot.mjs's harness: a fake clock.)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const direct = process.argv.includes('--direct');
const [tree, outDir, portArg, label] = args;
const root = path.resolve(tree);
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('playwright');
const port = Number(portArg || 5401);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort', '--force'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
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
    const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
    const T0 = Date.UTC(2026, 11, 13, 16);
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
    const numbers = (id) => read(([id, h, w]) => {
      const e = window.__engine();
      const r = e.wants.runs.find((q) => q.row.id === id);
      const top = r.body ? r.body.y - r.body.height * 0.8 * 1.5 : r.row.floor - (r.row.hook?.up ?? 160) + 4 - 214 * 0.33;
      const band = h > w ? 140 : 112;
      const css = (y) => Math.round((y - e.camera.y) * e.zoom);
      return { want: `${id}:${r.s.phase}`, top: css(top), band, under: css(top) >= band, feet: css(e.player.y), head: css(e.player.y - 104), foot: h, whole: css(e.player.y - 104) >= band && css(e.player.y) <= h, zoom: +e.zoom.toFixed(3), px: Math.round(e.player.x) };
    }, [id, orient.viewport.height, orient.viewport.width]);
    const shot = async (name, id) => {
      await clear();
      const file = path.join(outDir, `${name}-${orient.id}-${label}.jpg`);
      await page.screenshot({ path: file, type: 'jpeg', quality: 85 });
      const n = await numbers(id);
      console.log(`NUMBERS ${label} ${name} ${orient.id}: subject top css ${n.top} vs band ${n.band} (${n.under ? 'under' : 'UNDER THE HUD'}); his head ${n.head}, feet ${n.feet} vs the view's foot ${n.foot} (${n.whole ? 'whole' : 'NOT WHOLE'}); zoom ${n.zoom}; ${n.want} he at ${n.px}`);
    };
    const stand = (x, y, facing = 1) => read(([x, y, f]) => { const e = window.__engine(); const p = e.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = true; p.climbing = false; p.hanging = false; p.facing = f; e.lives = 9; p.invincibleTimer = 0; p.hp = p.maxHp; }, [x, y, facing]);
    const open = async (id) => {
      for (let tries = 0; tries < 3; tries++) {
        await page.evaluate((id) => window.__play(id), id);
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate((id) => window.__engine?.()?.currentStage?.config?.id === id, id)) break;
      }
      await step(6000);
      await clear();
    };
    if (!direct) {
      await open('3-81');
      for (const x of [820, 1000]) { await stand(x, 770); await step(3000); await shot(`toy-bat-x${x}`, 'bat'); }
      await open('3-80');
      for (const x of [1300, 1420]) { await stand(x, 770); await step(3000); await shot(`toy-cub-x${x}`, 'cub'); }
    } else {
      await open('3-9');
      const F = 1070;
      await stand(3700, F); await step(3000); await shot('39-bat-x3700', 'bat');
      await read((ids) => { const e = window.__engine(); for (const w of e.wants.runs) if (ids.includes(w.row.id) && w.s.phase !== 'calm') { w.s.phase = 'calm'; w.calmAt = e.gameTime; if (w.wall) w.wall.broken = true; } }, ['bat', 'mum', 'sal', 'sal2']);
      for (const x of [14420, 14620]) { await stand(x, F); await step(3000); await shot(`39-cub-x${x}`, 'cub'); }
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
