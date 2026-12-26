/**
 * WHEN THE PICTURE'S QUALITY STEPS DOWN IN PLAY, THE BACKDROP STAYS (src/game/scenery.ts drawFitted 'plan'; REL-51, 12-23). A strip is kept cut to the size
 * it is drawn at; a step asks for another size, which is made in slices while the old one is shown, scaled. A slice reported that there was no old one: so for
 * some twenty frames, where two lights are held, the OTHER light's forest stood on the screen (5-4 before its dusk: a great purple trunk for half a second),
 * and where one is held each strip was drawn from its full picture, up to 24 MB unpacked in the frame that asked for it.
 *   node tools/perf/stepcheck.mjs <port of a dev server> <upright|sideways> <stage> <x at which two lights are held>
 * It walks there and stands, steps the quality down once, twice, and back up, 60 frames each. PASS: no strip's own full picture is drawn, and the screen, made
 * small and compared with the one before the step, never differs on the average by
 * more than 4 of 255 over what it does in 60 frames with no step (the wrong forest: 11 and more over it).
 */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, how, id, at] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch(), ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const p = await ctx.newPage();
await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
for (let i = 0; i < 600 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
let ok = false;
for (let k = 0; k < 10 && !ok; k++) { await p.evaluate((s) => window.__play(s, 1), id).catch(() => {}); await sleep(3500); ok = await p.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false); }
if (!ok) { console.log(`stepcheck ${id}: NOT BUILT`); process.exit(2); }
await sleep(2500);
const r = await p.evaluate(async (at) => {
  const e = window.__engine(), S = await import('/src/game/scenery.ts'), solid = e.platforms.filter((q) => q.type === 'solid' && q.width > 60);
  window.requestAnimationFrame = () => 0; e.isPaused = false;
  const floorAt = (x, y) => solid.filter((q) => q.x <= x && q.x + q.width >= x).sort((a, c) => Math.abs(a.y - y) - Math.abs(c.y - y))[0]?.y ?? y;
  let x = e.player.x, y = e.player.y, q = 0, frame = 0;
  const step = async (dx) => { x += dx; y += Math.max(-40, Math.min(40, floorAt(x, y) - y)); if (e.lives < 9) e.lives = 9; Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false }); if (e.quality !== q) { e.quality = q; e.resizeCanvas(); } const t = performance.now(); e.update(1 / 30); Object.assign(e.player, { x, y }); e.render(); e.ctx.getImageData(0, 0, 1, 1); if (++frame % 4 === 0) await new Promise((r) => setTimeout(r, 0)); return performance.now() - t; };
  while (x < at) await step(14);
  // (the next light's set comes in and is cut)
  for (let i = 0; i < 400; i++) { await step(0); if (i % 20 === 0) await new Promise((r) => setTimeout(r, 40)); }
  const pair = S.lightBackdropNow(), o = CanvasRenderingContext2D.prototype.drawImage, game = e.ctx, out = [];
  let raw = 0; const names = new Set(), tiny = document.createElement('canvas'); tiny.width = 40; tiny.height = 40; const tg = tiny.getContext('2d', { willReadFrequently: true });
  const look = () => { o.call(tg, game.canvas, 0, 0, 40, 40); return tg.getImageData(0, 0, 40, 40).data; }, off = (a, c) => { let s = 0; for (let i = 0; i < a.length; i++) if (i % 4 < 3) s += Math.abs(a[i] - c[i]); return s / 4800; };
  CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) { if (this === game && im instanceof HTMLImageElement && /backdrops\//.test(im.src)) { raw++; names.add(im.src.split('/').pop().split('?')[0]); } return o.call(this, im, ...a); };
  for (const [to, say] of [[0, 'no step, as it moves by itself'], [1, 'down one step'], [2, 'down two'], [0, 'back up']]) { await step(0); const was = look(); q = to; raw = 0; names.clear(); const ms = []; let far = 0; for (let i = 0; i < 60; i++) { ms.push(await step(0)); far = Math.max(far, off(look(), was)); } out.push({ say, far: +far.toFixed(1), raw, names: [...names], worst: Math.round(Math.max(...ms)), over50: ms.filter((v) => v > 50).length }); }
  return { pair, out };
}, +at);
await b.close();
const two = r.pair && r.pair.a !== r.pair.b, bad = r.out.some((q) => q.raw > 0 || q.far > r.out[0].far + 4);
for (const q of r.out) console.log(`  ${q.say}: the screen at most ${q.far} of 255 from itself before; ${q.raw} draws of a strip's full picture (${q.names.join(', ') || 'none'}); worst frame ${q.worst} ms, ${q.over50} of 60 over 50 ms`);
console.log(`stepcheck ${id} ${how} at x ${at}, lights held ${r.pair ? `${r.pair.a} and ${r.pair.b}` : 'none'}: ${bad ? 'FAIL' : 'PASS'}${two ? '' : ' (only one light held here: a weaker check)'}`);
process.exit(bad ? 1 : 0);
