// ENG-PERF47: every ground square's undrawn pixels are clear (protoArt.ts groundSquaresInk, inkBox.ts). On the dev server (vite), for each
// stage: __play(id), Pokey pinned standing at 10 places along it, and at each, every painted square read back FROM A COPY (never the
// square itself): (1) paint outside its ink box (the tracker's claim: none), (2) paint outside what the frame stamps of it (the right and
// foot cut, or nothing for a null box). Prints a counts line per stage and a total; exit 1 on any paint left undrawn.
//   node inkverify.cjs <port> <upright|sideways> <stage,stage,...>
const { chromium } = require('playwright');
const [port, orient = 'upright', list = '4-42'] = process.argv.slice(2);
const vp = orient === 'upright' ? { width: 400, height: 880 } : { width: 880, height: 400 };
(async () => {
  const b = await chromium.launch();
  let bad = 0, squares = 0, nulls = 0, cut = 0;
  for (const stage of list.split(',')) for (let attempt = 1; attempt <= 2; attempt++) { try {
    const pg = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    await pg.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let i = 0; i < 240; i++) { if (await pg.evaluate(() => typeof window.__play === 'function')) break; await pg.waitForTimeout(500); }
    await pg.waitForTimeout(2000);
    await pg.evaluate((s) => window.__play(s), stage);
    await pg.waitForTimeout(5000);
    const W = await pg.evaluate(() => { const g = window.__engine; const e = typeof g === 'function' ? g() : g; window.__e2 = e; const xs = e.platforms.map((p) => p.x + p.width); return Math.max(...xs); });
    const st = { squares: 0, nulls: 0, cut: 0, outBox: 0, outDrawn: 0, maxA: 0, where: [] };
    for (let i = 0; i < 10; i++) {
      const x = Math.round(150 + (i / 9) * (W - 300));
      await pg.evaluate((x) => {
        const e = window.__e2, P = Object.getPrototypeOf(e);
        const under = e.platforms.filter((p) => p.x <= x && p.x + p.width >= x && !p.broken).sort((a, z) => a.y - z.y)[0];
        const y = under ? under.y : e.player.y + e.player.height;
        e.update = function (dt) { this.player.x = x; this.player.y = y - this.player.height; this.player.vx = 0; this.player.vy = 0; return P.update.call(this, dt); };
      }, x);
      await pg.waitForTimeout(1500);
      const r = await pg.evaluate(async () => {
        const m = await import('/src/game/protoArt.ts');
        const sq = m.groundSquaresInk();
        const o = { squares: 0, nulls: 0, cut: 0, outBox: 0, outDrawn: 0, maxA: 0, where: [] };
        const tmp = document.createElement('canvas');
        const g = tmp.getContext('2d', { willReadFrequently: true });
        for (const q of sq) {
          if (!q.cv.width) continue;
          o.squares++;
          tmp.width = q.cv.width; tmp.height = q.cv.height;
          g.clearRect(0, 0, tmp.width, tmp.height);
          g.drawImage(q.cv, 0, 0);
          const d = g.getImageData(0, 0, tmp.width, tmp.height).data;
          const p0 = q.pad * q.s, p1 = (q.pad + q.chunk) * q.s, b = q.box;
          if (b === null) o.nulls++;
          // what the frame stamps (protoArt.ts drawGroundChunks): the square's p0..p1, cut on its right and foot to the box
          const u1 = b ? Math.min(p1, p0 + Math.ceil(b.x1 - p0)) : b === null ? p0 : p1, v1 = b ? Math.min(p1, p0 + Math.ceil(b.y1 - p0)) : b === null ? p0 : p1;
          if (b && (u1 < p1 || v1 < p1)) o.cut++;
          for (let y = 0; y < tmp.height; y++)
            for (let x = 0; x < tmp.width; x++) {
              const a = d[(y * tmp.width + x) * 4 + 3];
              if (!a) continue;
              const inBox = b ? x >= b.x0 && x < b.x1 && y >= b.y0 && y < b.y1 : b === undefined;
              if (!inBox) { o.outBox++; if (a > o.maxA) o.maxA = a; if (o.where.length < 4) o.where.push(`${q.k} (${x},${y}) a ${a} box ${JSON.stringify(b)}`); }
              // (a pixel the stamp leaves out: inside the square's own p0..p1, past the cut, by a whole pixel's margin of the sampling)
              const inSq = x + 1 > p0 && x < p1 && y + 1 > p0 && y < p1;
              if (inSq && (x > u1 || y > v1)) o.outDrawn++;
            }
        }
        return o;
      });
      for (const k of ['squares', 'nulls', 'cut', 'outBox', 'outDrawn']) st[k] += r[k];
      st.maxA = Math.max(st.maxA, r.maxA); st.where.push(...r.where.slice(0, 2));
    }
    console.log(`${stage} ${orient}: squares read ${st.squares}, null boxes ${st.nulls}, cut ${st.cut}, paint outside its box ${st.outBox} (max alpha ${st.maxA}), paint left undrawn ${st.outDrawn}${st.where.length ? ' ' + st.where.slice(0, 4).join(' | ') : ''}`);
    squares += st.squares; nulls += st.nulls; cut += st.cut; bad += st.outBox + st.outDrawn + (st.squares ? 0 : 1); if (!st.squares) console.log(`  ${stage}: NO SQUARES READ (the page's protoArt module not reached): a failure, not a pass`);
    await pg.close();
    break;
  } catch (e) { console.log(`  ${stage}: page failed (${String(e.message || e).split('\n')[0]}), attempt ${attempt}`); if (attempt === 2) bad++; } }
  console.log(`TOTAL ${orient}: squares read ${squares}, null boxes ${nulls}, cut ${cut}, paint outside a box or left undrawn ${bad}`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
