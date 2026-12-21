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
// (the band's bottom: how much of the change across 6 pixel rows of the bank's average tone falls in one row: a straight line reads over this)
const STRAIGHT_MAX = 0.5;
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
  // ---- (3) the clean copy against the two-piece draw it replaced (ENG-SOILSEAM option A, 5bcb7aa0f's fillParts): each cut fill drawn
  //      as one tile both ways at three zooms; the copy's bake time and memory, per world ----
  const copies = process.env.SOILSEAM_ROWS === '0' ? [] : await pg.evaluate(async (ZOOMS) => {
    const gp = await import('/src/game/groundPaint.ts');
    const ad = await import('/src/game/groundAtlasData.ts');
    const td = await import('/src/game/groundTrimData.ts').catch(() => null);
    if (!td || !gp.fillTile) return [{ err: 'no clean fills on this build' }];
    const out = [];
    for (let w = 1; w <= 10; w++) {
      if (!gp.warmGround(w)) continue;
      const g = ad.GROUND_FRAMES[w], img = gp.groundSheetImage(w), T = td.FILL_TRIM[w];
      for (let v = 0; v < g.fills.length; v++) {
        if (!T[v].some((e) => e > 0)) continue;
        const f = g.fills[v], [t, r, b, l] = T[v], H = 0.6;
        for (const s of ZOOMS) {
          const size = 600.6, kx = size / f.w, ky = size / f.h, N = Math.ceil(size * s);
          const draw = (paint) => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.setTransform(s, 0, 0, s, 0, 0); paint(x); return x.getImageData(0, 0, N, N).data; };
          const C = draw((x) => { const [src, sx, sy, sw, sh] = gp.fillTile(w, v, img); x.drawImage(src, sx, sy, sw, sh, 0, 0, size, size); });
          const A = draw((x) => {
            const x0 = l * kx - (l ? H : 0), y0 = t * ky - (t ? H : 0), x1 = (f.w - r) * kx + (r ? H : 0), y1 = (f.h - b) * ky + (b ? H : 0);
            x.drawImage(img, f.x + l, f.y + t, f.w - l - r, f.h - t - b, x0, y0, x1 - x0, y1 - y0);
            const don = (side) => g.fills[g.fills.findIndex((_, i) => T[i][side] === 0)];
            if (l) { const d = don(3); x.drawImage(img, d.x, d.y + t, l, f.h - t - b, 0, t * ky, l * kx, (f.h - t - b) * ky); }
            if (r) { const d = don(1); x.drawImage(img, d.x + d.w - r, d.y + t, r, f.h - t - b, (f.w - r) * kx, t * ky, r * kx, (f.h - t - b) * ky); }
            if (t) { const d = don(0); x.drawImage(img, d.x, d.y, d.w, t, 0, 0, size, t * ky); }
            if (b) { const d = don(2); x.drawImage(img, d.x, d.y + d.h - b, d.w, b, 0, (f.h - b) * ky, size, b * ky); }
          });
          let mx = 0, sum = 0, n = 0, over8 = 0;
          for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) { const i = (y * N + x) * 4; let d = 0; for (let c = 0; c < 4; c++) d = Math.max(d, Math.abs(C[i + c] - A[i + c])); mx = Math.max(mx, d); sum += d; n++; if (d > 8) over8++; }
          out.push({ w, v, s, max: mx, mean: +(sum / n).toFixed(3), over8 });
        }
      }
    }
    const stats = [...gp.cleanFillStats.entries()].map(([w, q]) => ({ w, ms: +q.ms.toFixed(1), mb: +(q.bytes / 1048576).toFixed(1), count: q.count }));
    return [{ stats }, ...out];
  }, ZOOMS);
  if (copies.length && copies[0].err) console.log(`clean copies: ${copies[0].err}`);
  else if (copies.length) {
    for (const q of copies[0].stats) console.log(`  clean fills w${q.w}: ${q.count} copies, ${q.mb} MB, baked in ${q.ms} ms`);
    const rows = copies.slice(1), worst = rows.reduce((a, q) => Math.max(a, q.max), 0), worstMean = rows.reduce((a, q) => Math.max(a, q.mean), 0), px8 = rows.reduce((a, q) => a + q.over8, 0);
    for (const q of rows) if (q.max > 8) console.log(`  copy vs two-piece w${q.w} fill ${q.v} zoom ${q.s}: largest ${q.max}/255, mean ${q.mean}, pixels over 8: ${q.over8}`);
    console.log(`clean copy vs the two-piece draw: ${rows.length} tiles (cut fills x ${ZOOMS.length} zooms), largest ${worst}/255, worst mean ${worstMean}, pixels over 8/255 ${px8} (information: the two-piece draw met its strip on a fractional pixel)`);
  }
  // ---- (4) THE LIP'S FRINGE (despillLip): each world's lips as the sheet has them and as drawn from (lipTile): the band bottom's warmth
  //      over the band's, judged on w4 and w8 (warm before, at most FRINGE_MAX after); on the clean sheets (w1, w2, w5, w6) the pixels the
  //      copy changes, judged at most CLEAN_MAX of a lip ----
  const FRINGE_MAX = 8, CLEAN_MAX = 0.002;
  const lips = process.env.SOILSEAM_ROWS === '0' ? [] : await pg.evaluate(async () => {
    const gp = await import('/src/game/groundPaint.ts');
    const ad = await import('/src/game/groundAtlasData.ts');
    const out = [];
    for (let w = 1; w <= 10; w++) {
      if (!gp.warmGround(w)) continue;
      const img = gp.groundSheetImage(w);
      for (const l of ad.GROUND_FRAMES[w].lips ?? [ad.GROUND_FRAMES[w].lip]) {
        const read = (src, sx, sy) => { const c = document.createElement('canvas'); c.width = l.w; c.height = l.h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, sx, sy, l.w, l.h, 0, 0, l.w, l.h); return x.getImageData(0, 0, l.w, l.h).data; };
        const raw = read(img, l.x, l.y);
        const t = gp.lipTile ? gp.lipTile(w, l, img) : [img, l.x, l.y];
        const drawn = read(t[0], t[1], t[2]);
        // (the warmth of the band's bottom edge over the band above it, per column, the median: rows 76-81 against 66-73 of 160)
        const fr = (a) => { const xs = []; for (let x = 0; x < l.w; x += 2) { let e = -1e9, b = 0, n = 0; for (let y = 66; y <= 73; y++) { const i = (y * l.w + x) * 4; if (a[i + 3] > 100) { b += a[i] - a[i + 2]; n++; } } if (!n) continue; b /= n; for (let y = 76; y <= 81; y++) { const i = (y * l.w + x) * 4; if (a[i + 3] > 100) e = Math.max(e, a[i] - a[i + 2] - b); } if (e > -1e9) xs.push(e); } xs.sort((u, v) => u - v); return xs[xs.length >> 1] ?? 0; };
        let changed = 0;
        // (the despill's colours only: the band's fade (featherLipBand) changes alpha in every world, by design; a pixel it made faint reads its colour back rounded, so only pixels still half opaque or more are compared)
        for (let i = 0; i < raw.length; i += 4) if (raw[i + 3] >= 128 && drawn[i + 3] >= 128 && (Math.abs(raw[i] - drawn[i]) > 2 || Math.abs(raw[i + 1] - drawn[i + 1]) > 2 || Math.abs(raw[i + 2] - drawn[i + 2]) > 2)) changed++;
        out.push({ w, at: `${l.x},${l.y}`, before: +fr(raw).toFixed(1), after: +fr(drawn).toFixed(1), changed, of: l.w * l.h });
      }
    }
    const stats = gp.cleanLipStats ? [...gp.cleanLipStats.entries()].map(([w, q]) => `w${w}: ${q.count} lips, ${(q.bytes / 1048576).toFixed(2)} MB, ${q.ms.toFixed(1)} ms, ${q.changed} px recoloured`) : ['none (no despill on this build)'];
    return { out, stats };
  });
  if (lips.out) {
    let lipRed = 0;
    for (const q of lips.out) {
      const judged = q.w === 4 || q.w === 8, clean = [1, 2, 5, 6].includes(q.w);
      const bad = (judged && q.after > FRINGE_MAX) || (clean && q.changed / q.of > CLEAN_MAX);
      if (bad) lipRed++;
      console.log(`  lip w${q.w} at ${q.at}: fringe ${q.before} -> ${q.after} warmer than its band; pixels changed ${q.changed} of ${q.of}${bad ? '  RED' : ''}`);
    }
    for (const t of lips.stats) console.log(`  despill ${t}`);
    console.log(`lip fringe: ${lips.out.length} lips read, w4/w8 over ${FRINGE_MAX} after or a clean sheet changed over ${CLEAN_MAX * 100}%: ${lipRed}`);
    red += lipRed;
  }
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
        // (`inner`: only the pixel rows lying wholly inside u0..u1, none rounded in from beside it)
        const factor = (u0, u1, onLip, inner = false) => {
          const xs = [];
          const ya = inner ? Math.ceil((u0 - T) * s) : Math.round((u0 - T) * s), yz = inner ? Math.floor((u1 - T) * s) - 1 : Math.round((u1 - T) * s);
          for (let X = p.x + 300; X < p.x + span - 300; X += 1 / s) {
            const x = Math.round((X - X0) * s);
            for (let y = ya; y <= yz; y++) {
              const la = alphaOf(lipRaw, x, y);
              if (onLip ? la !== 255 : la !== 0) continue;
              const r0 = lumOf(onLip ? lipRaw : soilRaw, x, y);
              if (r0 > dk + 30) xs.push((r0 - lumOf(d, x, y)) / (r0 - dk));
            }
          }
          return med(xs);
        };
        // (the band where it takes the soil's whole darkening: on a build whose shadeLip exports its rows (groundPaint.ts lipShadeRows:
        //  [start, whole, end]), the band's last 3 whole rows before its fade, read from those rows, only the pixel rows wholly inside them, so no
        //  row of the fade is read; on the base, which has none, the band's last rows (it is not faded there). A look reads what was drawn)
        const lr = typeof gp.lipShadeRows === 'function' ? gp.lipShadeRows(kw, p.y) : null;
        const plateau = lr && lr.length === 3 ? [lr[1] - 3 * (lh / 160), lr[1]] : null;
        const fb0 = plateau ? NaN : factor(yb - 2, yb - 0.5, true), fb1 = plateau ? factor(plateau[0], plateau[1], true, true) : NaN;
        const above = plateau ? fb1 : fb0, below = factor(yb + 2, yb + 5, false);
        // (THE HAIRLINE along the band's bottom: its warmth (red - blue) on the drawn bank in the rows at the band's bottom edge against the
        //  band 6-10 units above it, the median across the bank. Information, not judged: the warm fringe is in the lip strip's own pixels)
        const warm = (u0, u1) => {
          const xs = [];
          for (let X = p.x + 300; X < p.x + span - 300; X += 1 / s) {
            const x = Math.round((X - X0) * s);
            let t = 0, n = 0;
            for (let y = Math.round((u0 - T) * s); y <= Math.round((u1 - T) * s); y++) { const i = (y * W + x) * 4; t += d[i] - d[i + 2]; n++; }
            xs.push(t / n);
          }
          return med(xs);
        };
        // (THE BAND'S STRAIGHT BOTTOM: the tone of each pixel row averaged across the bank; a straight edge is one big jump between two
        //  rows. The largest jump within 12 units of the band's bottom against the largest in the soil 20-44 units under it)
        const rowMean = (y) => { let t = 0, n = 0; for (let X = p.x + 300; X < p.x + span - 300; X += 1 / s) { const x = Math.round((X - X0) * s), i = (y * W + x) * 4; t += (d[i] + d[i + 1] + d[i + 2]) / 3; n++; } return t / n; };
        const jump = (u0, u1, k = 1) => { let m = 0; for (let y = Math.round((u0 - T) * s); y < Math.round((u1 - T) * s); y++) m = Math.max(m, Math.abs(rowMean(y + k) - rowMean(y))); return m; };
        // (a hard edge puts its whole change in one pixel row; a fade spreads it: one row's largest jump over the largest change across 6
        //  rows, 1 for a step, 1/6 for an even fade; where nothing changes (under 3 of 255 across 6 rows) there is no edge)
        const j1 = jump(yb - 12, yb + 12), j6 = jump(yb - 12, yb + 12, 6), straight = +(j6 > 3 ? j1 / j6 : 0).toFixed(2), soilJump = +(j1).toFixed(2);
        const fringe = +(Math.max(warm(yb - 1.5, yb - 0.5), warm(yb - 0.5, yb + 0.5)) - warm(yb - 10, yb - 6)).toFixed(1);
        const ref = factor(yb + 30, yb + 33, false) - factor(yb + 37, yb + 40, false);
        res.push({ s, fringe, straight, soilJump, above: +above.toFixed(3), below: +below.toFixed(3), step: +(above - below).toFixed(3), ref: +ref.toFixed(3) });
      }
      return { bank: [p.x, p.y, p.width], kw, res };
    }, [ZOOMS, parseInt(stage, 10)]);
    if (r.err) { console.log(`  ${stage}: ${r.err}`); red++; continue; }
    const bad = r.res.filter((q) => Math.abs(q.step) > BAND_MAX || q.fringe > FRINGE_MAX || q.straight > STRAIGHT_MAX);
    for (const q of r.res) console.log(`  ${stage} w${r.kw} bank ${r.bank.join(',')} zoom ${q.s}: the band darkened by ${q.above}, the soil under it by ${q.below}, apart ${q.step} (the soil's own change 7 units deeper: ${q.ref}); hairline: the band's bottom ${q.fringe} warmer (r-b) than the band${q.fringe > FRINGE_MAX ? '  RED' : ''}; straight edge: sharpness at the band's bottom ${q.straight} (one row's largest jump ${q.soilJump} of 255 over the largest across 6 rows)${q.straight > STRAIGHT_MAX ? '  RED' : ''}${Math.abs(q.step) > BAND_MAX ? '  RED' : ''}`);
    console.log(`lip band ${stage}: ${r.res.length} zooms, band apart over ${BAND_MAX}, hairline over ${FRINGE_MAX} or straight edge over ${STRAIGHT_MAX}: ${bad.length}`);
    red += bad.length;
  }
  console.log(`TOTAL: RED ${red}`);
  await b.close();
  process.exit(red ? 1 : 0);
})();
