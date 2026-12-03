// ENG-INTRO31-f: THE RIM (brief (4)): standFact.mjs + every 2D draw call of ONE frame whose device-space box meets the rim's box
//   (env RIM = 'x0,y0,x1,y1' in device px of the still), with its image (src basename), source rect, fill/stroke style and stack.
// ENG-INTRO31-f: THE STANDING FACT (brief (3)): d's shotsCapped.mjs, same set-and-settle, plus a dump of every solid at his feet (feet = p.y, CI #131;
//   p.x is his CENTRE, engine.ts onFloor STAND_SIDE). Copied from origin/t-eng-intro31-d; only the dump after the settle is new.
// ENG-INTRO31-d: shots31.mjs's loader (ENG-INTRO31-a) + a settle-by-physics capped-rise spot. node shotsCapped.mjs <dist> <listIndex> <normal|easy> <up|side> <capped|full> <out.jpg>
// ENG-INTRO31-a MOCK: 'trunk0rise' = trunk0 with that trunk's top raised RISE px (env, default 110) at run time: how the engine draws a way-down trunk
//   that rises out of its floor (the planned introduce shape). A mock-up only; nothing in the build changes.
// KIT-W3a-ar (R-165.664): box aq's shooter + the 'firstClimbDown' spot: Dot's lessons ON (a fresh device: the climb-down lesson is new),
//   Pokey set standing on the floor at the FIRST trunk-down's top (the highest way-down trunk, trunk0's pick), his feet on its floor;
//   stills at 1 s and 3 s after his arrival (out-1s.jpg, out-3s.jpg), and Dot's bubble words printed at each.
// (spotShot.mjs header) // A still from a FRESH load of the BUILT page (a development-mode build of the same commit, for its __engine hook): 3-1 at a listed
// (spotShot.mjs header) // layout, Pokey pinned standing at (x, y); 'wake' first stands him on the sky lip until the sky wakes, then moves him (after the wake).
// (spotShot.mjs header) // Lessons off (Dot's cards would cover the spot). DPR 2.
// (spotShot.mjs header) //   node pinShot.mjs <dist> <listIndex> <normal|easy> <up|side> <x> <y> <before|wake> <out.jpg>
// KIT-W3a-aq: box an's shooter + two spots: wall (Pokey on the piece that meets a tower wall, the wall's trunk beside him: R-165.669's camera)
//   and bedend (Pokey on wood under the nearest wood above it by a hurt bed's end, the head room R-165.677 keeps).
// KIT-W3a-an: the proof stills of 3-1 from a FRESH load of the BUILT page (one fresh load per still), Pokey pinned standing at each spot:
//   start | trunk0 (the first climb-down, the trunk top topA) | thorn (a hurt bed seen from its higher lip) | skybefore | skyafter | exit
//   node shots31.mjs <dist> <listIndex> <normal|easy> <up|side> <what> <out.jpg>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const [distArg, idx, setting, orient, what, out] = process.argv.slice(2);
const dist = path.resolve(distArg), PREFIX = '/Sloths-Adventure-/';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const server = http.createServer((req, res) => {
  let u = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (u.startsWith(PREFIX)) u = '/' + u.slice(PREFIX.length); if (u === '/') u = '/index.html';
  const p = path.join(dist, u); if (!p.startsWith(dist) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: orient === 'up' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* */ } }, setting);
const page = await ctx.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${server.address().port}${PREFIX}index.html?layout=${Number(idx) - 1}&lessons=off#autostart=1&level=3-1`, { timeout: 120000 });
const eng = `(typeof window.__engine === 'function' ? window.__engine() : window.__engine)`;
let info = null;
for (let t = Date.now(); Date.now() - t < 300000; ) {
  info = await page.evaluate(`(() => { const e = ${eng}; return e && e.currentStage && e.currentStage.config.id === '3-1' && e.player && e.gameTime > 1 ? { seed: e.currentStage.gen2 && e.currentStage.gen2.seed, easy: !!e.easy, lip: ((e.currentStage.zones || []).find((z) => z.kind === 'dark' && z.sky) || {}).sky } : null; })()`);
  if (info) break;
  const sk = page.getByRole('button', { name: /^skip/i }).first();
  if (await sk.isVisible().catch(() => false)) await sk.click().catch(() => {});
  await sleep(400);
}
if (!info) { console.log('NOT STARTED', JSON.stringify(errs)); await browser.close(); server.close(); process.exit(1); }

