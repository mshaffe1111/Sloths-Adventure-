// THE LEAD'S PLAY on the real page (vite dev): the first-timer bot (tools/inspect/firsttimer.ts FirstTimerRun, the castBots tiers),
// its own decisions made frame by frame against the PAGE's engine: the page's own loop, start grace, Dot's cards, lives, put-backs and
// respawns, the real game's camera and lessons. Nothing is set down for him: a rescue (the bot's "put past") is counted as a FAIL.
// Dot's cards that wait are tapped after 2 s on screen, as a reader would. Stills every 15 s, the end, a log.
//   node pagebot.mjs <stage> <bot kid|adult|child|middle|expert> <normal|easy> <upright|sideways> <outdir> <port> [layout=1] [seed=1]
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [stage, bot, setting, orient = 'upright', out, port = '5199', layout = '1', seed = '1'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const vp = orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(([d, stage, bot, setting, seed]) => {
  try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_story_w3', '1'); } catch {}
  // (ENG-DQ: the first-timer bot reads process.env.FT_BROKEN unguarded on one path (firsttimer.ts:7350): an empty env for the page, the
  //  bot's tool only; the game reads process only behind typeof, petalPass.ts's debug flag)
  if (typeof globalThis.process === 'undefined') globalThis.process = { env: {} };
  const PB = (window.__PB = { hooked: false, started: false, done: '', frames: 0, lives: [], hits: [], rescues: 0, err: '', respawns: 0, last: null });
  (async () => {
    for (let k = 0; k < 600 && !PB.hooked; k++) {
      try {
        const em = await import('/src/game/engine.ts');
        const U = em.GameEngine.prototype.update;
        let inBot = false, run = null, sim = null, pending = false, lastXY = null, pendT = 0;
        const DT = 1 / 30;
        const start = async (P) => {
          const ft = await import('/tools/inspect/firsttimer.ts');
          const rpm = await import('/src/game/realPlay.ts');
          const W = { kid: ft.FT_KID, adult: ft.FT_ADULT, child: setting === 'easy' ? ft.FT_CHILD_EASY : ft.FT_CHILD, middle: setting === 'easy' ? ft.FT_MIDDLE_EASY : ft.FT_MIDDLE, expert: ft.FT_EXPERT }[bot];
          const who = bot === 'kid' || bot === 'adult' ? { ...W, setting } : W;
          if (!globalThis.__headlessCtx) { const cv = document.createElement('canvas'); cv.width = 800; cv.height = 450; globalThis.__headlessCtx = cv.getContext('2d'); }
          const r = new ft.FirstTimerRun(stage, +seed, who, { realInput: true });
          const s = Object.create(rpm.RealPlay.prototype);
          Object.assign(s, { e: P, input: P.input, stage: P.currentStage, said: [], passed: [], safe: false, died: false, placed: false, real: { inp: P.input, holdMs: undefined, last: { dir: 0, climb: 0, jump: false } } });
          P.input.last ??= { dir: 0, down: false, up: false, hold: false, touchHold: false };
          P.input.moves ??= 0;
          r.sim = s; r.e = P;
          PB.plats = [r.sim.platforms.length, P.platforms.length];
          const proto = em.GameEngine.prototype;
          P.damagePlayer = function (amount, fromX, hold) {
            const hp = P.player.hp; let cause = '?';
            try { cause = r.causeNow().cause; } catch {}
            proto.damagePlayer.call(P, amount, fromX, hold);
            if (P.player.hp < hp) PB.hits.push({ t: +P.gameTime.toFixed(1), x: Math.round(P.player.x), cause });
          };
          P.loseLife = function (reason) {
            PB.lives.push({ t: +P.gameTime.toFixed(1), x: Math.round(P.player.x), y: Math.round(P.player.y), reason });
            proto.loseLife.call(P, reason);
            pending = true; pendT = P.gameTime;
          };
          const cb = P.callbacks, og = cb.onGuide, ol = cb.onLesson, op = cb.onProgressUpdate;
          cb.onGuide = (...a) => { const v = og?.(...a); try { r.dot.engine(a[0], a[1], a[2], a[3]); } catch {} return v; };
          cb.onLesson = (...a) => { const v = ol?.(...a); try { r.dot.lesson(a[0], !!(P.player.climbing || P.player.isVineSwinging || P.player.hanging)); } catch {} return v; };
          cb.onProgressUpdate = (...a) => { const v = op?.(...a); r.goal = { got: a[0], need: a[1] }; return v; };
          const resc = r.rescue.bind(r);
          r.rescue = () => { PB.rescues++; (PB.rescueWhy ??= []).push({ t: +P.gameTime.toFixed(1), x: Math.round(P.player.x), y: Math.round(P.player.y), stuck: JSON.stringify(r.stuck?.[r.stuck.length - 1] ?? null).slice(0, 300), lives: PB.lives.length }); return resc(); };
          run = r; sim = s; PB.started = true; PB.t0 = P.gameTime;
        };
        const step = (P) => {
          const r = run;
          // (after a life is lost, the page's own respawn plays out; the bot hears he was set back once Pokey has moved by the respawn)
          if (pending) {
            const p = P.player;
            if ((lastXY && Math.abs(p.x - lastXY.x) + Math.abs(p.y - lastXY.y) > 120) || P.gameTime - pendT > 6) { pending = false; PB.respawns++; r.respawned(); }
          }
          r.pressWant = undefined;
          const pad = r.pad();
          sim.frame(pad);
          r.watchRims();
          if (r.hopOpen) {
            const o = r.hopOpen;
            if (P.lives < o.lives) { o.row.landed = 'lost'; r.hopOpen = null; }
            else if (!sim.p.grounded) o.air = true;
            else if (o.air) { o.row.landed = sim.standingOn; r.hopOpen = null; }
          }
          r.frames++;
          P.guideView(r.view);
          r.dot.tick(r.view, r.t, (tp) => r.far(tp));
          r.after();
          lastXY = { x: P.player.x, y: P.player.y };
          PB.frames++;
          if (P.exitTotemReached) PB.done = 'shrine';
          else if (r.sealedT > 3) PB.done = 'sealed door';
          else if (r.end === 'stranded') PB.done = 'stranded';
        };
        em.GameEngine.prototype.update = function (dt) {
          if (inBot || this.currentStage?.config?.id !== stage || PB.done) return U.call(this, inBot ? DT : dt);
          window.__E = this;
          if (!run) {
            if (!PB.starting && (this.inputGrace ?? 0) <= 0 && document.documentElement.dataset.hudCard !== '1') { PB.starting = true; start(this).catch((e) => { PB.err = String(e?.stack ?? e).slice(0, 600); PB.done = 'error'; }); }
            return U.call(this, dt);
          }
          inBot = true;
          try { step(this); } catch (e) { PB.err = String(e?.stack ?? e).slice(0, 600); PB.done = 'error'; } finally { inBot = false; }
        };
        PB.hooked = true;
      } catch (e) { await new Promise((r) => setTimeout(r, 50)); }
    }
  })();
}, [setting, stage, bot, setting, seed]);
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => { errs.push(e.message.slice(0, 200)); console.log('PAGEERROR', e.message.slice(0, 200)); });
const cerrs = [];
page.on('console', (m) => { if (m.type() === 'error') { cerrs.push(m.text().slice(0, 600)); if (cerrs.length < 6) console.log('CONSOLE.ERROR', m.text().slice(0, 600)); } });
await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${stage}&layout=${layout}${process.env.PB_Q ?? ""}`, { timeout: 300000 });
const t0 = Date.now();
let shot = 0, said = [], lastBub = '', bubSince = 0, taps = 0, findSince = 0;
const log = [];
while (Date.now() - t0 < 1500 * 1000) {
  await sleep(500);
  const st = await page.evaluate(() => {
    const e = window.__E, PB = window.__PB;
    // (ENG-DQ: every card start and end straight from Dot's queue, with game time and his x: no 500 ms polling gap)
    const R = window.__dotRun;
    if (R && R.queue && !R.queue.__dq) {
      R.queue.__dq = true; PB.cards ??= [];
      const od = R.queue.drain.bind(R.queue);
      R.queue.drain = () => { const ev = od(); const E = window.__E; for (const v of ev) PB.cards.push({ g: +(E?.gameTime ?? 0).toFixed(2), x: Math.round(E?.player?.x ?? -1), type: v.type, why: v.why, n: v.show.n, key: v.show.line.key, kind: v.show.line.kind, who: v.show.line.who, text: v.show.line.text.slice(0, 60) }); return ev; };
    }
    const bub = [...document.querySelectorAll('.dg-bub')].map((q) => q.textContent.trim()).join(' | ');
    if (!e) return { none: true, hooked: PB?.hooked, bub };
    return { x: Math.round(e.player.x), y: Math.round(e.player.y), g: +(e.gameTime ?? 0).toFixed(1), hp: e.player.hp, livesLeft: e.lives, started: PB.started,
      frames: PB.frames, done: PB.done, err: PB.err, lost: PB.lives.length, hits: PB.hits.length, rescues: PB.rescues, why: PB.rescueWhy, livesAt: PB.lives, plats: PB.plats, bub,
      exitX: e.currentStage?.exitTotemX };
  }).catch((err) => ({ err: String(err).slice(0, 120) }));
  if (st.bub && st.bub !== lastBub) { said.push(`${st.g ?? '?'}s x${st.x ?? '?'}: ${st.bub.slice(0, 140)}`); lastBub = st.bub; }
  if (st.bub && st.bub.includes("I'll wait")) { if (!bubSince) bubSince = Date.now(); else if (Date.now() - bubSince > 2000) { await page.locator('.dg-bub').first().click({ timeout: 1000 }).then(() => taps++).catch(() => {}); bubSince = 0; } } else bubSince = 0;
  // (ENG-DQ: a fresh save opens on the prologue; the player skips it, as a tester does: 1-1's first play)
  { const sk = page.getByRole('button', { name: /skip intro/i });
    if (await sk.count().catch(() => 0)) { said.push(`${st.g ?? '?'}s: SKIP INTRO`); await sk.first().click({ timeout: 1000 }).catch(() => {}); } }
  // a find's card (a keepsake, a note) pauses the stage until it is closed: read 2 s, then Close, as a reader would
  { const close = page.getByRole('button', { name: /^Close$/ });
    if (await close.count().catch(() => 0)) { if (!findSince) findSince = Date.now(); else if (Date.now() - findSince > 2000) { said.push(`${st.g ?? '?'}s x${st.x ?? '?'}: FIND CARD closed`); await close.first().click({ timeout: 1000 }).then(() => taps++).catch(() => {}); findSince = 0; } } else findSince = 0; }
  log.push(st);
  if (Date.now() - t0 > shot * 15000) { await page.screenshot({ path: `${out}/s${String(shot).padStart(2, '0')}.png` }).catch(() => {}); shot++; }
  if (log.length % 4 === 0) fs.writeFileSync(`${out}/live.json`, JSON.stringify(st));
  if (st.done) {
    // (ENG-DQ: after the door, the clear card may wait for the level's closing line: watch for it up to 20 s, then 1 s more)
    const tw = Date.now();
    for (let k = 0; k < 80; k++) {
      const c = await page.evaluate(() => ({ clr: !!document.querySelector('.clr-card') || document.querySelector('.dg-root')?.dataset.off === '1' || !document.querySelector('.dg-root'), g: +(window.__E?.gameTime ?? 0).toFixed(1), bub: [...document.querySelectorAll('.dg-bub')].map((q) => q.textContent.trim()).join(' | ') })).catch(() => ({}));
      if (c.bub && c.bub !== lastBub) { said.push(`${c.g}s x${st.x}: ${c.bub.slice(0, 140)}`); lastBub = c.bub; }
      if (c.clr) { said.push(`${c.g}s x${st.x}: EXIT SCENE (the clear card or the world's scene; Dot's guide off) ${((Date.now() - tw) / 1000).toFixed(1)} s (wall) after the door`); break; }
      await sleep(250);
    }
    await sleep(1000); break;
  }
}
await page.screenshot({ path: `${out}/end.png` }).catch(() => {});
const det = await page.evaluate(() => ({ cards: window.__PB.cards, lives: window.__PB.lives, hits: window.__PB.hits, rescueWhy: window.__PB.rescueWhy, respawns: window.__PB.respawns, t0: window.__PB.t0, text: document.body.innerText.slice(0, 300) })).catch(() => ({}));
const lastSt = log[log.length - 1];
fs.writeFileSync(`${out}/log.json`, JSON.stringify({ log, said, errs, cerrs, det }, null, 1));
console.log(JSON.stringify({ stage, bot, setting, orient, wall: Math.round((Date.now() - t0) / 1000), end: lastSt?.done, g: lastSt?.g, x: lastSt?.x, exitX: lastSt?.exitX, lost: det.lives, hits: det.hits?.length, rescues: lastSt?.rescues, rescueWhy: det.rescueWhy, taps, pageErrors: errs.length, consoleErrors: cerrs.length, err: lastSt?.err, plats: lastSt?.plats, endText: (det.text || '').replace(/\s+/g, ' ').slice(0, 160) }));
for (const s of said) console.log('  SAID', s);
for (const c of det.cards ?? []) console.log('  CARD', `${c.g}s x${c.x} ${c.type}${c.why ? ':' + c.why : ''} #${c.n} ${c.kind} ${c.key.slice(0, 40)} | ${c.text}`);
await b.close();
