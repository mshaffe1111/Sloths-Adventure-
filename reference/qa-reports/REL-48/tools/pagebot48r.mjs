// REL-48 COPY of REL-44/tools/pagebot44.mjs with ONE change, DIRECT-48's (pagebot48.mjs, 12-17): the RealPlay shell's `real` gains `taps: true`,
// so his punch is a tap on the page (without it every punch was dropped on 4-8 and the bot stood at each lookout's tree: 12 rescues on f58aa94ad).
// REL-44: a copy of REL-42/tools/pagebot42.mjs (12-17) with TWO additions, recording only (PB_SHOT_X: a still each second in given x spans): each chime ring (sound.playWindChime) with his x
// and the camera's span, in det.chimes (the lead 4:53 PM: both wind chimes heard and seen before each lane). Nothing else changed.
// REL-42 COPY of REL-41's pagebot41.mjs (harness only, 12-15; the lead's ruling for freeze 3): EVERY Dot card is tapped as a player would,
// once it has been on screen its read time (dotGuide.ts readMs: max(4 s, 1.5 s + 0.5 s a word), its words without the badge, "Dot",
// "Skip tips" and the "I'll wait" line), by el.click() on the card in the page; and the first frame each new card shows is saved as
// card-<n>-x<x>.png, so a line's x and its frame can be named (PB_NOTAP_STORY=1 leaves a story card untapped). And the page's own matchMedia is put back after the bot's import (only
// pointer:coarse forced): firsttimer.ts:360-363 had made every other media query false on the page (the lead, 12-15). Nothing else changed.
// REL-41 COPY of reference/qa-reports/DIRECT-36/trace/pagebot.mjs (harness only, 12-15): a fresh save opens World 4's story first (the
// story player, StoryPlayer.tsx, before 4-1: "Act II, The Cost"), and DIRECT-36's player taps no story card, so it stood on the first card
// until its wall limit. This copy READS each story card as a player would: the card's words go into `said` as "STORY: ...", and 2 s after
// a card's words are on screen it taps the card's own button (.sp-next: Next, or the last card's Continue), in the page (el.click()).
// Nothing else changed: the same init script (only sloth_difficulty and World 3's story flag set), the same bot, the same limits.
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
// (REL-44, recording only, freeze 4: PB_DPR sets the page's device pixel ratio, for the fern deck's edge at a phone's density; the lead 9:47 PM. Unset: 1, as before)
const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: Number(process.env.PB_DPR || 1), isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
// (REL-44, recording only, freeze 4: PB_COUNT=1 counts drawImage calls on the game's canvas per animation frame, with his x then: the
//  fern bridge is drawn in 3 px strips now (drawW4Bent), and drawcheck's fixed spots never stand on a bridge; PERFORMANCE-RULES limit 400)
if (process.env.PB_COUNT) await ctx.addInitScript(() => {
  const D = CanvasRenderingContext2D.prototype.drawImage; let n = 0;
  CanvasRenderingContext2D.prototype.drawImage = function (...a) { try { if (window.__E && this.canvas === window.__E.canvas) n++; } catch {} return D.apply(this, a); };
  const C = (window.__DC = { frames: 0, max: 0, maxX: null, top: [], hist: {} });
  const tick = () => { if (n) { C.frames++; const x = Math.round(window.__E?.player?.x ?? -1); if (n > C.max) { C.max = n; C.maxX = x; } const b = Math.floor(n / 50) * 50; C.hist[b] = (C.hist[b] ?? 0) + 1; if (n >= 250) { C.top.push({ n, x }); if (C.top.length > 400) C.top.shift(); } } n = 0; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
});
await ctx.addInitScript((pl) => { window.__PLACE = pl; }, process.env.PB_PLACE ? (([x, y, hold, look]) => ({ x, y, hold, look }))(process.env.PB_PLACE.split(',').map(Number)) : null);
await ctx.addInitScript(([d, stage, bot, setting, seed]) => {
  try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_story_w3', '1'); } catch {}
  // (the page's own matchMedia, kept before any bot import: tools/inspect/firsttimer.ts:360-363 replaces it so only pointer:coarse answers
  //  true, which broke every other media query on the page, the clear card's short-screen and upright checks among them; the lead 12-15)
  const REAL_MM = window.matchMedia.bind(window);
  const PB = (window.__PB = { hooked: false, started: false, done: '', frames: 0, lives: [], hits: [], rescues: 0, err: '', respawns: 0, last: null });
  (async () => {
    for (let k = 0; k < 600 && !PB.hooked; k++) {
      try {
        const em = await import('/src/game/engine.ts');
        const U = em.GameEngine.prototype.update;
        // (REL-44, recording only: every chime ring the page plays (the World 4 kit's host: sound.playWindChime, engine.ts), with his x and
        //  the camera's span then, so a play can say each wind lane's chime was heard and in view before he reached the lane; the game is
        //  not changed)
        PB.chimes = [];
        try {
          const au = await import('/src/game/audio.ts');
          const PW = au.sound.playWindChime.bind(au.sound);
          au.sound.playWindChime = function () {
            try { const e = window.__E; PB.chimes.push({ t: +((e && e.gameTime) ?? 0).toFixed(2), px: Math.round(e.player.x), cx: Math.round(e.camera.x), vw: Math.round(e.camera.viewportWidth) }); } catch {}
            return PW();
          };
        } catch (err) { PB.chimeHookErr = String(err).slice(0, 120); }
        let inBot = false, run = null, sim = null, pending = false, lastXY = null, pendT = 0;
        const DT = 1 / 30;
        const start = async (P) => {
          const ft = await import('/tools/inspect/firsttimer.ts');
          // (put back: the page's own answers, with only pointer:coarse forced, as firsttimer meant: a phone's lessons say slide and flick)
          window.matchMedia = (q) => (/pointer:\s*coarse/.test(q) ? { matches: true, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } } : REAL_MM(q));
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
          // (REL-44, recording only, freeze 4 step 8: every line the ENGINE hands Dot (onGuide), with his x and y, so a hint that never reached
          //  the card can be told apart: never said by the engine (a stage hint passed in the same frame as a later one, engine.ts proto.hints)
          //  or said and held by Dot's guide)
          PB.guides = [];
          cb.onGuide = (...a) => { try { PB.guides.push({ t: +P.gameTime.toFixed(1), x: Math.round(P.player.x), y: Math.round(P.player.y), text: String(a[0] ?? '').slice(0, 120), s: a[1], clear: !!a[2] }); } catch {} const v = og?.(...a); try { r.dot.engine(a[0], a[1], a[2], a[3]); } catch {} return v; };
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
          // (REL-44, the lead 8:28 PM, 4-9's mist only: PB_PLACE="x,feetY,hold,look": a LOOK AT THE PIECE, PLACED, NOT PLAYED. On the bot's first
          //  frame he is stood at (x, feetY) (realPlay's own stand()), held still `hold` s (no input), then the bot plays on; the look ends
          //  `look` s after he was placed. No other teleport. Unset: nothing changes)
          const PL = window.__PLACE;
          if (PL && !PB.placed) { sim.stand(PL.x, PL.y); PB.placed = { t: +P.gameTime.toFixed(2), x: PL.x, y: PL.y }; }
          const held = PL && P.gameTime - PB.placed.t < PL.hold;
          const pad = held ? {} : r.pad();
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
          if (PL && P.gameTime - PB.placed.t >= PL.look) PB.done = 'placed look over';
          else if (P.exitTotemReached) PB.done = 'shrine';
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
let cardText = '', cardSince = 0, cardN = 0, cardTaps = 0, cardShown = false;
let shot = 0, said = [], lastBub = '', bubSince = 0, taps = 0, findSince = 0, storyText = '', storySince = 0, storyTaps = 0;
const log = [];
while (Date.now() - t0 < 600 * 1000) {
  await sleep(500);
  const st = await page.evaluate(() => {
    const e = window.__E, PB = window.__PB;
    const bub = [...document.querySelectorAll('.dg-bub')].map((q) => q.textContent.trim()).join(' | ');
    const story = !!document.querySelector('.dg-bub.story');
    if (!e) return { none: true, hooked: PB?.hooked, bub, story };
    return { x: Math.round(e.player.x), y: Math.round(e.player.y), g: +(e.gameTime ?? 0).toFixed(1), hp: e.player.hp, livesLeft: e.lives, started: PB.started,
      frames: PB.frames, done: PB.done, err: PB.err, lost: PB.lives.length, hits: PB.hits.length, rescues: PB.rescues, why: PB.rescueWhy, livesAt: PB.lives, plats: PB.plats, bub,
      exitX: e.currentStage?.exitTotemX, story, cw: e.canvas?.width };
  }).catch((err) => ({ err: String(err).slice(0, 120) }));
  if (st.bub && st.bub !== lastBub) { said.push(`${st.g ?? '?'}s x${st.x ?? '?'}: ${st.bub.slice(0, 140)}`); lastBub = st.bub; }
  { const words = (st.bub || '').replace(/^Dot/, '').replace(/^\+\d+/, '').replace(/Skip tips$/, '').replace(/Tap here when you've read it\. I'll wait!$/, '').trim();
    if (words && words !== cardText) { cardText = words; cardSince = Date.now(); cardN++; cardShown = false; await page.screenshot({ path: `${out}/card-${String(cardN).padStart(2, '0')}-x${st.x ?? 'na'}.png` }).catch(() => {}); }
    // (1.5 s after a new card's words are in the page, a second frame and how the card stands: the first frame catches her flying in, the
    //  card not yet faded in; this one is the frame a player reads)
    if (words && words === cardText && !cardShown && Date.now() - cardSince > 1500) {
      cardShown = true;
      const vis = await page.evaluate(() => { const b = document.querySelector('.dg-bub'); if (!b) return null; const r = b.getBoundingClientRect(); const cs = getComputedStyle(b); let o = 1; for (let e = b; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return { op: +o.toFixed(2), vis: cs.visibility, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), vw: innerWidth, vh: innerHeight }; }).catch(() => null);
      said.push(`CARD SHOWN ${cardN} x${st.x ?? '?'}: ${JSON.stringify(vis)} ${words.slice(0, 60)}`);
      await page.screenshot({ path: `${out}/card-${String(cardN).padStart(2, '0')}-x${st.x ?? 'na'}-shown.png` }).catch(() => {});
    }
    else if (!words) cardText = '';
    const read = Math.max(4000, 1500 + 500 * words.split(/\s+/).filter(Boolean).length);
    // (PB_NOTAP_STORY=1: a story card (.dg-bub.story, the wayside line) is left on screen untapped, as a player who lets it be: the lead 12-15)
    if (words && Date.now() - cardSince > read && !(process.env.PB_NOTAP_STORY === '1' && st.story)) { await page.evaluate(() => { const b = document.querySelector('.dg-bub'); if (b) b.click(); }).then(() => { taps++; cardTaps++; }).catch(() => {}); cardSince = Date.now(); } }
  // a find's card (a keepsake, a note) pauses the stage until it is closed: read 2 s, then Close, as a reader would
  { const close = page.getByRole('button', { name: /^Close$/ });
    if (await close.count().catch(() => 0)) { if (!findSince) findSince = Date.now(); else if (Date.now() - findSince > 2000) { said.push(`${st.g ?? '?'}s x${st.x ?? '?'}: FIND CARD closed`); await close.first().click({ timeout: 1000 }).then(() => taps++).catch(() => {}); findSince = 0; } } else findSince = 0; }
  // a story card (World 4's opening, or any StoryPlayer): read its words 2 s, then its own Next / Continue, as a reader would
  { const sp = await page.evaluate(() => { const t = document.querySelector('.sp-text'); const n = document.querySelector('.sp-next'); return n ? { text: (t?.textContent || '').trim(), btn: (n.textContent || '').trim() } : null; }).catch(() => null);
    if (sp) {
      if (sp.text !== storyText) { storyText = sp.text; storySince = Date.now(); said.push(`STORY (${sp.btn}): ${sp.text.slice(0, 160)}`); }
      else if (Date.now() - storySince > 2000) { await page.evaluate(() => document.querySelector('.sp-next')?.click()).then(() => { taps++; storyTaps++; }).catch(() => {}); storySince = Date.now(); }
    } else storyText = ''; }
  log.push(st);
  if (Date.now() - t0 > shot * 15000) { await page.screenshot({ path: `${out}/s${String(shot).padStart(2, '0')}.png` }).catch(() => {}); shot++; }
  // (REL-44, recording only: PB_SHOT_X="x0-x1,x0-x1" also saves a still every PB_SHOT_MS ms (default 1000) while his x is in one of those
  //  spans, m-<tenths of a second>-x<x>.png; freeze 4: every frond crossed and every mist stand's ledges, 4-3's two pieces Matt held)
  if (process.env.PB_SHOT_X && st.x != null && Date.now() - (globalThis.__mLast ?? 0) > Number(process.env.PB_SHOT_MS || 1000) && process.env.PB_SHOT_X.split(',').some((r) => { const [a, b] = r.split('-').map(Number); return st.x >= a && st.x <= b; })) {
    globalThis.__mLast = Date.now();
    await page.screenshot({ path: `${out}/m-${String(Math.round((Date.now() - t0) / 100)).padStart(4, '0')}-x${st.x}-y${st.y ?? ''}.png` }).catch(() => {});
  }
  if (log.length % 4 === 0) fs.writeFileSync(`${out}/live.json`, JSON.stringify(st));
  if (st.done) { await sleep(4000); break; }
}
await page.screenshot({ path: `${out}/end.png` }).catch(() => {});
const det = await page.evaluate(() => ({ drawCount: window.__DC ?? null, guides: window.__PB.guides ?? [], placed: window.__PB.placed ?? null, chimes: window.__PB.chimes, chimeHookErr: window.__PB.chimeHookErr, lives: window.__PB.lives, hits: window.__PB.hits, rescueWhy: window.__PB.rescueWhy, respawns: window.__PB.respawns, t0: window.__PB.t0, text: document.body.innerText.slice(0, 300) })).catch(() => ({}));
const lastSt = log[log.length - 1];
fs.writeFileSync(`${out}/log.json`, JSON.stringify({ log, said, errs, cerrs, det }, null, 1));
console.log(JSON.stringify({ stage, bot, setting, orient, wall: Math.round((Date.now() - t0) / 1000), end: lastSt?.done, g: lastSt?.g, x: lastSt?.x, exitX: lastSt?.exitX, lost: det.lives, hits: det.hits?.length, rescues: lastSt?.rescues, rescueWhy: det.rescueWhy, taps, cardTaps, pageErrors: errs.length, consoleErrors: cerrs.length, err: lastSt?.err, plats: lastSt?.plats, endText: (det.text || '').replace(/\s+/g, ' ').slice(0, 160) }));
for (const s of said) console.log('  SAID', s);
await b.close();
