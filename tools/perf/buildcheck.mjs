/**
 * The build-time check (PERFORMANCE-RULES §1, the lead 11-06; every stage and the first build, 12-30): a rolled stage is built on the main
 * thread as Play starts, so its build is judged as a phone feels it: Chromium with the CPU slowed 4x (CDP Emulation.setCPUThrottlingRate),
 * every stage with a proven list, on its own kit, N of its proven seeds, Normal and Easy (one build a play: Play draws a proven seed and
 * lays its plan, gen2/seedList.ts buildPlayStage).
 *
 * The code is the shipped form of it: built and made small as the game's is, its generator compiled as it loads (compileahead.mjs).
 *
 * THE FIRST BUILD COUNTS: it is the one a player meets after Continue, the code still cold (until 12-30 it was the check's warm-up, over 400 ms,
 * and only 1-1 was judged, while 1-6 stood still 11 s). So each setting gets a browser of its own, and the clock runs from its first build.
 * IT JUDGES THE CODE, NOT THE MACHINE: the same builds are timed in PAGES fresh browsers and each build counts with its middle time: a hiccup
 * hits one browser, what makes the code slower hits them all. A setting that comes out near the limit, red or green (120 to 180 ms),
 * is timed in PAGES + 1 more, and the middle of them all judges. FAIL when any build's middle time is over the budget.
 *   node tools/perf/buildcheck.mjs              (exit 1 over budget, 2 when it could not run)
 *   BUILDCHECK_BUDGET=<ms> BUILDCHECK_N=<n>      (the budget, 150 ms; the builds a setting, 30)
 *   BUILDCHECK_PAGES=<n>                         (the fresh browsers a setting, 5; an odd number)
 *   BUILDCHECK_STAGE=1-4,2-1                     (these stages only)
 *   BUILDCHECK_SLOW=<percent>                    (every build made this much slower by a busy wait: the proof that the check turns red)
 */
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { build } from 'vite';
import { genStamp } from '../engine/genStamp.mjs';
import { compileAhead } from './compileahead.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const BUDGET = Number(process.env.BUILDCHECK_BUDGET ?? 150);
const N = Number(process.env.BUILDCHECK_N ?? 30);
const PAGES = Number(process.env.BUILDCHECK_PAGES ?? 5);
const SLOW = Number(process.env.BUILDCHECK_SLOW ?? 0);
/** how near the limit a setting is timed in more browsers, red or green (120 to 180 ms) */
const NEAR = [0.8, 1.2];
if (!(PAGES >= 1 && PAGES % 2 === 1)) { console.error(`buildcheck: BUILDCHECK_PAGES is ${PAGES}: an odd number, so there is a middle one`); process.exit(2); }
// (the page as the game ships its code: built, small, with the line that has the generator compiled as it loads; every browser gets the same files)
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'buildcheck-'));
const TYPES = { html: 'text/html', js: 'text/javascript' };
const srv = http.createServer((q, r) => {
  const f = path.join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(dir) || !fs.existsSync(f)) { r.writeHead(404); return void r.end(); }
  r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
let code = 0;
try {
  await build({ configFile: false, root, base: '/', logLevel: 'error', define: { __GEN_STAMP__: JSON.stringify(genStamp()) }, plugins: [compileAhead()], build: { outDir: dir, emptyOutDir: true, copyPublicDir: false, chunkSizeWarningLimit: 1e6, rollupOptions: { input: path.join(root, 'tools/perf/buildtime.html') } } });
  const port = await new Promise((res) => srv.listen(0, '127.0.0.1', () => res(srv.address().port)));
  /** a fresh browser on a stage's page, slowed; `f` asks it, and it is closed */
  const fresh = async (stage, f) => {
    // (a whole new browser each time: a second page of the same one would start with the first one's compiled code)
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      await page.goto(`http://127.0.0.1:${port}/tools/perf/buildtime.html?stage=${encodeURIComponent(stage)}`);
      await page.waitForFunction(() => document.getElementById('s')?.textContent !== 'loading', null, { timeout: 120000 });
      const said = await page.evaluate(() => document.getElementById('s').textContent);
      if (said !== 'ready') throw new Error(`${stage}: ${said}`);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      return await f(page);
    } finally {
      await browser.close();
    }
  };
  const middle = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
  const all = await fresh('1-1', (p) => p.evaluate(() => window.listedStages)), stages = process.env.BUILDCHECK_STAGE?.split(',') ?? all;
  const none = stages.filter((s) => !all.includes(s));
  if (none.length || !stages.length) throw new Error(`no proven list: ${none.join(', ') || 'none asked'}`);
  const over = [], t0 = Date.now();
  for (const stage of stages) for (const d of ['normal', 'easy']) {
    const runs = [];
    const time = async (more) => { for (let k = 0; k < more; k++) runs.push(await fresh(stage, (p) => p.evaluate(([n, d, slow]) => window.buildTimes(n, d, slow), [N, d, SLOW]))); };
    const eachNow = () => Array.from({ length: N }, (_, i) => middle(runs.map((r) => r[i])));
    await time(PAGES);
    // (near the limit, on either side of it: as many again and one, and the middle of them ALL judges. Even-handed, the lead 12-30: more
    //  browsers for a red alone would only ever help it to green)
    const worst = Math.max(...eachNow());
    if (worst >= NEAR[0] * BUDGET && worst <= NEAR[1] * BUDGET) await time(PAGES + 1);
    const each = eachNow(), later = Math.max(0, ...each.slice(1)), bad = each.some((ms) => ms > BUDGET);
    if (bad) over.push(`${stage} ${d}`);
    console.log(`${bad ? '✗' : '✓'} ${stage} ${d}: the first build ${Math.ceil(each[0])} ms (${runs.map((r) => r[0].toFixed(0)).join(' ')}), the slowest of the ${N - 1} after it ${later.toFixed(0)}${bad ? `  OVER ${BUDGET} ms` : ''}`);
  }
  console.log(`buildcheck (${stages.length} stages, both settings, ${N} builds, each its middle time over ${PAGES} fresh browsers, CPU x4; budget ${BUDGET} ms${SLOW ? `; PLANTED ${SLOW}% slower` : ''}): ${over.length ? `FAIL: ${over.join(', ')}` : 'PASS'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  code = over.length ? 1 : 0;
} catch (e) {
  console.error('buildcheck: FAIL:', e.message);
  code = 2;
} finally {
  srv.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
process.exit(code);
