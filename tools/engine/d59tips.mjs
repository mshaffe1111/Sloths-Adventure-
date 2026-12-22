/**
 * What Dot's card says in 5-9, room by room, on the real page (DIRECT-59): a tape (d59tape.ts) is played on the dev page and every line the game
 * sends Dot and every change of the card is written down with the room he is in and where he stands.
 *   node tools/engine/d59tips.mjs <tape.json> <save.json|new> <out dir> <up|side> [port]
 * save.json: the localStorage a player brings along ({key: text}); `new`: nothing but the setting.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const [tapeFile, saveFile, out, orient = 'up', portArg] = process.argv.slice(2);
const port = Number(portArg || 5611), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tape = JSON.parse(fs.readFileSync(tapeFile, 'utf8'));
const save = { sloth_difficulty: tape.setting, sloth_story_w5: '1', ...(saveFile === 'new' ? {} : JSON.parse(fs.readFileSync(saveFile, 'utf8'))) };
fs.mkdirSync(out, { recursive: true });
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
try {
  // (vite's first load of the page builds its parts and may load it again: once without the tape)
  const warm = await browser.newPage();
  await warm.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 180000 }).catch(() => {});
  for (let t0 = Date.now(); Date.now() - t0 < 240000 && !(await warm.evaluate(() => typeof window.__play === 'function').catch(() => false)); ) await sleep(1000);
  await sleep(4000);
  await warm.close();
  const ctx = await browser.newContext({ viewport: orient === 'up' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((kv) => { try { for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v); } catch { /* */ } }, save);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { bad++; console.log('page error', e.message.slice(0, 200)); });
  const T0 = Date.UTC(2026, 11, 22, 12);
  await page.clock.install({ time: T0 });
  await page.clock.pauseAt(T0 + 1000);
  await page.goto(`http://127.0.0.1:${port}/?autostart=1&level=${tape.stage}&layout=0&lessons=off`, { timeout: 180000 });
  let s = null;
  for (let i = 0; i < 900; i++) {
    await page.clock.runFor(200);
    await sleep(100);
    s = await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return e?.player && e.currentStage ? { id: e.currentStage.config.id, run: !!e.isRunning, pause: !!e.isPaused, g: !!e.player.grounded, t: e.gameTime, grace: e.inputGrace } : null; }).catch(() => null);
    if (s?.run && !s.pause && s.g && s.t > 0.6 && s.grace <= 0) break;
  }
  if (!s || s.id !== tape.stage || s.t >= tape.startT) throw new Error(`not ready in time: ${JSON.stringify(s)}`);
  await page.evaluate(({ tape, startT }) => {
    const e = window.__engine(), inp = e.input, upd = e.update.bind(e);
    const G = (window.__tips = { f: 0, on: false, done: false, cards: [], bub: '', last: { dir: 0, climb: 0, jump: false } });
    const said = e.callbacks.onGuide;
    e.callbacks.onGuide = function (text, _s, passed) {
      if (text) G.cards.push({ f: G.f, s: +(G.f / 30).toFixed(1), room: G.room ?? '-', x: Math.round(e.player.x), y: Math.round(e.player.y), sent: `${passed ? 'gone by: ' : ''}${text}` });
      return said?.apply(this, arguments);
    };
    e.update = (dt) => {
      if (G.done || (!G.on && e.gameTime < startT - 1e-6)) return upd(dt);
      G.on = true;
      const c = tape[G.f] ?? '', h = (k) => c.includes(k), L = G.last;
      const dir = h('L') && !h('R') ? -1 : h('R') && !h('L') ? 1 : 0, climb = h('D') ? 1 : h('U') && !h('J') && !h('P') ? -1 : 0;
      if (dir !== L.dir) inp.triggerTouchMove(dir > 0 ? 'right' : dir < 0 ? 'left' : 'none');
      if (climb !== L.climb) inp.triggerTouchClimb(climb);
      if (h('P')) inp.triggerTouchUp(0);
      else if (L.jump && !h('J')) inp.releaseTouchUp();
      G.last = { dir, climb, jump: h('J') || h('P') };
      upd(dt);
      G.f++;
      const bub = [...document.querySelectorAll('.dg-bub')].map((b) => b.textContent.trim()).join(' | ');
      const r = e.w5?.rooms, room = r && r.at >= 0 ? (r.row.rooms[r.at].id ?? String(r.at + 1)) : '-';
      if (bub !== G.bub || room !== G.room) { G.bub = bub; G.room = room; G.cards.push({ f: G.f, s: +(G.f / 30).toFixed(1), room, x: Math.round(e.player.x), y: Math.round(e.player.y), text: bub }); }
      if (e.exitTotemReached) G.done = true;
    };
  }, { tape: tape.tape, startT: tape.startT });
  let shown = '';
  for (let still = 0; still < 60; ) {
    await page.clock.runFor(200);
    const g = await page.evaluate(() => { const G = window.__tips, c = G.cards.findLast((q) => q.sent === undefined); return { f: G.f, done: G.done, text: c?.text ?? '', room: c?.room ?? '-' }; });
    if (g.text && g.text !== shown) await page.screenshot({ path: path.join(out, `card-f${String(g.f).padStart(5, '0')}-${g.room}.jpg`), type: 'jpeg', quality: 70 });
    shown = g.text;
    if (g.done || g.f > tape.frames + 60) break;
    still = g.f === (globalThis.was ?? -1) ? still + 1 : 0;
    globalThis.was = g.f;
  }
  const G = await page.evaluate(() => ({ cards: window.__tips.cards, done: window.__tips.done, f: window.__tips.f, seen: localStorage.getItem('sloth_dot_seen'), moves: localStorage.getItem('sloth_dot_moves'), heard: Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith('sloth_tips_')).map((k) => [k, localStorage.getItem(k)])) }));
  if (!G.done) bad++;
  console.log(`${tape.stage} ${tape.setting} ${orient}, save ${path.basename(saveFile)}: ${G.done ? 'reached the shrine' : `DID NOT reach the shrine (frame ${G.f} of ${tape.frames})`}`);
  for (const c of G.cards) console.log(`  ${String(c.s).padStart(6)} s  ${String(c.room).padEnd(9)} x ${c.x} y ${c.y}  ${c.sent !== undefined ? `     the game sends: ${c.sent}` : c.text ? `"${c.text}"` : '(no card)'}`);
  fs.writeFileSync(path.join(out, 'cards.json'), JSON.stringify(G, null, 1));
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
process.exit(bad ? 1 : 0);
