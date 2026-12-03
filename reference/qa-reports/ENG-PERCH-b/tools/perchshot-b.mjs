// ENG-PERCH-b (from ENG-PERCH-a's perchshot.mjs): a still of Pokey SETTLED BY PHYSICS on a perch piece, on a served dev build, with the
// dump read BY BEHAVIOUR: the perch frame's real drawImage call on the page (source rect = the frame), its walk line from the inventory row.
//   node perchshot-b.mjs <port> <out.png> <stage> <layout> <normal|easy> <up|side> <pieceId> <fx> <fy> <frameW> <frameH> <walkY> <x0> <x1>
const pw = await import(process.env.PW ?? 'playwright'); const chromium = pw.chromium ?? pw.default.chromium;
const [port, out, id, LAYOUT, diff, ori, PID, FX, FY, FW, FH, WY, WX0, WX1] = process.argv.slice(2);
const VP = ori === 'side' ? { width: 915, height: 412 } : { width: 412, height: 915 };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: VP, deviceScaleFactor: 2 });
await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch {} }, diff);
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`http://127.0.0.1:${port}/?lessons=off`);
await p.waitForTimeout(2500);
await p.evaluate(([id, L]) => window.__play(id, L), [id, +LAYOUT]);
await p.waitForFunction(() => { const e = (typeof window.__engine === 'function' ? (typeof window.__engine === 'function' ? window.__engine() : window.__engine) : window.__engine); return !!(e && e.currentStage && e.player && e.platforms); }, null, { timeout: 150000 });
await p.waitForTimeout(3000);
const placed = await p.evaluate((pid) => {
  const e = (typeof window.__engine === 'function' ? window.__engine() : window.__engine);
  for (const hh of e.currentStage?.proto?.hints ?? []) hh.shown = true;
  const q = e.platforms.find((x) => String(x.id) === pid);
  if (!q) return { err: 'no piece ' + pid };
  const pl = e.player;
  // dropped from just above the piece's middle, then the engine's own physics lands him (never pinned to the art)
  pl.x = q.x + q.width * 0.6 - pl.width / 2; pl.y = q.y - pl.height - 30; pl.vx = 0; pl.vy = 0; pl.climbing = false; pl.climbingVineId = undefined;
  e.isPaused = false;
  return { x: q.x, x1: q.x + q.width, y: q.y };
}, PID);
if (placed.err) { console.log(placed.err); await b.close(); process.exit(2); }
// (sideways the camera needs longer than 2.5 s to reach a dropped Pokey: wait until he is grounded and in view, up to 15 s)
await p.waitForTimeout(2500);
await p.waitForFunction(() => { const e = (typeof window.__engine === 'function' ? window.__engine() : window.__engine); const c = e.camera, pl = e.player; return pl.grounded && pl.y > c.y + 40 && pl.y < c.y + c.viewportHeight - 20 && pl.x > c.x && pl.x < c.x + c.viewportWidth; }, null, { timeout: 15000 }).catch(() => console.log('NOT-IN-VIEW'));
await p.evaluate(([FX, FY, FW, FH]) => {
  const P = CanvasRenderingContext2D.prototype; const orig = P.drawImage; window.__perchCalls = []; window.__allCalls = [];
  P.drawImage = function (...a) { if (a.length === 9) { window.__allCalls.push(a.slice(1)); if (window.__allCalls.length > 4000) window.__allCalls.shift(); if (a[1] === FX && a[2] === FY && a[3] === FW && a[4] === FH) window.__perchCalls.push({ d: a.slice(5), i: window.__allCalls.length - 1, before: window.__allCalls.slice(-6, -1).map((q) => q.slice(4).map((v) => Math.round(v))) }); } return orig.apply(this, a); };
}, [+FX, +FY, +FW, +FH]);
await p.waitForTimeout(500);
const d = await p.evaluate(([pid, FW, FH, WY, WX0, WX1]) => {
  const e = (typeof window.__engine === 'function' ? window.__engine() : window.__engine); e.isPaused = true;
  const pl = e.player, q = e.platforms.find((x) => String(x.id) === pid);
  const vines = e.currentStage.vines ?? e.vines ?? [];
  const trunk = vines.find((v) => v.vineType === 'tree_climb' && !v.rope && !v.pair && !v.field && v.x >= q.x && v.x <= q.x + q.width && Math.abs(v.topY + 2 - q.y) < 4);
  // the drawn perch frame nearest the piece (several perches can be on screen)
  const cs = (window.__perchCalls ?? []).filter((c) => Math.abs(c.d[1] + (WY * c.d[3]) / FH - q.y) < 200 && c.d[0] < q.x + q.width + 50 && c.d[0] + c.d[2] > q.x - 50);
  const c = cs[cs.length - 1];
  const r = c ? c.d : null;
  const k = r ? r[2] / FW : null;
  const cam = e.camera;
  return { feetY: pl.y /* his feet: engine.ts 2669 */, feetX: pl.x + pl.width / 2, grounded: pl.grounded, climbing: pl.climbing, pieceTop: q.y, pieceX0: q.x, pieceX1: q.x + q.width,
    trunkX: trunk?.x, perchDrawn: !!r, frameRect: r ? r.map((v) => Math.round(v)) : null, k: k && +k.toFixed(3), walkLineY: r ? +(r[1] + WY * k).toFixed(1) : null,
    walkSpan: r ? [Math.round(r[0] + WX0 * k), Math.round(r[0] + WX1 * k)] : null, drawnBeforeFrame: c ? c.before : null,
    cam: { x: cam.x, y: cam.y, zoom: cam.zoom, vw: cam.viewportWidth, vh: cam.viewportHeight } };
}, [PID, +FW, +FH, +WY, +WX0, +WX1]);
await p.screenshot({ path: out });
console.log(JSON.stringify({ id, layout: +LAYOUT, diff, ori, piece: PID, ...d, offset: d.walkLineY === null ? null : +(d.walkLineY - d.pieceTop).toFixed(1) }));
await b.close();
