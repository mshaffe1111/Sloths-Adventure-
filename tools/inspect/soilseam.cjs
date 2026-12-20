// ENG-SOILSEAM toy: reads the two soil-face lines on the page's own ground code (vite dev), drawn on an offscreen canvas.
//   node tools/inspect/soilseam.cjs <port> [stage,stage,...]
// (1) THE LIP BAND: for each stage (__play), its widest painted bank is drawn alone (protoArt.ts drawBankArt) at three zooms; the tone just
//     above the lip band's bottom (row 80 of the lip's 160, from groundAtlasData.ts) against the tone just below it, each as how far it
//     was darkened (as drawn against the same place drawn raw: the lip alone, the soil alone unshaded; toward the world's deep tone), the median across the bank away from its
//     ends. The soil was darkened and the lip not: 4-7's bank stepped ~11/255 there. RED when the factors differ by over BAND_MAX.
// (2) THE SOIL ROWS: every world's soil (groundPaint.ts drawSoil, unshaded) across two brick row seams (y 1200, 1800), three zooms: the crack
//     pattern (each row's left-right tone change) just under a seam is matched to just over it at shifts -8..8 px, and the same row gap
//     against the same seam of the ART'S OWN lay (every fill drawn whole, 1024 px on the 600 units). FILL_INSET's stretch put the game's
//     seam ~1.8 units sideways of the art's. RED on a seam more than 1 px off the art's (unless its match at the art's shift is within 3% of its best: a tie); where the art laid whole is itself off at its seam
//     against the same row gap inside a tile, that is printed as the art's (information: the painted picture, not the code). Prints a counts line per check and a total; exit 1 on any RED.
const { chromium } = require('playwright');
const [port, list = '4-7,4-42,1-1,2-3,3-3'] = process.argv.slice(2);
const BAND_MAX = 0.06;
const ZOOMS = [1.0, 1.4815, 2.5];
(async () => {
  const b = await chromium.launch();
  let red = 0;
  const pg = await b.newPage({ viewport: { width: 880, height: 400 }, deviceScaleFactor: 1 });
  await pg.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
  for (let i = 0; i < 240; i++) { if (await pg.evaluate(() => typeof window.__play === 'function')) break; await pg.waitForTimeout(500); }
  await pg.waitForTimeout(1500);
  // ---- (2) the soil rows, every world ----
  const rows = process.env.SOILSEAM_ROWS === '0' ? [] : await pg.evaluate(async (ZOOMS) => {
    const gp = await import('/src/game/groundPaint.ts');
    const ad = await import('/src/game/groundAtlasData.ts');
    const out = [];
    for (let w = 1; w <= 10; w++) {
      for (let k = 0; k < 100 && !gp.warmGround(w); k++) await new Promise((r) => setTimeout(r, 100));
      if (!gp.warmGround(w)) { out.push({ w, err: 'sheet not loaded' }); continue; }
      const img = gp.groundSheetImage(w), fills = ad.GROUND_FRAMES[w].fills;
      for (const s of ZOOMS) {
        const X0 = 0, X1 = 1200, T = 1000, B = 2000;
        // (the seams of one lay: the last whole row of the upper tile against the first whole row of the lower one, and the same row gap
        //  inside a tile)
        const seamsOf = (paint) => {
          const cv = document.createElement('canvas');
          cv.width = Math.ceil((X1 - X0) * s); cv.height = Math.ceil((B - T) * s);
          const g = cv.getContext('2d', { willReadFrequently: true });
          g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
          g.setTransform(s, 0, 0, s, -X0 * s, -T * s);
          paint(g);
          const d = g.getImageData(0, 0, cv.width, cv.height).data, W = cv.width;
          const lum = (x, y) => { const i = (y * W + x) * 4; return (d[i] + d[i + 1] + d[i + 2]) / 3; };
          const gx = (y) => { const r = new Float32Array(W - 1); for (let x = 0; x < W - 1; x++) r[x] = lum(x + 1, y) - lum(x, y); return r; };
          // (the match cost at each shift -8..8, and the best)
          const costs = (ya, yb) => {
            const A = gx(ya), Bv = gx(yb), c = [];
            for (let sh = -8; sh <= 8; sh++) {
              let t = 0, n = 0;
              for (let x = 20; x < W - 21; x++) { t += Math.abs(Bv[x + sh] - A[x]); n++; }
              c.push(t / n);
            }
            return c;
          };
          const argmin = (c) => c.indexOf(Math.min(...c)) - 8;
          return [1200, 1800].map((Y) => {
            const ry = (Y - T) * s, ya = Math.floor(ry) - 1, yb = Math.ceil(ry + 0.6 * s) + 1, ri = Math.round(ry - 150 * s);
            const c = costs(ya, yb);
            return { Y, shift: argmin(c), cost: c, inside: argmin(costs(ri, ri + yb - ya)) };
          });
        };
        // (the game's soil, unshaded; and the ART'S OWN lay: every fill whole, its 1024 px on the 600 units, as the brick lattice has it.
        //  The code is judged against the art: where the picture itself does not carry on across a row, that is the art's, not the code's)
        const game = seamsOf((g) => gp.drawSoil(g, w, X0, X1, T, B, B, T, false));
        const art = seamsOf((g) => { for (const c of gp.soilCells(X0, X1, T, B, 600, fills.length)) { const f = fills[c.v % fills.length]; g.drawImage(img, f.x, f.y, f.w, f.h, c.x, c.y, 600.6, 600.6); } });
        // (a near tie: the game's cost at the art's best shift within 3% of its own best is the same match)
        for (let i = 0; i < 2; i++) out.push({ w, s, Y: game[i].Y, shift: game[i].shift, art: art[i].shift, inside: game[i].inside, tie: game[i].cost[art[i].shift + 8] <= 1.03 * Math.min(...game[i].cost) });
      }
    }
    return out;
  }, ZOOMS);
  let seamRed = 0, seams = 0, artOff = 0;
  for (const r of rows) {
    if (r.err) { console.log(`  soil rows w${r.w}: ${r.err}`); red++; continue; }
    seams++;
    if (Math.abs(r.art - r.inside) > 1) artOff++;
    if (Math.abs(r.shift - r.art) > 1 && !r.tie) { seamRed++; console.log(`  RED soil row w${r.w} zoom ${r.s} y ${r.Y}: cracks under the seam best match ${r.shift} px sideways; the art laid whole ${r.art} (inside a tile ${r.inside})`); }
    else if (Math.abs(r.art - r.inside) > 1) console.log(`  art: soil row w${r.w} zoom ${r.s} y ${r.Y}: the art laid whole is ${r.art} px off at its own seam (inside a tile ${r.inside}); the game ${r.shift}`);
  }
  console.log(`soil rows: ${seams} seams read (10 worlds x ${ZOOMS.length} zooms x 2), off the art's own lattice ${seamRed}; the art itself off at its seam (information, not judged) ${artOff}`);
  red += seamRed;
  // ---- (1) the lip band, per stage ----
  for (const stage of list.split(',')) {
    await pg.evaluate((s) => window.__play(s), stage);
    await pg.waitForTimeout(5000);
    const r = await pg.evaluate(async ([ZOOMS, kw]) => {
      const pa = await import('/src/game/protoArt.ts');
      const ad = await import('/src/game/groundAtlasData.ts');
      const gp = await import('/src/game/groundPaint.ts');
      const g0 = window.__engine; const e = typeof g0 === 'function' ? g0() : g0;
      const banks = pa.groundBanks(e.platforms);
      const cand = banks.filter((p) => !p.broken && p.width >= 640 && pa.bankOpen(p, banks) && !p.soil).sort((a, z) => z.width - a.width);
      if (!cand.length) return { err: 'no bank 640 wide' };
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
        // (the band's bottom: row 80 of its 160, half its height, in every world's lip; read from the sheet's own frame, not from the code
        //  under test, so the toy reads the base the same way)
        const L = ad.GROUND_FRAMES[kw]?.lip;
        if (!L) return { err: `no lip for world ${kw}` };
        const lh = (700 * L.h) / L.w, yb = p.y - L.surf * lh + 0.5 * lh;
        // (the same place drawn raw: the lip alone, the soil alone with no darkening, at the same zoom)
        const raw = (paint) => {
          const c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height;
          const g2 = c2.getContext('2d', { willReadFrequently: true });
          g2.imageSmoothingEnabled = true; g2.imageSmoothingQuality = 'high';
          g2.setTransform(s, 0, 0, s, -X0 * s, -T * s);
          paint(g2);
          return g2.getImageData(0, 0, c2.width, c2.height).data;
        };
        const lipRaw = raw((g2) => gp.drawLip(g2, kw, p.x - 1, p.x + p.width + 1, p.y, { x0: X0, x1: X0 + span + 120 }));
        const soilRaw = raw((g2) => gp.drawSoil(g2, kw, X0, X0 + span + 120, p.y + 6, B, B, T, false));
        const d = g.getImageData(0, 0, cv.width, cv.height).data, W = cv.width;
        const lumOf = (a, x, y) => { const i = (y * W + x) * 4; return (a[i] + a[i + 1] + a[i + 2]) / 3; };
        const alphaOf = (a, x, y) => a[(y * W + x) * 4 + 3];
        const med = (a) => { const z = [...a].sort((u, v) => u - v); return z.length ? z[z.length >> 1] : NaN; };
        // (how much each side was darkened: the darkening blends toward a dark tone, drawn = raw (1 - a) + dark a, so a = (raw - drawn) /
        //  (raw - dark), the world's deep tone for dark; on the band where the lip is opaque, under it where no lip is, on pixels well
        //  clear of the dark (a dark pixel is moved little whatever a is))
        const dk = (ad.GROUND_FRAMES[kw].deep[0] + ad.GROUND_FRAMES[kw].deep[1] + ad.GROUND_FRAMES[kw].deep[2]) / 3;
        const factor = (u0, u1, onLip) => {
          const xs = [];
          for (let X = p.x + 300; X < p.x + span - 300; X += 1 / s) {
            const x = Math.round((X - X0) * s);
            for (let y = Math.round((u0 - T) * s); y <= Math.round((u1 - T) * s); y++) {
              const la = alphaOf(lipRaw, x, y);
              if (onLip ? la !== 255 : la !== 0) continue;
              const r0 = lumOf(onLip ? lipRaw : soilRaw, x, y);
              if (r0 > dk + 30) xs.push((r0 - lumOf(d, x, y)) / (r0 - dk));
            }
          }
          return med(xs);
        };
        const above = factor(yb - 2, yb - 0.5, true), below = factor(yb + 2, yb + 5, false);
        const ref = factor(yb + 30, yb + 33, false) - factor(yb + 37, yb + 40, false);
        res.push({ s, above: +above.toFixed(3), below: +below.toFixed(3), step: +(above - below).toFixed(3), ref: +ref.toFixed(3) });
      }
      return { bank: [p.x, p.y, p.width], kw, res };
    }, [ZOOMS, parseInt(stage, 10)]);
    if (r.err) { console.log(`  ${stage}: ${r.err}`); red++; continue; }
    const bad = r.res.filter((q) => Math.abs(q.step) > BAND_MAX);
    for (const q of r.res) console.log(`  ${stage} w${r.kw} bank ${r.bank.join(',')} zoom ${q.s}: the band darkened by ${q.above}, the soil under it by ${q.below}, apart ${q.step} (the soil's own change 7 units deeper: ${q.ref})${Math.abs(q.step) > BAND_MAX ? '  RED' : ''}`);
    console.log(`lip band ${stage}: ${r.res.length} zooms, over ${BAND_MAX}: ${bad.length}`);
    red += bad.length;
  }
  console.log(`TOTAL: RED ${red}`);
  await b.close();
  process.exit(red ? 1 : 0);
})();
