// ENG-DOTQ COPY of DIRECT-48's pagebot48.mjs (t-direct-48 389ce333e), every Dot card tapped once read, plus a QUEUE SPY: every card's
// start, on-screen and end (why) as the page's GuideQueue reports them (drain/onScreen), with the game clock and his x, in log.json `q`
// (the lead's flicker count: a card on screen under 0.5 s before it is cut). Cards are tapped by GAME time (the page here runs at about a third
// of real time; a wall-clock reader would clear cards three times sooner in the game than DIRECT-48's did). No stills (they cost CPU).
// DIRECT-48 COPY of reference/qa-reports/DIRECT-44/tools/pagebot44.mjs (t-direct-44), unchanged: the real page, every card tapped as a player would.
// DIRECT-48, one change (5:24 PM): its RealPlay shell's `real` gains `taps: true` (as ENG-48A's pagebot48 and REL-1211's copy): without it every punch was dropped on the page and the bot stood at each lookout's tree until it was put past (12 rescues, logs-fcffab75c).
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
const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: process.env.PB_SHOT_FROM ? 2 : 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(([d, stage, bot, setting, seed, SEEN]) => {
  try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_story_w3', '1'); } catch {}
  // (ENG-CARDLIFE: PB_SEEN, a JSON list for the skills-seen key: a save that has already been taught those things, e.g. gusts in 4-2)
  try { if (SEEN) localStorage.setItem(SEEN[0], SEEN[1]); } catch {}
  // (the page's own matchMedia, kept before any bot import: tools/inspect/firsttimer.ts:360-363 replaces it so only pointer:coarse answers
  //  true, which broke every other media query on the page, the clear card's short-screen and upright checks among them; the lead 12-15)
  const REAL_MM = window.matchMedia.bind(window);
  const PB = (window.__PB = { hooked: false, started: false, done: '', frames: 0, lives: [], hits: [], rescues: 0, err: '', respawns: 0, last: null });
  (async () => {
    for (let k = 0; k < 600 && !PB.hooked; k++) {
      try {
        const em = await import('/src/game/engine.ts');
        if (!PB.qHooked) {
          const dg = await import('/src/game/dotGuide.ts');
          const GQ = dg.GuideQueue.prototype, D = GQ.drain, O = GQ.onScreen;
          PB.q = [];
          const at = () => { const e = window.__E; return e ? { g: +(e.gameTime ?? 0).toFixed(2), x: Math.round(e.player.x) } : { g: -1, x: -1 }; };
          // (each queue by its own number: the page makes one per run of the stage, and the bot's own reader keeps another (FirstTimerRun's
          //  dot, fed the same lines); `pg`: the page's, the one that sees the screen (DotGuide sets seesScreen), the one the card shows)
          const ids = new WeakMap(); let nq = 0;
          const qid = (g) => { if (!ids.has(g)) ids.set(g, ++nq); return ids.get(g); };
          GQ.drain = function () { const ev = D.call(this); for (const v of ev) PB.q.push({ q: qid(this), pg: !!this.seesScreen, ev: v.type, why: v.why, n: v.show.n, key: v.show.line.key, text: v.show.line.text.slice(0, 60), kind: v.show.line.kind, rep: !!v.show.rep, ...at() }); return ev; };
          // (ENG-CARDLIFE: every line queued (push) and every waiting line the queue let go unsaid (tick: gone from waiting, never started), so
          //  a dropped wayside is seen with its place)
          const PU = GQ.push, TK = GQ.tick;
          GQ.push = function (l, now) { if (this.seesScreen) PB.q.push({ q: qid(this), pg: true, ev: 'push', key: l.key, text: (l.text || '').slice(0, 60), kind: l.kind, ...at() }); return PU.call(this, l, now); };
          GQ.tick = function (now, env) { const before = this.seesScreen ? this.waiting.map((w) => w.line) : null; const r = TK.call(this, now, env); if (before) { const c = this.cur?.line; for (const l of before) if (l !== c && !this.waiting.some((w) => w.line === l)) PB.q.push({ q: qid(this), pg: true, ev: 'gone', key: l.key, text: (l.text || '').slice(0, 60), danger: !!env?.danger, ...at() }); } return r; };
          GQ.onScreen = function (now) { const c = this.cur; if (c && !c.onScreen) PB.q.push({ q: qid(this), pg: !!this.seesScreen, ev: 'screen', n: c.n, key: c.line.key, ...at() }); return O.call(this, now); };
          PB.qHooked = true;
        }
        const U = em.GameEngine.prototype.update;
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
}, [setting, stage, bot, setting, seed, process.env.PB_SEEN ? ['sloth_dot_seen', process.env.PB_SEEN] : null]);
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => { errs.push(e.message.slice(0, 200)); console.log('PAGEERROR', e.message.slice(0, 200)); });
const cerrs = [];
page.on('console', (m) => { if (m.type() === 'error') { cerrs.push(m.text().slice(0, 600)); if (cerrs.length < 6) console.log('CONSOLE.ERROR', m.text().slice(0, 600)); } });
await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${stage}&layout=${layout}${process.env.PB_Q ?? ""}`, { timeout: 300000 });
const t0 = Date.now();
let cardText = '', cardSince = 0, cardN = 0, cardTaps = 0, lastShotBub = '', shotIn = false, nextShotX = -1, landShotG = -1;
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
      exitX: e.currentStage?.exitTotemX, story };
  }).catch((err) => ({ err: String(err).slice(0, 120) }));
  // (ENG-CARDLIFE: PB_SHOT_FROM..PB_SHOT_TO (his x): a still each time the card changes (a card shows, or the card goes), named by his x and the
  //  game clock, so one card leaving and the next one showing can be seen)
  if (process.env.PB_SHOT_FROM && ((st.bub ?? '') !== lastShotBub || !shotIn) && st.x >= +process.env.PB_SHOT_FROM && st.x <= +process.env.PB_SHOT_TO) { lastShotBub = st.bub ?? ''; shotIn = true; if (st.bub) landShotG = st.g + 1.0; await page.screenshot({ path: `${out}/still-g${st.g}-x${st.x}-${st.bub ? 'card' : 'none'}.png` }).catch(() => {}); }
  else if (process.env.PB_SHOT_FROM) lastShotBub = st.bub ?? '';
  // (and one a second of game time after a card shows: Dot has landed and the card is on screen)
  if (landShotG >= 0 && st.g >= landShotG) { landShotG = -1; await page.screenshot({ path: `${out}/landed-g${st.g}-x${st.x}-${st.bub ? 'card' : 'none'}.png` }).catch(() => {}); }
  // (and one every PB_SHOT_EVERY px of his walk in the range: the card up or not, the same places on both trees)
  if (process.env.PB_SHOT_EVERY && st.x >= nextShotX && st.x <= +process.env.PB_SHOT_TO) { if (nextShotX < 0) nextShotX = +process.env.PB_SHOT_FROM; if (st.x >= nextShotX) { await page.screenshot({ path: `${out}/every-x${nextShotX}-g${st.g}-at${st.x}-${st.bub ? 'card' : 'none'}.png` }).catch(() => {}); nextShotX += +process.env.PB_SHOT_EVERY; } }
  if (st.bub && st.bub !== lastBub) { said.push(`${st.g ?? '?'}s x${st.x ?? '?'}: ${st.bub.slice(0, 140)}`); lastBub = st.bub; }
  { const words = (st.bub || '').replace(/^Dot/, '').replace(/^\+\d+/, '').replace(/Skip tips$/, '').replace(/Tap here when you've read it\. I'll wait!$/, '').trim();
    const gms = (st.g ?? 0) * 1000;
    if (words && words !== cardText) { cardText = words; cardSince = gms; cardN++; }
    else if (!words) cardText = '';
    const read = Math.max(4000, 1500 + 500 * words.split(/\s+/).filter(Boolean).length);
    // (PB_NOTAP_STORY=1: a story card (.dg-bub.story, the wayside line) is left on screen untapped, as a player who lets it be: the lead 12-15)
    if (words && process.env.PB_NOTAP !== '1' && gms - cardSince > read && !(process.env.PB_NOTAP_STORY === '1' && st.story)) { await page.evaluate(() => { const b = document.querySelector('.dg-bub'); if (b) b.click(); }).then(() => { taps++; cardTaps++; }).catch(() => {}); cardSince = gms; } }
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
  if (log.length % 4 === 0) fs.writeFileSync(`${out}/live.json`, JSON.stringify(st));
  if (st.done) { await sleep(4000); break; }
}
const det = await page.evaluate(() => ({ q: window.__PB.q, lives: window.__PB.lives, hits: window.__PB.hits, rescueWhy: window.__PB.rescueWhy, respawns: window.__PB.respawns, t0: window.__PB.t0, text: document.body.innerText.slice(0, 300) })).catch(() => ({}));
const lastSt = log[log.length - 1];
fs.writeFileSync(`${out}/log.json`, JSON.stringify({ log, said, errs, cerrs, det }, null, 1));
console.log(JSON.stringify({ stage, bot, setting, orient, wall: Math.round((Date.now() - t0) / 1000), end: lastSt?.done, g: lastSt?.g, x: lastSt?.x, exitX: lastSt?.exitX, lost: det.lives, hits: det.hits?.length, rescues: lastSt?.rescues, rescueWhy: det.rescueWhy, taps, cardTaps, pageErrors: errs.length, consoleErrors: cerrs.length, err: lastSt?.err, plats: lastSt?.plats, endText: (det.text || '').replace(/\s+/g, ' ').slice(0, 160) }));
for (const s of said) console.log('  SAID', s);
await b.close();
