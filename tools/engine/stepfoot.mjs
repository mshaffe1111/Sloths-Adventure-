/**
 * THE FOOT OF A STEP, IN PIXELS (ENG-STEPFOOT, 2026-12-22): paints two floors with a higher bank between them, with the game's own ground
 * painter and sheets, on a CLEAR canvas, in all ten worlds, and counts the pixels at the higher bank's two feet, from the floor's walking
 * line down, that the ground does not cover and the same floor with no step on it does: there the backdrop shows. Then that floor alone. (src/game/stepFoot.test.ts holds the same rule without a browser.)
 *   node tools/engine/stepfoot.mjs [--root <tree>] [--out <dir for pictures>] [--worlds 1,5] [--json <file>] [--every]
 * --root: the tree whose src is painted (another worktree: the base). Exit 1 when any foot shows the backdrop. --every: a line a foot.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? undefined : process.argv[i + 1]; };
const root = path.resolve(arg('--root') ?? '.');
const out = arg('--out'), every = process.argv.includes('--every');
const worlds = (arg('--worlds') ?? '1,2,3,4,5,6,7,8,9,10').split(',').map(Number);
const HEIGHTS = [60, 61, 72, 75, 90, 105, 120, 150, 180, 210, 240, 280, 320, 360, 400];
if (out) fs.mkdirSync(out, { recursive: true });

const server = await createServer({
  root, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: path.join(process.env.TMPDIR ?? '/tmp', `stepfoot-${process.pid}`),
  server: { port: 0, host: '127.0.0.1', hmr: false, watch: null }, optimizeDeps: { noDiscovery: true },
  plugins: [{ name: 'blank', configureServer(s) { s.middlewares.use('/blank', (_q, r) => { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><body></body>'); }); } }],
});
await server.listen();
const url = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch();
const rows = [];
try {
  await Promise.all(worlds.map(async (w) => {
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.error(`world ${w}: ${e.message}`));
    await page.goto(`${url}/blank`);
    const got = await page.evaluate(async ([w, heights, pics]) => {
      const A = await import('/src/game/protoArt.ts'), G = await import('/src/game/groundPaint.ts');
      A.setKitWorld(w); A.setGroundPaint(true); A.setDepthView(900);
      for (let i = 0; i < 600 && !(A.protoArtReady() && G.warmGround(w)); i++) await new Promise((r) => setTimeout(r, 50));
      if (!A.protoArtReady() || !G.warmGround(w)) throw new Error('the sheets did not load');
      const S = 2, res = [];
      for (const h of heights) for (const [k, bankW] of [[0, 520], [1, 137]]) for (const at of [0, 1111, 2345]) {
        const x0 = at + 400, x1 = x0 + bankW, F = 1000;
        const P = (id, x, y, width, height) => ({ id, x, y, width, height, type: 'solid', style: 'earth' });
        const ps = [P('a', at - 900, F, x0 - at + 900, 400), P('up', x0, F - h, bankW, h + 400), P('b', x1, F, 1400, 400)];
        // (the feet alone, a strip along the floor's line; for a picture, the whole step. A square not painted yet is painted live, so
        //  the first frames cover what the settled ones do: two are enough for the count)
        const pic = pics && !k && !at && (h === 120 || h === 280);
        const vx = pic ? at + 100 : x0 - 260, vy = pic ? F - 460 : F - 10, W = pic ? 1080 : bankW + 400, H = pic ? 700 : 60;
        const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S;
        const c = cv.getContext('2d', { willReadFrequently: true });
        const view = { x0: vx, x1: vx + W, y0: vy, y1: vy + H };
        const paint = (list, frames) => {
          for (let f = 0; f < frames; f++) {
            c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(S, 0, 0, S, -vx * S, -vy * S);
            A.drawProtoScene(c, list, [], [], 0, view, { movedAt: new Map(), brokeAt: new Map() });
          }
          return c.getImageData(0, 0, cv.width, cv.height).data;
        };
        // (the same floor with no step on it: its turf's painted top edge dips a unit or two under the line here and there, open to the
        //  air over it. A foot is open where the step leaves clear what the floor alone covers)
        const plain = paint([P('f', at - 900, F, 4000, 400)], 2);
        const d = paint(ps, pic ? 12 : 2);
        const count = (xa, xb) => {
          let clear = 0, faint = 0, turf = 0, l = 1e9, r = -1e9, t = 1e9, b = -1e9;
          for (let py = Math.round((F + 1 - vy) * S); py < (F + 40 - vy) * S; py++) for (let px = Math.round((xa - vx) * S); px < (xb - vx) * S; px++) {
            const a = d[(py * cv.width + px) * 4 + 3];
            if (a >= 250) continue;
            if (plain[(py * cv.width + px) * 4 + 3] < 250) { turf++; continue; }
            faint++;
            if (a < 128) clear++;
            const X = px / S + vx, Y = py / S + vy - F;
            l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
          }
          return { clear: clear / (S * S), faint: faint / (S * S), turf: turf / (S * S), box: faint ? [l, r + 1 / S, t, b + 1 / S].map((v) => Math.round(v * 2) / 2) : null };
        };
        res.push({ w, h, bankW, at, side: 'l', edge: x0, ...count(x0 - 2, Math.min(x0 + 130, x0 + bankW / 2)) });
        res.push({ w, h, bankW, at, side: 'r', edge: x1, ...count(Math.max(x1 - 130, x1 - bankW / 2), x1 + 2) });
        if (pic) {
          const o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height;
          const g = o.getContext('2d'); g.fillStyle = '#ff40ff'; g.fillRect(0, 0, o.width, o.height); g.drawImage(cv, 0, 0);
          res[res.length - 1].pic = o.toDataURL('image/png');
        }
      }
      // (the plain floor on its own, over every lip of the world: from 3 under the line down its earth covers every pixel)
      const L = 2100, cv = document.createElement('canvas'); cv.width = L * S; cv.height = 60 * S;
      const c = cv.getContext('2d', { willReadFrequently: true });
      c.setTransform(S, 0, 0, S, 0, -990 * S);
      A.drawProtoScene(c, [{ id: 'f', x: -500, y: 1000, width: 3200, height: 400, type: 'solid', style: 'earth' }], [], [], 0, { x0: 0, x1: L, y0: 990, y1: 1050 }, { movedAt: new Map(), brokeAt: new Map() });
      const d = c.getImageData(0, 0, cv.width, cv.height).data;
      let open = 0;
      for (let py = 13 * S; py < 50 * S; py++) for (let px = 0; px < cv.width; px++) if (d[(py * cv.width + px) * 4 + 3] < 250) open++;
      res.push({ w, side: 'floor', faint: open / (S * S), length: L });
      return res;
    }, [w, HEIGHTS, !!out]);
    rows.push(...got);
    await page.close();
  }));
} finally {
  await browser.close();
  await server.close();
}
let bad = 0;
for (const w of worlds) {
  const mine = rows.filter((r) => r.w === w), feet = mine.filter((r) => r.side !== 'floor'), open = feet.filter((r) => r.faint > 0);
  const floor = mine.find((r) => r.side === 'floor');
  const worst = open.reduce((a, b) => (b.clear > (a?.clear ?? -1) || (b.clear === a?.clear && b.faint > a.faint) ? b : a), null);
  bad += open.length + (floor.faint > 0 ? 1 : 0);
  console.log(`world ${w}: ${open.length} of ${feet.length} feet show the backdrop (${feet.filter((r) => r.clear > 0).length} by half or more)`
    + (worst ? `; worst: step ${worst.h}, ${worst.side} side, bank ${worst.bankW} wide: ${worst.clear} sq units open, ${worst.faint} see-through, x ${worst.box[0] - worst.edge}..${worst.box[1] - worst.edge} of its end, ${worst.box[2]}..${worst.box[3]} under the floor's line` : '')
    + `; a floor with no step: ${floor.faint} sq units see-through in ${floor.length} of its length`);
  if (every) for (const r of open) console.log(`  h ${r.h} ${r.side} bank ${r.bankW} at ${r.at}: open ${r.clear}, see-through ${r.faint}, ${JSON.stringify(r.box)}`);
  if (out) for (const r of mine) if (r.pic) fs.writeFileSync(path.join(out, `w${w}-step${r.h}.png`), Buffer.from(r.pic.split(',')[1], 'base64'));
}
if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(rows.map(({ pic: _p, ...r }) => r)));
console.log(`stepfoot: ${rows.filter((r) => r.side !== 'floor').length} feet and ${worlds.length} plain floors, bad ${bad}`);
process.exit(bad ? 1 : 0);
