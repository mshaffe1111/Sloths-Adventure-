// ENG-PERCH-c: save the perch body's baked canvas as the page draws it (the W9 hunt): every canvas the perch frame is drawn into is kept,
// and the one drawn into the scene last is written out as a PNG on magenta.
//   node perchbake-c.mjs <port> <out.png> <stage> <layout> <fx> <fy> <fw> <fh> <pieceId>
const pw = await import(process.env.PW ?? 'playwright'); const chromium = pw.chromium ?? pw.default.chromium;
const fs = await import('node:fs');
const [port, out, id, LAYOUT, FX, FY, FW, FH, PID] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 412, height: 915 } });
await ctx.addInitScript(([FX, FY, FW, FH]) => {
  const P = CanvasRenderingContext2D.prototype; const orig = P.drawImage; const bakes = new WeakSet(); window.__last = null;
  P.drawImage = function (...a) {
    if (a.length === 9 && a[1] === FX && a[2] === FY && a[3] === FW && a[4] === FH && this.canvas && !this.canvas.isConnected) bakes.add(this.canvas);
    if (a.length === 5 && bakes.has(a[0])) window.__last = a[0];
    return orig.apply(this, a);
  };
}, [+FX, +FY, +FW, +FH]);
const p = await ctx.newPage();
await p.goto(`http://127.0.0.1:${port}/?lessons=off`);
await p.waitForTimeout(2500);
await p.evaluate(([id, L]) => window.__play(id, L), [id, +LAYOUT]);
await p.waitForFunction(() => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine; return !!(e && e.currentStage && e.player && e.platforms); }, null, { timeout: 150000 });
await p.waitForTimeout(2000);
await p.evaluate((pid) => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine; const q = e.platforms.find((x) => String(x.id) === pid); const pl = e.player; pl.x = q.x + q.width * 0.6 - pl.width / 2; pl.y = q.y - pl.height - 30; pl.vx = 0; pl.vy = 0; pl.climbing = false; }, PID);
await p.waitForFunction(() => !!window.__last, null, { timeout: 20000 }).catch(() => {});
const url = await p.evaluate(() => { const c = window.__last; if (!c) return null; const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const g = o.getContext('2d'); g.fillStyle = '#f0f'; g.fillRect(0, 0, o.width, o.height); g.drawImage(c, 0, 0); return o.toDataURL('image/png'); });
if (url) fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
console.log(url ? `wrote ${out}` : 'no bake drawn');
await b.close();
