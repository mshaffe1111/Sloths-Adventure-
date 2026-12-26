/**
 * IS EVERY THING HE LOOKS FOR REALLY SEEN? (the lead, 12-24: 7-8's painted tower hid its flags, its heart and Meeca's album, and the gray look, every painted flag; every play and the draw check
 * passed them.) On the real page, for every flag, heart, petal and find that a stage lays, he is stood near it, the camera frames him as in play, and the same moment is drawn twice: with
 * the thing, and without it (thingsee.page.js). What changes is what can be seen of it, whatever is drawn before or after it.
 * RED: under a quarter of what a whole one shows (WHOLE below), or a mean change under 30 of 255. LOOK: under half, or under 45: open its still (--shots 1). A RED is read again from another
 * place. What a stage keeps back till something happens (held by a piece, buried) is said and not judged; so is a thing with no floor near it.
 * GRAY: the level still wears the gray look, which paints its own paper flags over all of it: never a pass (--gray ok while it is built).
 * A thing that its own piece draws and that stays in the picture when it is taken out of the engine's list (a petal under a stone bird, a bird that is the way out) is counted, not judged.
 * NOT judged: whether it is in the way he goes, or hidden by one of the page's own buttons.
 *   node tools/perf/thingsee.mjs 7-8,7-7 [--setting normal,easy] [--shape upright,sideways] [--shots 1] [--out dir] [--jobs 4] [--port 5731] [--gray ok] [--plant wall|veil] (a planted fault: must be RED)
 *   ... 7-9,7-10 --played 1   the sure hand's run (thingroad.mts; World 7) is played again on the page, and each thing is looked at while it is there: a hall's petals, a fight's flag, a petal dug free
 * Exit 1 on a RED, on gray, or on a run that failed.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const here = path.dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(import.meta.url)('playwright');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const stages = process.argv[2].split(','), out = arg('--out', '/tmp/thingsee'), port = Number(arg('--port', 5731)), jobs = Number(arg('--jobs', 4)), shapes = arg('--shape', 'upright,sideways').split(','), sets = arg('--setting', 'normal,easy').split(','), plant = arg('--plant', '');
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: path.join(here, '..', '..'), stdio: 'ignore', detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on('exit', stop);
for (let i = 0; i < 100; i++) { try { if ((await fetch(`http://127.0.0.1:${port}/`)).ok) break; } catch { /* not yet */ } await sleep(300); }
const browser = await chromium.launch({ args: ['--disable-accelerated-2d-canvas'] }), START = 9, VIEW = { upright: { width: 400, height: 880 }, sideways: { width: 880, height: 400 } };
/** what a whole one shows is about 4,000 px for a flag and its ring, 2,200 for a heart, 1,300 for a petal, each with its glow: under a quarter of it is hidden, under half is to be looked at */
const WHOLE = { flag: 4000, heart: 2200, petal: 1300 };
/** (on a bright sky its ring hardly shows: a level's own better quarter says what a whole one is there, down to a third of the usual; under that, all of them are hidden, not pale) */
const own = (rows, what) => { const a = rows.filter((q) => q.what === what && q.area !== undefined).map((q) => q.area).sort((x, y) => x - y), w = WHOLE[what] ?? 400; return a.length < 4 ? w : Math.min(w, Math.max(w / 3, a[Math.floor(a.length * 0.75)])); };
const verdict = (r, t, w = WHOLE[t.what] ?? 400) => { return r.none ? 'NO FLOOR NEAR' : r.area < w / 4 || r.strong < 30 ? 'RED' : r.area < w / 2 || r.strong < 45 ? 'LOOK' : 'ok'; };
let reds = 0, failed = 0; const all = [];
async function one(stage, shape, setting) {
  const ctx = await browser.newContext({ viewport: VIEW[shape], deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((s) => { localStorage.setItem('sloth_difficulty', s); let q = 7; Math.random = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; window.__dice = () => { q = 7; }; }, setting);
  const page = await ctx.newPage(); page.on('pageerror', (x) => console.log('PAGE', stage, x.message.slice(0, 160)));
  const T0 = Date.UTC(2026, 9, 30, 12); await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
  const id = () => page.evaluate(() => (typeof window.__engine === 'function' ? window.__engine()?.currentStage?.config?.id : null)).catch(() => null);
  for (let i = 0; i < 200 && !(await page.evaluate(() => typeof window.__play === 'function')); i++) { await page.clock.runFor(200); await sleep(250); }
  for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(150); }
  for (let k = 0; k < 4 && (await id()) !== stage; k++) { await page.evaluate((q) => { window.__dice(); window.__play(q); }, stage); for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(250); } }
  if ((await id()) !== stage) throw new Error(`${stage} did not start`);
  const now = () => page.evaluate(() => window.__engine().gameTime);
  for (let i = 0; i < 16; i++) { if ((await now()) < START - 0.6) await page.clock.runFor(500); await sleep(120); }
  for (let i = 0; i < 400 && (await now()) < START - 1e-6; i++) await page.clock.runFor(16);
  await page.addScriptTag({ path: path.join(here, 'thingsee.page.js') });
  if (arg('--played', '')) { await played(page, stage, shape, setting); await ctx.close(); return; }
  const gray = await page.evaluate(() => window.__thingsee.gray()), list = await page.evaluate(() => window.__thingsee.list()); if (plant) await page.evaluate((h) => window.__thingsee.plant(h), plant);
  const tag = `${stage} ${shape} ${setting}`, rows = [];
  for (const t of list) {
    if (t.waits) { rows.push({ ...t, verdict: 'waits' }); continue; }
    let r = await page.evaluate((i) => window.__thingsee.look(i), t.i), v = verdict(r, t);
    // (its pictures may still be on their way: a moment, and again; then from another place)
    for (let k = 0; k < 4 && v === 'RED'; k++) { await sleep(250); r = await page.evaluate(([i, n]) => window.__thingsee.look(i, n), [t.i, k > 1 ? 1 : 0]); v = verdict(r, t); }
    rows.push({ ...t, ...r, verdict: v });
    if (v !== 'ok' && arg('--shots', '')) fs.writeFileSync(path.join(out, `${stage}-${shape}-${setting}-${t.say.replace(/\W+/g, '-')}.jpg`), Buffer.from((await page.evaluate(() => window.__thingsee.still())).split(',')[1], 'base64'));
  }
  const whole = Object.fromEntries([...new Set(rows.map((q) => q.what))].map((k) => [k, own(rows, k)]));
  for (const q of rows) if (!q.waits) {
    q.verdict = verdict(q, q, whole[q.what]);
    // (its own piece draws it, by its own row: taken out of the engine's list it is there all the same. Said, not judged; look at its still)
    if (q.verdict === 'RED' && q.own) q.verdict = 'its own';
    if (q.verdict === 'RED' || q.verdict === 'LOOK') console.log(q.verdict, tag, q.say, `x ${q.x}, y ${q.y}: ${q.area} px of about ${Math.round(whole[q.what])}, ${q.strong} strong, from ${q.at}`);
  }
  const n = (k) => rows.filter((r) => r.verdict === k).length, kinds = [...new Set(rows.map((r) => r.what))].map((k) => `${rows.filter((r) => r.what === k).length} ${k}`).join(', ');
  reds += n('RED'); if (gray) { console.log('GRAY', tag, 'still wears the gray look'); if (arg('--gray', '') !== 'ok') reds++; }
  console.log(`${n('RED') ? 'RED ' : 'seen'} ${tag}: ${kinds}; ${n('ok')} seen, ${n('LOOK')} to look at, ${n('RED')} not seen, ${n('waits')} kept back (${[...new Set(rows.filter((r) => r.waits).map((r) => r.waits))].join('; ') || 'none'}), ${n('its own')} drawn by a piece of their own (not judged), ${n('NO FLOOR NEAR')} with no floor near`);
  all.push({ stage, shape, setting, gray, rows }); await ctx.close();
}
async function played(page, stage, shape, setting) {
  const file = path.join(out, `road-${stage}-${setting}.json`), tag = `${stage} ${shape} ${setting}, played`;
  await (roads.get(file) ?? roads.set(file, new Promise((res, rej) => { const q = spawn('npx', ['tsx', path.join(here, 'thingroad.mts'), stage, setting, file], { cwd: path.join(here, '..', '..'), stdio: ['ignore', 'pipe', 'pipe'] }); let said = ''; q.stdout.on('data', (d) => { said += d; }); q.on('exit', (c) => (c ? rej(new Error(`no road: ${said.trim().slice(-160)}`)) : res())); })).get(file));
  await page.evaluate(([id, road]) => window.__thingsee.begin(id, road), [stage, JSON.parse(fs.readFileSync(file, 'utf8'))]); if (plant) await page.evaluate((h) => window.__thingsee.plant(h), plant);
  let r; do { r = await page.evaluate(() => window.__thingsee.on(90)); await sleep(15); } while (!r.things);
  const whole = Object.fromEntries([...new Set(r.things.map((q) => q.what))].map((k) => [k, own(r.things, k)])); let red = 0;
  for (const q of r.things) { q.verdict = verdict(q, q, whole[q.what]); if (q.verdict === 'RED' && q.own) q.verdict = 'its own'; if (q.verdict === 'RED') red++; if (q.verdict === 'RED' || q.verdict === 'LOOK') console.log(q.verdict, tag, q.key, `x ${q.x}, y ${q.y}: ${q.area} px of about ${Math.round(whole[q.what])}, ${q.strong} strong, best of ${q.looks} looks, he at ${q.at}, frame ${q.frame}`); }
  const made = r.things.filter((q) => q.made); reds += red;
  console.log(`${red ? 'RED ' : 'seen'} ${tag}: ${r.i} frames, put back on the road ${r.set} times; ${r.things.length} things looked at, ${made.length} of them made as he went (${[...new Set(made.map((q) => q.key.replace(/ \d+$/, '')))].map((k) => `${made.filter((q) => q.key.startsWith(k)).length} ${k}`).join(', ') || 'none'}); ${r.things.filter((q) => q.verdict === 'ok').length} seen, ${r.things.filter((q) => q.verdict === 'LOOK').length} to look at, ${red} not seen, ${r.things.filter((q) => q.verdict === 'its own').length} drawn by a piece of their own (not judged)`);
  all.push({ stage, shape, setting, played: true, rows: r.things });
}
const roads = new Map();
const todo = stages.flatMap((s) => shapes.flatMap((h) => sets.map((d) => [s, h, d])));
await Promise.all(Array.from({ length: jobs }, async () => { for (let q; (q = todo.shift());) try { await one(...q); } catch (x) { failed++; console.log('FAILED', q.join(' '), String(x).slice(0, 200)); } }));
fs.writeFileSync(path.join(out, 'things.json'), JSON.stringify(all)); await browser.close(); stop();
console.log(reds || failed ? `NOT ALL SEEN: ${reds} red, ${failed} failed` : 'PASS'); process.exit(reds || failed ? 1 : 0);
