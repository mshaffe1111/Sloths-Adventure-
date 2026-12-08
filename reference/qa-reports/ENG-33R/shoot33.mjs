// SHOOT33 (ENG-33R): 3-3 on the real page (vite dev server of <root>), played by THE BARE NEW PLAYER (the lead's bare33.mjs, ENG-33R
// evidence: hold right; once Dot's rule card has shown, stand ONLY while the sign (GaitPiece.hush) shows; jump when blocked 15 s), with
// stills at 2x of the closing: him at the wall as it comes, it over him with the sign, the wall breaking, and (mode early) him stopped
// just past the closing's `from`. Usage: node shoot33.mjs <root> <outDir> <normal|easy> <upright|sideways> <wall|early> <port>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const [root, out, setting = 'normal', orient = 'upright', mode = 'wall', portArg = '5301'] = process.argv.slice(2);
const { chromium } = createRequire(root + '/package.json')('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(out, { recursive: true });
const port = Number(portArg);
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = ''; vite.stdout.on('data', (d) => (vout += d)); vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const vp = orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_story_w3', '1'); } catch {} }, setting);
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${port}/?autostart=1&level=3-3&layout=1`, { timeout: 300000 });
const FIND = () => {
  const root = document.getElementById('root'); const key = root && Object.keys(root).find((k) => k.startsWith('__reactContainer$'));
  if (!key) return false; const seen = new Set(); const stack = [root[key]];
  while (stack.length) { const f = stack.pop(); if (!f || seen.has(f)) continue; seen.add(f); let h = f.memoizedState;
    for (let n = 0; h && typeof h === 'object' && n < 400; n++, h = h.next) { const v = h.memoizedState; const c = v && typeof v === 'object' && 'current' in v ? v.current : null;
      if (c && c.player && c.currentStage && typeof c.update === 'function' && c.input) { window.__E = c; return true; } }
    stack.push(f.child, f.sibling); }
  return false;
};
let found = false;
for (let t0 = Date.now(); Date.now() - t0 < 240000 && !found; ) { await sleep(500); found = await page.evaluate(FIND).catch(() => false); if (found) found = await page.evaluate(() => window.__E?.currentStage?.config?.id === '3-3' && !!window.__E.pieces?.find((q) => q.kind === 'gait')).catch(() => false); }
if (!found) { console.log('NO ENGINE'); process.exit(1); }
const read = () => page.evaluate(() => {
  const e = window.__E, p = e.player, piece = e.pieces.find((q) => q.kind === 'gait'), c = piece.runs[piece.runs.length - 1];
  const bub = [...document.querySelectorAll('.dg-bub')].map((q) => q.textContent.trim()).join(' | ');
  if (!window.__knows && /When it stops, we freeze/.test(bub)) window.__knows = true;
  return { t: e.gameTime, x: Math.round(p.x), vx: Math.round(p.vx), g: !!p.grounded, sign: piece.hush(p.x).n, ph: c.s.phase, lead: Math.round(c.def.x + c.def.dir * c.s.moved),
    broke: !!c.s.broke, held: c.s.held, knows: !!window.__knows, card: document.documentElement.dataset.hudCard === '1', id: e.currentStage?.config?.id, exitX: e.currentStage?.exitTotemX, trod: c.trod, knocks: piece.knocks.length };
});
const held = new Set();
const down = async (k) => { if (!held.has(k)) { held.add(k); await page.keyboard.down(k); } };
const up = async (k) => { if (held.has(k)) { held.delete(k); await page.keyboard.up(k); } };
const shot = async (name) => { await page.screenshot({ path: `${out}/${setting}-${orient}-${mode}-${name}.jpg`, type: 'jpeg', quality: 70 }); console.log('SHOT', name); };
const T0 = Date.now(); const got = new Set();
let window_atWall = false;
let stuckX = 0, stuckAt = Date.now(), signSince = -1, lastPh = '', wallAt = -1, early = mode === 'early' ? 12486 : Infinity, stoppedEarly = false;
while (Date.now() - T0 < 420000) {
  const s = await read().catch(() => null); if (!s) { await sleep(200); continue; }
  if (s.id !== '3-3' || s.x >= s.exitX - 40) { console.log('OUT', JSON.stringify(s)); break; }
  if (s.card) { for (const k of [...held]) await up(k); await page.mouse.click(vp.width / 2, vp.height / 2).catch(() => {}); await sleep(400); continue; }
  if (s.ph !== lastPh) { console.log(`t ${s.t.toFixed(1)} x ${s.x} lead ${s.lead} ${lastPh} -> ${s.ph} sign ${s.sign.toFixed(2)} trod ${s.trod} knocks ${s.knocks}`); lastPh = s.ph; }
  // (the shots)
  if (s.x > 13300 && s.g && s.vx === 0 && wallAt < 0) wallAt = Date.now();
  if (wallAt > 0 && !got.has('1-at-the-wall') && Date.now() - wallAt > 2500 && s.ph === 'walk') { got.add('1-at-the-wall'); await shot('1-at-the-wall-it-comes'); }
  if (mode === 'early' && stoppedEarly && !got.has('1-stopped') && s.ph === 'walk' && s.lead > 12000) { got.add('1-stopped'); await shot('1-stopped-early-it-comes'); }
  if (s.ph === 'stand' && s.held > 1.5 && !got.has('2')) { got.add('2'); await shot('2-it-stands-over-him-the-sign'); }
  if (s.ph === 'sniff' && s.held >= 0 && !got.has('3')) { await sleep(600); got.add('3'); await shot('3-its-sniff'); }
  if (s.broke && !got.has('4')) { got.add('4'); await shot('4-the-wall-breaks'); }
  if (s.broke && got.has('4') && !got.has('5') && s.x > 13480) { got.add('5'); await shot('5-through-the-wall'); }
  if (wallAt > 0 && Date.now() - wallAt > 22000 && !got.has('9') && !s.broke) { got.add('9'); await shot('9-still-at-the-wall-22s'); }
  // (the bare player)
  let act = 'R';
  // (mode wall: he runs on to the wall's face whatever shows, as Matt did, and is the bare player from there)
  if (mode === 'wall' && s.x > 13300 && s.vx === 0 && s.g) window_atWall = true;
  if (s.knows && s.sign > 0 && (mode !== 'wall' || window_atWall || s.x < 12400)) act = 'S';
  if (mode === 'early' && s.x >= early && !s.broke) { act = 'S'; stoppedEarly = true; }
  if (act === 'S') { await up('ArrowRight'); } else { await down('ArrowRight'); }
  if (Math.abs(s.x - stuckX) >= 14 || act !== 'R') { stuckX = s.x; stuckAt = Date.now(); }
  if (act === 'R' && Date.now() - stuckAt > 15000) { console.log('STUCK 15 s at', s.x, '- a jump'); await page.keyboard.down('Space'); await sleep(300); await page.keyboard.up('Space'); stuckAt = Date.now(); }
  if (got.has('9') && Date.now() - wallAt > 40000 && !s.broke) { console.log('NEVER BROKEN: 40 s at the wall'); break; }
  await sleep(30);
}
for (const k of [...held]) await up(k);
const e = await read().catch(() => ({}));
console.log('END', JSON.stringify(e));
await b.close(); vite.kill();
process.exit(0);
