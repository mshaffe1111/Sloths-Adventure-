/**
 * THE NEIGHBOURS AND THE HERD in the real page (ENG-W6HERD), a still at each named moment, upright and sideways; the herd is played by a plain
 * pilot that hops when he has stood half a second. `CLIP=1`: a frame a step, for a clip.
 *   node tools/inspect/herdShoot.mjs <out dir> [normal|easy]      ONLY=upright|sideways  DPR=1|2  PORT=n  TOY=6-75|6-76  WHAT=yawn,heron
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const [out, setting = 'normal'] = process.argv.slice(2);
const port = Number(process.env.PORT || 5231), dpr = Number(process.env.DPR || 1), only = process.env.WHAT?.split(','), clip = !!process.env.CLIP;
fs.mkdirSync(out, { recursive: true });
/** each scene: the toy, where he is set down (a neighbour's index in the toy's rows, `dx` off its middle, or the herd's first bank), what he does, and the shots (s after) */
const SCENES = [
  { toy: '6-75', name: 'first', at: { row: 0, dx: -230 }, s: 1.4, shots: [1.2] },
  { toy: '6-75', name: 'yawn', at: { row: 0, dx: -10 }, s: 5.4, shots: [2.9, 3.6, 4.4] },
  { toy: '6-75', name: 'turtle', at: { row: 1, dx: 0 }, s: 4.6, shots: [1.2, 2.9, 3.6, 4.4] },
  { toy: '6-75', name: 'heron', at: { row: 5, dx: 0 }, s: 3, shots: [0.4, 1.1, 2.6] },
  { toy: '6-75', name: 'caiman-near', at: { row: 6, dx: -260 }, s: 3, shots: [0.6, 1.8, 2.8] },
  { toy: '6-75', name: 'caiman-on', at: { row: 8, dx: -20 }, s: 3.2, shots: [0.8, 2.9] },
  { toy: '6-75', name: 'caiman-spat', at: { row: 8, dx: -20 }, s: 5, shots: [4, 4.2], hopAt: 3.4 },
  { toy: '6-75', name: 'gray', at: { row: 9, dx: -10 }, s: 3.8, shots: [0.8, 2.9, 3.6] },
  { toy: '6-75', name: 'gray-manatee', at: { row: 11, dx: 0 }, s: 5.4, shots: [1.2, 4.2] },
  { toy: '6-75', name: 'three-turtle', at: { row: 1, dx: 0 }, s: 4.6, shots: [1.4, 2.9, 3.35] },
  { toy: '6-76', name: 'three-manatee', at: { herd: 1, back: 0 }, s: 6, shots: [1.6, 3.9, 4.35] },
  { toy: '6-76', name: 'lift', at: { row: 0, dx: 10, under: true }, s: 5.5, shots: [0.6, 1.1, 1.5, 2.2] },
  { toy: '6-76', name: 'ride', at: { row: 0, dx: 0 }, s: 3, shots: [2.4] },
  { toy: '6-76', name: 'near', at: { herd: 1, dx: -470 }, s: 5, walk: true, shots: [0.6, 1.35, 1.7, 2.2, 4.4] },
  { toy: '6-76', name: 'tired', at: { herd: 1, back: 0 }, s: 4, shots: [0.5, 1.2, 2, 2.6] },
  { toy: '6-76', name: 'herd', at: { herd: 1 }, s: 36, pilot: true, shots: ['bank', 'first', 'second', 'third', 'hang', 'pass', 'wait', 'dropped', 'calf', 'last', 'in', 'breath', 'over', 'yawns', 'late'] },
];
const up = async () => { try { return (await fetch(`http://127.0.0.1:${port}/`)).ok; } catch { return false; } };
let vite = null;
if (!(await up())) {
  vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: 'ignore', detached: true });
  for (let i = 0; i < 120 && !(await up()); i++) await new Promise((r) => setTimeout(r, 500));
}
const browser = await chromium.launch();
let bad = 0;
await Promise.all([{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((o) => !process.env.ONLY || o.id === process.env.ONLY).flatMap((o) => ['6-75', '6-76'].filter((t) => (!process.env.TOY || t === process.env.TOY) && SCENES.some((q) => q.toy === t && (!only || only.includes(q.name)))).map((toy) => ({ o, toy }))).map(async ({ o, toy }) => {
  const scenes = SCENES.filter((s) => s.toy === toy && (!only || only.includes(s.name)));
  if (!scenes.length) return;
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { bad++; console.log('pageerror', e.message.slice(0, 300)); });
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 300000 });
  await page.waitForTimeout(1500);
  let ok = false;
  for (let i = 0; i < 20 && !ok; i++) {
    await page.evaluate((s) => window.__play?.(s, 1), toy).catch(() => {});
    ok = await page.waitForFunction((s) => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === s, toy, { timeout: 5000 }).then(() => true, () => false);
  }
  if (!ok) { console.log(toy, o.id, 'NOT BUILT'); bad++; return; }
  const skip = page.getByText('Skip tips');
  if (await skip.count().catch(() => 0)) await skip.first().click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const e = window.__engine(); e.isPaused = true; e.lives = 9;
    window.__set = (at) => {
      const w = e.pieces.find((q) => q.kind === 'neighbours'), p = e.player, h = at.herd !== undefined ? w.herds[at.herd] : null;
      w.respawn(e.pieceHost);
      p.x = h ? h.h.row.x + (at.dx ?? -90) : w.rows[at.row].row.x + at.dx; p.y = h ? 768 : w.rows[at.row].plat.y - 4;
      if (!h && at.dx < -150) p.y = 700;
      if (h && at.back !== undefined) { const b = h.lines[0].b[at.back]; p.x = b.x; p.y = b.y - b.up - 4; }
      if (at.under) { const b = w.rows[at.row].b; b.phase = 'under'; b.t = -0.4; b.up = -74; p.y = b.y + 40; w.rows[at.row].plat.broken = true; }
      p.vx = p.vy = 0; p.grounded = false; p.swim = undefined; p.hanging = false; e.camera.x = Math.max(0, p.x - 200); window.__t = 0; window.__w = 0; window.__seen = {};
    };
    window.__run = async (n, sc) => {
      const i = e.input, p = e.player, w = e.pieces.find((q) => q.kind === 'neighbours');
      e.isPaused = true;
      for (let f = 0; f < n; f++) {
        let pad = {};
        if (sc.hopAt && window.__t > sc.hopAt && window.__t < sc.hopAt + 0.06) pad = { flick: true, right: true };
        else if (sc.hopAt && window.__t > sc.hopAt && !p.grounded) pad = { right: p.x < w.rows[sc.at.row].head.x + 34 };
        if (sc.walk) pad = { right: p.x < w.herds[sc.at.herd].h.row.x - 110 };
        if (sc.pilot) {
          const h = w.herds[sc.at.herd], q = h.now(), l = h.lines[h.line].b;
          if (h.over) pad = p.x > h.h.plan.x1 + 120 ? { left: true } : {};
          else if (h.air >= 0 && !p.grounded) pad = { hold: true, right: p.y < h.h.y - 215 && p.x < h.h.plan.x1 + 40, left: p.x > h.h.plan.x1 + 90 };
          else if (p.hanging) pad = h.passing && l[0].phase === 'up' && Math.abs(l[0].x - p.x) < 40 && Math.abs(l[0].v) < 12 && (window.__w += 1 / 30) > 1 ? { down: true } : {};
          else if (p.grounded) {
            if (window.__air) window.__w = 0;
            window.__w += 1 / 30;
            const here = q.here, lip = here ? here.x + here.w / 2 : h.h.row.x, last = h.started && h.cur === l.length - 1;
            if (last && h.line === 0) { pad = p.x > h.h.plan.arches[0].x0 + 30 && window.__w > 0.6 ? { flick: true } : {}; if (pad.flick) window.__w = 0; }
            else if (last && h.h.row.breath) pad = {};
            // (a tired one ahead or under him: he does not dawdle)
            else if (window.__w > (!h.started ? 1.6 : h.tiring && (h.tiring === q.next || h.tiring === q.here) ? 0.35 : 1) && !(last && h.s < h.by - 4)) { pad = p.x > lip - 26 ? { flick: true, right: true } : { right: true }; if (pad.flick) window.__w = 0; }
          } else { const tx = q.next ? q.next.x : h.h.plan.x1 + 70; pad = { right: p.x < tx - 12 }; }
        }
        window.__air = !p.grounded;
        i.triggerTouchMove(pad.right ? 'right' : pad.left ? 'left' : 'none');
        i.triggerTouchDuck(!!pad.down);
        if (pad.hold) { if (!i.state.jump) i.triggerTouchUp(0); window.__up = 3; } else if (pad.flick) { i.triggerTouchUp(0); window.__up = 3; } else if (window.__up > 0 && --window.__up === 0) i.releaseTouchUp();
        e.update(1 / 30);
        window.__t += 1 / 30;
        // (Dot's cards count at most 0.1 s of play for each frame drawn: a frame every second step, as ENG-W6MUD found)
        if (f % 2) { e.render(); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }
      }
      e.render();
      const h = w.herds[1] ?? null, l = h?.lines[h.line].b;
      const now = !h ? null : h.over ? (h.overT < 1 ? 'over' : h.bye.filter((b) => b.yawn >= 0 && b.yawn < 2).length >= 2 ? 'yawns' : h.bye[h.bye.length - 1].yawn > 0.6 && h.bye[h.bye.length - 1].yawn < 1.5 ? 'late' : null) : h.passing ? (l[0].v < 12 && l[0].phase === 'up' ? 'wait' : l.slice(1).some((b) => Math.abs(b.x - p.x) < 40) ? 'pass' : 'hang') : !h.started ? 'bank' : h.air > 2.9 && !p.grounded ? 'breath' : !p.grounded ? null : h.line === 0 ? ['first', 'second', 'third', 'fourth'][h.cur] : (h.air >= 1.7 ? 'in' : ['dropped', 'calf', 'last'][h.cur]);
      return { t: +window.__t.toFixed(2), now, com: h?.coming, birds: h?.birds, mom: e.moments.join(' '), x: Math.round(p.x), y: Math.round(p.y), vy: Math.round(p.vy), g: p.grounded, hang: !!p.hanging, line: h?.line, cur: h?.cur, by: h ? Math.round(h.by - h.s) : 0, air: h?.air, l0: l?.map((b) => `${Math.round(b.x)}${b.phase[0]}`).join(' ') };
    };
  });
  for (const sc of scenes) {
    await page.evaluate((at) => window.__set(at), sc.at);
    const want = [...sc.shots]; let k = 0;
    for (let f = 0; f < sc.s * 30 && (want.length || clip); f += 2) {
      const r = await page.evaluate(([n, s]) => window.__run(n, s), [2, sc]);
      const name = clip ? 'c' : typeof want[0] === 'number' ? (r.t >= want[0] ? String(want.shift()) : null) : want.includes(r.now) ? (want.splice(want.indexOf(r.now), 1), r.now) : null;
      // (a moment by name: a little into it)
      if (process.env.TRACE && r.t > (+process.env.FROM || 0) && f % (+process.env.EVERY || 20) === 0) console.log(JSON.stringify(r));
      if (name && !clip && typeof sc.shots[0] === 'string') await page.evaluate(([n, s]) => window.__run(n, s), [name === 'pass' || name === 'over' ? 0 : 6, sc]);
      // (the guide keeps real time: a moment for its card to come up)
      if (name === 'in' && !clip) await page.waitForTimeout(700);
      if (name) await page.screenshot({ path: path.join(out, clip ? `${o.id}-${sc.name}-${String(k++).padStart(4, '0')}.jpg` : `${o.id}-${sc.name}-${String(k++).padStart(2, '0')}-${name}.png`), ...(clip ? { type: 'jpeg', quality: 80 } : {}) });
    }
    if (want.length && !clip) console.log(o.id, sc.name, 'not seen:', want.join(', '));
  }
  await ctx.close();
}));
await browser.close();
if (vite) try { process.kill(-vite.pid, 'SIGTERM'); } catch { /* gone */ }
console.log(`EXIT ${bad ? 1 : 0}`);
process.exit(bad ? 1 : 0);
