/**
 * A STAGE'S LAST STORY LINE IS NEVER LOST AT THE EXIT (ENG-33N): the real game page at phone size, the real DotGuide, the words read
 * off the bubble in the DOM, and the Stage Cleared card as the page shows it. A FAST player's end of a stage: he is stood a little
 * short of the place of the stage's last-but-one story line (the last, where it lays one only) for 2 s, then goes at a run's pace
 * (physics.ts PHYS.maxRun, 285 px/s) straight to the open door, saying both lines on the way. The run prints when each line was
 * said, when it was on the card and for how long before the Stage Cleared card, when he reached the door and when the stage cleared;
 * it FAILS when the stage's last story line was not on the card for its reading time (dotGuide.ts readMs: 1.5 s and half a second a
 * word, 4 s at least) before the clear.
 *   node tools/engine/doorpage.mjs <stage id> [port] [setting,setting] [help,help]
 * Settings: normal, easy. Help: default (what a new player gets: Tips on Normal, Help on Easy), help, tips, quiet (Skip tips). By
 * default both settings, each on its default and on Skip tips. He is moved by the script (the stage's goal counts as met, nothing in
 * his way stops him, the stage's earlier lines count as said on his way here, and the phone has tapped a card away before): this run
 * asks only what the door does with the lines. No stage is named in this file: it is handed one.
 */
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const [stage, portArg, settingsArg, helpsArg] = process.argv.slice(2);
if (!stage) { console.error('usage: node tools/engine/doorpage.mjs <stage id> [port] [normal,easy] [default,quiet]'); process.exit(2); }
const port = Number(portArg || 5281), settings = (settingsArg || 'normal,easy').split(','), helps = (helpsArg || 'default,quiet').split(',');
const HELP = { help: ['Help', 'teach'], tips: ['Tips', 'reminders'], quiet: ['Skip tips', 'quiet'] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readS = (text) => Math.max(4, 1.5 + 0.5 * ((text.trim().match(/\S+/g) ?? []).length));

const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const setting of settings) for (const help of helps) {
  if (help !== 'default' && !HELP[help]) { console.log(`no help setting "${help}"`); bad++; continue; }
  const tag = `${stage} ${setting} ${help === 'default' ? `its default (${setting === 'easy' ? 'Help' : 'Tips'})` : HELP[help][0]}`;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(([d, h]) => {
    // (a player this far in has tapped one of her cards away: her card no longer waits for the first tap, dotGuideHelp.ts tapLearned)
    try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_dot_tapped', '1'); if (h) localStorage.setItem('sloth_dot_help', h); } catch { /* none */ }
  }, [setting, help === 'default' ? '' : HELP[help][1]]);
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
    ok = await page.evaluate((s) => { const e = typeof window.__engine === 'function' ? window.__engine() : null; return e?.currentStage?.config?.id === s && (e.proto?.hints ?? []).some((h) => h.story); }, stage).catch(() => false);
  }
  if (!ok) { console.log(`${tag}: no engine, or the stage lays no story line`); bad++; await ctx.close(); continue; }
  for (let t = Date.now(); Date.now() - t < 20000; ) { if (!(await page.getByText(/This stage:/).count().catch(() => 0))) break; await sleep(500); }
  await page.evaluate(() => {
    const e = window.__engine();
    const laid = (e.proto?.hints ?? []).filter((h) => h.story).sort((a, b) => a.x - b.x), last = laid[laid.length - 1], first = laid[laid.length - 2] ?? last;
    const under = (x) => { const f = e.currentStage.platforms.filter((q) => q.x <= x && x <= q.x + q.width); return f.length ? Math.max(...f.map((q) => q.y)) - e.player.height : e.player.y; };
    const door = e.currentStage.exitTotemX;
    // (every line the stage says before these two was said long ago, on his way here: he is put down past their places)
    for (const h of e.proto?.hints ?? []) if (h !== first && h !== last && h.x <= first.x) h.shown = true;
    const G = (window.__door = { x: first.x - 150, y: under(first.x), door, t0: e.gameTime, tRun: -1, said: [], cards: [], bub: '', doorAt: -1, clearAt: -1, clearCard: -1, last: last.text, wall0: performance.now() });
    // (the stage's goal counts as met: this run asks what the door does with the lines, not what the goal is)
    e.currentStage.config.targetCount = 0;
    const og = e.callbacks.onGuide, ov = e.callbacks.onVictory;
    e.callbacks.onGuide = function (text, s, passed, opts) {
      if (text && !passed) G.said.push({ t: +(e.gameTime - G.t0).toFixed(2), x: Math.round(e.player.x), text: String(text), story: opts?.who ?? null, laid: !!opts?.laid });
      return og?.apply(this, arguments);
    };
    e.callbacks.onVictory = function () { if (G.clearAt < 0) G.clearAt = +(e.gameTime - G.t0).toFixed(2); return ov?.apply(this, arguments); };
    const U = Object.getPrototypeOf(e).update;
    e.update = function (dt) {
      const p = this.player, t = this.gameTime - G.t0;
      let walking = false;
      // (2 s standing short of the first line's place, then at a run's pace to the door; at the door the engine has him)
      if (G.doorAt < 0) {
        if (t > 2) { G.x = Math.min(G.door, G.x + 285 * dt); walking = true; }
        p.x = G.x; p.y = G.y; p.vy = 0; p.grounded = true; p.vx = walking ? 285 : 0;
      }
      if (this.lives < 5) this.lives = 9;
      U.call(this, dt);
      if (G.doorAt < 0 && this.exitTotemReached) G.doorAt = +(this.gameTime - G.t0).toFixed(2);
      if (G.doorAt < 0) { p.x = G.x; p.y = G.y; p.vy = 0; p.grounded = true; }
    };
    // (the words on the card and the Stage Cleared card, read off the page every frame the page draws, whatever the engine is doing)
    const watch = () => {
      const now = +(e.gameTime - G.t0).toFixed(2);
      const bub = [...document.querySelectorAll('.dg-bub')].map((b) => b.textContent.trim()).join(' | ');
      if (bub !== G.bub) { G.bub = bub; G.cards.push({ t: now, wall: +((performance.now() - G.wall0) / 1000).toFixed(2), text: bub }); }
      if (G.clearCard < 0 && /STAGE CLEARED/i.test(document.body.textContent ?? '')) { G.clearCard = +((performance.now() - G.wall0) / 1000).toFixed(2); G.cards.push({ t: now, wall: G.clearCard, text: '[THE STAGE CLEARED CARD]' }); }
      if (G.clearCard < 0 || performance.now() - G.wall0 < (G.clearCard + 3) * 1000) requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  });
  // (to the door and through the clear, 60 s at most; then 3 s more of the page)
  for (let t = Date.now(); Date.now() - t < 60000; ) {
    const st = await page.evaluate(() => ({ clear: window.__door.clearCard >= 0 })).catch(() => ({}));
    if (st.clear) break;
    await sleep(500);
  }
  await sleep(3500);
  const out = await page.evaluate(() => { const G = window.__door; return { said: G.said, cards: G.cards, doorAt: G.doorAt, clearAt: G.clearAt, clearCard: G.clearCard, last: G.last }; });
  console.log(`\n${tag}: he reached the door at ${out.doorAt} s; the stage cleared at ${out.clearAt} s of game time${out.doorAt >= 0 && out.clearAt >= 0 ? ` (${(out.clearAt - out.doorAt).toFixed(1)} s at the door)` : ''}; the Stage Cleared card ${out.clearCard >= 0 ? `was on the page ${out.clearCard} s of the clock in` : 'NEVER CAME'}`);
  if (out.clearCard < 0) bad++;
  console.log('  THE PAGE (game s since he was put down, clock s, the words in the bubble):');
  for (const c of out.cards) console.log(`    ${String(c.t).padStart(6)}  ${String(c.wall).padStart(6)}  ${c.text ? (c.text.startsWith('[') ? c.text : `"${c.text.slice(0, 110)}"`) : '(no card)'}`);
  const laid = out.said.filter((s) => s.story);
  console.log(`  THE ENGINE SAID ${out.said.length} lines, ${laid.length} of them story lines the stage lays:`);
  for (const s of laid) {
    const head = s.text.slice(0, 24), need = readS(s.text);
    const i = out.cards.findIndex((c) => c.wall >= 0 && c.text.includes(head));
    // (how long it was on the page: to the next change of the bubble that takes it down, or to the Stage Cleared card, whichever first)
    let upFor = -1;
    if (i >= 0) {
      const off = out.cards.slice(i + 1).find((c) => !c.text.includes(head));
      upFor = +((off ? off.wall : out.cards[out.cards.length - 1].wall + 3) - out.cards[i].wall).toFixed(1);
    }
    const isLast = s.text === out.last, ok = i >= 0 && upFor >= need - 0.15;
    if (isLast && !ok) bad++;
    console.log(`    ${s.story} at ${s.t} s (x ${s.x}): "${s.text.slice(0, 60)}" (reads in ${need.toFixed(1)} s) -> ${i < 0 ? 'NEVER ON THE CARD' : `ON THE CARD at ${out.cards[i].t} s, for ${upFor} s before it was taken down or covered`}${isLast ? (ok ? '  [the last line: OK]' : '  [THE LAST LINE: LOST OR CUT SHORT]') : ''}`);
  }
  if (!laid.some((s) => s.text === out.last)) { console.log('    the stage\'s last story line was never said by the engine'); bad++; }
  await ctx.close();
}
await browser.close();
try { process.kill(-vite.pid); } catch { /* gone */ }
console.log(`\n${bad ? `FAIL: ${bad} fault(s)` : 'PASS: the stage\'s last story line was on the card for its reading time before the Stage Cleared card, every run'}`);
process.exit(bad ? 1 : 0);
