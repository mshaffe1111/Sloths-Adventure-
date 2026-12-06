/**
 * What ONE spot of a draw check run draws, by call site (and by image when the run had PERF_SRCLOG=1): the draw check judges a scenario
 * by its worst SPOT, but prints call sites averaged over the whole run; this names the sites behind a single spot's number.
 *
 *   PERF_BY_SPOT=1 PERF_SRCLOG=1 DRAWCHECK_SCENARIOS=3-1-sky node tools/perf/drawcheck.mjs      (prints "raw results in <dir>")
 *   node tools/perf/byspot.mjs <dir> <scenario> <port|land> [spot]                               (every spot when none is given)
 *
 * Per spot: its drawImage screens a frame (the judged number), then each main-canvas call site's share of it and its draws a frame.
 */
import fs from 'node:fs';
import path from 'node:path';

const [dir, scen, orient, only] = process.argv.slice(2);
if (!dir || !scen || !orient) { console.error('usage: node tools/perf/byspot.mjs <results dir> <scenario> <port|land> [spot]'); process.exit(2); }
const { results, countFrames } = JSON.parse(fs.readFileSync(path.join(dir, `${orient}.json`), 'utf8'));
const r = results.find((x) => x.scenario === scen);
if (!r || !r.spots?.length) { console.error(`no ${scen} ${orient} in ${dir}`); process.exit(2); }
if (!r.spots[0].by) { console.error('this run has no per-spot totals: play it with PERF_BY_SPOT=1'); process.exit(2); }
const [cw, ch] = r.spots[0].canvas.split('x').map(Number);
const px = cw * ch;
let prev = { sites: [], srcs: {} };
for (let i = 0; i < r.spots.length; i++) {
  const sp = r.spots[i], by = sp.by;
  const nf = r.frames.filter((f) => f.spot === i).length || countFrames;
  const total = r.frames.filter((f) => f.spot === i).reduce((a, f) => a + f.drawImageArea / px, 0) / nf;
  if (only === undefined || Number(only) === i) {
    console.log(`\n${scen} ${orient}${r.layout !== undefined ? ` ?layout=${r.layout}` : ''} spot ${i} (x ${sp.x}, y ${sp.y}, camera ${sp.cam}): drawImage ${total.toFixed(2)} screens a frame`);
    const rows = by.sites.map(([a, n], j) => ({ s: r.sites[j], a: (a - (prev.sites[j]?.[0] || 0)) / px / nf, n: (n - (prev.sites[j]?.[1] || 0)) / nf })).filter((x) => x.s && x.s.target === 'main' && x.a > 0.004).sort((a, b) => b.a - a.a);
    for (const x of rows) console.log(`  ${x.a.toFixed(3)} screens  ${x.n.toFixed(1)} draws  ${x.s.site} (${x.s.fn})`);
    if (by.srcs) {
      console.log('  images drawn (draws a frame):');
      const im = Object.entries(by.srcs).map(([k, n]) => [k, (n - (prev.srcs[k] || 0)) / nf]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 14);
      for (const [k, n] of im) console.log(`    ${n.toFixed(1)}  ${k.slice(0, 150)}`);
    }
  }
  prev = by;
}
