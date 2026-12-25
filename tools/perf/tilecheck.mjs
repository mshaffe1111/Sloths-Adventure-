/**
 * THE GREAT TREE FROM ITS KEPT SQUARES IS THE GREAT TREE DRAWN LIVE (src/game/stillTiles.ts, REL-51 12-23): along a stage's floors, at every so many of
 * them, the view's still paint is drawn both ways over one plain ground, at the scale and the whole-pixel place the camera stands at, and compared.
 * THE MEASURE. The browser steps through a stretched picture in rounded steps from the edge of what it draws, so the live drawing is not the same pixels twice
 * either: with the view 7 px on, the same spot of the tree comes out a hair another way. That is read too. PASS: no pixel further off than the live drawing's own worst
 * and 2, fewer than one in 10,000 off by more than 2 of 255 (a square's see-through edge laid over the ground rounds once more: by 1), and every view filled.
 *   node tools/perf/tilecheck.mjs <port of a dev server> <upright|sideways> <stage> [every nth floor]
 */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, how, id, nth = '3'] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch(), ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const p = await ctx.newPage();
await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
for (let i = 0; i < 600 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
let ok = false;
for (let k = 0; k < 10 && !ok; k++) { await p.evaluate((s) => window.__play(s, 1), id).catch(() => {}); await sleep(3500); ok = await p.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false); }
if (!ok) { console.log(`tilecheck ${id}: NOT BUILT`); process.exit(2); }
await sleep(3000);
const r = await p.evaluate((nth) => {
  const e = window.__engine(); window.requestAnimationFrame = () => 0;
  const q = e.pieces.find((x) => x.kind === 'backdrop'); if (!q?.tiles) return null;
  const W = e.ctx.canvas.width, H = e.ctx.canvas.height, k = e.renderDpr() * e.zoom, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: true }); }, a = mk(), c = mk(), on = mk(), DX = 7, DY = 5;
  const out = { places: 0, screens: 0, seen: 0, differ: 0, most: 0, over2: 0, own: 0, ownMost: 0, own2: 0, frames: 0, held: 0, live: 0 };
  for (const f of e.platforms.filter((x) => x.width > 40).filter((_, i) => i % nth === 0)) {
    const X = Math.round((f.x + f.width / 2 - W / k / 2) * k), Y = Math.round((f.y - (H / k) * 0.6) * k), v = { x0: X / k, x1: (X + W) / k, y0: Y / k, y1: (Y + H) / k };
    const lay = (g, how, dx = 0, dy = 0) => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgb(96, 120, 90)'; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; g.setTransform(k, 0, 0, k, -X - dx, -Y - dy); how(g); };
    const live = q.paint.bind(q); let wasLive = true, n = 0;
    // (until it is stamped and no more drawn live)
    q.tiles.src.paint = (g, box) => { if (g === a) wasLive = true; return live(g, box); };
    for (; wasLive && n < 60; n++) { wasLive = false; lay(a, (g) => q.tiles.draw(g, v)); }
    if (wasLive) out.live++;
    lay(c, (g) => live(g, v));
    lay(on, (g) => live(g, { x0: (X + DX) / k, x1: (X + DX + W) / k, y0: (Y + DY) / k, y1: (Y + DY + H) / k }), DX, DY);
    const z = on.getImageData(0, 0, W, H).data; const x = a.getImageData(0, 0, W, H).data, y = c.getImageData(0, 0, W, H).data; let d = 0, most = 0, seen = 0;
    for (let i = 0; i < x.length; i += 4) { if (y[i] !== 96 || y[i + 1] !== 120 || y[i + 2] !== 90) seen++; const m = Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])); if (m) d++; if (m > 2) out.over2++; if (m > most) most = m;
      const px = i / 4, u = (px % W) - DX, w = ((px / W) | 0) - DY; if (u >= 0 && w >= 0) { const j = (w * W + u) * 4, o = Math.max(Math.abs(z[j] - y[i]), Math.abs(z[j + 1] - y[i + 1]), Math.abs(z[j + 2] - y[i + 2])); if (o) out.own++; if (o > 2) out.own2++; if (o > out.ownMost) out.ownMost = o; } }
    out.places++; out.seen += seen; out.differ += d; out.most = Math.max(out.most, most); out.frames = Math.max(out.frames, n); out.held = Math.max(out.held, q.tiles.held());
  }
  return out;
}, +nth);
await b.close();
if (!r) { console.log(`tilecheck ${id}: it has no still squares`); process.exit(2); }
const bad = r.over2 * 1e4 > r.seen || r.differ * 100 > r.seen || r.most > r.ownMost + 2 || r.live > 0 || !r.seen;
console.log(`tilecheck ${id} ${how}: ${r.places} places, ${(r.seen / 1e6).toFixed(1)} million px of still paint, ${r.differ} differ, ${r.over2} by over 2, by ${r.most} of 255 at most (the live drawing from itself, the view 7 px on: ${r.own}, ${r.own2}, ${r.ownMost}); squares held at most ${r.held} (${(r.held * 256 * 256 * 4 / 1e6).toFixed(1)} MB), filled in ${r.frames} frames at most, ${r.live} never filled: ${bad ? 'FAIL' : 'PASS'}`);
process.exit(bad ? 1 : 0);
