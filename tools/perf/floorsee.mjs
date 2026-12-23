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
 * --false asks the OTHER question (the lead, 12-23: 5-5's crux): in every gap that kills, does something that is no foothold look like one? A bank painted behind, near the
 * height he goes at: one long edge with moss, earth or wood under it. Or an even, light sheet there, with no edge at all. The whole crossing is read, however many planks he goes by. About 1 min a stage and shape.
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
  for (let k = 0; k < 80 && same < 4; k++) {
    same = (await page.evaluate((q) => window.__floorsee.steady(q), s)) ? same + 1 : 0;
    if (same >= 4) break;
    await page.evaluate(() => window.__floorsee.held(true));
    await page.clock.runFor(120);
    await page.evaluate(() => window.__floorsee.held(false));
    await sleep(80);
  }
  return same;
}
/** --false: in every crossing that kills, a long flat edge that is no foothold (floorsee.page.js gaps, edge). RED: on 0.45 of the crossing, FLAT px of it with no wide break.
 *  The bars were set by eye on 12-23, on 5-5 1a3873977a, 5-6 2c7cd7ddec, 5-8 6bd22bcf2d and 5-9 c8b769f100: RED on all a stranger or the lead fell for (5-5's crux
 *  x 18,373 and 9,480 between the great roots; 5-6 x 11,290 to 11,570 and 17,290 to 17,750; 5-9 x 2,302; and the far painting's meadow on 5-5 at 394ca35032: x 6,560,
 *  8,400 under the baskets, 13,126 and 13,645 from the vines), never on ferns in a row (5-5 x 8,965: 0.44) nor on the night's mist in 5-8 (nothing of 80 px) */
const FLAT = 115, ground = (l) => (l.force < 48 || l.part < 0.4 ? 0 : l.part >= 0.45 && l.run >= FLAT ? 2 : l.run >= 90 ? 1 : 0);
/** ...and an even, light SHEET is ground too, or water, with no edge at all (READ-1 and the lead, 12-23: 5-5 x 5,150 to 6,800, things stood on it along one level line; 5-6 from
 *  its stair, x 9,133, the field under a bridged drop 200 px below him). EVEN: its colour moves less than this over 260 x 90 px; LIGHT: as light as this or lighter (a dark
 *  one is a hole). Asked in every crossing, and from every floor for what lies under him. On the joined builds of that morning: 5-5 0.5 to 4.9 at 140 to 171, the stair 4.9 at
 *  114, 5-9 between two banks (x 2,394) 4.9 at 107; 5-6's crossings 10 and more; the night of 5-8 as even as any, at 92 at the most.
 *  BEFORE YOU MOVE LIGHT: the margin is thin. A real fault stands at 103 (5-5 x 21,245) and 107 (5-9), the harmless night at 92: open the stills on both sides first */
const EVEN = 5.5, LIGHT = 100, sheetRed = (w) => !!w && w.even < EVEN && w.light >= LIGHT;
/** RED by the bar and looked at by a person, who saw no ground there: said on its line, and not counted (the lead, 12-23). Each at the height it was looked at,
 *  within 30 px: another edge at the same place is RED as any other */
const LOOKED = [
  { stage: '5-5', shape: 'upright', x: 7930, y: 2140, was: 'the foot of the far trees' },
  { stage: '5-5', shape: 'upright', x: 6360, y: 2100, was: 'flowers over the mist' },
  { stage: '5-5', shape: 'upright', x: 6120, y: 2384, was: 'flowers over the mist, the lead on b3ffceed29' },
  { stage: '5-5', shape: 'upright', x: 18373, y: 842, was: 'the edge of the far hill' },
  { stage: '5-5', shape: 'upright', x: 18463, y: 842, was: 'the edge of the far hill' },
];
/** SHEETS looked at by the lead on ENG-LIGHT's 14fa1d833 with the join's 8d5a191f1 (12-23, 12:05 PM ET): mist with the dark under it, no line a child would land on. Each only as it
 *  was then: at that place, and no evener than it was (`even`); worse, it is RED again */
