// node tools/perf/spireturn.mjs <dev server url> <WxH> <outdir>
// ENG-49A: the turning spire is a TRUE round tower: one turn round brings back the same picture. The real page (?fixture=spire, DEV only),
// DPR 2: Pokey is set standing on the foot's ring at x, then at x + C (one turn on), then at x + C/4 (a quarter turn); a still each.
// Inside the rock's box (the backdrop round it pans with the walk, and him and Dot are left out: they animate), the x and x + C stills
// must match pixel for pixel (within 8 levels a channel, for smoothing) and the quarter turn must not (the spire did turn).
// Prints one line: SPIRETURN <size> same=<share of pixels that match one turn on> quarter=<share that match a quarter turn on>.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

const [base, size = '412x915', outdir = '/tmp'] = process.argv.slice(2);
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
await pg.goto(`${base}?fixture=spire`, { timeout: 180000 });
await pg.waitForFunction(() => window.__live > 0, null, { timeout: 120000, polling: 200 });
await pg.evaluate(async () => {
  const url = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/game\/engine\.ts(\?|$)/.test(n)) ?? '/src/game/engine.ts';
  const { GameEngine } = await import(url);
  const up = GameEngine.prototype.update;
  GameEngine.prototype.update = function (...a) { window.__eng = this; return up.apply(this, a); };
});
await pg.waitForFunction(() => !!window.__eng, null, { timeout: 30000 });
// (the stage's start card stands over the rock for its first seconds: the stills wait it out)
await pg.waitForTimeout(7000);
const spec = await pg.evaluate(() => { const s = window.__eng.spire; return { ...s, c: 2 * Math.PI * s.r, zoom: window.__eng.zoom }; });
// (a spot on the foot's ring, three turns in)
const X = spec.x0 + 3 * spec.c + 0.37 * spec.c;
async function standAt(x, name) {
  await pg.evaluate(([x, y]) => { const p = window.__eng.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; }, [x, spec.ringY]);
  await pg.waitForTimeout(1500);
  const file = path.join(outdir, `turn-${size}-${name}.png`);
  await pg.screenshot({ path: file });
  return fs.readFileSync(file).toString('base64');
}
const a = await standAt(X, 'x'), c1 = await standAt(X + spec.c, 'x+C'), q = await standAt(X + spec.c / 4, 'x+quarter');
// the rock's box in device px (the spire's axis at the view's middle), less a band round him and Dot
const box = { x0: Math.round((W / 2 - spec.r * spec.zoom + 8) * 2), x1: Math.round((W / 2 + spec.r * spec.zoom - 8) * 2), y0: 260, y1: H * 2 - 40 };
const hole = { x0: Math.round((W / 2 - 130) * 2), x1: Math.round((W / 2 + 130) * 2), y0: Math.round((H * 0.45) * 2), y1: H * 2 };
const cmp = await pg.evaluate(async ([a, c1, q, box, hole]) => {
  const load = (s) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = 'data:image/png;base64,' + s; });
  const px = async (s) => { const im = await load(s); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(0, 0, im.width, im.height); };
  const A = await px(a), C = await px(c1), Q = await px(q);
  const same = (P, R) => { let n = 0, m = 0; for (let y = box.y0; y < box.y1; y++) for (let x = box.x0; x < box.x1; x++) { if (x >= hole.x0 && x < hole.x1 && y >= hole.y0 && y < hole.y1) continue; const i = (y * P.width + x) * 4; n++; if (Math.abs(P.data[i] - R.data[i]) <= 8 && Math.abs(P.data[i + 1] - R.data[i + 1]) <= 8 && Math.abs(P.data[i + 2] - R.data[i + 2]) <= 8) m++; } return { n, m }; };
  return { turn: same(A, C), quarter: same(A, Q) };
}, [a, c1, q, box, hole]);
await b.close();
console.log(`SPIRETURN ${size} pixels=${cmp.turn.n} same=${(cmp.turn.m / cmp.turn.n).toFixed(4)} quarter=${(cmp.quarter.m / cmp.quarter.n).toFixed(4)} x=${X.toFixed(1)} C=${spec.c.toFixed(2)}`);
