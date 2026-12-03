// ENG-PERCH-d (from ENG-PERCH-c's perchshot-c.mjs; MOCK env = JSON for window.__perchMock on the scratch build: {full,front}; dumps Pokey's height)
// ENG-PERCH-c (from ENG-PERCH-b's perchshot-b.mjs): a still of Pokey SETTLED BY PHYSICS on a perch piece, the dump read BY BEHAVIOUR from
// the page's real draws. Body rule (c): the frame reaches the scene through a baked canvas, so drawImage is hooked from the page's first
// script: a canvas the perch frame is drawn into (9 args, its source rect) is marked as the perch's bake, and that bake's draw into the
// scene (5 args) is the perch's place. The bough's BARK-TOP y is measured, not computed: the bough slices drawn just before the perch are
// redrawn into a scratch canvas and the first row of their centre column with alpha >= 128 is the bark top.
//   node perchshot-c.mjs <port> <out.png> <stage> <layout> <normal|easy> <up|side> <pieceId> <fx> <fy> <frameW> <frameH> <walkY> <x0> <x1>
const pw = await import(process.env.PW ?? 'playwright'); const chromium = pw.chromium ?? pw.default.chromium;
const [port, out, id, LAYOUT, diff, ori, PID, FX, FY, FW, FH, WY, WX0, WX1] = process.argv.slice(2);
const VP = ori === 'side' ? { width: 915, height: 412 } : { width: 412, height: 915 };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: VP, deviceScaleFactor: 2 });
await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch {} }, diff);
await ctx.addInitScript((m) => { window.__perchMock = m; }, JSON.parse(process.env.MOCK ?? '{}'));
await ctx.addInitScript(([FX, FY, FW, FH]) => {
  const P = CanvasRenderingContext2D.prototype; const orig = P.drawImage;
  const bakes = new WeakSet(); window.__perchCalls = []; window.__all = []; window.__rec = false;
  P.drawImage = function (...a) {
    if (a.length === 9 && a[1] === FX && a[2] === FY && a[3] === FW && a[4] === FH && this.canvas && !this.canvas.isConnected) bakes.add(this.canvas);
    if (window.__rec && this.canvas && this.canvas.isConnected) {
      if (a.length === 9) { window.__all.push(a); if (window.__all.length > 4000) window.__all.shift(); }
      if (a.length === 5 && bakes.has(a[0])) window.__perchCalls.push({ d: a.slice(1), before: window.__all.slice(-5) });
      if (a.length === 9 && a[1] === FX && a[2] === FY && a[3] === FW && a[4] === FH) window.__perchCalls.push({ d: a.slice(5), before: window.__all.slice(-6, -1), direct: true });
    }
    return orig.apply(this, a);
  };
}, [+FX, +FY, +FW, +FH]);
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`http://127.0.0.1:${port}/?lessons=off`);
await p.waitForTimeout(2500);
await p.evaluate(([id, L]) => window.__play(id, L), [id, +LAYOUT]);
await p.waitForFunction(() => { const e = (typeof window.__engine === 'function' ? window.__engine() : window.__engine); return !!(e && e.currentStage && e.player && e.platforms); }, null, { timeout: 150000 });
await p.waitForTimeout(3000);
const placed = await p.evaluate((pid) => {
  const e = (typeof window.__engine === 'function' ? window.__engine() : window.__engine);
  for (const hh of e.currentStage?.proto?.hints ?? []) hh.shown = true;
  const q = e.platforms.find((x) => String(x.id) === pid);
  if (!q) return { err: 'no piece ' + pid };
  const pl = e.player;
  pl.x = q.x + q.width * 0.6 - pl.width / 2; pl.y = q.y - pl.height - 30; pl.vx = 0; pl.vy = 0; pl.climbing = false; pl.climbingVineId = undefined;
  e.isPaused = false;
  return { x: q.x, x1: q.x + q.width, y: q.y };
}, PID);
if (placed.err) { console.log(placed.err); await b.close(); process.exit(2); }
await p.waitForTimeout(2500);
await p.waitForFunction(() => { const e = (typeof window.__engine === 'function' ? window.__engine() : window.__engine); const c = e.camera, pl = e.player; return pl.grounded && pl.y > c.y + 40 && pl.y < c.y + c.viewportHeight - 20 && pl.x > c.x && pl.x < c.x + c.viewportWidth; }, null, { timeout: 15000 }).catch(() => console.log('NOT-IN-VIEW'));
await p.evaluate(() => { window.__perchCalls = []; window.__all = []; window.__rec = true; });
await p.waitForTimeout(500);
const d = await p.evaluate(([pid, FW, FH, WY, WX0, WX1]) => {
  window.__rec = false;
  const e = (typeof window.__engine === 'function' ? window.__engine() : window.__engine); e.isPaused = true;
  const pl = e.player, q = e.platforms.find((x) => String(x.id) === pid);
  const vines = e.currentStage.vines ?? e.vines ?? [];
  const trunk = vines.find((v) => v.vineType === 'tree_climb' && !v.rope && !v.pair && !v.field && v.x >= q.x && v.x <= q.x + q.width && Math.abs(v.topY + 2 - q.y) < 4);
  const cs = (window.__perchCalls ?? []).filter((c) => Math.abs(c.d[1] + (WY * c.d[3]) / FH - q.y) < 200 && c.d[0] < q.x + q.width + 50 && c.d[0] + c.d[2] > q.x - 50);
  const c = cs[cs.length - 1];
  const r = c ? c.d : null;
  const k = r ? r[2] / FW : null;
  // the bough's bark top, measured: the slices drawn just before the perch whose dest box holds the piece's top, redrawn, alpha scanned
  let barkTop = null;
  if (c) {
    for (const a of c.before) {
      const [img, sx, sy, sw, sh, dx, dy, dw, dh] = a;
      if (!(dy <= q.y + 4 && dy + dh >= q.y - 4 && dw > 8 && dh <= 60)) continue;
      const cv = document.createElement('canvas'); cv.width = Math.ceil(dw); cv.height = Math.ceil(dh) + 2;
      const g = cv.getContext('2d'); g.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
      const col = Math.floor(dw / 2); const px = g.getImageData(col, 0, 1, cv.height).data;
      for (let y = 0; y < cv.height; y++) if (px[y * 4 + 3] >= 128) { const t = dy + y; barkTop = barkTop === null ? t : Math.min(barkTop, t); break; }
    }
  }
  const cam = e.camera;
  return { mock: window.__perchMock, playerH: pl.height, playerTop: pl.y, feetY: pl.y + pl.height, feetX: pl.x + pl.width / 2, grounded: pl.grounded, climbing: pl.climbing, pieceTop: q.y, pieceX0: q.x, pieceX1: q.x + q.width,
    trunkX: trunk?.x, trunkFoot: trunk?.bottomY, perchDrawn: !!r, viaBake: c ? !c.direct : null, frameRect: r ? r.map((v) => Math.round(v)) : null, k: k && +k.toFixed(3),
    walkLineY: r ? +(r[1] + WY * k).toFixed(1) : null, frameBottomY: r ? Math.round(r[1] + r[3]) : null,
    walkSpan: r ? [Math.round(r[0] + WX0 * k), Math.round(r[0] + WX1 * k)] : null, boughBarkTopY: barkTop === null ? null : +barkTop.toFixed(1),
    cam: { x: Math.round(cam.x), y: Math.round(cam.y), zoom: cam.zoom } };
}, [PID, +FW, +FH, +WY, +WX0, +WX1]);
await p.screenshot({ path: out });
console.log(JSON.stringify({ id, layout: +LAYOUT, diff, ori, piece: PID, ...d, offset: d.walkLineY === null ? null : +(d.walkLineY - d.pieceTop).toFixed(1) }));
await b.close();