const SHEETS = [
  { stage: '5-5', shape: 'sideways', x: 17587, even: 5.0 }, { stage: '5-5', shape: 'upright', x: 6360, even: 4.7 }, { stage: '5-5', shape: 'upright', x: 20695, even: 2.9 },
  { stage: '5-5', shape: 'upright', x: 20803, even: 4.1 }, { stage: '5-5', shape: 'upright', x: 3430, even: 5.1 },
  // (and on the join's 1a956c44b, Easy, 12:32 PM ET)
  { stage: '5-5', shape: 'upright', x: 17587, even: 3.6 }, { stage: '5-5', shape: 'upright', x: 22021, even: 1.9 },
  // (FOREST, 5-7: the hills and far crowns right of the great tree, where the earth ends at x 2,930; no top edge a foot would trust. One picture behind every floor there, so
  //  marked by where the patch lies, not by the floor: twelve lines on 1a956c44b, sixteen on b3ffceed29, whose floors stand elsewhere)
  { stage: '5-7', patch: 2880, even: 3.7 },
];
const passed = (stage, shape, x, w) => SHEETS.some((k) => k.stage === stage && w.even >= k.even - 0.15 && (k.patch ? w.x >= k.patch : k.shape === shape && Math.abs(k.x - x) < 20));
const from = (at) => (at === 0 ? 'from its near end' : at === 1 ? 'from its far end' : at === 2 ? 'gliding on past the foothold it begins at' : `in the air, ${at} of the way`);
async function falseOnes(page, stage, shape, setting) {
  const rows = [], restless = [];
  for (const q of await page.evaluate(() => window.__floorsee.gaps())) {
    if (only && !only.split(',').some((x) => q.x0 <= Number(x) && q.x1 >= Number(x))) continue;
    if ((await settled(page, { x0: q.x0 - 20, x1: q.x0 - 8, y: q.ya })) < 4) restless.push(Math.round(q.x0));
    const r = await page.evaluate((z) => window.__floorsee.lookFalse(z), q);
    let worst = r.looks.filter((l) => l.false).map((l) => ({ ...l.false, at: l.at, share: l.real ? l.false.force / l.real : 0, real: l.real })).sort((p, z) => ground(z) - ground(p) || z.run - p.run)[0];
    const flat = r.looks.map((l) => ({ ...l.sheet, at: l.at })).filter((w) => w.even !== undefined && sheetRed(w)).sort((p, z) => p.even - z.even)[0];
    if (flat && arg('--shots', '')) { const z = await page.evaluate(([v, at]) => window.__floorsee.stillFalse(v, at), [q, flat.at]); fs.writeFileSync(path.join(out, `sheet-${stage}-${shape}-${setting}-gap-${Math.round(q.x0)}.jpg`), Buffer.from(z.u.split(',')[1], 'base64')); }
    const ok = flat && passed(stage, shape, q.x0, flat);
    if (flat) { if (!ok) reds++; console.log(ok ? 'known, looked at by the lead:' : 'RED', stage, shape, setting, `gap ${Math.round(q.x0)} to ${Math.round(q.x1)}: an even, light sheet by x ${flat.x}, y ${flat.y} (its colour moves ${flat.even.toFixed(1)}, light ${Math.round(flat.light)}), seen ${from(flat.at)}`); }
    // (a hop too short for a floor to show in it, and no part of a longer crossing: nothing to mistake, and not counted)
    if (!worst) continue;
    // (one a leap over his feet may be a ledge he tries for or a far tree's crown: LOOK, never RED)
    const high = r.looks.filter((l) => l.high && ground(l.high) === 2).map((l) => ({ ...l.high, at: l.at, real: l.real })).sort((p, z) => z.run - p.run)[0];
    if (ground(worst) < 2 && high) worst = { ...high, over: true };
    const v = ['ok', 'LOOK', 'RED'][worst.over ? 1 : ground(worst)];
    const seen = v === 'RED' && LOOKED.find((k) => k.stage === stage && k.shape === shape && Math.abs(k.x - q.x0) < 20 && Math.abs(k.y - worst.y) < 30);
    if (v === 'RED' && !seen) reds++;
    rows.push({ stage, shape, setting, ...r, worst, verdict: v, ...(flat && !ok ? { flat } : {}), ...(seen ? { known: seen.was } : {}) });
    if (v !== 'ok') console.log(seen ? `known, looked at (${seen.was}):` : v, stage, shape, setting, `gap ${Math.round(q.x0)} to ${Math.round(q.x1)}, floors at ${Math.round(q.ya)} and ${Math.round(q.yb)}:`, `${worst.over ? 'a ledge painted over his feet' : 'false ground'} at ${worst.y} on ${worst.part.toFixed(2)} of it, ${worst.run} px unbroken, force ${worst.force.toFixed(0)} (a floor here ${worst.real.toFixed(0)}), seen ${from(worst.at)}`);
    if (arg('--shots', '') ) { const z = await page.evaluate(([v, at]) => window.__floorsee.stillFalse(v, at), [q, worst.at]); fs.writeFileSync(path.join(out, `false-${stage}-${shape}-${setting}-${Math.round(q.x0)}.jpg`), Buffer.from(z.u.split(',')[1], 'base64')); }
  }
  // (the sheet once more, from every floor: one line for each field, where it is evenest)
  const down = [];
  for (const s of (await page.evaluate(() => window.__floorsee.list())).filter((z) => !z.shut)) {
    if (only && !only.split(',').some((x) => s.x0 <= Number(x) && s.x1 >= Number(x))) continue;
    if ((await settled(page, s)) < 4) restless.push(Math.round((s.x0 + s.x1) / 2));
    const w = await page.evaluate((z) => window.__floorsee.lookDown(z), s);
    if (w) down.push({ stage, shape, setting, from: Math.round((s.x0 + s.x1) / 2), y: s.y, sheet: w });
    if (sheetRed(w) && arg('--shots', '')) { const u = await page.evaluate(([v, f]) => window.__floorsee.stillDown(v, f), [s, w.facing]); fs.writeFileSync(path.join(out, `sheet-${stage}-${shape}-${setting}-${Math.round((s.x0 + s.x1) / 2)}-${Math.round(s.y)}.jpg`), Buffer.from(u.split(',')[1], 'base64')); }
  }
  fs.writeFileSync(path.join(out, `sheet-${stage}-${shape}-${setting}.json`), down.map((r) => JSON.stringify(r)).join('\n') + '\n');
  const fields = [];
  for (const d of down.filter((r) => sheetRed(r.sheet)).sort((a, b) => a.sheet.even - b.sheet.even)) if (!fields.some((f) => Math.abs(f.sheet.x - d.sheet.x) < 500 && Math.abs(f.sheet.y - d.sheet.y) < 300)) fields.push(d);
  reds += fields.filter((d) => !passed(stage, shape, d.from, d.sheet)).length;
  for (const d of fields.sort((a, b) => a.from - b.from)) console.log(passed(stage, shape, d.from, d.sheet) ? 'known, looked at by the lead:' : 'RED', stage, shape, setting, `from x ${d.from}, y ${Math.round(d.y)}: an even, light sheet under him by x ${d.sheet.x}, y ${d.sheet.y} (its colour moves ${d.sheet.even.toFixed(1)}, light ${Math.round(d.sheet.light)})`);
  // (a picture that never came to rest is no reading: on a busy machine 5-6's field read 8 for its 3, 12-23)
  if (restless.length) { reds++; console.log('RED', stage, shape, setting, `NOT READ, the picture never came to rest: x ${restless.join(', ')}`); }
  console.log(stage, shape, setting, `${rows.length} gaps that kill, ${rows.filter((r) => (r.verdict === 'RED' && !r.known) || r.flat).length} RED`);
  fs.writeFileSync(path.join(out, `false-${stage}-${shape}-${setting}.json`), rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
}
const verdict = (r) => { const v = r.listed ? r.with : r.seen + r.loose; return v < (r.listed ? 0.05 : 0.1) ? 'RED' : v < 0.6 ? 'LOOK' : 'ok'; };
/** --ledges: LISTED for a person's eye, never RED: no bar has been set by one yet. The strongest line at each height once, from the floor it shows strongest from */
async function ledges(page, stage, shape, setting) {
  const all = [], real = [];
  for (const s of (await page.evaluate(() => window.__floorsee.list())).filter((z) => !z.shut && !z.no)) {
    if (only && !only.split(',').some((x) => s.x0 <= Number(x) && s.x1 >= Number(x))) continue;
    await settled(page, s);
    const r = await page.evaluate((q) => window.__floorsee.ledges(q), s);
    if (r.real) real.push(r.real);
    for (const l of r.out) all.push({ ...l, real: r.real, from: s });
  }
  real.sort((a, b) => a - b);
  const seen = [];
  for (const l of all.sort((a, b) => b.force - a.force)) if (!seen.some((q) => Math.abs(q.x - l.x) < 160 && Math.abs(q.y - l.y) < 14)) seen.push(l);
  for (const [n, l] of seen.slice(0, 12).entries()) {
    console.log('LEDGE', stage, shape, setting, `x ${l.x}, y ${l.y}: ${l.run} px unbroken, force ${l.force} (the floor he looks from ${l.real}), from x ${Math.round((l.from.x0 + l.from.x1) / 2)}, y ${Math.round(l.from.y)}`);
    if (arg('--shots', '')) { const u = await page.evaluate((q) => window.__floorsee.stillHere(q), l.from); fs.writeFileSync(path.join(out, `ledge-${stage}-${shape}-${setting}-${n}-${l.x}-${l.y}.jpg`), Buffer.from(u.split(',')[1], 'base64')); }
  }
  console.log(stage, shape, setting, `${seen.length} painted lines within a leap; the real floors' own tops: ${real[0]} at the least, ${real[real.length >> 1]} in the middle`);
}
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
  await page.evaluate(async () => { window.__restFrame = (await import('/src/game/cameraFollow.ts')).restFrame; window.__StillTiles = (await import('/src/game/stillTiles.ts')).StillTiles; });
  await page.addScriptTag({ path: path.join(here, 'floorsee.page.js') });
  // (a hall that falls out where he dug, pieces/dugHallPiece.ts, 7-6: read as he finds it, fallen. He steps out on its sill and waits)
  const whole = () => page.evaluate(() => {
    const g = window.__engine(), h = g.pieces?.find((q) => q.kind === 'dugHall' && q.mode !== 'open');
    if (h?.mode === 'whole') Object.assign(g.player, { x: h.hall.x0 + 120, y: h.hall.y, vx: 0, vy: 0, grounded: true, hp: g.player.maxHp });
    return h ? h.hall.falls?.squares ? 'falls' : 'waits for his picture' : '';
  });
  let state = await whole();
  for (let i = 0; i < 300 && state === 'falls'; i++) { await page.clock.runFor(100); state = await whole(); }
  if (state) console.log(state === 'falls' ? 'NOT FALLEN' : 'NOT DUG', stage, shape, setting, 'the hall is read whole: the floors he digs himself are not read');
  if (process.argv.includes('--ledges')) { await ledges(page, stage, shape, setting); await ctx.close(); return; }
  if (process.argv.includes('--false')) { await falseOnes(page, stage, shape, setting); await ctx.close(); return; }
  const every = await page.evaluate(() => window.__floorsee.list()), not = (k) => every.filter((s) => s.no === k).length;
  let list = every.filter((s) => !s.no);
  const [px, how, py] = arg('--plant', '').split(',');
  if (px) { list = list.filter((s) => s.x0 <= Number(px) && s.x1 >= Number(px) && !s.shut && (!py || s.y === Number(py))); await page.evaluate(([s, h]) => window.__floorsee.plant(s, h), [list[0], how]); }
  if (only) list = list.filter((s) => only.split(',').some((x) => s.x0 <= Number(x) && s.x1 >= Number(x)));
  const rows = [];
  let restless = 0;
  for (const s of list) {
    // (how far it has come, on stderr: a run that hangs is seen to)
    if (rows.length % 50 === 0) console.error(`  ${stage} ${shape} ${setting}: ${rows.length} of ${list.length}, ${Math.round((Date.now() - t0) / 1000)} s`);
    const same = await settled(page, s);
    if (same < 4) restless++;
    const r = await page.evaluate((q) => window.__floorsee.look(q), s); rows.push({ stage, shape, setting, ...(same < 4 ? { restless: true } : {}), ...r }); if (arg('--shots', '')) { const q = await page.evaluate((z) => window.__floorsee.still(z), s); fs.writeFileSync(path.join(out, `${stage}-${shape}-${setting}-${Math.round(s.x0)}-${s.id}.jpg`), Buffer.from(q.u.split(',')[1], 'base64')); fs.appendFileSync(path.join(out, 'boxes.txt'), `${stage}-${shape}-${setting}-${Math.round(s.x0)}-${s.id} ${q.b.x} ${Math.round(q.b.y + 64 * q.b.k)} ${q.b.w} ${q.b.k}
`); } }
  // the shut ones, last: he waits by each until it opens by itself, WAIT s of the stage at the most, and every one near him that has been open for half a
  // second by then (its picture all in) is judged there and then
  // (and one that opens and folds by itself, caught faint on its way at the one moment all are judged at: 5-8's petals, 12-23. Never seen all in, its RED stands)
  const left = rows.filter((r) => r.shut || (r.turns && !r.bad && verdict(r) === 'RED')), key = (q) => `${q.id} ${q.was ?? q.x0}`;
  const shot = async (q, name) => { if (arg('--shots', '')) { const z = await page.evaluate((v) => window.__floorsee.still(v), q); fs.writeFileSync(path.join(out, `${stage}-${shape}-${setting}-${Math.round(q.x0)}-${q.id}-${name}.jpg`), Buffer.from(z.u.split(',')[1], 'base64')); } };
  const been = new Map();
  /** a tenth of a second of the stage; nothing is drawn but what is judged */
  let stood = 0, clock = -1;
  const tick = async (s, walk) => {
    await page.evaluate(() => window.__floorsee.blind(true));
    await page.clock.runFor(100);
    // (the stage's clock must move, or this never ends: 5-7 on 12-23 stood 50 minutes behind a pop-up and said nothing)
    const c = await now(); stood = c === clock ? stood + 1 : 0; clock = c;
    if (stood > 50) throw new Error(`the stage's clock stands still at ${c.toFixed(1)} s, by the shut floor at x ${Math.round(s.x0)}`);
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
  console.log(stage, shape, setting, `${rows.length} stretches of ${new Set(rows.map((r) => r.id)).size} solids, ${rows.filter((r) => r.shut).length} shut and not judged, ${not('deep') ? `${not('deep')} of deep water's bottom not asked, ` : ''}${not('trunk') ? `${not('trunk')} trunk ends out of the picture not asked, ` : ''}${restless ? `${restless} never stood still, ` : ''}${secs} s`);
  await ctx.close();
}
let reds = 0;
const todo = stages.flatMap((s) => shapes.flatMap((o) => sets.map((d) => [s, o, d])));
await Promise.all(Array.from({ length: jobs }, async () => { while (todo.length) { const j = todo.shift(); try { await one(...j); } catch (err) { reds++; console.log('FAILED', ...j, err.message.slice(0, 200)); } } }));
console.log(reds ? `RED: ${reds}` : 'PASS');
await browser.close(); stop(); process.exit(reds ? 1 : 0);
