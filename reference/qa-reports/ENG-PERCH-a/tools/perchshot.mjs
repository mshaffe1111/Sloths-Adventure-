// scratch (ENG-PERCH-a): a still of Pokey SETTLED BY PHYSICS on a perch piece, on a served dev build, with the dump the brief names.
//   node perchshot.mjs <port> <out.png> <stage> <layout> <normal|easy> <up|side> <pieceId> <frameW> <frameH> <walkY> <x0> <x1>
const pw = await import(process.env.PW ?? 'playwright'); const chromium = pw.chromium ?? pw.default.chromium;
const [port, out, id, LAYOUT, diff, ori, PID, FW, FH, WY, WX0, WX1] = process.argv.slice(2);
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
await p.waitForTimeout(500);
const d = await p.evaluate(([pid, FW, FH, WY, WX0, WX1]) => {
  const e = (typeof window.__engine === 'function' ? window.__engine() : window.__engine); e.isPaused = true;
  const pl = e.player, q = e.platforms.find((x) => String(x.id) === pid);
  const vines = e.currentStage.vines ?? e.vines ?? [];
  const trunk = vines.find((v) => v.vineType === 'tree_climb' && !v.rope && !v.pair && !v.field && v.x >= q.x && v.x <= q.x + q.width && Math.abs(v.topY + 2 - q.y) < 4);
  const w = Math.max(120, q.x + q.width - trunk.x + 70), h = (w * FH) / FW, k = w / FW, left = trunk.x - w * 0.2, top = q.y - h * 0.42;
  const c = e.camera;
  return { feetY: pl.y /* his feet: engine.ts 2669 lands him with p.y = plat.y */, feetX: pl.x + pl.width / 2, grounded: pl.grounded, climbing: pl.climbing, pieceTop: q.y, pieceX0: q.x, pieceX1: q.x + q.width,
    trunkX: trunk.x, frameRect: [Math.round(left), Math.round(top), Math.round(w), Math.round(h)], walkLineY: +(top + WY * k).toFixed(1),
    walkSpan: [Math.round(left + WX0 * k), Math.round(left + WX1 * k)], cam: { x: c.x, y: c.y, zoom: c.zoom, vw: c.viewportWidth, vh: c.viewportHeight } };
}, [PID, +FW, +FH, +WY, +WX0, +WX1]);
await p.screenshot({ path: out });
console.log(JSON.stringify({ id, layout: +LAYOUT, diff, ori, piece: PID, ...d, offset: +(d.walkLineY - d.pieceTop).toFixed(1) }));
await b.close();
