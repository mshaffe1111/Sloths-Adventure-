/**
 * NO STRAIGHT EDGE ACROSS THE TOP OF A STORY PICTURE (12-31; ART-W6's story-top.mjs, W8-PITCH-2). On a tall sharp phone the painting ended 15 to 45 px below the glass's top edge in some 217 pictures, and a strip of plain colour stood over it:
 * dark over a night, pale over an evening. No walk saw it: the clip check judges words and buttons, at sharpness 1. This draws the pictures with the game's own code (storyArt.ts drawStoryScene) at sharpness 2 and looks for what the fault is, a dead
 * straight edge from side to side near the top, whatever its colour (a first look for "nearly black" passed all of them).
 *   node tools/perf/storytop.mjs                 one picture of each painting, two sizes, two moments (a vite dev server of its own); exit 1 on an edge
 *   node tools/perf/storytop.mjs --all           every picture that stands on a painting
 *   STORYTOP_URL=http://127.0.0.1:8797           a dev server that is already running
 *   STORYTOP_OUT=<dir>                           what is found, as pictures
 */
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import fs from 'node:fs'; import net from 'node:net'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { ({ chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright')); }
export const SIZES = [[412, 915], [390, 844]];

/** the whole look: { looks, paintings, bad: [name ...], planted } */
export async function storyTop({ url, all = false, only = '', out = '' }) {
  const b = await chromium.launch();
  try {
    const p = await (await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, serviceWorkers: 'block' })).newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
    // (an empty page of the dev server's own: the modules are the game's, nothing else of it runs)
    await p.route('**/story-top-blank', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body></body></html>' }));
    await p.goto(`${url}/story-top-blank`, { timeout: 120000 });
    const r = await p.evaluate(async ({ all, only, SIZES, shots }) => {
      const [A, F, L, D, W] = await Promise.all(['storyArt', 'storyFaces', 'sceneList', 'storyDirect', 'worldsData'].map((m) => import(/* @vite-ignore */ `/src/game/${m}.ts`)));
      const TOP = 150, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), bad = [], pics = [], seen = new Set(); let looks = 0, planted = false;
      /** the row (css px) where the picture changes from side to side at once: at 9 of 10 places the 3 rows over it and the 3 under it differ, and all of them the same way */
      const edge = () => {
        const w = c.width, h = c.height, d = g.getImageData(0, 0, w, h).data, at = (x, y) => { const o = (y * w + x) * 4; return d[o] + d[o + 1] + d[o + 2] * 0.999; }, tint = (x, y, k) => d[(y * w + x) * 4 + k], X = []; for (let x = 6; x < w - 6; x += 12) X.push(x);
        for (let y = 6; y < h - 6; y++) { let n = 0; const first = [0, 0, 0]; for (const x of X) for (const k of [0, 1, 2]) first[k] += tint(x, y + 1, k) - tint(x, y, k); const k = [0, 1, 2].reduce((a, q) => (Math.abs(first[q]) > Math.abs(first[a]) ? q : a), 0); if (Math.abs(first[k]) / X.length < 2.5) continue; const way = Math.sign(first[k]);
          for (const x of X) { const u = (tint(x, y, k) + tint(x, y - 1, k) + tint(x, y - 2, k)) / 3, v = (tint(x, y + 1, k) + tint(x, y + 2, k) + tint(x, y + 3, k)) / 3; if ((v - u) * way > 2) n++; } if (n >= X.length * 0.9) return y / 2; }
        return 0;
      };
      const scenes = L.sceneList().map((e) => ({ id: e.id, panels: L.scenePanels(e, { finds: [], thornHeart: true, bossName: (w) => W.WORLDS_DATA[w - 1].bossName }) }));
      for (const { id, panels } of scenes) {
        const dirs = D.directScene(panels);
        for (const [i, q] of panels.entries()) {
          const plate = q.scene.plate || `no painting, world ${q.scene.world} ${q.scene.mood ?? ''}`, name = `${id}:${i}`; /* (one that stands on a world's own backdrop, or on the fortress, castleSprites.ts, is asked as well: 12-31, the finale's) */ if (q.scene.photo || q.scene.card || q.closing) continue; if (only ? !only.split(',').includes(name) : !all && seen.has(plate)) continue; seen.add(plate);
          for (const [w, h] of SIZES) {
            const sp = F.sceneSpace(w, h), scene = D.directedScene(q.scene, dirs[i], false, q.speaker), words = h - 270, feet = Math.max(0.5, Math.min(0.95, (h - 250) / h - 0.02));
            const free = { bottom: words / sp.k, buttons: [[12, 243, 17, 68], [w - 140, w - 12, 10, 56]].map((z) => ({ x0: z[0] / sp.k, x1: z[1] / sp.k, y0: z[2] / sp.k, y1: z[3] / sp.k })) };
            // (only the top of the glass is kept: what falls outside costs nothing)
            c.width = w * 2; c.height = TOP * 2; const draw = (t) => { const k = 2 * sp.k; g.setTransform(k, 0, 0, k, 0, sp.top * k); A.drawStoryScene(g, scene, t, sp.w, sp.h, 0, feet, sp.top, feet, free); g.setTransform(1, 0, 0, 1, 0, 0); };
            A.preloadScenePlates?.([q.scene.plate]); for (let n = 0; n < (q.scene.plate ? 80 : 24); n++) { draw(3); if (A.plateReady ? A.plateReady(plate) : n > 5 && [...performance.getEntriesByType('resource')].some((e) => e.name.includes(plate) && e.responseEnd)) { await new Promise((z) => setTimeout(z, 60)); break; } await new Promise((z) => setTimeout(z, 50)); }
            let worst = 0; for (const t of [2, 6]) { draw(t); const y = edge(); looks++; if (y && !worst) { worst = y; if (shots) pics.push([`${name.replace(':', '-')}-${w}`, c.toDataURL('image/jpeg', 0.8)]); } }
            if (worst) bad.push(`${name} (${plate}) at ${w}x${h}: a straight edge ${worst} px below the top`);
            // (planted, once: a strip that is hardly darker than the painting must be found, or this look sees nothing)
            if (!planted) { draw(6); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 0, c.width, 60); planted = edge() > 0; }
          }
        }
      }
      return { looks, paintings: seen.size, bad, planted, pics };
    }, { all, only, SIZES, shots: !!out });
    if (out) { fs.mkdirSync(out, { recursive: true }); for (const [n, d] of r.pics) fs.writeFileSync(path.join(out, `top-${n}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
    return { ...r, errs };
  } finally { await b.close(); }
}
/** a dev server of this tree, for the modules */
export async function devServer() {
  const port = await new Promise((res) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const q = s.address().port; s.close(() => res(q)); }); });
  const v = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true }); let log = ''; v.stdout.on('data', (d) => (log += d)); v.stderr.on('data', (d) => (log += d));
  for (let i = 0; i < 240; i++) { if (/Local:/.test(log.replace(/\x1b\[[0-9;]*m/g, ''))) return { url: `http://127.0.0.1:${port}`, stop: () => { try { process.kill(-v.pid); } catch { /* gone */ } } }; await new Promise((z) => setTimeout(z, 250)); }
  throw new Error(`the dev server did not start:\n${log}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const t0 = Date.now(), A = process.argv.slice(2), s = process.env.STORYTOP_URL ? { url: process.env.STORYTOP_URL, stop() {} } : await devServer(); let r;
  try { r = await storyTop({ url: s.url, all: A.includes('--all'), only: A.find((a) => !a.startsWith('--')) ?? '', out: process.env.STORYTOP_OUT ?? '' }); } finally { s.stop(); }
  for (const q of r.bad) console.log(`  ${q}`); if (r.errs.length) console.log('  page errors:', r.errs.slice(0, 3).join(' | ')); const ok = !r.bad.length && r.planted && !r.errs.length && r.looks > 0;
  console.log(`${ok ? 'PASS' : 'FAIL'}: tops of ${r.paintings} paintings, ${r.looks} looks, ${r.bad.length} with a straight edge; planted strip: ${r.planted ? 'caught' : 'NOT caught'} (${Math.round((Date.now() - t0) / 1000)} s)`); process.exit(ok ? 0 : 1);
}