// ENG-INTRO31-d: the SMALLEST CAPPED RISE on this listed roll (a risen way-down trunk with 0 < risen < TOWER.rise 110), Pokey set ONCE beside
// it on its floor, a hair above, then left to SETTLE BY PHYSICS (no pin, CI #127): dump his feet y, grounded, the trunk's top y and the
// floor's top y. 'what' = capped (the smallest capped rise) or full (the first full rise, for comparison). Exit 2: no such trunk here.
const spot = await page.evaluate((what) => {
  const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine;
  const P = e.platforms.filter((p) => !p.broken), V = e.vines, st = e.currentStage;
  const risen = V.filter((v) => v.risen).map((v) => v.risen);
  const pool = V.filter((v) => v.vineType === 'tree_climb' && v.risen && (what === 'capped' ? v.risen < 110 : v.risen >= 110)).sort((a, b) => (what === 'capped' ? a.risen - b.risen : a.topY - b.topY));
  const v = pool[0]; if (!v) return { none: true, risen };
  const fy = v.topY + v.risen;
  const p = P.find((q) => q.type === 'solid' && Math.abs(q.y - fy) <= 2 && v.x > q.x + 6 && v.x < q.x + q.width - 6);
  const Wl = e.walls || { minX: 20, maxX: st.config.levelWidth - 20 };
  let side = v.x - p.x > 80 ? -1 : 1;
  if (v.x + side * 62 > Wl.maxX - 22) side = -1;
  if (v.x + side * 62 < Wl.minX + 22) side = 1;
  const x = Math.round(v.x + side * 62 - e.player.width / 2);
  const pl = e.player; pl.x = x; pl.y = fy - pl.height - 4; pl.vx = 0; pl.vy = 0; pl.grounded = false;
  if (e.lives < 5) e.lives = 9;
  return { x, vine: v.id, vx: Math.round(v.x), top: Math.round(v.topY), bottom: Math.round(v.bottomY), rise: v.risen, floor: Math.round(fy), floorPiece: Math.round(p.x) + '-' + Math.round(p.x + p.width), risen, h: pl.height };
}, what);
if (spot.none) { console.log(`3-1 layout ${idx} (roll ${info.seed}) ${setting}: NO ${what} trunk; risen here: ${JSON.stringify(spot.risen)}`); await browser.close(); server.close(); process.exit(2); }
await sleep(3000);
const d = await page.evaluate(`(() => { const e = ${eng}; const p = e.player; return { feet: Math.round(p.y + p.height), y: Math.round(p.y), grounded: !!p.grounded, vx: p.vx, vy: p.vy }; })()`);
const fact = await page.evaluate(`(() => { const e = ${eng}; const p = e.player;
  const box = { x0: p.x - p.width / 2, x1: p.x + p.width / 2 };
  const under = e.platforms.filter((q) => Math.abs(q.y - p.y) <= 2 && q.x < box.x1 && q.x + q.width > box.x0).map((q) => ({ id: q.id, type: q.type, style: q.style, art: q.art, x0: Math.round(q.x), x1: Math.round(q.x + q.width), top: Math.round(q.y), h: Math.round(q.height), broken: !!q.broken, keys: Object.keys(q).join(',') }));
  const near = e.platforms.filter((q) => q.y > p.y - 140 && q.y < p.y + 80 && q.x < p.x + 220 && q.x + q.width > p.x - 220).map((q) => ({ id: q.id, type: q.type, style: q.style, x0: Math.round(q.x), x1: Math.round(q.x + q.width), top: Math.round(q.y), h: Math.round(q.height) }));
  const foot = e.field && e.field.footings ? e.field.footings(p.x).map((f) => ({ x0: Math.round(f.x), x1: Math.round(f.x + f.width), top: Math.round(f.y) })) : [];
  const vines = e.vines.filter((v) => Math.abs(v.x - p.x) < 220).map((v) => ({ id: v.id, type: v.vineType, x: Math.round(v.x), top: Math.round(v.topY), bottom: Math.round(v.bottomY), risen: v.risen }));
  return { px: Math.round(p.x), py: Math.round(p.y), w: p.width, h: p.height, box: [Math.round(box.x0), Math.round(box.x1)], grounded: !!p.grounded, climbing: !!p.climbing, vy: p.vy, under, near, foot, vines };
})()`);
console.log('STANDING FACT ' + JSON.stringify(fact));
const RIM = (process.env.RIM || '440,400,700,450').split(',').map(Number);
const calls = await page.evaluate(async (R) => {
  const out = []; const P = CanvasRenderingContext2D.prototype; const orig = {};
  const box = (ctx, pts) => { const m = ctx.getTransform(); const xs = [], ys = []; for (const [x, y] of pts) { xs.push(m.a * x + m.c * y + m.e); ys.push(m.b * x + m.d * y + m.f); } return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const meets = (b) => b[0] < R[2] && b[2] > R[0] && b[1] < R[3] && b[3] > R[1];
  const style = (v) => (typeof v === 'string' ? v : v && v.constructor ? v.constructor.name : String(v));
  const rec = (ctx, name, b, extra) => { if (!meets(b)) return; const cv = ctx.canvas; out.push({ name, box: b.map(Math.round), canvas: (cv.id || cv.className || 'c') + ' ' + cv.width + 'x' + cv.height, alpha: ctx.globalAlpha, comp: ctx.globalCompositeOperation, ...extra, stack: (new Error().stack || '').split('\n').slice(2, 6).map((l) => l.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+/, '')).join(' < ') }); };
  orig.drawImage = P.drawImage; P.drawImage = function (img, ...a) { let sx = 0, sy = 0, sw = img.width, sh = img.height, dx, dy, dw, dh; if (a.length === 2) { [dx, dy] = a; dw = img.width; dh = img.height; } else if (a.length === 4) { [dx, dy, dw, dh] = a; } else { [sx, sy, sw, sh, dx, dy, dw, dh] = a; } rec(this, 'drawImage', box(this, [[dx, dy], [dx + dw, dy + dh]]), { src: String(img.src || img.constructor.name).split('/').pop().slice(0, 60), srcRect: [sx, sy, sw, sh].map(Math.round), dest: [dx, dy, dw, dh].map(Math.round) }); return orig.drawImage.call(this, img, ...a); };
  orig.fillRect = P.fillRect; P.fillRect = function (x, y, w, h) { rec(this, 'fillRect', box(this, [[x, y], [x + w, y + h]]), { fill: style(this.fillStyle), dest: [x, y, w, h].map(Math.round) }); return orig.fillRect.call(this, x, y, w, h); };
  let path = [];
  for (const k of ['moveTo', 'lineTo']) { orig[k] = P[k]; P[k] = function (x, y) { path.push(box(this, [[x, y]])); return orig[k].call(this, x, y); }; }
  for (const k of ['quadraticCurveTo', 'bezierCurveTo']) { orig[k] = P[k]; P[k] = function (...a) { path.push(box(this, [[a[a.length - 2], a[a.length - 1]]])); return orig[k].call(this, ...a); }; }
  orig.rect = P.rect; P.rect = function (x, y, w, h) { path.push(box(this, [[x, y], [x + w, y + h]])); return orig.rect.call(this, x, y, w, h); };
  orig.ellipse = P.ellipse; P.ellipse = function (x, y, rx, ry, ...a) { path.push(box(this, [[x - rx, y - ry], [x + rx, y + ry]])); return orig.ellipse.call(this, x, y, rx, ry, ...a); };
  orig.arc = P.arc; P.arc = function (x, y, r, ...a) { path.push(box(this, [[x - r, y - r], [x + r, y + r]])); return orig.arc.call(this, x, y, r, ...a); };
  orig.beginPath = P.beginPath; P.beginPath = function () { path = []; return orig.beginPath.call(this); };
  const pb = () => path.length ? [Math.min(...path.map((b) => b[0])), Math.min(...path.map((b) => b[1])), Math.max(...path.map((b) => b[2])), Math.max(...path.map((b) => b[3]))] : [0, 0, 0, 0];
  orig.fill = P.fill; P.fill = function (...a) { rec(this, 'fill', pb(), { fill: style(this.fillStyle) }); return orig.fill.call(this, ...a); };
  orig.stroke = P.stroke; P.stroke = function (...a) { rec(this, 'stroke', pb(), { stroke: style(this.strokeStyle), lineWidth: this.lineWidth }); return orig.stroke.call(this, ...a); };
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  for (const k of Object.keys(orig)) P[k] = orig[k];
  return out;
}, RIM);
console.log('RIM CALLS (device box ' + RIM.join(',') + ') ' + calls.length);
for (const c of calls) console.log('  ' + JSON.stringify(c));
await page.screenshot({ path: out, type: 'jpeg', quality: 80 });
console.log(`3-1 layout ${idx} (roll ${info.seed}) ${setting} ${orient} ${what}: vine ${spot.vine} at x ${spot.vx}, risen ${spot.rise} px, top y ${spot.top}, bottom y ${spot.bottom}; floor y ${spot.floor} (piece x ${spot.floorPiece}); set at x ${spot.x}, settled 3 s by physics: feet y ${d.feet} (y ${d.y}, height ${spot.h}), grounded ${d.grounded}, vy ${d.vy}; feet - floor ${d.feet - spot.floor} px; risen on this roll ${JSON.stringify(spot.risen)}; page errors ${errs.length}${errs.length ? ' ' + errs[0] : ''} -> ${out}`);
await browser.close(); server.close();
