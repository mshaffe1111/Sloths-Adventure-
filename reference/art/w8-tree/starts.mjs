// THE FOUR START PICTURES of the ocelot ($0): the gray toy's own cat (src/game/nightTreeArt.ts `beast`), drawn large in her coat's colors on flat gray, for Qwen-Image-Edit to paint over; and our painted ocelot as
// the reference for her coat.   node reference/art/w8-tree/starts.mjs <out folder> [tree with the toy's code]   (from the repo's root)
import { createRequire } from 'node:module'; import { readFileSync, writeFileSync, rmSync } from 'node:fs'; import { resolve } from 'node:path';
const out = resolve(process.argv[2]), root = resolve(process.argv[3] ?? '.'), need = createRequire(root + '/'), { chromium } = need('playwright'), { buildSync } = need('esbuild');
// (the toy's own file, its cat let out, her colors for gray)
const own = readFileSync(`${root}/src/game/nightTreeArt.ts`, 'utf8'), put = (s, a, b) => { if (s.split(a).length !== 2) throw new Error(`not once: ${a}`); return s.replace(a, b); };
let art = put(own, 'function beast(', 'export function beast('); art = put(art, "ocelot: { body: '#c3c6d1', pale: '#f0f1f6', dark: '#4a4c5a' }", "ocelot: { body: '#d29a58', pale: '#f6ead2', dark: '#4b2d1e' }");
const tmp = `${root}/src/game/zzStartArt.ts`; writeFileSync(tmp, art + '\nexport { bedHead };\n'); let js; try { js = buildSync({ entryPoints: [tmp], bundle: true, write: false, format: 'iife', globalName: 'ART', target: 'es2022' }).outputFiles[0].text; } finally { rmSync(tmp); }
const b = await chromium.launch(), p = await b.newPage(); await p.setContent('<canvas></canvas>'); await p.addScriptTag({ content: js });
const shot = async (name, W, H, how) => { const url = await p.evaluate(([W, H, how]) => { const q = document.querySelector('canvas'); q.width = W; q.height = H; const c = q.getContext('2d'), { beast, bedHead, FUR, oval, line, G } = window.ART, f = FUR.ocelot; c.fillStyle = '#9a9a9e'; c.fillRect(0, 0, W, H); c.save();
  const cat = { kind: 'ocelot', mode: 'stroll', x: 0, y: 0, vx: 0, vy: 0, d: 1, t: 0, up: 1, hits: 0, times: 0, quick: 1, hop: -1, sits: 0, start: -1, yawn: -1, again: -1, peer: 0, look: 0, gaze: 0, peek: 0, stamp: -1, climb: 0, nods: false, drowsy: false, wings: false, twin: -1 };
  if (how === 'stroll' || how === 'ear') { c.translate(W * .47, H * .93); c.scale(7.4, 7.4); if (how === 'ear') cat.hits = 1; beast(c, cat, .33, 'normal'); }
  else if (how === 'up') { c.translate(W * .46, H * .94); c.scale(7.4, 7.4); const spot = (x, y) => { oval(c, x, y, 4.2, 3.4, f.dark); oval(c, x, y, 1.7, 1.3, f.body); };
    // (tall on her hind legs, her tail down behind her to lean on, both front paws high before her: the moment before she stamps)
    line(c, [[-12, -14], [-26, -7], [-40, -5]], 8, f.body); for (const x of [-22, -29, -36]) line(c, [[x, -11], [x - 1, -3]], 3, f.dark);
    line(c, [[7, -22], [15, -12], [11, -3], [18, -3]], 8, f.dark); line(c, [[15, -62], [29, -66], [32, -77]], 8, f.dark);
    oval(c, 2, -46, 16, 31, f.body, .14); oval(c, 9, -46, 8, 25, f.pale, .14); oval(c, -4, -22, 17, 15, f.body); line(c, [[-2, -18], [1, -3], [9, -3]], 9, f.body); line(c, [[9, -58], [24, -58], [30, -67]], 8.5, f.body); for (const [x, y] of [[-9, -40], [-8, -53], [-4, -64], [-13, -26], [-4, -30], [-9, -16]]) spot(x, y);
    c.translate(10, -88); bedHead(c, 'ocelot', 0, 0, 0, 1, false, 1); oval(c, 0, 0, 17, 15, f.pale); for (const q of [-4, 0, 4]) line(c, [[q, -13], [q * 1.2, -8]], 2, f.dark); window.ART.eyes(c, 2, -1, 13, 4.8, 1, .6); oval(c, 4, 6, 3.4, 2.4, G.edge); }
  else { c.translate(W / 2, H * .88); c.scale(9, 9);
    // (round as a loaf, her tail about her, her chin on it)
    oval(c, -4, -25, 41, 25, f.body); for (const [x, y] of [[-30, -28], [-22, -38], [-10, -44], [-34, -16], [-18, -24], [3, -45], [-6, -32]]) { oval(c, x, y, 4.8, 3.6, f.dark); oval(c, x, y, 2, 1.4, f.body); }
    line(c, [[-38, -14], [-34, -5], [-14, -4], [10, -4], [28, -6]], 11, f.body); for (const x of [-26, -14, -2, 10, 22]) line(c, [[x, -8.5], [x, -.5]], 3.4, f.dark);
    c.save(); c.translate(18, -24); bedHead(c, 'ocelot', 0, 0, 0, 1, false, 1.05); oval(c, 0, 0, 18, 15, f.pale); for (const q of [-4, 0, 4]) line(c, [[q, -13.5], [q * 1.2, -8]], 2, f.dark); for (const s of [-1, 1]) { c.strokeStyle = G.edge; c.lineWidth = 2.6; c.beginPath(); c.arc(s * 7.5, -3, 5, .25, Math.PI - .25); c.stroke(); } oval(c, 0, 5, 3.2, 2.2, G.edge); c.restore(); }
  c.restore(); return q.toDataURL('image/png'); }, [W, H, how]); writeFileSync(`${out}/${name}.png`, Buffer.from(url.split(',')[1], 'base64')); };
await shot('ocStroll', 1024, 768, 'stroll'); await shot('ocEar', 1024, 768, 'ear'); await shot('ocUp', 768, 1024, 'up'); await shot('ocBed', 1024, 768, 'bed'); await b.close();
