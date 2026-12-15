// DIRECT-42 warm-fix COPY of REL-42's pagebot-cards.mjs (12-15, the lead: tap EVERY card as a player would, after its read time;
// PB_TAPALL=1; and a still of every new card, PB_CARDS). The rest as it was: a REL-1211 COPY of reference/qa-reports/DIRECT-36/trace/pagebot.mjs (harness only; the lead's side job 4:03 PM 12-11): its RealPlay shell's
// `real` gains `taps: true`, so a punch (the bead's pick-up / set-down tap) and a kick (its throw) reach the PAGE's InputEngine as the
// phone's touch layer sends them (TouchController.tsx: triggerTouchPunch / triggerTouchKick; realPlay.ts frame(): 'unset, they are
// dropped as before', ENG-38A). Without it every tap and throw of the bead was dropped on the page: 3-8 stalled at the first bead.
// It also reports the bot's bead moves (FirstTimerRun.beads: fetch, refetch, set, toss, throw, cradle) in its summary line (read only).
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
const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: process.env.PB_CARDS ? 2 : 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(([d, stage, bot, setting, seed]) => {
  try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_story_w3', '1'); } catch {}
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
          Object.assign(s, { e: P, input: P.input, stage: P.currentStage, said: [], passed: [], safe: false, died: false, placed: false, real: { inp: P.input, holdMs: undefined, taps: true, last: { dir: 0, climb: 0, jump: false } } });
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
          PB.beads = r.beads ? { ...r.beads } : undefined;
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
let lastMo = '', lastCub = '', calmShots = 0, batShots = 0;
let cardN = 0, lastCard = '', shot = 0, said = [], lastBub = '', bubSince = 0, taps = 0, findSince = 0;
const log = [];
while (Date.now() - t0 < 1800 * 1000) {
  await sleep(500);
  const st = await page.evaluate(() => {
    const e = window.__E, PB = window.__PB;
    const bub = [...document.querySelectorAll('.dg-bub')].map((q) => q.textContent.trim()).join(' | ');
    if (!e) return { none: true, hooked: PB?.hooked, bub };
    return { x: Math.round(e.player.x), y: Math.round(e.player.y), g: +(e.gameTime ?? 0).toFixed(1), hp: e.player.hp, livesLeft: e.lives, started: PB.started,
      frames: PB.frames, done: PB.done, err: PB.err, lost: PB.lives.length, hits: PB.hits.length, rescues: PB.rescues, why: PB.rescueWhy, livesAt: PB.lives, plats: PB.plats, bub,
      exitX: e.currentStage?.exitTotemX,
      // (PB_MOMENTS: the want moments and the cub's calm, for the card timing: DIRECT-39)
      mo: (e.moments ?? []).filter((m) => m.startsWith('want:')).join(','), cub: (() => { const r = e.wants?.runs?.find((q) => q.row.id === 'cub'); return r ? `${r.s.phase}/${r.part}/${Math.round(r.body?.x ?? 0)},${Math.round(r.body?.y ?? 0)}/r${r.s.rounds}` : ''; })() };
  }).catch((err) => ({ err: String(err).slice(0, 120) }));
  if (st.bub && st.bub !== lastBub) {
    said.push(`${st.g ?? '?'}s x${st.x ?? '?'}: ${st.bub.slice(0, 140)}`);
    // (PB_CARDS: every new card on screen, shot as a player sees it, real play: DIRECT-39's card frames)
    const cardKey = st.bub.replace(/^(Dot|Pokey)(\+\d+)?/, '').slice(0, 60);
    if (process.env.PB_CARDS && cardKey !== lastCard) { lastCard = cardKey; cardN = (cardN ?? 0) + 1; await sleep(800); await page.screenshot({ path: `${out}/card-${String(cardN).padStart(2, '0')}-x${st.x}.jpg`, type: 'jpeg', quality: 85 }).catch(() => {}); }
    lastBub = st.bub;
  }
  // (a card that waits for a tap, or one with others queued behind it ('+N'): tapped after 2 s on screen, as a reader moving on)
  // (PB_TAPALL: EVERY card tapped once it has been up its read time, 1.2 s + 45 ms a letter, as a player reading and moving on)
  const readMs = st.bub ? 1200 + 45 * st.bub.replace(/^(Dot|Pokey)(\+\d+)?/, '').replace(/Skip tips$/, '').length : 0;
  // (PB_KEEPSTORY: the wayside story card, the one with no speaker tag ('+1The leaf...'), is left UNTAPPED: the lead, 12-15 5:27 PM)
  if (process.env.PB_KEEPSTORY && st.bub && !/^(Dot|Pokey)/.test(st.bub)) bubSince = 0;
  else if (process.env.PB_TAPALL ? !!st.bub : (st.bub && (st.bub.includes("I'll wait") || /^(Dot|Pokey)\+\d/.test(st.bub)))) { if (!bubSince) bubSince = Date.now(); else if (Date.now() - bubSince > (process.env.PB_TAPALL ? readMs : 2000)) { said.push(`${st.g ?? '?'}s x${st.x ?? '?'}: TAP '${st.bub.slice(0, 50)}'`); await page.locator('.dg-bub').first().click({ timeout: 1000 }).then(() => taps++).catch(() => {}); bubSince = 0; } } else bubSince = 0;
  // (the warm-air window, going west on the way back's shelf: the card every poll)
  if (st.x >= 5300 && st.x <= 6100 && st.y > 2000) said.push(`${st.g ?? '?'}s x${st.x},${st.y}: GUSTWINDOW card='${(st.bub ?? '').slice(0, 60)}'`);
  if (st.x >= 8100 && st.x <= 9000 && st.y < 1900) said.push(`${st.g ?? '?'}s x${st.x},${st.y}: WINDOW card='${(st.bub ?? '').slice(0, 60)}'`);
  // a find's card (a keepsake, a note) pauses the stage until it is closed: read 2 s, then Close, as a reader would
  { const close = page.getByRole('button', { name: /^Close$/ });
    if (await close.count().catch(() => 0)) { if (!findSince) findSince = Date.now(); else if (Date.now() - findSince > 2000) { said.push(`${st.g ?? '?'}s x${st.x ?? '?'}: FIND CARD closed`); await close.first().click({ timeout: 1000 }).then(() => taps++).catch(() => {}); findSince = 0; } } else findSince = 0; }
  // (PB_MOMENTS: the cub's whole calm, a frame every poll from its calm to its walk's end: homing, lie, collar, go, lift, beside)
  if (process.env.PB_MOMENTS && /^calm\/(lie|collar|go|lift|beside)/.test(st.cub ?? '') && calmShots < 40) { calmShots++; await page.screenshot({ path: `${out}/calm-${String(calmShots).padStart(2, '0')}-g${st.g}-${(st.cub ?? '').replace(/[\/,]/g, '_')}.jpg`, type: 'jpeg', quality: 80 }).catch(() => {}); }
  // (PB_MOMENTS: the bat's calmed card, a frame every poll while it is up: off the bat the whole time, and no jump or jitter)
  if (process.env.PB_MOMENTS && (st.bub ?? '').includes("copying you") && batShots < 24) { batShots++; await page.screenshot({ path: `${out}/bat-${String(batShots).padStart(2, '0')}-g${st.g}-x${st.x}.jpg`, type: 'jpeg', quality: 80 }).catch(() => {}); }
  if (process.env.PB_MOMENTS && (st.mo !== lastMo || st.cub !== lastCub)) { said.push(`${st.g ?? '?'}s x${st.x ?? '?'},${st.y ?? '?'}: MOMENTS ${st.mo} CUB ${st.cub}`); lastMo = st.mo; lastCub = st.cub; }
  log.push(st);
  if (Date.now() - t0 > shot * 15000) { await page.screenshot({ path: `${out}/s${String(shot).padStart(2, '0')}.png` }).catch(() => {}); shot++; }
  if (log.length % 4 === 0) fs.writeFileSync(`${out}/live.json`, JSON.stringify(st));
  if (st.done) { await sleep(4000); break; }
}
await page.screenshot({ path: `${out}/end.png` }).catch(() => {});
const det = await page.evaluate(() => ({ lives: window.__PB.lives, hits: window.__PB.hits, rescueWhy: window.__PB.rescueWhy, respawns: window.__PB.respawns, beads: window.__PB.beads, t0: window.__PB.t0, text: document.body.innerText.slice(0, 300) })).catch(() => ({}));
const lastSt = log[log.length - 1];
fs.writeFileSync(`${out}/log.json`, JSON.stringify({ log, said, errs, cerrs, det }, null, 1));
console.log(JSON.stringify({ stage, bot, setting, orient, wall: Math.round((Date.now() - t0) / 1000), end: lastSt?.done, g: lastSt?.g, x: lastSt?.x, exitX: lastSt?.exitX, lost: det.lives, hits: det.hits?.length, rescues: lastSt?.rescues, rescueWhy: det.rescueWhy, beads: det.beads, taps, pageErrors: errs.length, consoleErrors: cerrs.length, err: lastSt?.err, plats: lastSt?.plats, endText: (det.text || '').replace(/\s+/g, ' ').slice(0, 160) }));
for (const s of said) console.log('  SAID', s);
await b.close();
