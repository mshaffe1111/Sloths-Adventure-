/**
 * The draw check (PERFORMANCE-RULES.md §8.1): a gate step that fails when the per-frame drawing path breaks the limits in limits.json.
 *
 *   node tools/perf/drawcheck.mjs            (about 6 minutes; exit 1 on a breach, 2 when a scenario could not be played or was
 *                                             asked for and not played at all: an unknown name plays nothing, drawcheck.test.mjs)
 *   DRAWCHECK_VERBOSE=1 node tools/perf/drawcheck.mjs   (also prints every worst-spot number, to set the limits)
 *   DRAWCHECK_RESULTS=/tmp/drawcheck-xxxx node tools/perf/drawcheck.mjs   (judges a run's saved results again, in seconds)
 *   DRAWCHECK_SCENARIOS=3-2 node tools/perf/drawcheck.mjs   (one stage alone, the same limits)
 *   node tools/perf/drawcheck.mjs --part 1/2   (one of the parts gates.yml runs side by side: drawparts.mjs; exit 2 on what is no part)
 *   PERF_LAYOUT=5 DRAWCHECK_SCENARIOS=3-1-sky node tools/perf/drawcheck.mjs   (a listed stage's 5th proven layout: run.mjs; the gate plays its own)
 *
 * A GUARDIAN'S LEVEL (W8-PITCH-2, 12-30) is played round by round by the hand that knows him (GuardianCast.knows), and counted twice a second: its name in limits.json `scenarios` is enough. Till then the check held
 * Pokey in the air before round one, and was green for every boss because it never saw one. A boss of another make (7-10, 8-10 and the old fights) is played by tools/perf/bossHands.ts (ENG-W6LEAF, 12-31); one it does not know is an error, never a pass.
 *
 * It plays a small fixed set (the control test mix 14 and five stages) at q0, upright and sideways, 4 spots each, through the perf
 * harness (run.mjs: its own vite on a free port in this repo, every Canvas 2D call counted per call site by instrument.js), and judges
 * each scenario by its WORST spot (the average frame at that spot). For each breach it prints the call sites (file:line) behind it.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { drawPart } from './drawparts.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const L = JSON.parse(fs.readFileSync(path.join(here, 'limits.json'), 'utf8'));
// (DRAWCHECK_SCENARIOS=3-2[,..]: these stages alone, on the same limits: a level's own check while it is built. Unset: the gate's list)
const LIST = process.env.DRAWCHECK_SCENARIOS ? process.env.DRAWCHECK_SCENARIOS.split(',') : L.scenarios;
const args = process.argv.slice(2), PART = args[0] === '--part' ? args[1] ?? '' : null; if (args.length && (PART === null || args.length > 2)) { console.error(`draw check: "${args.join(' ')}"? Only --part i/k`); process.exit(2); }
const SCENARIOS = PART === null ? LIST : (() => { try { return drawPart(LIST, PART); } catch (e) { console.error(`draw check: ${e.message}`); process.exit(2); } })();
// (DRAWCHECK_RESULTS=<dir>: judge an earlier run's results again, e.g. after changing limits.json, without playing)
const again = process.env.DRAWCHECK_RESULTS;
const out = again || fs.mkdtempSync(path.join(os.tmpdir(), 'drawcheck-'));

const freePort = () => new Promise((res) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });

// the two orientations run side by side, each with its own dev server
async function play(orient) {
  const port = await freePort();
  return new Promise((res) => {
    const p = spawn(process.execPath, [path.join(here, 'run.mjs'), orient, root, String(port), out, SCENARIOS.join(','), orient], {
      cwd: root, env: { ...process.env, PERF_Q: '0', PERF_TIME_FRAMES: '0', PERF_SPOTS: String(L.spots) }, stdio: ['ignore', 'pipe', 'pipe'],
    });
    p.stdout.on('data', (d) => process.stdout.write(String(d).split('\n').filter((l) => /spots|FAILED|retrying/.test(l)).map((l) => l + '\n').join('')));
    p.stderr.on('data', (d) => process.stderr.write(d));
    p.on('exit', (code) => res(code));
  });
}

const t0 = Date.now();
console.log(`draw check${PART ? `, part ${PART}, ${SCENARIOS.length} of ${LIST.length}` : ''}: ${SCENARIOS.join(', ')} at q0, upright and sideways, ${L.spots} spots each${process.env.PERF_LAYOUT ? `, listed layout ${process.env.PERF_LAYOUT}` : ''}`);
if (!again) await Promise.all([play('port'), play('land')]);

// ---- judge ---------------------------------------------------------------------------------------------------------------------
const lim = L.limits;
const OK_BLENDS = new Set(L.blends.allowed);
const allowBlend = (s) => L.blends.allowlist.some((a) => a.site === `${s.site.replace(/:\d+$/, '')}#${s.fn}` || a.site === s.site);
const sum = (o, ks) => ks.reduce((a, k) => a + (o[k] || 0), 0);
// per-frame metric from a frame record, and the matching per-site count (to name the call sites behind a breach)
const METRICS = {
  gradients: { frame: (f) => f.gradients, site: (s) => sum(s.n, ['createLinearGradient', 'createRadialGradient', 'createConicGradient']) },
  shadowOrFilter: { frame: (f) => f.shadowSets + f.filterSets, site: (s) => sum(s.n, ['set shadowBlur>0', 'set filter']) },
  readbacks: { frame: (f) => f.readbacks, site: (s) => sum(s.n, ['getImageData', 'putImageData']) },
  drawImageScreens: { frame: (f, px) => f.drawImageArea / px, site: (s, px) => (s.area.drawImage || 0) / px },
  drawImageCalls: { frame: (f) => f.drawImage, site: (s) => s.n.drawImage || 0 },
  fillStrokeCalls: { frame: (f) => f.fills + f.strokes, site: (s) => sum(s.n, ['fill', 'fillRect', 'strokeRect', 'stroke']) },
  clips: { frame: (f) => f.clips, site: (s) => s.n.clip || 0 },
  shrunkOver2_5x: { frame: (f) => f.shrunk, site: (s) => s.n['shrunk>2.5x'] || 0 },
};

let breaches = 0, broken = 0, playedCount = 0;
const report = [];
for (const orient of ['port', 'land']) {
  const file = path.join(out, `${orient}.json`);
  if (!fs.existsSync(file)) { console.log(`\n✗ ${orient}: the harness wrote no results`); broken++; continue; }
  const { results } = JSON.parse(fs.readFileSync(file, 'utf8'));
  // every scenario asked for must be answered in this orientation: a name the harness does not know plays nothing and writes an
  // empty list, which used to read as PASS (REL-W3, 2026-12-04). A scenario answered twice does not stand in for a missing one.
  const seen = new Set();
  for (const id of SCENARIOS) if (!results.some((r) => r.scenario === id)) { console.log(`\n✗ ${id} ${orient}: asked for, not played (the harness returned no result for it; is the name right?)`); broken++; }
  for (const r of results) {
    const name = `${r.scenario} ${orient}`;
    if (r.error || !r.frames || !r.frames.length) { console.log(`\n✗ ${name}: could not be played (${(r.error || 'no frames').slice(0, 160)})`); broken++; continue; }
    if (SCENARIOS.includes(r.scenario) && !seen.has(r.scenario)) { seen.add(r.scenario); playedCount++; }
    const [cw, ch] = (r.spots[0]?.canvas || '1x1').split('x').map(Number);
    const px = cw * ch;
    const main = r.sites.filter((s) => s.target === 'main');
    const lines = [];
    for (const [key, m] of Object.entries(METRICS)) {
      // the worst spot: each spot's average frame
      const bySpot = new Map();
      for (const f of r.frames) { const a = bySpot.get(f.spot) || [0, 0]; a[0] += m.frame(f, px); a[1]++; bySpot.set(f.spot, a); }
      let worst = 0, at = -1;
      for (const [sp, [v, n]] of bySpot) if (v / n > worst) { worst = v / n; at = sp; }
      const l = lim[key];
      // (DRAWCHECK_VERBOSE=1: every worst-spot number, for setting the limits)
      if (process.env.DRAWCHECK_VERBOSE) lines.push(`    ${key} ${worst.toFixed(2)} (limit ${l.max})`);
      const reportOnly = key === 'shrunkOver2_5x' && worst > 0 && worst <= l.max;
      if (worst > l.max || reportOnly) {
        const nf = r.frames.length;
        const sites = main.map((s) => ({ s, v: m.site(s, px) / nf })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 5);
        const tag = reportOnly ? 'note' : '✗';
        if (!reportOnly) breaches++;
        lines.push(`  ${tag} ${key} ${worst.toFixed(2)} at spot ${at} (x ${r.spots[at]?.x}${r.spots[at]?.round ? `, his round ${r.spots[at].round}` : ''}) ${reportOnly ? `(reported; fails over ${l.max})` : `> limit ${l.max}`}`);
        for (const { s, v } of sites) lines.push(`      ${s.site} ${s.fn ? '(' + s.fn + ')' : ''} ${v.toFixed(2)}/frame  ${s.siteText ? '| ' + s.siteText.slice(0, 90) : ''}`);
      }
    }
    // advanced blends: any composite mode outside the coefficient ones, unless the site is allowlisted
    for (const s of main) {
      const modes = Object.keys(s.gco || {}).filter((k) => !k.startsWith('filter:') && !k.startsWith('smoothing:') && !OK_BLENDS.has(k));
      if (modes.length && !allowBlend(s)) {
        breaches++;
        lines.push(`  ✗ advanced blend ${modes.join(', ')} at ${s.site} (${s.fn}) ${s.siteText ? '| ' + s.siteText.slice(0, 90) : ''}`);
      }
    }
    // (a stage with carved pictures: each was counted open too, or it is an error above: run.mjs)
    const open = r.spots.filter((q) => q.picture !== undefined).length;
    if (open) lines.push(`  ${open} carved picture${open > 1 ? 's' : ''} counted open`);
    if (r.errors?.length) lines.push(`  note: page errors: ${r.errors.slice(0, 2).join(' / ')}`);
    report.push(`${lines.some((x) => x.includes('✗')) ? '✗' : '✓'} ${name}`, ...lines);
  }
}
console.log('\n' + report.join('\n'));
const askedCount = SCENARIOS.length * 2;
// (belt and braces: the count itself is judged, so no path above can pass on fewer results than asked)
if (playedCount < askedCount && !broken) broken++;
console.log(`\nplayed ${playedCount} of ${askedCount} asked (scenario x orientation)`);
console.log(`\n${breaches ? `FAIL: ${breaches} breach(es)` : broken ? 'FAIL: some scenarios could not be played' : 'PASS'} (${Math.round((Date.now() - t0) / 1000)} s; raw results in ${out})`);
process.exit(breaches ? 1 : broken ? 2 : 0);
