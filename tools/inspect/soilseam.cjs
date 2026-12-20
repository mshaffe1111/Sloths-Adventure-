// ENG-SOILSEAM toy: reads the two soil-face lines on the page's own ground code (vite dev), drawn on an offscreen canvas.
//   node tools/inspect/soilseam.cjs <port> [stage,stage,...]
// (1) THE LIP BAND: for each stage (__play), its widest painted bank is drawn alone (protoArt.ts drawBankArt) at three zooms; the tone just
//     above the lip band's bottom (groundPaint.ts lipShadeRows) against the tone just below it, the median across the bank away from its
//     ends. The soil was darkened and the lip not: 4-7's bank stepped ~11/255 there. RED when the step is over BAND_MAX.
// (2) THE SOIL ROWS: every world's soil (groundPaint.ts drawSoil, unshaded) across two brick row seams (y 1200, 1800), three zooms: the crack
//     pattern (each row's left-right tone change) just under a seam is matched to just over it at shifts -8..8 px. The art is brick-periodic,
//     so the best match is at 0 as it is inside a tile; FILL_INSET's stretch put it ~1.8 units sideways. RED on any seam whose best shift is
//     not 0. Prints a counts line per check and a total; exit 1 on any RED.
const { chromium } = require('playwright');
const [port, list = '4-7,1-1,2-6,3-3'] = process.argv.slice(2);
const BAND_MAX = 4;
const ZOOMS = [1.0, 1.4815, 2.5];
(async () => {
  const b = await chromium.launch();
  let red = 0;
  const pg = await b.newPage({ viewport: { width: 880, height: 400 }, deviceScaleFactor: 1 });
  await pg.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
  for (let i = 0; i < 240; i++) { if (await pg.evaluate(() => typeof window.__play === 'function')) break; await pg.waitForTimeout(500); }
  await pg.waitForTimeout(1500);
  // ---- (2) the soil rows, every world ----
  const rows = await pg.evaluate(async (ZOOMS) => {
    const gp = await import('/src/game/groundPaint.ts');
    const out = [];
    for (let w = 1; w <= 10; w++) {
      for (let k = 0; k < 100 && !gp.warmGround(w); k++) await new Promise((r) => setTimeout(r, 100));
      if (!gp.warmGround(w)) { out.push({ w, err: 'sheet not loaded' }); continue; }
      for (const s of ZOOMS) {
        const X0 = 0, X1 = 1200, T = 1000, B = 2000;
        const cv = document.createElement('canvas');
        cv.width = Math.ceil((X1 - X0) * s); cv.height = Math.ceil((B - T) * s);
        const g = cv.getContext('2d', { willReadFrequently: true });
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.setTransform(s, 0, 0, s, -X0 * s, -T * s);
        gp.drawSoil(g, w, X0, X1, T, B, B, T, false);
        const d = g.getImageData(0, 0, cv.width, cv.height).data, W = cv.width;
        const lum = (x, y) => { const i = (y * W + x) * 4; return (d[i] + d[i + 1] + d[i + 2]) / 3; };
        const gx = (y) => { const r = new Float32Array(W - 1); for (let x = 0; x < W - 1; x++) r[x] = lum(x + 1, y) - lum(x, y); return r; };
        const best = (ya, yb) => {
          const A = gx(ya), Bv = gx(yb);
          let bs = 0, bv = Infinity;
          for (let sh = -8; sh <= 8; sh++) {
            let t = 0, n = 0;
            for (let x = 20; x < W - 21; x++) { t += Math.abs(Bv[x + sh] - A[x]); n++; }
            if (t / n < bv - 1e-9) { bv = t / n; bs = sh; }
          }
          return bs;
        };
        const off = Math.max(2, Math.round(2 * s));
        for (const Y of [1200, 1800]) {
          const ry = Math.round((Y - T) * s);
          out.push({ w, s, Y, shift: best(ry - off, ry + off), inside: best(ry - Math.round(150 * s) - off, ry - Math.round(150 * s) + off) });
        }
      }
    }
    return out;
  }, ZOOMS);
  let seamRed = 0, seams = 0;
  for (const r of rows) {
    if (r.err) { console.log(`  soil rows w${r.w}: ${r.err}`); red++; continue; }
    seams++;
    if (r.shift !== 0) { seamRed++; console.log(`  RED soil row w${r.w} zoom ${r.s} y ${r.Y}: cracks under the seam best match ${r.shift} px sideways (inside a tile: ${r.inside})`); }
  }
  console.log(`soil rows: ${seams} seams read (10 worlds x ${ZOOMS.length} zooms x 2), off the lattice ${seamRed}`);
  red += seamRed;
  // ---- (1) the lip band, per stage ----
  for (const stage of list.split(',')) {
    await pg.evaluate((s) => window.__play(s), stage);
    await pg.waitForTimeout(5000);
    const r = await pg.evaluate(async ([ZOOMS, kw]) => {
      const pa = await import('/src/game/protoArt.ts');
      const gp = await import('/src/game/groundPaint.ts');
      const g0 = window.__engine; const e = typeof g0 === 'function' ? g0() : g0;
      const banks = pa.groundBanks(e.platforms);
      const cand = banks.filter((p) => !p.broken && p.width >= 700 && pa.bankOpen(p, banks) && !p.soil).sort((a, z) => z.width - a.width);
      if (!cand.length) return { err: 'no bank 700 wide' };
      const p = cand[0], how = pa.bankOpen(p, banks);
      const res = [];
      for (const s of ZOOMS) {
        const span = Math.min(p.width, 1400), X0 = p.x - 60, T = p.y - 80, B = p.y + 160;
        const cv = document.createElement('canvas');
        cv.width = Math.ceil((span + 120) * s); cv.height = Math.ceil((B - T) * s);
        const g = cv.getContext('2d', { willReadFrequently: true });
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.setTransform(s, 0, 0, s, -X0 * s, -T * s);
        const ok = pa.drawBankArt(g, p, how.open, false, p.y + 500, { x0: X0, x1: X0 + span + 120, y0: T, y1: B });
        if (!ok) return { err: 'drawBankArt drew nothing' };
        const d = g.getImageData(0, 0, cv.width, cv.height).data, W = cv.width;
        const lum = (x, y) => { const i = (y * W + x) * 4; return (d[i] + d[i + 1] + d[i + 2]) / 3; };
        // (the stage's world, from its id: the kit its ground is painted with)
        const rowsB = gp.lipShadeRows(kw, p.y);
        if (!rowsB) return { err: `no lip for world ${kw}` };
        const yb = rowsB[1];
        const med = (a) => { const z = [...a].sort((u, v) => u - v); return z[z.length >> 1]; };
        const band = (u0, u1) => {
          const xs = [];
          for (let X = p.x + 300; X < p.x + span - 300; X += 2 / s) {
            const x = Math.round((X - X0) * s);
            let t = 0, n = 0;
            for (let Y = u0; Y <= u1; Y += 0.5 / s) { t += lum(x, Math.round((Y - T) * s)); n++; }
            xs.push(t / n);
          }
          return med(xs);
        };
        const above = band(yb - 5, yb - 2), below = band(yb + 2, yb + 5);
        const ref = band(yb + 30, yb + 33) - band(yb + 37, yb + 40);
        res.push({ s, above: +above.toFixed(1), below: +below.toFixed(1), step: +(above - below).toFixed(1), ref: +ref.toFixed(1) });
      }
      return { bank: [p.x, p.y, p.width], kw, res };
    }, [ZOOMS, parseInt(stage, 10)]);
    if (r.err) { console.log(`  ${stage}: ${r.err}`); red++; continue; }
    const bad = r.res.filter((q) => Math.abs(q.step) > BAND_MAX);
    for (const q of r.res) console.log(`  ${stage} w${r.kw} bank ${r.bank.join(',')} zoom ${q.s}: lip band ${q.above} over soil ${q.below}, step ${q.step} (soil's own over the same depth: ${q.ref})${Math.abs(q.step) > BAND_MAX ? '  RED' : ''}`);
    console.log(`lip band ${stage}: ${r.res.length} zooms, over ${BAND_MAX}: ${bad.length}`);
    red += bad.length;
  }
  console.log(`TOTAL: RED ${red}`);
  await b.close();
  process.exit(red ? 1 : 0);
})();
