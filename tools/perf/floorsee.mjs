/**
 * CAN EVERY FLOOR BE SEEN? (the lead, 12-22: 5-3's two boughs in beat 2d lay behind a painted back wall; he stood on nothing, and every play and
 * the draw check passed them.) On the real page, for every top he can stand on, in stretches of about 240 px, he is stood there, the camera frames
 * him as in play, and two things are read along the top (floorsee.page.js):
 *   with   a solid the engine draws from its own lists: the finished picture with it and without it (and without any other floor on the same line there), the share of the top that changes
 *          (where no drop's mist lies on the floor, both pictures are drawn without it: with the floor gone it would fill the hole, dark on dark)
 *   seen   any solid: which drawing owns the pixels just under the top, and whether that drawing begins there (else the same picture runs on past
 *          it: a wall in front of it, or nothing drawn at all). The covering drawing is named
 * RED: with under 0.05, or, for a solid a piece draws itself, seen (counting what begins within 62 px over the top) under 0.1. LOOK: under 0.6; not
 * a fault by itself, open its still (--shots 1). Every RED is read again once he has walked there.
 * A floor shut when the stage starts (a singing leaf, a moon's step, a drawer) is judged as it opens, he waiting by it, then walking to it; one that opens for
 * neither (WAIT s, WALK s) is NOT judged, and counted as shut. NOT judged either: how WELL a floor stands off its background.
 *   node tools/perf/floorsee.mjs 5-3,5-4 [--setting normal,easy] [--shape upright,sideways] [--x 2300,2600] [--shots 1] [--out dir] [--jobs 4] [--port 5711] [--plant 14200,wall|none|mist[,y]] (a planted fault at x, on the floor at y: must be RED)
 * --false asks the OTHER question (the lead, 12-23: 5-5's crux): in every gap that kills, does something that is no foothold look like one? A bank painted behind, at the
 * height he goes at: one material under one long edge. RED: on 0.6 of the gap, 180 px of it unbroken, a change of 75; LOOK: 0.5, 150, 60. About 1 min a stage and shape.
 *   node tools/perf/floorsee.mjs 5-5 --false [the same options]
 * Exit 1 on a RED or a run that failed. About 1 to 3.5 minutes a stage and shape, four at a time. The same build reads the
 * same twice: everything is judged at one second of the stage's own time (START), the camera at rest, the pictures of the place all in.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const here = path.dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(import.meta.url)('playwright');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const stages = process.argv[2].split(','), out = arg('--out', '/tmp/floorsee'), port = Number(arg('--port', 5711)), jobs = Number(arg('--jobs', 4)), only = arg('--x', '');
const shapes = arg('--shape', 'upright,sideways').split(','), sets = arg('--setting', 'normal,easy').split(',');
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: path.join(here, '..', '..'), stdio: 'ignore', detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on('exit', stop);
for (let i = 0; i < 100; i++) { try { if ((await fetch(`http://127.0.0.1:${port}/`)).ok) break; } catch { /* not yet */ } await sleep(300); }
const browser = await chromium.launch({ args: ['--disable-accelerated-2d-canvas'] });
/** the stage's own second everything is judged at */
const START = 9;
/** ... and how long he waits by a floor that is shut (s) */
const WAIT = 14, WALK = 5;
const VIEW = { upright: { width: 400, height: 880 }, sideways: { width: 880, height: 400 } };
/** he is stood at `s` and the picture waited for: the same three times running, up to about 4 s. A place's light has backdrops of its own, which come in and then FADE
 *  in by the clock: it runs meanwhile, the stage held still. How often it was the same (2: it stands) */
async function settled(page, s) {
  let same = 0;
  for (let k = 0; k < 24 && same < 2; k++) {
    same = (await page.evaluate((q) => window.__floorsee.steady(q), s)) ? same + 1 : 0;
    if (same >= 2) break;
    await page.evaluate(() => window.__floorsee.held(true));
    await page.clock.runFor(120);
    await page.evaluate(() => window.__floorsee.held(false));
    await sleep(40);
  }
  return same;
}
/** --false: in every gap that kills, a long flat edge that is no foothold (floorsee.page.js gaps, edge). Its bars were set by eye on 5-5 at 77b63e138, 17 gaps
 *  seen sideways: those whose bank read as ground were RED, the mist's edges and the flowers were not */
