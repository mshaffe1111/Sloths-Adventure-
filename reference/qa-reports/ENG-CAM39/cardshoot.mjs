/**
 * ENG-CAM39's card check (the lead, 12-13 5:18 PM): on 3-9, Dot's teach card SHOWING, does the card cover him or the wanting animal now that
 * the view sits lower sideways? node reference/qa-reports/ENG-CAM39/cardshoot.mjs <tree> <out dir> <port> <label>
 *   the bat's teach card ("That bat's all on its own", walked in to 3330 as DIRECT-39 did), Dot's point at the bat (two bumps at 3858,
 *   its row's say.point), and the cub's teach card ("It's scared of us", walked in to 14320, the earlier wants calmed).
 * Each prints a CARD line: the card's box (Dot's bubble, .dg-bub, its client rect), his box and the subject's box (css px: him x +-30,
 * head 104 over his feet to 12 under; the cub's rim, the bat's roost frames, as camshoot.mjs), and whether the card overlaps either.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const [tree, outDir, portArg, label] = process.argv.slice(2);
const root = path.resolve(tree);
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('playwright');
const port = Number(portArg || 5402);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const F = 1070;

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
    const stand = (x, y, facing = 1) => read(([x, y, f]) => { const e = window.__engine(); const p = e.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = true; p.climbing = false; p.hanging = false; p.facing = f; e.lives = 9; p.invincibleTimer = 0; p.hp = p.maxHp; }, [x, y, facing]);
    const walk = async (to, y, px = 24) => { for (let i = 0; i < 400; i++) { const done = await read(([to, y, px]) => { const p = window.__engine().player; if (Math.abs(p.x - to) < px) return true; p.x += Math.sign(to - p.x) * px; p.y = y; p.vx = 0; p.facing = to > p.x ? 1 : -1; return false; }, [to, y, px]); if (done) break; await step(34); } };
    const boxes = (id) => read(([id]) => {
      const e = window.__engine();
      const r = e.wants.runs.find((q) => q.row.id === id);
      const cx = (x) => Math.round((x - e.camera.x) * e.zoom), cy = (y) => Math.round((y - e.camera.y) * e.zoom);
      const p = e.player;
      const me = { x0: cx(p.x - 30), x1: cx(p.x + 30), y0: cy(p.y - 104), y1: cy(p.y + 12) };
      let s;
      if (r.body) { const b = r.body, rx = b.width * 1.2, ry = b.height * 1.2; s = { x0: cx(b.x - rx), x1: cx(b.x + rx), y0: cy(b.y - ry), y1: cy(b.y + ry) }; }
      else { const gy = r.row.floor - (r.row.hook?.up ?? 160); s = { x0: cx(r.row.x - 76), x1: cx(r.row.x + 76), y0: cy(gy + 4 - 214 * 0.33), y1: cy(gy + 4 + 60 * 0.33) }; }
      // (the answer while her point ring shows: the ring (r 26, its pulse 4, its line) and the hook it is on, as wantArt.ts draws them)
      let a = null;
      if (r.pointAt >= 0 && e.gameTime - r.pointAt <= 5 && r.s.phase !== 'calm') {
        const k = r.row.hook ? { x: (r.row.hook.x0 + r.row.hook.x1) / 2, y: r.row.floor - r.row.hook.up } : r.row.seat ? { x: (r.row.seat.x0 + r.row.seat.x1) / 2, y: r.row.seat.y - 30 } : null;
        if (k) { const rr = 32; a = { x0: cx(Math.min(k.x - rr, r.row.hook?.x0 ?? Infinity)), x1: cx(Math.max(k.x + rr, r.row.hook?.x1 ?? -Infinity)), y0: cy(k.y - rr), y1: cy(k.y + rr) }; }
      }
      const el = [...document.querySelectorAll('.dg-bub')].find((q) => q.getBoundingClientRect().height > 0);
      const c = el ? el.getBoundingClientRect() : null;
      const card = c ? { x0: Math.round(c.left), x1: Math.round(c.right), y0: Math.round(c.top), y1: Math.round(c.bottom) } : null;
      const hit = (a, b) => !!a && !!b && a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
      return { card, me, s, a, onHim: hit(card, me), onIt: hit(card, s), onAns: hit(card, a), text: el ? el.textContent.slice(0, 60) : null, px: Math.round(p.x), zoom: +e.zoom.toFixed(3) };
    }, [id]);
    const fmt = (b) => (b ? `${b.x0}..${b.x1} x ${b.y0}..${b.y1}` : 'none');
    const cardShot = async (name, id, text) => {
      let seen = false;
      for (let i = 0; i < 120 && !seen; i++) {
        seen = await page.getByText(text, { exact: false }).first().isVisible().catch(() => false);
        if (seen) break;
        const b = page.locator('.dg-bub').first();
        if (i % 10 === 9 && (await b.isVisible().catch(() => false))) await b.click({ force: true }).catch(() => {});
        await step(100);
      }
      // (the view eases on while the card is up: shot a moment on, as a reader sees it)
      if (seen) await step(1500);
      const file = path.join(outDir, `card-${name}-${orient.id}-${label}.jpg`);
      await page.screenshot({ path: file, type: 'jpeg', quality: 85 });
      const n = await boxes(id);
      const ok = seen && n.card && !n.onHim && !n.onIt && !n.onAns;
      console.log(`CARD ${label} ${name} ${orient.id}: ${seen ? '' : 'NOT SHOWN '}card ${fmt(n.card)} "${n.text ?? ''}"; him ${fmt(n.me)}; subject ${fmt(n.s)}; answer ${fmt(n.a)}; card over him ${n.onHim ? 'YES' : 'no'}, over it ${n.onIt ? 'YES' : 'no'}, over the answer ${n.onAns ? 'YES' : 'no'} -> ${ok ? 'PASS' : 'FAIL'}; he at ${n.px}, zoom ${n.zoom}`);
    };
    for (let tries = 0; tries < 3; tries++) {
      await page.evaluate(() => window.__play('3-9'));
      for (let i = 0; i < 6; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => window.__engine?.()?.currentStage?.config?.id === '3-9')) break;
    }
    await step(6000);
    await clear();
    await stand(1380, F);
    await step(300);
    await clear();
    // the bat's teach card
    await walk(3330, F);
    await step(400);
    await cardShot('02-bat-teach', 'bat', "That bat's all on its own");
    await clear();
    // Dot's point at the bat: walked into its gap twice (Normal: after 2 wrong tries)
    const point = await read(() => window.__engine().wants.runs.find((q) => q.row.id === 'bat').row.say?.point ?? null);
    await stand(3700, F);
    await step(600);
    await stand(3858, F);
    await step(1200);
    await stand(3858, F);
    await step(300);
    if (point) await cardShot('02-bat-point', 'bat', point.slice(0, 24));
    await clear();
    // (job 2) Dot's point at the pangolin mum: two wrong tries (a punch, 0.8 s apart: BUMP_GAP), he standing back from her on the ground
    const pointOf = (id) => read((id) => window.__engine().wants.runs.find((q) => q.row.id === id)?.row.say?.point ?? null, id);
    const twoWrong = async (id) => { for (let i = 0; i < 2; i++) { await read((id) => window.__engine().wants.wrong(id, 'punch'), id); await step(1000); } };
    const mumPoint = await pointOf('mum');
    const mumX = await read(() => Math.round(window.__engine().wants.runs.find((q) => q.row.id === 'mum').body.x));
    await read((ids) => { const e = window.__engine(); for (const w of e.wants.runs) if (ids.includes(w.row.id) && w.s.phase !== 'calm') { w.s.phase = 'calm'; w.calmAt = e.gameTime; if (w.wall) w.wall.broken = true; } }, ['bat']);
    await stand(mumX - 260, F);
    await step(800);
    await clear();
    await twoWrong('mum');
    if (mumPoint) await cardShot('03-mum-point', 'mum', mumPoint.slice(0, 24));
    await clear();
    // the cub's teach card: the earlier wants calmed (DIRECT-39's play had calmed them), walked in to it
    await read((ids) => { const e = window.__engine(); for (const w of e.wants.runs) if (ids.includes(w.row.id) && w.s.phase !== 'calm') { w.s.phase = 'calm'; w.calmAt = e.gameTime; if (w.wall) w.wall.broken = true; } }, ['bat', 'mum', 'sal', 'sal2']);
    await stand(13600, F);
    await step(600);
    await clear();
    await walk(14320, F);
    await step(400);
    await cardShot('07-cub-teach', 'cub', "It's scared of us");
    await clear();
    // (job 2) Dot's point at the cub: two wrong tries, he on the ground short of its teach line
    const cubPoint = await pointOf('cub');
    await stand(14420, F);
    await step(600);
    await twoWrong('cub');
    if (cubPoint) await cardShot('07-cub-point', 'cub', cubPoint.slice(0, 24));
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
