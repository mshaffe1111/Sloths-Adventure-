// A scripted run to the exit on the BUILT page (a development-mode build of the same commit, for its __engine hook), fresh load of
// '?layout=<i-1>#autostart=1&level=3-1': the page's own engine plays the finish probe's tape (tape.mts) frame by frame, its thumbs only,
// from the spot and clock the tape started at; every frame is one engine update at 1/30 s. Stills (DPR 2) at the sky lip and at each climb
// down under it, held still for the shot, and at the exit. Pokey is kept from harm as realPlay keeps him (the tape is the same run).
//   node runTape.mjs <dist> <tape.json> <up|side> <outPrefix> <buildHash>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const [distArg, tapeFile, orient, outPrefix, hash] = process.argv.slice(2);
const T = JSON.parse(fs.readFileSync(tapeFile, 'utf8'));
const dist = path.resolve(distArg), PREFIX = '/Sloths-Adventure-/';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.webm': 'audio/webm', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  let u = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (u.startsWith(PREFIX)) u = '/' + u.slice(PREFIX.length); if (u === '/') u = '/index.html';
  const p = path.join(dist, u); if (!p.startsWith(dist) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();
const vp = orient === 'up' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* */ } }, T.setting);
const page = await ctx.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
const url = `http://127.0.0.1:${server.address().port}${PREFIX}index.html?layout=${T.index - 1}#autostart=1&level=3-1`;
await page.goto(url, { timeout: 120000 });
const eng = `(typeof window.__engine === 'function' ? window.__engine() : window.__engine)`;
let ready = null;
for (let t = Date.now(); Date.now() - t < 120000; ) {
  ready = await page.evaluate(`(() => { const e = ${eng}; return e && e.currentStage && e.currentStage.config.id === '3-1' && e.player && e.player.grounded && e.gameTime > 1 ? { seed: e.currentStage.gen2 && e.currentStage.gen2.seed, easy: !!e.easy } : null; })()`);
  if (ready) break;
  // (the World 3 card and the stage's opening, as a player clears them: box ai's hashroute.mjs)
  const sk = page.getByRole('button', { name: /^skip/i }).first();
  if (await sk.isVisible().catch(() => false)) await sk.click().catch(() => {});
  await sleep(400);
}
const tag = `seed ${T.seed} (roll ${T.roll}) ${T.setting} ${orient}`;
if (!ready || ready.seed !== T.roll || ready.easy !== (T.setting === 'easy')) { console.log(`${tag}: NOT STARTED ON THE TAPE'S ROLL ${JSON.stringify(ready)} errors ${JSON.stringify(errs)}`); await browser.close(); server.close(); process.exit(1); }
// (the sky lip: stills there and at each climb down under it)
const lipY = await page.evaluate(`(() => { const e = ${eng}; const z = (e.currentStage.zones || []).find((q) => q.kind === 'dark' && q.sky); return z ? z.sky.lip.y : null; })()`);
const stops = T.marks.map((m, i) => ({ ...m, i })).filter((m) => lipY !== null && m.y >= lipY - 2 && (m.move.startsWith('CLIMB DOWN') || Math.abs(m.y - lipY) < 3));
const firstLip = stops.findIndex((m) => Math.abs(m.y - lipY) < 3);
const shots = stops.filter((m, k) => m.move.startsWith('CLIMB DOWN') || k === firstLip);
// (UNSAFE=1: Pokey is NOT kept from harm, as in real play; a lesson waits for a safe moment, and a hurt Pokey is never one, engine.ts
// safeToStop, so with the harness's protection on no lesson can fire)
await page.evaluate(({ tape, start, stopAt, unsafe, idleOn }) => {
  const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine;
  const S = { left: false, right: false, up: false, down: false, jumpPressed: false, jumpHeld: false, punchPressed: false, kickPressed: false, kickDir: 0, megaPunchPressed: false, layerSwitchPressed: false, touchJoystickAngle: null, touchJoystickMagnitude: 0, hold: false, circle: 0, touchHold: false, carveTry: 0 };
  const inp = {
    state: S, source: 'keys', airJumpReady: false, kickNear: true, onVine: false, megaReady: true, onFocusLost: null, jumpBuffer: 0, punchBuffer: 0, kickBuffer: 0, moves: 0,
    last: { dir: 0, down: false, up: false, hold: false, touchHold: false },
    dropPresses() { S.jumpPressed = false; S.punchPressed = false; S.kickPressed = false; S.megaPunchPressed = false; this.jumpBuffer = 0; this.punchBuffer = 0; this.kickBuffer = 0; },
    update(dt) {
      if (this.jumpBuffer > 0) { this.jumpBuffer -= dt; if (this.jumpBuffer <= 0) S.jumpPressed = false; } else S.jumpPressed = false;
      S.punchPressed = false; S.kickPressed = false; S.megaPunchPressed = false; S.layerSwitchPressed = false;
    },
    triggerHaptic() {},
    clearAll() { Object.assign(S, { left: false, right: false, up: false, down: false, jumpPressed: false, jumpHeld: false, punchPressed: false }); this.jumpBuffer = 0; },
  };
  e.input = inp;
  // (every lesson the engine fires, in order: Dot's climb-down lesson is proved by its own callback, then her bubble's still)
  window.__lessons = [];
  window.__idleOnLesson = !!idleOn;
  const onL = e.callbacks.onLesson;
  e.callbacks.onLesson = (id) => {
    window.__lessons.push({ id, t: Math.round(e.gameTime), y: Math.round(e.player.y) });
    // (IDLE: he stops the very frame the climb-down lesson fires, as a stuck player stands there)
    if (id === 'climbdown' && window.__idleOnLesson) window.__tape.idle = 450;
    onL?.(id);
  };
  Object.assign(e.player, { x: start.x, y: start.y, vx: 0, vy: 0, grounded: true });
  e.gameTime = start.t;
  e.inputGrace = 0;
  const U = e.update.bind(e);
  window.__tape = { k: 0, hold: false, stops: new Set(stopAt), exitAt: -1 };
  e.update = function (dt) {
    const tp = window.__tape;
    if (tp.hold) return;
    // (IDLE: a player who stops: no thumbs, the tape not advanced, the engine running on)
    if (tp.idle > 0) { tp.idle--; S.left = S.right = S.down = S.up = S.jumpHeld = false; U(1 / 30); return; }
    if (tp.stops.has(tp.k)) { tp.stops.delete(tp.k); tp.hold = true; return; }
    const c = tp.k < tape.length ? tape[tp.k] : '';
    tp.k++;
    const L = c.includes('L'), R = c.includes('R'), D = c.includes('D'), J = c.includes('J') || c.includes('P');
    const dir = L && !R ? -1 : R && !L ? 1 : 0;
    if (c.includes('P') || dir !== inp.last.dir || D !== inp.last.down || c.includes('U') !== inp.last.up) inp.moves++;
    inp.last = { dir, down: D, up: c.includes('U'), hold: false, touchHold: false };
    S.left = dir < 0; S.right = dir > 0; S.down = D; S.up = c.includes('U') || J; S.jumpHeld = J;
    if (c.includes('P')) { S.jumpPressed = true; inp.jumpBuffer = 0.16; }
    if (!unsafe) this.player.invincibleTimer = Math.max(this.player.invincibleTimer, 1e9);
    U(1 / 30);
    if (this.exitTotemReached && tp.exitAt < 0) tp.exitAt = tp.k;
  };
}, { tape: T.tape, start: T.start, stopAt: shots.map((m) => m.frame), unsafe: !!process.env.UNSAFE, idleOn: !!process.env.IDLE });
const lines = [];
const out = (name) => `${outPrefix}-${name}@${hash}.jpg`;
let shot = 0;
for (let t = Date.now(); Date.now() - t < 1500000; ) {
  const st = await page.evaluate(`(() => { const e = ${eng}; const tp = window.__tape; return { k: tp.k, hold: tp.hold, exitAt: tp.exitAt, x: Math.round(e.player.x), y: Math.round(e.player.y), said: (document.body.innerText || '').includes('Slide your thumb down to climb down') }; })()`);
  // (Dot's cards that wait for a tap, as a player taps them; never 'Skip tips', which would turn her lessons off)
  const tap = page.getByText(/Tap here when you/i).first();
  if (await tap.isVisible().catch(() => false)) await tap.click().catch(() => {});
  const cd = await page.evaluate(() => window.__lessons.some((l) => l.id === 'climbdown'));
  if (cd && process.env.IDLE && !lines.some((l) => l.startsWith('dot-'))) {
    // (he stops where the lesson fired, as a stuck player does: Dot's queue plays out; her bubble's words read each second, for 15 s)
    let said = null, waited = 0;
    const seen = [];
    for (; waited < 16 && !said; waited++) {
      await sleep(1000);
      const txt = await page.evaluate(() => (document.body.innerText || '').replace(/\s+/g, ' '));
      const bubble = /Dot (.{0,90})/.exec(txt)?.[1] ?? '';
      if (bubble && !seen.includes(bubble)) seen.push(bubble);
      said = ['Slide your thumb down to climb down.', 'Hold Pad down to climb down it.', 'Hold S to climb down the trunk.'].find((w) => txt.includes(w)) ?? null;
    }
    await page.screenshot({ path: out('dot-climbdown-idle'), type: 'jpeg', quality: 70 });
    const p = await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine; return [Math.round(e.player.x), Math.round(e.player.y)]; });
    lines.push(`dot-climbdown fired; stopped at ${p}; her bubble ${said ? `says ${JSON.stringify(said)} after ${waited} s` : 'did NOT say it in 16 s'}; bubbles seen: ${JSON.stringify(seen)}`);
    break;
  }
  if (cd && !lines.some((l) => l.startsWith('dot-'))) {
    await page.evaluate(() => { window.__tape.hold = true; });
    await sleep(1800);
    const txt = await page.evaluate(() => (document.body.innerText || '').replace(/\s+/g, ' '));
    const said = ['Slide your thumb down to climb down.', 'Hold Pad down to climb down it.', 'Hold S to climb down the trunk.'].find((w) => txt.includes(w));
    await page.screenshot({ path: out('dot-climbdown'), type: 'jpeg', quality: 70 });
    lines.push(`dot-climbdown fired; her bubble says: ${said ? JSON.stringify(said) : 'NOT FOUND in the page text'}`);
    await page.evaluate(() => { window.__tape.hold = false; });
    continue;
  }
  if (st.hold) {
    await sleep(700);
    const m = shots[shot++];
    const name = `${m.move.startsWith('CLIMB DOWN') ? 'down' : 'lip'}${shot}-y${m.y}`;
    await page.screenshot({ path: out(name), type: 'jpeg', quality: 70 });
    lines.push(`${name}: ${m.move} at ${m.x},${m.y}`);
    await page.evaluate(() => { window.__tape.hold = false; });
    continue;
  }
  if (st.exitAt >= 0) { await sleep(900); await page.screenshot({ path: out('exit'), type: 'jpeg', quality: 70 }); lines.push(`EXIT REACHED at tape frame ${st.exitAt} of ${T.tape.length}`); break; }
  if (st.k > T.tape.length + 90) { await page.screenshot({ path: out('END-no-exit'), type: 'jpeg', quality: 70 }); lines.push(`NO EXIT: tape ended, Pokey at ${st.x},${st.y}`); break; }
  await sleep(120);
}
const fired = await page.evaluate(() => window.__lessons.map((l) => `${l.id}@y${l.y}`).join(' '));
console.log(`${tag}: ${lines.join('; ')}; lessons fired: ${fired || 'none'}; lip y ${lipY}; page errors ${errs.length}${errs.length ? ' ' + errs[0] : ''}`);
await browser.close(); server.close();
process.exit(lines.some((l) => l.startsWith('EXIT REACHED')) ? 0 : 1);
