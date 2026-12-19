// node tools/perf/spirestill.mjs <dev server url> <fixture word> <WxH> <outdir> <name:x:y> [<name:x:y> ...]
// ENG-49B: stills of a spire toy, phone size, DPR 2, the real page (?fixture=<word>, DEV only): Pokey is stood at each spot (his feet at
// x, y; he faces right, still) and, a moment later, the screen is saved as <outdir>/<fixture>-<WxH>-<name>.png. A spot's x may be
// `<k>C+<px>`: k turns of the spire round from its x0 plus px. Prints one line a still: SPIRESTILL <file> behind=<draws skipped behind the
// rock that frame>. With SPIRESTILL_EVAL=<js>, that code runs in the page before each still (window.__eng is the engine).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

const [base, which, size = '412x915', outdir = '/tmp', ...spots] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
fs.mkdirSync(outdir, { recursive: true });
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.addInitScript(() => { window.__live = -1; addEventListener('sloth-stage-live', () => { if (window.__live < 0) window.__live = performance.now(); }); });
pg.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await pg.goto(base, { timeout: 120000 });
await pg.waitForTimeout(2500);
await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
await pg.goto(`${base}?fixture=${which}`, { timeout: 180000 });
await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
await pg.evaluate(async () => {
  const url = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)) ?? '/src/game/engine.ts';
  const { GameEngine } = await import(url);
  const up = GameEngine.prototype.update;
  GameEngine.prototype.update = function (...a) { window.__eng = this; return up.apply(this, a); };
});
await pg.waitForFunction(() => !!window.__eng, null, { timeout: 30000 });
// (the stage's start card stands over the screen for its first seconds)
await pg.waitForTimeout(7000);
const spec = await pg.evaluate(() => { const s = window.__eng.spire; return s ? { x0: s.x0, c: 2 * Math.PI * s.r } : { x0: 0, c: 0 }; });
for (const sp of spots) {
  const [name, xs, ys] = sp.split(':');
  const m = /^(-?[\d.]+)C\+(-?[\d.]+)$/.exec(xs);
  const x = m ? spec.x0 + Number(m[1]) * spec.c + Number(m[2]) : Number(xs);
  await pg.evaluate(([x, y]) => { const p = window.__eng.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.facing = 1; }, [x, Number(ys)]);
  if (process.env.SPIRESTILL_EVAL) await pg.evaluate(process.env.SPIRESTILL_EVAL);
  // (SPIRESTILL_WAIT=<ms>: how long he stands before the still, default 1200: a look down or a drifting feather takes longer)
  await pg.waitForTimeout(Number(process.env.SPIRESTILL_WAIT ?? 1200));
  const file = path.join(outdir, `${which}-${size}-${name}.png`);
  await pg.screenshot({ path: file });
  const behind = await pg.evaluate(() => window.__eng.spireCtx?.behind ?? -1);
  console.log(`SPIRESTILL ${file} x=${x.toFixed(0)} behind=${behind}`);
}
await b.close();
