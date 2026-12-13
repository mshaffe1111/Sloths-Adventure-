/**
 * DIRECT-39's stills of 3-9 "Everyone Who Hurried" on the real page at phone size, upright 390x844 and sideways 844x390, 2x, JPG q85:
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

    // ---- beat 1: the wrong way: the crowd pours past him; Dot's start pair
    await stand(200, F);
    await step(300);
    await walk(430, F);
    await step(600);
    await cardShot('01-start-card', "Everybody's going the other way");
    await clear();
    // (he walks on into them: the crowd left x 2900 as he passed 260; walking toward it they meet near x 1300)
    await walk(1150, F);
    for (let i = 0; i < 40; i++) { await step(250); const near = await read(() => { const e = window.__engine(); const pa = e.pieces.find((q) => q.kind === 'parade'); return pa ? pa.runs[0].runners.filter((q) => (q.phase === 'run' || q.phase === 'look') && Math.abs(q.x - e.player.x) < 330).length >= 4 : false; }); if (near) break; }
    await shot('01-crowd-passing');
    await step(1200);
    await shot('01-crowd-passing-2');
    await clear();
    await walk(1380, F);
    await cardShot('01-start-pokey-card', 'More room for us');
    await clear();

    // ---- beat 2: the bat
    await walk(3330, F);
    await step(400);
    await cardShot('02-bat-teach-card', "That bat's all on its own");
    await clear();
    await stand(3700, F);
    await step(600);
    await shot('02-bat-want');
    await W('bat', 'r.s.phase = "want"; r.s.t = r.def.tell.every - 0.05;');
    await step(300);
    await shot('02-bat-tell');
    await stand(3858, F);
    await step(130);
    await shot('02-bat-not-that');
    await step(1200);
    await stand(3858, F);
    await step(500);
    await shot('02-bat-dot-points', true);
    await W('bat', 'const k = r.row.hook; const rope = e.ropes.find((q) => q.x0 === k.x0 && q.x1 === k.x1); const p = e.player; p.x = (k.x0 + k.x1) / 2; p.y = rope.y + 86; p.vx = 0; p.vy = 0; p.grounded = false; p.climbing = false; p.hanging = true; p.facing = 1; e.ropeId = rope.id;');
    await step(1000);
    await shot('02-bat-hanging');
    await step(2200);
    await shot('02-bat-flips-gap-opens', true);
    await clear();
    await stand(4100, F);
    await step(600);
    await shot('02-bat-gap-open-past');

    // ---- beat 3: the pangolin mum: her free first roll, the pup on the bank, carried, given
    await stand(4620, F);
    await step(200);
    // (her free first roll comes toward him from her lane's far end: shot as her ball is on his screen, then as it reaches the lane's end)
    const mumX = () => read(() => { const m = window.__engine().cast.members.find((q) => q.e.kitWant === 'mum'); return { phase: m.s.phase, x: m.s.x ?? m.e.x }; });
    for (let i = 0; i < 120; i++) { await step(100); const m = await mumX(); if (m.phase === 'act' && m.x < 5050) break; }
    await shot('03-mum-first-roll');
    for (let i = 0; i < 40; i++) { await step(100); const m = await mumX(); if (m.phase !== 'act') break; }
    await shot('03-mum-first-roll-ends');
    await stand(6300, 890);
    await step(600);
    await shot('03-pup-on-bank');
    await read(() => { const e = window.__engine(); const k = e.kit; const ri = k.rooms.findIndex((r) => r.traders.some((t) => t.spec.keep)); k.held = { room: ri, item: 0 }; k.rooms[ri].items[0].mode = 'held'; });
    await stand(6080, 950, -1);
    await step(600);
    await shot('03-pup-carried-down');
    await stand(5330, F, -1);
    await settle();
    // (carried into her lane she holds: up on her hind legs, sniffing (wants/core.ts hold), as the bots' runs show it)
    await read(() => { const m = window.__engine().cast.members.find((q) => q.e.kitWant === 'mum'); Object.assign(m.s, { phase: 'tell', t: 0.2, x: 5150, facing: 1, held: true, cool: 99 }); });
    await step(300);
    await shot('03-mum-held-sniffing');
    await read(() => { const e = window.__engine(); const k = e.kit; const ri = k.rooms.findIndex((r) => r.traders.some((t) => t.spec.keep)); k.held = null; const it = k.rooms[ri].items[0]; it.mode = 'gone'; it.taken = true; k.rooms[ri].traders[0].done = true; });
    await step(1500);
    await shot('03-mum-calmed-curled');
    await stand(7100, F);
    await step(600);
    await shot('03-mum-wall-open');

    // ---- beat 4: the blind salamander
    await stand(7470, F);
    await settle();
    await shot('04-sal-waits');
    // (he walks up within its hearing and on slowly, under its 110 px/s: it follows behind him)
    await walk(7720, F, 3);
    await walk(8000, F, 3);
    await step(300);
    await shot('04-sal-following');
    await read(() => { const e = window.__engine(); const q = e.leads[0]; q.l.phase = 'doze'; q.l.was = 'follow'; q.l.x = 8200; q.l.y = 1070; e.player.x = 8290; const z = e.currentStage.zones.find((z) => z.kind === 'spore'); const c = z.period; e.gameTime = Math.ceil(e.gameTime / c) * c - z.active * 0.5; });
    await step(200);
    await shot('04-sal-dozing');
    await read(() => { const e = window.__engine(); const q = e.leads[0]; q.l.phase = 'back'; q.l.facing = -1; q.l.x = 8560; q.l.y = 1070; e.player.x = 8880; });
    await settle(900);
    await shot('04-sal-turned-back');
    await read(() => { const e = window.__engine(); const q = e.leads[0]; q.l.phase = 'home'; q.l.x = 9450; e.player.x = 9330; e.player.y = 1070; });
    await step(1500);
    await shot('04-sal-home-lit', true);
    await clear();
    await stand(9760, F);
    await step(400);
    await shot('04-sal-wall-open');

    // ---- beat 5: two at once: the sibling across the stranger's lane
    await stand(9850, F);
    await settle();
    // (he leads the sibling slowly toward the stranger's lane; shot as its ball comes at him with the little one behind him)
    await walk(10080, F, 3);
    for (let i = 0; i < 160; i++) {
      await read(() => { const p = window.__engine().player; if (p.x < 10500) { p.x += 3; p.facing = 1; } });
      await step(34);
      const z = await read(() => { const e = window.__engine(); const r = e.cast.members.find((q) => !q.e.kitWant && q.e.type === 'pangolinMum'); const l = e.leads[1].l; return { rx: r.s.x ?? r.e.x, ph: r.s.phase, lx: l.x, lph: l.phase, px: e.player.x }; });
      if (z.ph === 'act' && Math.abs(z.rx - z.px) < 330 && z.lph === 'follow' && z.px - z.lx < 200) break;
    }
    await shot('05-two-at-once-1');
    await step(500);
    await shot('05-two-at-once-2');
    await read(() => { const e = window.__engine(); const q = e.leads[1]; q.l.phase = 'home'; q.l.x = 11500; e.player.x = 11200; e.player.y = 1070; });
    await step(1500);
    await shot('05-sal2-home');

    // ---- beat 6: the breather: flag, heart, Dot's hurry pair
    await stand(11180, F);
    await walk(11290, F);
    await step(400);
    await cardShot('06-breather-card', 'Can we hurry?');
    await clear();
    await walk(12880, F);
    await cardShot('06-breather-pokey-card', "They're hurrying enough");
    await clear();
    await step(400);
    await shot('06-breather');

    // ---- beat 7: the cub on the bridge (3-80's moves, +11120 along, +300 down)
    await walk(14320, F);
    await step(400);
    await cardShot('07-cub-teach-card', "It's scared of us");
    await clear();
    await stand(14420, F);
    await step(500);
    await shot('07-cub-arena');
    await stand(14695, F);
    for (let i = 0; i < 40; i++) { await step(50); const s = await read(() => { const r = window.__engine().wants.runs.find((q) => q.row.id === 'cub'); const b = r.body.kit; return b ? { phase: b.phase, y: b.y } : null; }); if (s && s.phase === 'act' && s.y > 1000) break; }
    await shot('07-cub-first-drop-on-fruit');
    await step(1500);
    await shot('07-cub-fruit-squashed');
    await step(4000);
    await stand(14810, F, 1);
    for (let i = 0; i < 60; i++) {
      await read(() => { const p = window.__engine().player; if (p.x < 14905) { p.x += 6; p.vx = 180; p.facing = 1; } else p.vx = 0; });
      await step(34);
      const ph = await read(() => window.__engine().wants.runs.find((q) => q.row.id === 'cub').body.kit?.phase);
      if (ph === 'tell') break;
    }
    await step(250);
    await shot('07-cub-tell');
    await stand(14740, F, -1);
    await step(900);
    await shot('07-cub-drop-dodged');
    await step(3500);
    await W('cub', 'r.s.rounds = 1; r.s.progress = 0.25; r.s.acts = r.acts;');
    await stand(14770, 860, 1);
    await step(800);
    await shot('07-cub-seated-quarter-ring');
    await W('cub', 'r.s.rounds = 2; r.s.progress = 0.5; r.s.acts = r.acts;');
    await step(300);
    await shot('07-cub-seated-half-ring');
    await W('cub', 'r.s.rounds = 3; r.s.progress = 0.75; r.s.acts = r.acts;');
    await step(300);
    await shot('07-cub-seated-three-quarters');
    await W('cub', 'const need = r.def.test.rounds[e.easy ? "easy" : "normal"]; r.s.rounds = need - 1; r.s.progress = (need - 1) / need; r.acts = r.s.acts + 1;');
    await stand(14770, 860, 1);
    await step(1900);
    await shot('07-cub-lies-down-dot-beside');

    // ---- beat 8: the collar, the bar lifted, walked across
    await step(1400);
    await shot('08-cub-shows-collar');
    for (let i = 0; i < 80; i++) { await step(50); const s = await W('cub', 'return { part: r.part, risen: r.risen };'); if (s.part === 'lift' && s.risen > 30) break; }
    await shot('08-cub-lifts-bar');
    await stand(15300, F, 1);
    // (time, as a player has it: he climbs down from the bough and walks to the bar while it lifts; the stills jumped him there in a
    //  blink, and the collar card never came)
    await step(6000);
    // (the collar card: every bubble seen while he walks up to its line and after, logged, so a card that comes and goes is named)
    await read(() => { const e = window.__engine(); const cb = e.callbacks; if (!cb.__wrapped) { const og = cb.onGuide; window.__g = []; cb.onGuide = (...a) => { window.__g.push(JSON.stringify([a[0]?.slice?.(0, 40), a[1], a[2], a[3]]).slice(0, 220)); return og?.(...a); }; cb.__wrapped = true; } });
    const bubLog = new Set();
    const watchBubs = async () => { const t = await read(() => [...document.querySelectorAll('.dg-bub')].map((b) => b.textContent.slice(0, 70)).join(' | ')); if (t && !bubLog.has(t)) { bubLog.add(t); console.log('  bubble:', t); } };
    for (let i = 0; i < 40; i++) { await read(() => { const p = window.__engine().player; if (p.x < 15480) { p.x += 6; p.facing = 1; } }); await step(34); await watchBubs(); }
    for (let i = 0; i < 30; i++) { await step(100); await watchBubs(); }
    console.log('  guides:', JSON.stringify(await read(() => window.__g)));
    await cardShot('08-collar-card', "He's wearing one");
    await clear();
    await walk(16890, F, 6);
    await step(300);
    await cardShot('08-collar-pokey-card', 'Meeca said be kind');
    await clear();
    await step(800);
    await shot('08-walked-across');

    // ---- beat 9: the friends' chimney (every want calmed by now; 3-77's moves, +8850 along)
    await calm(['bat', 'mum', 'sal', 'sal2', 'cub']);
    await stand(18210, F);
    await step(400);
    await shot('09-chimney-from-below');
    await stand(18230, F);
    await step(400);
    await stand(18320, F);
    await step(500);
    await cardShot('09-first-friend-card', 'They came back');
    await clear();
    await shot('09-pangolins-roll-in');
    await step(700);
    await shot('09-step-curled');
    await stand(18429, 1016);
    await step(250);
    await shot('09-bats-bring-root');
    await step(900);
    await shot('09-root-hung');
    await read(() => { const e = window.__engine(); const r = e.ropes.find((q) => q.look === 'root' && q.x0 === 18570); const p = e.player; p.x = 18790; p.y = r.y + 86; p.vx = 0; p.vy = 0; p.grounded = false; p.hanging = true; p.facing = 1; e.ropeId = r.id; });
    await step(400);
    await shot('09-mid-climb-hanging-root');
    await stand(19080, 820);
    await step(600);
    await shot('09-salamander-lights');
    await step(1200);
    await shot('09-ledge-lit');
    await stand(19300, 725);
    await step(500);
    await shot('09-on-lit-ledge');

    // ---- beat 10: against the flow
    await stand(19750, 590);
    await step(300);
    await stand(19860, 590);
    await settle(600);
    // (he walks on toward the dark; they meet him on the way out, each looking at him once)
    const met = () => read(() => { const e = window.__engine(); const pa = e.pieces.find((q) => q.kind === 'parade'); const run = pa.runs[pa.runs.length - 1]; return run.runners.filter((q) => (q.phase === 'run' || q.phase === 'look') && Math.abs(q.x - e.player.x) < 360).length; });
    for (let i = 0; i < 300; i++) { await read(() => { const p = window.__engine().player; p.x += 6; p.facing = 1; }); await step(34); if ((await met()) >= 2) break; }
    await shot('10-friends-run-out');
    await step(900);
    await shot('10-friends-look-back');
    await step(1800);
    await shot('10-friends-more');
    await walk(21630, 590);
    await step(400);
    await cardShot('10-out-card', "They're all running from");
    await clear();
    await walk(22980, 590);
    await step(400);
    await cardShot('10-out-pokey-card', 'Then somebody should go');
    await clear();
    await stand(23000, 590);
    await step(1500);
    await shot('10-hall-mouth-eyes');
    await stand(23300, 590);
    await step(800);
    await shot('10-walks-in');
    await walk(23460, 590, 6);
    await step(3000);
    await shot('11-end-card', true);
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
