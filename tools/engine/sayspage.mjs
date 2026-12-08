/**
 * WHAT A LEVEL SAYS REACHES THE PAGE (ENG-33H): the real game page at phone size, the real DotGuide, the words read off the bubble in
 * the DOM. A stage whose last giant is a CLOSING is played the way a player plays its end: Pokey stands at the closing until the stamp
 * has broken the wall, walks on at a run and stands short of the exit. A closing NOSE TO NOSE (gait.ts GaitClosing.nose) is played as
 * its player plays it: he stands where its old fixed mark was (gait.ts noseMark; since ENG-33R it comes to him wherever he waits), lets the earlier bodies of
 * the creature go and the closing's own come (as the bots do: he stands and waits, however long they take to walk off), holds
 * through its stand and its sniff, stays as it walks on over him, and follows it out behind its hindmost foot. Every story line the stage's data lays (the engine hands it
 * over with `who`), and every MUST (a lesson he needs to pass, StageHint.warn: on every help setting; ENG-33Q), must come up on the card; the run prints when each was said and when it was on the card, and fails on one that
 * never was.
 *   node tools/engine/sayspage.mjs <stage id> [toy] [port] [setting,setting] [help,help] [all]
 * `all`: first every story line the stage lays BEFORE the closing, each in turn: he is stood 150 px short of its place for 2 s,
 * walks past it at a run for 600 px and stands 14 s (the ground under that place; whatever walks there walks, and may catch him).
 * `toy`: the page is lent the says row under that id (tools/engine/gaitBoot.ts __GAIT_ROW 'says'; the id must be no direct level of
 * the game); `toy=nose`: the nose row with words instead (__GAIT_ROW 'nosesays': a closing nose to nose); without it the stage is the game's own. Settings: normal, easy. Help: default (nothing stored, what a new player gets:
 * Tips on Normal, Help on Easy; LESSONS D50), help, tips, quiet (Skip tips). By default both settings, each on its default and on
 * Skip tips. No stage is named in this file: it is handed one.
 */
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const stage = args[0], toy = args[1] === 'toy' || args[1] === 'toy=nose', toyRow = args[1] === 'toy=nose' ? 'nosesays' : 'says', rest = args.slice(toy ? 2 : 1);
if (!stage) { console.error('usage: node tools/engine/sayspage.mjs <stage id> [toy] [port] [normal,easy] [tips,quiet]'); process.exit(2); }
const port = Number(rest[0] || 5271), settings = (rest[1] || 'normal,easy').split(','), helps = (rest[2] || 'default,quiet').split(','), all = rest[3] === 'all';
/** the help settings by the name the menu gives them, and as stored (dotGuideHelp.ts) */
const HELP = { help: ['Help', 'teach'], tips: ['Tips', 'reminders'], quiet: ['Skip tips', 'quiet'] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const setting of settings) for (const help of helps) {
  if (help !== 'default' && !HELP[help]) { console.log(`no help setting "${help}"`); bad++; continue; }
  const tag = `${stage}${toy ? (toyRow === 'says' ? ' (the says row)' : ' (the nose row with words)') : ''} ${setting} ${help === 'default' ? `its default (${setting === 'easy' ? 'Help' : 'Tips'})` : HELP[help][0]}`;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(([s, d, h, t]) => {
    if (t) { globalThis.__GAIT_SLOT = s; globalThis.__GAIT_ROW = t; }
    try { localStorage.setItem('sloth_difficulty', d); if (h) localStorage.setItem('sloth_dot_help', h); } catch { /* none */ }
  }, [stage, setting, help === 'default' ? '' : HELP[help][1], toy ? toyRow : '']);
  if (toy) await ctx.route(/\/src\/main\.tsx(\?.*)?$/, async (r) => {
    const resp = await r.fetch();
    r.fulfill({ response: resp, body: `import "/tools/engine/gaitBoot.ts";\n${await resp.text()}` });
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?layout=1`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(3000);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    // (vite's first load of a new import can reload the page: every read here tolerates a page whose hooks are not up yet)
    await page.evaluate((s) => typeof window.__play === 'function' && window.__play(s, 1), stage).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : null; const g = e?.pieces?.find((q) => q.kind === 'gait'); return !!(g && g.runs[g.runs.length - 1].def.closing); }).catch(() => false);
  }
  if (!ok) { console.log(`${tag}: no engine, or the stage's last giant is no closing`); bad++; await ctx.close(); continue; }
  for (let t = Date.now(); Date.now() - t < 20000; ) { if (!(await page.getByText(/This stage:/).count().catch(() => 0))) break; await sleep(500); }
  await page.evaluate((every) => {
    const e = window.__engine(), piece = e.pieces.find((q) => q.kind === 'gait'), close = piece.runs[piece.runs.length - 1];
    const end = e.currentStage.exitTotemX - 60;
    // (NOSE TO NOSE: his place is where its old fixed mark was, gait.ts noseMark: it comes to him there, ENG-33R; any other closing: a
    //  little way into its stretch, as before)
    const cd = close.def, nose = !!cd.closing?.nose, stand = nose ? cd.x + cd.dir * (cd.far + cd.stride) : cd.from + 100;
    // (`all`: the legs before the closing, one for each story line laid short of it: its place, and the ground under it)
    //  (and each MUST it lays, a lesson he needs to pass, StageHint.warn: on the card on every help setting, ENG-33Q)
    const legs = !every ? [] : (e.proto?.hints ?? []).filter((h) => (h.story || h.warn) && h.x < close.def.from).map((h) => h.x).sort((a, b) => a - b).map((x) => {
      const under = e.currentStage.platforms.filter((f) => f.x <= x && x <= f.x + f.width);
      return { x, y: under.length ? Math.max(...under.map((f) => f.y)) - e.player.height : close.def.y, t: -1 };
    });
    const G = (window.__says = { nose, cameAt: -1, x: legs.length ? legs[0].x - 150 : stand, y: legs.length ? legs[0].y : close.def.y, legs, leg: 0, end, done: false, t0: e.gameTime, said: [], cards: [], bub: '' });
    const og = e.callbacks.onGuide;
    e.callbacks.onGuide = function (text, s, passed, opts) {
      if (text && !passed) G.said.push({ t: +(e.gameTime - G.t0).toFixed(1), x: Math.round(e.player.x), text: String(text), story: opts?.who ?? null, laid: !!opts?.laid, must: !!opts?.warn });
      return og?.apply(this, arguments);
    };
    const U = Object.getPrototypeOf(e).update;
    e.update = function (dt) {
      const p = this.player;
      let walking = false;
      const L = G.legs[G.leg];
      if (L) {
        // (a leg: 2 s short of the line's place, past it at a run for 600 px, 14 s standing; then the next, or the closing)
        if (L.t < 0) L.t = this.gameTime;
        const t = this.gameTime - L.t;
        if (t > 2 && G.x < L.x + 600) { G.x = Math.min(L.x + 600, G.x + 200 * dt); walking = true; }
        if (t > 2 + 750 / 200 + 14) {
          G.leg++;
          const N = G.legs[G.leg];
          G.x = N ? N.x - 150 : stand;
          G.y = N ? N.y : close.def.y;
        }
      } else {
        // (when the closing's own body came: the earlier bodies had gone by then. The page's wait is counted from here)
        if (G.cameAt < 0 && close.s.phase !== 'wait') G.cameAt = +(this.gameTime - G.t0).toFixed(1);
        if (close.s.broke) {
          // (NOSE TO NOSE: it walks on over him; he stays until its hindmost foot has passed him and follows a pace behind that foot)
          const there = nose && close.s.phase !== 'gone', rear = cd.dir > 0 ? Math.min(...close.feet) : Math.max(...close.feet);
          const to = there ? Math.max(G.x, Math.min(end, rear - 110)) : end;
          const was = G.x;
          G.x = Math.min(to, G.x + 200 * dt);
          walking = G.x > was;
        }
        G.done = G.x >= end;
      }
      p.x = G.x; p.y = G.y; p.vy = 0; p.grounded = true; p.vx = walking ? 200 : 0;
      if (this.lives < 5) this.lives = 9;
      U.call(this, dt);
      p.x = G.x; p.y = G.y; p.vy = 0; p.grounded = true;
      // (the words on the card now, read off the page)
      const bub = [...document.querySelectorAll('.dg-bub')].map((b) => b.textContent.trim()).join(' | ');
      if (bub !== G.bub) { G.bub = bub; G.cards.push({ t: +(this.gameTime - G.t0).toFixed(1), x: Math.round(G.x), text: bub }); }
    };
  }, all);
  // (the wait: the legs, then as long as the earlier bodies take to go (up to 240 s), then 150 s from the closing's own body's coming)
  for (let t = Date.now(), came = 0; ; ) {
    const st = await page.evaluate(() => ({ done: window.__says.done, came: window.__says.cameAt >= 0, legs: window.__says.leg < window.__says.legs.length })).catch(() => ({}));
    if (st.done) break;
    if (st.came && !came) came = Date.now();
    if (st.legs ? Date.now() - t > 400000 : came ? Date.now() - came > 150000 : Date.now() - t > (all ? 640000 : 240000)) break;
    await sleep(1000);
  }
  // (he stands short of the exit: the lines said on the way have the time two cards take, one after the other, and a breath)
  await sleep(22000);
  const out = await page.evaluate(() => { const G = window.__says, c = window.__engine().pieces.find((q) => q.kind === 'gait').runs.at(-1); return { said: G.said, cards: G.cards, done: G.done, nose: G.nose, cameAt: G.cameAt, held: +c.s.held.toFixed(1), phase: c.s.phase, broke: c.s.broke, misses: c.s.misses, trod: c.trod }; });
  console.log(`\n${tag}: he ${out.done ? 'walked to the end' : 'DID NOT reach the end'}${out.nose ? ` (a closing nose to nose: he stood on the mark; its body came ${out.cameAt} s after he was put down; wall broken ${out.broke}; misses ${out.misses}, feet on him ${out.trod}; it is now '${out.phase}')` : ''}`);
  if (!out.done) bad++;
  console.log('  THE CARDS (s since he was put down, his x, the words in the bubble):');
  for (const c of out.cards) console.log(`    ${String(c.t).padStart(5)}  x ${c.x}  ${c.text ? `"${c.text.slice(0, 110)}"` : '(no card)'}`);
  const laid = out.said.filter((s) => s.story || s.must);
  console.log(`  THE ENGINE SAID ${out.said.length} lines, ${laid.length} of them story lines the stage lays or musts:`);
  if (!laid.length) { console.log('    NONE: this stage lays no story line here'); bad++; }
  for (const s of laid) {
    const head = s.text.slice(0, 24);
    const up = out.cards.find((c) => c.t >= s.t - 0.2 && c.text.includes(head));
    if (!up) bad++;
    console.log(`    ${s.story ?? 'MUST'} at ${s.t} s (x ${s.x})${s.laid || s.must ? '' : ' [not marked laid]'}: "${s.text.slice(0, 70)}" -> ${up ? `ON THE CARD at ${up.t} s (${(up.t - s.t).toFixed(1)} s after)` : 'NEVER ON THE CARD'}`);
  }
  await ctx.close();
}
await browser.close();
try { process.kill(-vite.pid); } catch { /* gone */ }
console.log(`\n${bad ? `FAIL: ${bad} fault(s)` : 'PASS: every story line the stage lays, and every must, came up on the card'}`);
process.exit(bad ? 1 : 0);