async function falseOnes(page, stage, shape, setting) {
  const rows = [];
  for (const q of await page.evaluate(() => window.__floorsee.gaps())) {
    if (only && !only.split(',').some((x) => q.x0 <= Number(x) && q.x1 >= Number(x))) continue;
    await settled(page, { x0: q.x0 - 20, x1: q.x0 - 8, y: q.ya });
    const r = await page.evaluate((z) => window.__floorsee.lookFalse(z), q);
    const worst = r.looks.filter((l) => l.false).map((l) => ({ ...l.false, at: l.at, share: l.real ? l.false.force / l.real : 0, real: l.real })).sort((p, z) => z.run * Math.min(1, z.share) - p.run * Math.min(1, p.share))[0];
    const v = !worst ? 'ok' : worst.part >= 0.6 && worst.run >= 180 && worst.force >= 75 ? 'RED' : worst.part >= 0.5 && worst.run >= 150 && worst.force >= 60 ? 'LOOK' : 'ok';
    if (v === 'RED') reds++;
    rows.push({ stage, shape, setting, ...r, worst, verdict: v });
    if (v !== 'ok') console.log(v, stage, shape, setting, `gap ${Math.round(q.x0)} to ${Math.round(q.x1)}, floors at ${Math.round(q.ya)} and ${Math.round(q.yb)}:`, `false ground at ${worst.y} on ${worst.part.toFixed(2)} of it, ${worst.run} px unbroken, force ${worst.force.toFixed(0)} (a floor here ${worst.real.toFixed(0)}), seen ${['from its near end', 'over its middle', 'from its far end'][worst.at]}`);
    if (arg('--shots', '') && worst) { const z = await page.evaluate(([v, at]) => window.__floorsee.stillFalse(v, at), [q, worst.at]); fs.writeFileSync(path.join(out, `false-${stage}-${shape}-${setting}-${Math.round(q.x0)}.jpg`), Buffer.from(z.u.split(',')[1], 'base64')); }
  }
  console.log(stage, shape, setting, `${rows.length} gaps that kill, ${rows.filter((r) => !r.worst).length} too small to look at`);
  fs.writeFileSync(path.join(out, `false-${stage}-${shape}-${setting}.json`), rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
}
const verdict = (r) => { const v = r.listed ? r.with : r.seen + r.loose; return v < (r.listed ? 0.05 : 0.1) ? 'RED' : v < 0.6 ? 'LOOK' : 'ok'; };
async function one(stage, shape, setting) {
  const t0 = Date.now(), ctx = await browser.newContext({ viewport: VIEW[shape], deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  // (its own dice, the same every run: the same page twice reads the same)
  await ctx.addInitScript((s) => { localStorage.setItem('sloth_difficulty', s); let q = 7; Math.random = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; window.__dice = () => { q = 7; }; }, setting);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('PAGE', stage, e.message.slice(0, 160)));
  const T0 = Date.UTC(2026, 9, 30, 12);
  await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
  const id = () => page.evaluate(() => (typeof window.__engine === 'function' ? window.__engine()?.currentStage?.config?.id : null)).catch(() => null);
  for (let i = 0; i < 200 && !(await page.evaluate(() => typeof window.__play === 'function')); i++) { await page.clock.runFor(200); await sleep(250); }
  for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(150); }
  for (let k = 0; k < 4 && (await id()) !== stage; k++) { await page.evaluate((q) => { window.__dice(); window.__play(q); }, stage); for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(250); } }
  if ((await id()) !== stage) throw new Error(`${stage} did not start`);
  // (judged at one moment of the stage's own time, to the tick, however long its pictures took: what a piece moves by itself, a polite chair's bob on the
  //  beat, stands the same in every run)
  const now = () => page.evaluate(() => window.__engine().gameTime);
  for (let i = 0; i < 16; i++) { if ((await now()) < START - 0.6) await page.clock.runFor(500); await sleep(120); }
  for (let i = 0; i < 400 && (await now()) < START - 1e-6; i++) await page.clock.runFor(16);
  const at = await now();
  if (Math.abs(at - START) > 0.02) console.log('LATE', stage, shape, setting, `judged at ${at.toFixed(2)} s of the stage, not ${START}`);
  await page.addScriptTag({ path: path.join(here, 'floorsee.page.js') });
  if (process.argv.includes('--false')) { await falseOnes(page, stage, shape, setting); await ctx.close(); return; }
  let list = await page.evaluate(() => window.__floorsee.list());
  const [px, how, py] = arg('--plant', '').split(',');
  if (px) { list = list.filter((s) => s.x0 <= Number(px) && s.x1 >= Number(px) && !s.shut && (!py || s.y === Number(py))); await page.evaluate(([s, h]) => window.__floorsee.plant(s, h), [list[0], how]); }
  if (only) list = list.filter((s) => only.split(',').some((x) => s.x0 <= Number(x) && s.x1 >= Number(x)));
  const rows = [];
  let restless = 0;
  for (const s of list) {
    const same = await settled(page, s);
    if (same < 2) restless++;
    const r = await page.evaluate((q) => window.__floorsee.look(q), s); rows.push({ stage, shape, setting, ...(same < 2 ? { restless: true } : {}), ...r }); if (arg('--shots', '')) { const q = await page.evaluate((z) => window.__floorsee.still(z), s); fs.writeFileSync(path.join(out, `${stage}-${shape}-${setting}-${Math.round(s.x0)}-${s.id}.jpg`), Buffer.from(q.u.split(',')[1], 'base64')); fs.appendFileSync(path.join(out, 'boxes.txt'), `${stage}-${shape}-${setting}-${Math.round(s.x0)}-${s.id} ${q.b.x} ${Math.round(q.b.y + 64 * q.b.k)} ${q.b.w} ${q.b.k}
`); } }
  // the shut ones, last: he waits by each until it opens by itself, WAIT s of the stage at the most, and every one near him that has been open for half a
  // second by then (its picture all in) is judged there and then
  const left = rows.filter((r) => r.shut), key = (q) => `${q.id} ${q.was ?? q.x0}`;
  const shot = async (q, name) => { if (arg('--shots', '')) { const z = await page.evaluate((v) => window.__floorsee.still(v), q); fs.writeFileSync(path.join(out, `${stage}-${shape}-${setting}-${Math.round(q.x0)}-${q.id}-${name}.jpg`), Buffer.from(z.u.split(',')[1], 'base64')); } };
  const been = new Map();
  /** a tenth of a second of the stage; nothing is drawn but what is judged */
  const tick = async (s, walk) => {
    await page.evaluate(() => window.__floorsee.blind(true));
    await page.clock.runFor(100);
    const open = await page.evaluate(([q, all, w]) => window.__floorsee.wait(q, all, w), [s, left, walk]);
    await page.evaluate(() => window.__floorsee.blind(false));
    const n = new Map(open.map((q) => [key(q), (been.get(key(q)) ?? 0) + 1]));
    been.clear();
    for (const [k, v] of n) been.set(k, v);
    if (n.size && ![...n].some(([k, v]) => k === key(s) && v >= 5) && !walk) return;
    for (const q of open) if (n.get(key(q)) >= 5) {
      const k = left.findIndex((r) => key(r) === key(q));
      Object.assign(left[k], await page.evaluate((z) => window.__floorsee.look(z, true), q), { shut: false, opened: true });
      left.splice(k, 1);
      await shot(q, 'open');
    }
  };
  const hold = async (s, go, secs) => { const k = go > 0 ? 'ArrowRight' : 'ArrowLeft', t = await now(); await page.keyboard.down(k); for (const end = t + secs; (await now()) < end && (await s()); ); await page.keyboard.up(k); };
  while (left.length) {
    const s = left[0], t = await now();
    been.clear();
    while (left[0] === s && (await now()) < t + WAIT) await tick(s, false);
    // (it does not come to one who stands: he walks to it, as the last flower's light wants, 5-8. Every one that opens on his way is judged)
    if (left[0] === s) await hold(async () => { await tick(s, true); return left[0] === s; }, await page.evaluate((q) => (q.x0 + q.x1) / 2 - window.__engine().player.x, s), WALK);
    if (left[0] === s) left.shift(); // (it never opened for him: said as shut)
  }
  // a RED is said only once he has WALKED there: some light lies only where he has been (5-8's great flower), and he was set down
  for (const r of rows) if (!r.shut && !r.bad && !r.opened && verdict(r) === 'RED' && !px) {
    const go = await page.evaluate((q) => window.__floorsee.back(q), r);
    if (!go) continue;
    await page.evaluate(() => window.__floorsee.blind(true));
    const there = () => page.evaluate(([q, d]) => ((q.x0 + q.x1) / 2 - window.__engine().player.x) * d < 20, [r, go]);
    await hold(async () => { await page.clock.runFor(100); return !(await there()); }, go, 6);
    await page.evaluate(() => window.__floorsee.blind(false));
    if (await there()) { Object.assign(r, await page.evaluate((z) => window.__floorsee.look(z, true), { ...r }), { walked: true, set: r.listed ? r.with : r.seen + r.loose }); await shot(r, 'walked'); }
  }
  for (const r of rows) {
    if (r.shut) r.verdict = 'shut'; else if (r.bad) r.verdict = 'RED';
    else r.verdict = verdict(r);
    if (r.verdict === 'RED' || r.verdict === 'LOOK') console.log(r.verdict, stage, shape, setting, `x ${Math.round(r.x0)} to ${Math.round(r.x1)}, y ${r.y}, ${r.art ?? r.style ?? r.type} ${r.type} #${r.id}`, r.bad ?? `${r.listed ? `with ${r.with.toFixed(2)}` : `seen ${(r.seen + r.loose).toFixed(2)}`}, under its top: ${r.under[0]}`);
    if (r.verdict === 'RED') reds++;
  }
  const secs = Math.round((Date.now() - t0) / 1000);
  fs.writeFileSync(path.join(out, `${stage}-${shape}-${setting}.json`), rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  console.log(stage, shape, setting, `${rows.length} stretches of ${new Set(rows.map((r) => r.id)).size} solids, ${rows.filter((r) => r.shut).length} shut and not judged, ${restless ? `${restless} never stood still, ` : ''}${secs} s`);
  await ctx.close();
}
let reds = 0;
const todo = stages.flatMap((s) => shapes.flatMap((o) => sets.map((d) => [s, o, d])));
await Promise.all(Array.from({ length: jobs }, async () => { while (todo.length) { const j = todo.shift(); try { await one(...j); } catch (err) { reds++; console.log('FAILED', ...j, err.message.slice(0, 200)); } } }));
console.log(reds ? `RED: ${reds}` : 'PASS');
await browser.close(); stop(); process.exit(reds ? 1 : 0);
