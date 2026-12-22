// THE LINES TRACE, on the real page (ENG-WATCH3): every card Dot really puts up on a stage, where, for how long, and how it ended, with the
// first-timer bot playing the PAGE's engine (reference/qa-reports/DIRECT-47B/trace/pagebot47.mjs's shell). The page runs on a clock of its
// own: each page frame is `--frame` ms, whatever this machine can do, so a run is the same every time, takes seconds, and a slow phone is
// played exactly: 33.34 (30 frames a second: full speed), 100 (10 frames a second, three game steps each: the game keeps real time) or 300
// (three steps in three times their time: the game at a THIRD of its speed; past three steps a frame the engine drops the rest).
// The bot's thumb runs on the stage's own steps, so the PLAY is the same at every speed and only the cards can differ.
//   node tools/inspect/linesPage.mjs --port 5199 --stages 4-7,4-8 [--bots adult:normal,kid:easy] [--shape upright|sideways] [--frame 33.34]
//        [--seed 1] [--layout 1] [--out rows.jsonl] [--why]
//        [--draw --shots dir --cards story:L,lesson:rope:1] (a still at 2x of each named card, half a second after it lands; the play waits for it)
// `vite --port N` runs in the tree under test, started AFTER its last checkout (vite serves a file changed since as a second module, and the
// hook would sit on the wrong one). One line a card, then the bar: each of the stage's own lines and its wayside card ONCE and WHOLE.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const port = arg('--port', '5199'), stages = arg('--stages', '4-7').split(','), bots = arg('--bots', 'adult:normal,kid:easy').split(',');
const orient = arg('--shape', 'upright'), frame = +arg('--frame', '33.34'), seed = arg('--seed', '1'), layout = arg('--layout', '1');
const out = arg('--out', ''), shots = arg('--shots', ''), want = arg('--cards', '').split(',').filter(Boolean), draw = process.argv.includes('--draw'), why = process.argv.includes('--why');
if (out) fs.writeFileSync(out, '');
const vp = orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const b = await chromium.launch();
let bad = 0;

/** the page's own clock, once the stage is up: frames, timers and the time of day all move by `frame` ms a frame, as fast as they are done */
function virtualClock([frame, draw, why]) {
  const R = { raf: window.requestAnimationFrame.bind(window), caf: window.cancelAnimationFrame.bind(window), now: performance.now.bind(performance), st: window.setTimeout.bind(window), ct: window.clearTimeout.bind(window), date: Date.now.bind(Date) };
  const VC = (window.__VC = { on: false, draw, why, frames: 0, stop: false });
  let t = 0, date0 = 0, inStep = false, steps = 0, id = 1e9;
  let cbs = new Map();
  const timers = new Map();
  // (timers set before the switch, the goal card's among them, are carried over with the time they have left)
  const early = new Map();
  const STEP = 1000 / 30;
  performance.now = () => (!VC.on ? R.now() : inStep ? VC.t0 + steps * STEP : t);
  Date.now = () => (VC.on ? date0 + (t - VC.t0) : R.date());
  window.requestAnimationFrame = (f) => { if (!VC.on) return R.raf((n) => (VC.on ? window.requestAnimationFrame(f) : f(n))); const k = ++id; cbs.set(k, f); return k; };
  window.cancelAnimationFrame = (k) => { cbs.delete(k); R.caf(k); };
  window.setTimeout = (f, ms = 0, ...a) => { if (typeof f !== 'function') return R.st(f, ms, ...a); if (!VC.on) { const q = { at: R.now() + ms, f: () => f(...a) }; const k = R.st(() => { early.delete(k); q.f(); }, ms); early.set(k, q); return k; } const k = ++id; timers.set(k, { at: t + ms, f: () => f(...a) }); return k; };
  window.clearTimeout = (k) => { timers.delete(k); early.delete(k); R.ct(k); };
  VC.step = (f) => { inStep = VC.on; try { return f(); } finally { steps++; inStep = false; } };
  const done = new MessageChannel();
  const turn = () => new Promise((r) => { done.port1.onmessage = () => r(); done.port2.postMessage(0); });
  VC.start = () => {
    t = R.now(); VC.t0 = t; date0 = R.date(); steps = 0; VC.on = true;
    for (const [k, q] of early) { R.ct(k); timers.set(k, q); }
    early.clear();
    (async () => {
      while (!VC.stop) {
        t += frame;
        for (const [k, q] of [...timers].sort((x, y) => x[1].at - y[1].at)) if (q.at <= t && timers.delete(k)) q.f();
        const now = cbs; cbs = new Map();
        for (const f of now.values()) f(t);
        VC.frames++;
        VC.each?.();
        // (React's renders and effects, which the page does between its frames)
        await turn(); await turn();
        if (VC.frames % 50 === 0) await new Promise((r) => R.st(r, 0));
        while (VC.hold) await new Promise((r) => R.st(r, 5));
      }
    })();
  };
}

