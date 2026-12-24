// What stands round 7-4's heads (../w7-paint/round.webp), put together as ENG-W7HEAD draws it, on World 7's wall at the game's size: node round.mjs <out.png>. Put together by hand, not the level
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../../..'); const { buildSync } = createRequire(join(root, 'package.json'))('esbuild'); const { chromium } = createRequire(import.meta.url)('playwright');
const js = buildSync({ entryPoints: [join(here, 'twoHeadsArt.ts')], bundle: true, write: false, format: 'iife', globalName: 'B' }).outputFiles[0].text, url = (f) => 'data:image/' + (f.endsWith('png') ? 'png' : 'webp') + ';base64,' + readFileSync(join(here, f)).toString('base64'), J = (f) => JSON.parse(readFileSync(join(here, f), 'utf8'));
const W = 1700, H = 1330, b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', (e) => console.log(String(e)));
await p.setContent(`<body style="margin:0"><canvas id=c width=${W} height=${H}></canvas>`); await p.addScriptTag({ content: js });
await p.evaluate(async ({ W, H, heads, at, round, A, wall, kit, him }) => {
  const im = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; }, wl = await im(wall), K = await im(kit), P = await im(him), R = await im(round), g = document.getElementById('c').getContext('2d'); B.paintParts(await im(heads), at);
  const put = (n, x, y, a = 1, f = 1, show = 1) => { const [sx, sy, sw, sh, bx, by, bw, bh] = A[n]; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(f, 1); g.drawImage(R, sx, sy, sw, sh * show, bx, by, bw, bh * show); g.restore(); };
  const pokey = (x, y, f = 1) => { const h = 89, w = (P.width / P.height) * h; g.save(); g.translate(x, y); g.scale(f, 1); g.drawImage(P, -w / 2, -h + 2, w, h); g.restore(); };
  for (let y = 0; y < H; y += 900) for (let x = 0, i = 0; x < W; x += 220, i++) g.drawImage(wl, [0, 224, 672, 900][(i * 3 + y / 900) % 4], 0, 220, 900, x, y, 220, 900);
  g.fillStyle = 'rgba(18, 18, 16, 0.28)'; g.fillRect(0, 0, W, H);
  const slab = (x0, x1, y) => { for (let q = x0; q < x1; q += 283) { const w = Math.min(283, x1 - q); g.drawImage(K, 1366, 905, 566 * (w / 283), 92, q, y - 4, w, 46); } };
  const head = (k, x, y, turn, s) => B.drawRoller(g, k, x, y - 64, turn, s);
  // a landing of 7-4: the face, its beds 215 to each side, the stone that opens; what: how far
  const landing = (x, y, o) => {
    put('wallFace', x, y); for (const i of [0, 1]) { const e = o.eyes[i], ex = x + (i ? 88 : -88), ey = y - 208; put('wallEye' + e, ex, ey, 1); if (e > 1) put('wallPupil', ex + (o.look ?? 0) * 8, ey + 6); put('wallBrow', ex, ey - 53 - e * 3.3, 1, i ? 1 : -1); } put('wallMouth' + o.mouth, x, y - 88);
    slab(x - 330, x - 80, y); slab(x + 80, x + 330, y); g.fillStyle = '#100f0f'; g.fillRect(x - 80, y, 160, 26);
    for (const k of [0, 1]) { g.save(); g.beginPath(); g.rect(x - 80, y - 6, 160, 40); g.clip(); put('trap' + k, x + (k ? 1 : -1) * 80 * o.gone, y); g.restore(); }
    [0, 1].forEach((k) => { const bx = x + (k ? 232 : -232); put('bedBack' + k, bx, y); if (o.wants === k) put('bedGlow' + k, bx, y, 0.9); if (o.heads[k]) head(k, bx, y, B.SEAT[k], o.heads[k]); put('bedFront' + k, bx, y); });
  };
  landing(420, 420, { eyes: [0, 0], mouth: 0, gone: 0, heads: [null, null], wants: 0 }); pokey(420, 420);
  landing(1270, 420, { eyes: [3, 1], mouth: 1, gone: 0, look: -0.4, heads: [{ glad: 1, open: [1, 1] }, null], wants: 1 }); pokey(1038, 420 - 128);
  landing(1270, 860, { eyes: [3, 3], mouth: 2, gone: 0.72, look: 0.6, heads: [{ open: [1, 1], look: 0.6 }, { open: [1, 1], look: -0.4 }], wants: -1 }); pokey(1502, 860 - 128, -1);
  // a floor of the ride: lamps on their way, a bar, the closed end; the first floor's loose stones
  slab(80, 790, 860); for (let y = 500; y < 860; y += 120) put('post', 66, y, 1, 1, Math.min(1, (860 - y) / 120)); [0.35, 0.55, 0.75, 1].forEach((a, i) => { const lx = 240 + i * 76, ly = 860 - 194; put('lampGlow', lx, ly, a * 0.7); put('lampDark', lx, ly); put('lampLit', lx, ly, a); }); put('barRod', 640, 860 - 166); put('barBlock', 640, 860 - 166); head(0, 330, 860, 1.4, { open: [1, 1], look: 1 }); pokey(330, 860 - 128);
  slab(80, 700, 1300); put('bedBack0', 250, 1300); head(0, 250, 1300, 0, {}); put('bedFront0', 250, 1300); put('bedBack1', 470, 1300); head(1, 470, 1300, B.SEAT[1], {}); put('bedFront1', 470, 1300); for (let k = 0; k < 7; k++) put('plug' + [0, 1, 2, 3, 1, 0, 3][k], 690 + (k % 2 ? 2 : -2), 1300 - 420 + k * 60); pokey(250, 1300 - 128);
}, { W, H, heads: url('../w7-paint/heads.webp'), at: J('../w7-paint/heads.json'), round: url('../w7-paint/round.webp'), A: J('../w7-paint/round.json'), wall: url('../../../src/assets/w7/temple-walls.webp'), kit: url('../../../src/assets/kits/w7.webp'), him: url('pokey.png') });
await p.screenshot({ path: process.argv[2] }); await b.close();
