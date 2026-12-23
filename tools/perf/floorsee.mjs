/**
 * CAN EVERY FLOOR BE SEEN? (the lead, 12-22: 5-3's two boughs in beat 2d lay behind a painted back wall; he stood on nothing, and every play and
 * the draw check passed them.) On the real page, for every top he can stand on, in stretches of about 240 px, he is stood there, the camera frames
 * him as in play, and two things are read along the top (floorsee.page.js):
 *   with   a solid the engine draws from its own lists: the finished picture with it and without it (and without any other floor on the same line there), the share of the top that changes
 *          (where no drop's mist lies on the floor, both pictures are drawn without it: with the floor gone it would fill the hole, dark on dark)
 *   seen   any solid: which drawing owns the pixels just under the top, and whether that drawing begins there (else the same picture runs on past
 *          it: a wall in front of it, or nothing drawn at all). The covering drawing is named
 * RED: with under 0.05, or, for a solid a piece draws itself, seen (counting what begins within 62 px over the top) under 0.1. LOOK: under 0.6; not
 * a fault by itself, open its still (--shots 1).
 * NOT judged: solids that are shut when the stage starts (polite chairs, singing leaves), counted as such; how WELL a floor stands off its background.
 *   node tools/perf/floorsee.mjs 5-3,5-4 [--setting normal,easy] [--shape upright,sideways] [--x 2300,2600] [--shots 1] [--out dir] [--jobs 4] [--port 5711] [--plant 14200,wall|none|mist[,y]] (a planted fault at x, on the floor at y: must be RED)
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
const VIEW = { upright: { width: 400, height: 880 }, sideways: { width: 880, height: 400 } };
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
  let list = await page.evaluate(() => window.__floorsee.list());
  const [px, how, py] = arg('--plant', '').split(',');
  if (px) { list = list.filter((s) => s.x0 <= Number(px) && s.x1 >= Number(px) && !s.shut && (!py || s.y === Number(py))); await page.evaluate(([s, h]) => window.__floorsee.plant(s, h), [list[0], how]); }
  if (only) list = list.filter((s) => only.split(',').some((x) => s.x0 <= Number(x) && s.x1 >= Number(x)));
  const rows = [];
  let restless = 0;
  for (const s of list) {
    // (the same picture three times running, a moment apart; up to about 4 s)
    let same = 0;
    for (let k = 0; k < 40 && same < 2; k++) { same = (await page.evaluate((q) => window.__floorsee.steady(q), s)) ? same + 1 : 0; if (same < 2) await sleep(60); }
    if (same < 2) restless++;
    const r = await page.evaluate((q) => window.__floorsee.look(q), s); rows.push({ stage, shape, setting, ...(same < 2 ? { restless: true } : {}), ...r }); if (arg('--shots', '')) { const q = await page.evaluate((z) => window.__floorsee.still(z), s); fs.writeFileSync(path.join(out, `${stage}-${shape}-${setting}-${Math.round(s.x0)}-${s.id}.jpg`), Buffer.from(q.u.split(',')[1], 'base64')); fs.appendFileSync(path.join(out, 'boxes.txt'), `${stage}-${shape}-${setting}-${Math.round(s.x0)}-${s.id} ${q.b.x} ${Math.round(q.b.y + 64 * q.b.k)} ${q.b.w} ${q.b.k}
`); } }
  for (const r of rows) {
    if (r.shut) r.verdict = 'shut'; else if (r.bad) r.verdict = 'RED';
    else { const v = r.listed ? r.with : r.seen + r.loose; r.verdict = v < (r.listed ? 0.05 : 0.1) ? 'RED' : v < 0.6 ? 'LOOK' : 'ok'; }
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