/** a reader's hands, on the stage's time: a card that says it waits is tapped after 2 s, a find's card is closed after 2 s */
function reader(want) {
  const VC = window.__VC;
  const shot = new Set();
  let since = -1, find = -1, was = '';
  VC.each = () => {
    const g = window.__E?.gameTime ?? 0;
    const c = want.length ? window.__CARDS[window.__CARDS.length - 1] : null;
    if (c?.land && !c.end && !shot.has(c.key) && want.includes(c.key) && g - c.land.g >= 0.5) { shot.add(c.key); window.__SHOT = c.key; VC.hold = true; }
    const bub = document.querySelector('.dg-bub');
    // (each card is read for itself: the tap's lesson can move from a card cut to the next one)
    if (bub?.textContent !== was) { was = bub?.textContent; since = -1; }
    if (bub?.textContent.includes("I'll wait")) {
      if (since < 0) since = g;
      else if (g - since > 2) { bub.click(); since = -1; }
    } else since = -1;
    const close = [...document.querySelectorAll('button')].find((q) => q.textContent.trim() === 'Close');
    if (close) { if (find < 0) find = VC.frames; else if ((VC.frames - find) * 33 > 2000) { close.click(); find = -1; } } else find = -1;
  };
}

async function run(stage, bot, setting) {
const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: shots ? 2 : 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(virtualClock, [frame, draw, why]);
await ctx.addInitScript(([d, stage, bot, setting, seed]) => {
  try { localStorage.setItem('sloth_difficulty', d); for (let w = 1; w <= 10; w++) localStorage.setItem(`sloth_story_w${w}`, '1'); } catch {}
  const PB = (window.__PB = { hooked: false, started: false, done: '', frames: 0, lives: [], hits: [], rescues: 0, err: '', respawns: 0, last: null });
  (async () => {
    for (let k = 0; k < 600 && !PB.hooked; k++) {
      try {
        const em = await import('/src/game/engine.ts');
        // (what the page's own queue does with every card: DotGuide.tsx's sees the screen, the bot's shadow does not)
        const dg = await import('/src/game/dotGuide.ts');
        const ls = await import('/src/game/lessons.ts');
        const LOG = (window.__CARDS = []);
        const where = () => { const e = window.__E; return e ? { g: +e.gameTime.toFixed(2), x: Math.round(e.player.x) } : { g: 0, x: 0 }; };
        const drain = dg.GuideQueue.prototype.drain;
        dg.GuideQueue.prototype.drain = function () {
          const evs = drain.call(this);
          // (--why: each spot where a wayside card waits, and what for)
          if (this.seesScreen && window.__VC.why && (this.__k = (this.__k ?? 0) + 1) % 6 === 0) {
            const w = this.waiting.find((q) => q.line.key.startsWith('story:'));
            if (!w && this.__w && this.cur?.line.key !== this.__w.line.key) (window.__WHY ??= []).push({ ...where(), why: `GONE unsaid: ${this.__w.line.key}, waited until ${Math.round(this.__w.until)}, now ${Math.round(this.lastTick)}, held ${!!this.__w.heldFor} back ${!!this.__w.back} at ${this.__w.at} heard ${JSON.stringify([...this.heard].filter(([q]) => q.startsWith(this.__w.line.text.toLowerCase().slice(0, 6))))}` });
            this.__w = w;
            if (w) {
              const v = this.lastEnv, E = window.__E;
              const soon = v?.lessonSoon?.(w.line);
              const id = soon ? ls.lessonAhead(E.lessonScene(), E.lessonSeen ?? new Set(), 2 * w.line.text.length * 40) : null;
              const why = [v?.laidWhole?.(w.line) && 'own line ahead', soon && `lesson ${id ?? 'waiting'}`, v?.danger && 'danger', v?.hold && 'hold', v?.hush?.(w.line) && 'hushed', this.cur && `up ${this.cur.line.key.slice(0, 24)}`, v?.nearGoal?.() && 'near goal'].filter(Boolean).join(', ') || 'free';
              const W = (window.__WHY ??= []);
              if (W[W.length - 1]?.why !== why) W.push({ ...where(), why });
            }
          }
          if (this.seesScreen) for (const ev of evs) {
            const l = ev.show.line;
            if (ev.type === 'start') LOG.push({ n: ev.show.n, key: l.key, text: l.text, kind: l.kind, source: l.source, laid: !!l.laid, teach: !!l.stageTeach, soon: !!l.soon, mech: l.mech, read: dg.readMs(l.text), start: where() });
            else { const c = [...LOG].reverse().find((q) => q.n === ev.show.n); if (c) { c.end = where(); c.why = ev.why; } }
          }
          return evs;
        };
        const land = dg.GuideQueue.prototype.onScreen;
        dg.GuideQueue.prototype.onScreen = function (now) {
          const was = this.cur?.onScreen;
          const r = land.call(this, now);
          if (this.seesScreen && !was && this.cur?.onScreen) { const c = LOG.find((q) => q.n === this.cur.n); if (c) c.land = where(); }
          return r;
        };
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
          cb.onLesson = (...a) => { const v = ol?.(...a); try { r.dot.lesson(a[0], a[2] ?? !!(P.player.climbing || P.player.isVineSwinging || P.player.hanging)); } catch {} return v; };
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
        if (!window.__VC.draw) em.GameEngine.prototype.render = function () {};
        em.GameEngine.prototype.update = function (dt) { return window.__VC.step(() => play.call(this, dt)); };
        const play = function (dt) {
          if (inBot || this.currentStage?.config?.id !== stage || PB.done) return U.call(this, inBot ? DT : dt);
          window.__E = this;
          if (!run) {
            if (!PB.starting && (this.inputGrace ?? 0) <= 0 && document.documentElement.dataset.hudCard !== '1') { PB.starting = true; window.__VC.hold = true; start(this).finally(() => (window.__VC.hold = false)).catch((e) => { PB.err = String(e?.stack ?? e).slice(0, 600); PB.done = 'error'; }); }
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
page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
const wall = Date.now();
await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${stage}&layout=${layout}`, { timeout: 300000 });
// (the page goes onto its own clock once the stage is up, and stands still while the bot's code loads)
await page.waitForFunction(() => !!window.__PB?.hooked && !!window.__E, null, { timeout: 60000 });
await page.evaluate(([f, want]) => { new Function(`return (${f})`)()(want); window.__VC.start(); }, [String(reader), shots ? want : []]);
if (shots) fs.mkdirSync(shots, { recursive: true });
let st;
for (;;) {
  await new Promise((r) => setTimeout(r, 250));
  const card = shots ? await page.evaluate(() => window.__SHOT ?? null) : null;
  if (card) {
    await page.waitForTimeout(400).catch(() => {});
    await page.screenshot({ path: `${shots}/${stage}-${setting}-${orient}-${card.replace(/[^a-z0-9.]+/gi, '-').slice(0, 40)}.jpg`, type: 'jpeg', quality: 80 });
    await page.evaluate(() => { window.__SHOT = null; window.__VC.hold = false; });
  }
  st = await page.evaluate(() => ({ done: window.__PB.done, err: window.__PB.err, g: window.__E.gameTime, x: Math.round(window.__E.player.x), steps: window.__PB.frames, frames: window.__VC.frames }));
  if (st.done || st.g > 1200 || Date.now() - wall > 600000) break;
}
// (and on to the clear card, 25 s of the stage at most: a closing line is said at the door, which waits for it)
const cards = await page.evaluate(async () => { const f = window.__VC.frames, g = window.__E.gameTime; while (window.__E.gameTime < g + 25 && window.__VC.frames < f + 2500 && !/STAGE CLEARED/i.test(document.body.innerText)) await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); window.__VC.stop = true; return window.__CARDS; });
const play = await page.evaluate(async () => { const { engineGuideLine } = await import('/src/game/dotLines.ts'); const ws = await import('/src/game/wayside.ts'); const cf = window.__E.currentStage.config; return { way: ws.waysideApplies(cf) ? ws.stageLine(cf.worldIndex, cf.miniIndex)?.text : undefined, lives: window.__PB.lives.length, hits: window.__PB.hits.length, rescues: window.__PB.rescues, why: window.__WHY ?? [], hints: (window.__E.proto?.hints ?? []).map((h) => ({ x: h.x, text: engineGuideLine(h.text, window.__E.currentStage.config.id, { dot: true })?.text ?? h.text, own: !!(h.teach || h.story || h.warn), shown: !!h.shown })) }; });
await ctx.close();
const up = (c) => (c.end ? c.end.g - (c.land ?? c.start).g : Infinity);
const whole = (c) => !!c.land && (up(c) * 1000 >= Math.min(c.read, 1e9) - 60 || c.why === 'done' || c.why === 'tapped' || !c.end);
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9 ]+/g, '').trim();
// the bar: the stage's own lines and the wayside cards, each once and whole; a line seen in part or twice is named
const own = cards.filter((c) => c.laid || c.teach || c.key.startsWith('story:'));
const names = [...new Set(own.map((c) => c.key))];
const faults = [], notes = [];
for (const k of names) {
  const cs = own.filter((c) => c.key === k && c.land);
  if (!cs.length) faults.push(`NEVER ON SCREEN ${k}`);
  else if (cs.length > 1) faults.push(`${cs.length} TIMES ${k} (${cs.map((c) => `x${c.land.x} up ${up(c).toFixed(1)} s ${c.why ?? 'to the end'}`).join(', ')})`);
  // (a level's line the game itself takes down, its want calmed or its door gone through, has had its moment: named, no fault)
  else if (!whole(cs[0]) && cs[0].why === 'cleared' && cs[0].key.startsWith('engine:')) notes.push(`${k} went with its moment (up ${up(cs[0]).toFixed(1)} s of ${(cs[0].read / 1000).toFixed(1)})`);
  else if (!whole(cs[0])) faults.push(`CUT ${k} (x${cs[0].land.x} up ${up(cs[0]).toFixed(1)} s of ${(cs[0].read / 1000).toFixed(1)}, ${cs[0].why})`);
}
for (const h of play.hints) if (h.own && h.shown && !cards.some((c) => c.land && norm(c.text) === norm(h.text))) faults.push(`NOT SAID x${h.x} "${h.text.slice(0, 40)}"`);
if (play.way && !cards.some((c) => c.land && c.key.startsWith('story:L'))) faults.push(`THE STAGE'S WAYSIDE LINE NOT SAID "${play.way.slice(0, 40)}"`);
bad += faults.length ? 1 : 0;
const row = { stage, bot, setting, shape: orient, frame, end: st.done, err: st.err, g: +st.g.toFixed(1), steps: st.steps, frames: st.frames, wall: Math.round((Date.now() - wall) / 1000), lives: play.lives, hits: play.hits, rescues: play.rescues, errs, faults, cards };
if (out) fs.appendFileSync(out, JSON.stringify(row) + '\n');
console.log(`${stage} ${bot} ${setting} ${orient} frame ${frame}: ${st.done || 'no end'} ${row.g} s, ${st.steps} steps in ${st.frames} frames, wall ${row.wall} s, lives ${row.lives} hits ${row.hits} rescues ${row.rescues}, page errors ${errs.length}${st.err ? ` ERR ${st.err}` : ''}`);
for (const c of cards) console.log(`  ${String(c.start.g).padStart(6)}s x${String(c.start.x).padEnd(6)} ${c.land ? `up ${Number.isFinite(up(c)) ? up(c).toFixed(1) : 'end'}/${(c.read / 1000).toFixed(1)} s` : 'not seen'} ${(c.why ?? '-').padEnd(7)} ${c.key.slice(0, 34).padEnd(34)} ${c.text.slice(0, 60)}`);
for (const w of play.why) console.log(`  WAITS ${w.g}s x${w.x} ${w.why}`);
for (const n of notes) console.log(`  NOTE ${n}`);
console.log(`  ${faults.length ? `BAR FAIL: ${faults.join('; ')}` : 'BAR PASS'}`);
}
for (const s of stages) for (const q of bots) { const [bot, setting] = q.split(':'); try { await run(s, bot, setting); } catch (e) { bad++; console.log(`${s} ${q}: ERROR ${String(e).slice(0, 300)}`); } }
await b.close();
console.log(`linesPage: ${stages.length * bots.length} runs, ${bad} with a fault`);
process.exit(bad ? 1 : 0);
