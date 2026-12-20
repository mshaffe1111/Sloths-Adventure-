// ENG-PERF47 COPY of DIRECT-47B/trace/pagebot47.mjs (harness only): adds PB_STOP=<s> (end the run that many game seconds after the bot
//   starts), PB_PROF=1 (a CPU profile from the stage going live to PB_STOP, saved as prof.cpuprofile, its top self-time functions inside
//   the largest gap printed), PB_ALLGAPS=1 (every rAF gap with its page time, game time and x: the frame log), PB_NOBOT=1 (no bot: Right held
//   by the page's keyboard), and PB_T (timings of the bot's own start: the import and FirstTimerRun constructor, to tell harness from game).
//   The bot's plan (FirstTimerRun) is built while the stage loads by default; PB_PREBUILD=0 builds it in the frame its first input is due.
// DIRECT-47 COPY of reference/qa-reports/DIRECT-46/trace/pagebot.mjs (harness only, 4-7's), with three additions, each off unless asked:
//   PB_SHOTS="name:x0:x1,..."  a still (2x) the first poll he is inside x0..x1 (the beat stills); PB_POLL ms between polls (default 500)
//   PB_GAPS=1                  the frame gaps over the whole run (rAF to rAF, as frameprof.cjs keeps them), each gap over 50 ms with x
//   PB_HEAP=1                  the JS heap (CDP Runtime.getHeapUsage after a forced GC) as the bot starts and at the shrine
// REL-1211 COPY of reference/qa-reports/DIRECT-36/trace/pagebot.mjs (harness only; the lead's side job 4:03 PM 12-11): its RealPlay shell's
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
const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: process.env.PB_SHOTS ? 2 : 1, isMobile: true, hasTouch: true });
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
          const tA = performance.now(); const ft = await import('/tools/inspect/firsttimer.ts');
          const rpm = await import('/src/game/realPlay.ts');
          const W = { kid: ft.FT_KID, adult: ft.FT_ADULT, child: setting === 'easy' ? ft.FT_CHILD_EASY : ft.FT_CHILD, middle: setting === 'easy' ? ft.FT_MIDDLE_EASY : ft.FT_MIDDLE, expert: ft.FT_EXPERT }[bot];
          const who = bot === 'kid' || bot === 'adult' ? { ...W, setting } : W;
          if (!globalThis.__headlessCtx) { const cv = document.createElement('canvas'); cv.width = 800; cv.height = 450; globalThis.__headlessCtx = cv.getContext('2d'); }
          const tB = performance.now(); const r = PB.pre ?? new ft.FirstTimerRun(stage, +seed, who, { realInput: true }); PB.tStart = { importMs: Math.round(tB - tA), ctorMs: Math.round(performance.now() - tB), at: Math.round(tB) };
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
            if (window.__NOBOT) { if (!PB.started && (this.inputGrace ?? 0) <= 0) { PB.started = true; PB.t0 = this.gameTime; } return U.call(this, dt); }
            if (!PB.starting && (!window.__PREBUILD || PB.pre || PB.err) && (this.inputGrace ?? 0) <= 0 && document.documentElement.dataset.hudCard !== '1') { PB.starting = true; start(this).catch((e) => { PB.err = String(e?.stack ?? e).slice(0, 600); PB.done = 'error'; }); }
            return U.call(this, dt);
          }
          inBot = true;
          try { step(this); } catch (e) { PB.err = String(e?.stack ?? e).slice(0, 600); PB.done = 'error'; } finally { inBot = false; }
        };
        PB.hooked = true;
        if (window.__PREBUILD) { (async () => { const ft = await import('/tools/inspect/firsttimer.ts'); const W = { kid: ft.FT_KID, adult: ft.FT_ADULT, child: setting === 'easy' ? ft.FT_CHILD_EASY : ft.FT_CHILD, middle: setting === 'easy' ? ft.FT_MIDDLE_EASY : ft.FT_MIDDLE, expert: ft.FT_EXPERT }[bot];
          const who = bot === 'kid' || bot === 'adult' ? { ...W, setting } : W; if (!globalThis.__headlessCtx) { const cv = document.createElement('canvas'); cv.width = 800; cv.height = 450; globalThis.__headlessCtx = cv.getContext('2d'); } const t = performance.now(); PB.pre = new ft.FirstTimerRun(stage, +seed, who, { realInput: true }); PB.preMs = Math.round(performance.now() - t); PB.preAt = Math.round(t); })().catch((e) => { PB.err = 'prebuild ' + String(e); }); }
      } catch (e) { await new Promise((r) => setTimeout(r, 50)); }
    }
  })();
}, [setting, stage, bot, setting, seed]);
if (process.env.PB_NOBOT) await ctx.addInitScript(() => { window.__NOBOT = 1; });
// (the bot's plan is built while the stage loads, BY DEFAULT: built in the frame its first input was due it read as a 400-550 ms
//  'start gap' on 4-7 that was the bot's own (ENG-PERF47, the lead's ruling 12-20). PB_PREBUILD=0 builds it there, as pagebot did)
if (process.env.PB_PREBUILD !== '0') await ctx.addInitScript(() => { window.__PREBUILD = 1; });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => { errs.push(e.message.slice(0, 200)); console.log('PAGEERROR', e.message.slice(0, 200)); });
const cerrs = [];
page.on('console', (m) => { if (m.type() === 'error') { cerrs.push(m.text().slice(0, 600)); if (cerrs.length < 6) console.log('CONSOLE.ERROR', m.text().slice(0, 600)); } });
await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${stage}&layout=${layout}${process.env.PB_Q ?? ""}`, { timeout: 300000 });
const shots = (process.env.PB_SHOTS ?? '').split(',').filter(Boolean).map((q) => { const [name, x0, x1, ymax] = q.split(':'); return { name, x0: +x0, x1: +x1, ymax: ymax === undefined ? Infinity : +ymax }; });
const POLL = +(process.env.PB_POLL ?? 500);
const cdp = process.env.PB_HEAP ? await ctx.newCDPSession(page) : null;
const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); const u = await cdp.send('Runtime.getHeapUsage'); return Math.round(u.usedSize / 1048576 * 10) / 10; };
const heaps = {};
await page.evaluate(() => { const w = window; w.__all = []; let last = -1; const f = (t) => { if (last >= 0 && w.__E && w.__all.length < 20000) w.__all.push([Math.round(t), Math.round(t - last), +(w.__E.gameTime ?? 0).toFixed(2), Math.round(w.__E.player.x), w.__PB?.started ? 1 : 0]); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
let profOn = false;
if (process.env.PB_PROF) { var pcdp = await ctx.newCDPSession(page); await pcdp.send('Profiler.enable'); await pcdp.send('Profiler.setSamplingInterval', { interval: 200 }); await pcdp.send('Profiler.start'); profOn = true; }
if (process.env.PB_GAPS) await page.evaluate(() => { const w = window; w.__g = []; w.__gl = []; let last = -1; const f = (t) => { if (last >= 0 && w.__PB?.started && !w.__PB?.done) { w.__g.push(t - last); if (t - last > 50) w.__gl.push({ ms: Math.round(t - last), x: Math.round(w.__E?.player.x ?? -1), g: +(w.__E?.gameTime ?? 0).toFixed(1), moss: !!w.__E?.mossRide }); } last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
const t0 = Date.now();
let shot = 0, said = [], lastBub = '', bubSince = 0, taps = 0, findSince = 0;
const log = [];
while (Date.now() - t0 < 1800 * 1000) {
  await sleep(POLL);
  const st = await page.evaluate(() => {
    const e = window.__E, PB = window.__PB;
    const bub = [...document.querySelectorAll('.dg-bub')].map((q) => q.textContent.trim()).join(' | ');
    if (!e) return { none: true, hooked: PB?.hooked, bub };
    return { x: Math.round(e.player.x), y: Math.round(e.player.y), g: +(e.gameTime ?? 0).toFixed(1), hp: e.player.hp, livesLeft: e.lives, started: PB.started,
      frames: PB.frames, done: PB.done, err: PB.err, lost: PB.lives.length, hits: PB.hits.length, rescues: PB.rescues, why: PB.rescueWhy, livesAt: PB.lives, plats: PB.plats, bub,
      exitX: e.currentStage?.exitTotemX, panel: e.panelHolding ?? null };
  }).catch((err) => ({ err: String(err).slice(0, 120) }));
  if (st.bub && st.bub !== lastBub) { said.push(`${st.g ?? '?'}s x${st.x ?? '?'}: ${st.bub.slice(0, 140)}`); lastBub = st.bub; }
  if (st.bub && st.bub.includes("I'll wait")) { if (!bubSince) bubSince = Date.now(); else if (Date.now() - bubSince > 2000) { await page.locator('.dg-bub').first().click({ timeout: 1000 }).then(() => taps++).catch(() => {}); bubSince = 0; } } else bubSince = 0;
  // a find's card (a keepsake, a note) pauses the stage until it is closed: read 2 s, then Close, as a reader would
  { const close = page.getByRole('button', { name: /^Close$/ });
    if (await close.count().catch(() => 0)) { if (!findSince) findSince = Date.now(); else if (Date.now() - findSince > 2000) { said.push(`${st.g ?? '?'}s x${st.x ?? '?'}: FIND CARD closed`); await close.first().click({ timeout: 1000 }).then(() => taps++).catch(() => {}); findSince = 0; } } else findSince = 0; }
  if (process.env.PB_NOBOT && st.started && !globalThis.__held) { globalThis.__held = 1; await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight' }))); }
  log.push(st);
  if (process.env.PB_STOP && st.started && st.g !== undefined && st.g > +process.env.PB_STOP) { st.done = 'PB_STOP'; }
  if (cdp && st.started && heaps.start === undefined) heaps.start = await heap();
  for (const q of shots) if (!q.done && st.x !== undefined && st.x >= q.x0 && st.x <= q.x1 && st.y <= q.ymax && (!q.name.includes('panel') || st.panel)) { q.done = true; const f = `${out}/${stage}-${setting}-${q.name}-${orient}.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 80 }).catch(() => {}); console.log('  SHOT', q.name, JSON.stringify({ x: st.x, y: st.y, g: st.g, bub: st.bub?.slice(0, 60) })); }
  if (!shots.length && Date.now() - t0 > shot * 15000) { await page.screenshot({ path: `${out}/s${String(shot).padStart(2, '0')}.png` }).catch(() => {}); shot++; }
  // (DIRECT-42: PB_WATCH="x0,x1,ymin,ymax": a still every poll while he is in that box (the lead: the frames before the kid's falls at
  //  the fence door), up to 80)
  if (process.env.PB_WATCH && st.x !== undefined) { const [wx0, wx1, wy0, wy1] = process.env.PB_WATCH.split(',').map(Number); if (st.x >= wx0 && st.x <= wx1 && st.y >= wy0 && st.y <= wy1 && (globalThis.__w = (globalThis.__w ?? 0) + 1) <= 80) await page.screenshot({ path: `${out}/w-${String(st.g).padStart(6, '0')}-x${st.x}-y${st.y}.png` }).catch(() => {}); }
  if (log.length % 4 === 0) fs.writeFileSync(`${out}/live.json`, JSON.stringify(st));
  if (st.done === 'PB_STOP') break;
  if (st.done) { if (cdp) heaps.shrine = await heap(); if (shots.length) { for (const [n, ms] of [['shrine', 0], ['sail', 1000], ['into-white', 1500], ['clear', 2500]]) { await sleep(ms); await page.screenshot({ path: `${out}/${stage}-${setting}-${n}-${orient}.jpg`, type: 'jpeg', quality: 80 }).catch(() => {}); console.log('  SHOT', n, 'after the shrine'); } } else await sleep(4000); break; }
}
await page.screenshot({ path: `${out}/end.png` }).catch(() => {});
const det = await page.evaluate(() => ({ lives: window.__PB.lives, hits: window.__PB.hits, rescueWhy: window.__PB.rescueWhy, respawns: window.__PB.respawns, beads: window.__PB.beads, t0: window.__PB.t0, text: document.body.innerText.slice(0, 300) })).catch(() => ({}));
const lastSt = log[log.length - 1];
let gaps = null;
if (process.env.PB_GAPS) { const g = await page.evaluate(() => window.__g).catch(() => []); const gl = await page.evaluate(() => window.__gl).catch(() => []); const so = [...g].sort((a, z) => a - z); const q = (k) => Math.round(so[Math.min(so.length - 1, Math.floor(k * so.length))]); gaps = { n: g.length, median: q(0.5), p95: q(0.95), max: Math.round(so[so.length - 1] ?? 0), over50: gl.length, list: gl }; }
const missedShots = shots.filter((q) => !q.done).map((q) => q.name);
fs.writeFileSync(`${out}/log.json`, JSON.stringify({ log, said, errs, cerrs, det }, null, 1));
console.log(JSON.stringify({ stage, bot, setting, orient, wall: Math.round((Date.now() - t0) / 1000), end: lastSt?.done, g: lastSt?.g, x: lastSt?.x, exitX: lastSt?.exitX, lost: det.lives, hits: det.hits?.length, rescues: lastSt?.rescues, rescueWhy: det.rescueWhy, beads: det.beads, taps, pageErrors: errs.length, consoleErrors: cerrs.length, err: lastSt?.err, plats: lastSt?.plats, endText: (det.text || '').replace(/\s+/g, ' ').slice(0, 160), ...(gaps ? { gaps: { ...gaps, list: undefined } } : {}), ...(cdp ? { heapMB: heaps } : {}), ...(shots.length ? { missedShots } : {}) }));
{ const all = await page.evaluate(() => window.__all).catch(() => []); const ts = await page.evaluate(() => ({ ...(window.__PB.tStart ?? {}), preMs: window.__PB.preMs, preAt: window.__PB.preAt })).catch(() => null);
  fs.writeFileSync(`${out}/frames.json`, JSON.stringify(all));
  const g1 = all.filter((r) => r[2] <= (all.find((q) => q[4])?.[2] ?? 0) + 1.0 || r[2] <= 2.0); // the first game second after the bot starts (or 2 s)
  const big = [...all].sort((a, z) => z[1] - a[1])[0];
  console.log('BOTSTART', JSON.stringify(ts), 'LARGEST', JSON.stringify(big), 'FIRST5S_OVER50', JSON.stringify(all.filter((r) => r[2] <= 5 && r[1] > 50)));
  if (profOn) { const { profile } = await pcdp.send('Profiler.stop'); fs.writeFileSync(`${out}/prof.cpuprofile`, JSON.stringify(profile));
    if (big) { const t1 = big[0], t0g = t1 - big[1]; const nav = await page.evaluate(() => performance.timeOrigin); const byId = new Map(profile.nodes.map((n) => [n.id, n])); const self = new Map(); const tot = new Map();
      const parent = new Map(); for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
      let t = profile.startTime; for (let i = 0; i < profile.samples.length; i++) { t += profile.timeDeltas[i]; const tp = (t / 1000) - (nav - performance.timeOrigin) ; const pt = t / 1000; void tp;
        const tt = (pt - (nav - 0)) ; void tt; const n = byId.get(profile.samples[i]); const ms = profile.timeDeltas[i] / 1000;
        // the page's rAF times are performance.now() (ms since timeOrigin); profile times are monotonic us: matched by aligning on the profile's own clock below
        (globalThis.__samp ??= []).push([pt, n, ms]); }
      // align: Chrome's profile clock is the same monotonic clock as performance.now() + timeOrigin's monotonic base; find the base from the last sample vs the page's now
      const pnow = await page.evaluate(() => performance.now()); const lastPt = globalThis.__samp[globalThis.__samp.length - 1][0]; const base = lastPt - pnow; // approx (profile stopped just before)
      const fn = (n) => `${n.callFrame.functionName || '(anon)'} ${String(n.callFrame.url).split('/').slice(-2).join('/')}:${n.callFrame.lineNumber + 1}`;
      for (const [pt, n, ms] of globalThis.__samp) { const p = pt - base; if (p < t0g - 5 || p > t1 + 5) continue; self.set(fn(n), (self.get(fn(n)) ?? 0) + ms); let k = n.id; const seen = new Set(); while (k !== undefined) { const m = byId.get(k); const f = fn(m); if (!seen.has(f)) { tot.set(f, (tot.get(f) ?? 0) + ms); seen.add(f); } k = parent.get(k); } }
      const top = (m) => [...m].sort((a, z) => z[1] - a[1]).slice(0, 40).map(([k, v]) => `${v.toFixed(1)}ms ${k}`);
      fs.writeFileSync(`${out}/gapprof.txt`, `gap ${big[1]} ms ending at page ${t1} (g ${big[2]}, x ${big[3]}); profile clock base ${base.toFixed(0)}\nSELF\n${top(self).join('\n')}\nTOTAL\n${top(tot).join('\n')}\n`);
      console.log('GAPPROF written'); } } }
if (gaps) for (const k of gaps.list) console.log('  GAP>50', JSON.stringify(k));
for (const s of said) console.log('  SAID', s);
await b.close();
