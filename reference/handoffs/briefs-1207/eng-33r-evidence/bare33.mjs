// BARE33 (the lead, 12-07 10:2x PM; evidence for ENG-33R): the learner below with the mark, shadow, follow-pace and
// short-of-a-shadowed-print skills OFF (W.markOn false etc.): a true new player = hold right + the sign only + a jump when blocked.
// Its 'GOES BACK TO THE MARK' after 2 STUCK jumps is the lead's probe, NOT a new player's skill: without it he stands at the wall for good.
// Run: NAIVE_S=300 node bare33.mjs <normal|easy> <upright|sideways> <outdir> <built dist dir>   (the header below is the learner's, kept)
// LEARN33: a NEW player on 3-3 (built page): holds RIGHT until Dot's rule line has been on his screen, then reads ONLY the sign
// drawn over him (GaitPiece.hush(x).n > 0 = stand), plus what is drawn on the floor (shadowed prints, the closing's mark).
// The lead plays 3-3 to the exit on the real page (vite dev server), by keyboard, reading the giant as a player reads it:
// moves only while it walks, stands when its head comes up or it listens, keeps a pace behind a hind foot it follows, stands
// short of a shadowed print, goes to the mark for the closing and stands under its nose until it has walked over him.
// Usage: node play33.mjs <normal|easy> <upright|sideways> <outdir> [port]
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [setting = 'normal', orient = 'upright', out = '/tmp/claude-0/s/276111465530/scratchpad/play/b33', distArg] = process.argv.slice(2);
import http from 'node:http'; import path from 'node:path';
const dist = path.resolve(distArg);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { const p = path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!p.startsWith(dist) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(res); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
fs.mkdirSync(out, { recursive: true });
const vp = orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_story_w3', '1'); } catch {} }, setting);
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => { errs.push(e.message.slice(0, 200)); console.log('PAGEERROR', e.message.slice(0, 200)); });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?autostart=1&level=3-3&layout=1`, { timeout: 300000 });
const FIND = () => {
  const root = document.getElementById('root');
  const key = root && Object.keys(root).find((k) => k.startsWith('__reactContainer$'));
  if (!key) return false;
  const seen = new Set();
  const stack = [root[key]];
  while (stack.length) {
    const f = stack.pop();
    if (!f || seen.has(f)) continue;
    seen.add(f);
    let h = f.memoizedState;
    for (let n = 0; h && typeof h === 'object' && n < 400; n++, h = h.next) {
      const v = h.memoizedState;
      const c = v && typeof v === 'object' && 'current' in v ? v.current : null;
      if (c && c.player && c.currentStage && typeof c.update === 'function' && c.input) { window.__tapeEngine = c; return true; }
    }
    stack.push(f.child, f.sibling);
  }
  return false;
};
let found = false;
for (let t0 = Date.now(); Date.now() - t0 < 180000 && !found; ) { await sleep(500); found = await page.evaluate(FIND).catch(() => false); if (found) found = await page.evaluate(() => { const e = window.__tapeEngine; return e?.currentStage?.config?.id === '3-3' && !!e.pieces?.find((q) => q.kind === 'gait'); }).catch(() => false); }
if (!found) { console.log('NO ENGINE / NOT 3-3 on the built page'); process.exit(1); }
await page.evaluate(() => { window.__engine = () => window.__tapeEngine; });
await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
await page.evaluate(async () => {
  window.__G = { along: (d, x) => (x - d.from) * (d.to >= d.from ? 1 : -1), stretchLen: (d) => Math.abs(d.to - d.from), noseMark: (d) => d.x + d.dir * (d.far + d.stride), headUp: () => 0 };
  const W = (window.__W = { noseLeft: new Set(), stillSince: -1, stillShown: false, said: [], lastBub: '', knows: false, knewAt: null, markOn: false });
  const rearmost = (r) => (r.def.dir > 0 ? Math.min(...r.feet) : Math.max(...r.feet));
  window.__lead33 = (react) => {
    const e = window.__engine(), p = e.player, G = window.__G, piece = e.pieces?.find((q) => q.kind === 'gait'), t = e.gameTime;
    const bub = [...document.querySelectorAll('.dg-bub')].map((q) => q.textContent.trim()).join(' | ');
    if (bub && bub !== W.lastBub) W.said.push({ t: +t.toFixed(1), x: Math.round(p.x), line: bub.slice(0, 160) });
    W.lastBub = bub;
    if (!W.knows && /When it stops, we freeze/.test(bub)) { W.knows = true; W.knewAt = { t: +t.toFixed(1), x: Math.round(p.x), knocks: piece?.knocks.length ?? 0 }; }
    const o = (act, why, run) => ({ act, why, run, t: +t.toFixed(2), x: Math.round(p.x), vx: Math.round(p.vx), g: !!p.grounded, hp: p.hp, lives: e.lives, id: e.currentStage?.config?.id,
      exitX: e.currentStage?.exitTotemX, knocks: piece?.knocks.length ?? 0, trod: piece ? piece.runs.reduce((a, r) => a + r.trod, 0) : 0,
      misses: piece ? piece.runs.reduce((a, r) => a + (r.s.misses ?? 0), 0) : 0, ph: piece ? piece.runs.map((r) => r.s.phase).join(',') : '', card: document.documentElement.dataset.hudCard === '1', nsaid: W.said.length, cph: piece ? piece.runs[piece.runs.length - 1].s.phase : '', broke: piece ? !!piece.runs[piece.runs.length - 1].s.broke : false, kept: piece ? !!piece.runs[piece.runs.length - 1].s.kept : false });
    if (!piece) return o('R', 'no giant');
    if (!W.knows) return o('R', 'new: does not know the rule yet');
    const sign = typeof piece.hush === 'function' ? piece.hush(p.x).n : -1;
    if (sign < 0) return o('R', 'NO hush() on this build');
    const slide = Math.abs(p.vx) * 0.16 + 8; // his own stop distance from this speed, with slack (measured below in the log)
    for (const r of piece.runs) {
      const ph = r.s.phase, id = r.def.id;
      if (ph === 'wait' || ph === 'rest' || ph === 'gone' || ph === 'settle' || ph === 'asleep') continue;
      const rear = rearmost(r);
      if (ph === 'home' && r.def.intoDark && r.def.dir === 1 && rear - p.x > 0 && p.grounded) return o('S', 'let it walk into the dark', id);
      const a = G.along(r.def, p.x);
      const byIt = (ph === 'home' || (ph === 'off' && !!r.def.closing?.nose)) && p.x > Math.min(rear, r.lead) - 200 && p.x < Math.max(rear, r.lead) + 200;
      if (a < 0 || (a > G.stretchLen(r.def) && !byIt)) continue;
      const L = piece.landing(r), reach = (L ? L.half : 45) + 10 + 12;
      if (ph !== 'off') W.noseLeft.delete(id); else if ((rear - p.x) * r.def.dir > reach + 52) W.noseLeft.add(id);
      if (W.markOn && r.def.closing?.nose && ph !== 'stop' && !W.noseLeft.has(id)) {
        const mark = G.noseMark(r.def);
        if (Math.abs(p.vx) < 5 && Math.abs(p.x - mark) <= 14) return o('S', 'on the mark, under its nose', id);
        if (Math.abs(mark - p.x) <= slide) return o('S', 'sliding onto the mark', id);
        return o(mark > p.x ? 'R' : 'L', 'to the mark', id);
      }
      const still = sign > 0; // THE SIGN over him, nothing else
      if (still !== W.stillShown) { W.stillShown = still; W.stillSince = t; }
      const stillRead = still && t - W.stillSince >= react;
      const land = L && L.left <= r.set.shadow ? L : null;
      const onShadow = !!land && Math.abs(land.x - p.x) < reach;
      if (false && onShadow) {
        const fwd = land.x + reach - p.x, back = p.x - (land.x - reach);
        return o(fwd <= back ? 'R' : 'L', 'off the shadowed print', id);
      }
      if (stillRead) return o('S', 'it listens: stand', id);
      if (still) return o(p.vx > 5 ? 'R' : 'S', 'its head is up (reading)', id);
      const follows = r.def.dir === 1 && rear - p.x > 0;

      if (false && land) {
        const toNear = land.x - reach - p.x, toFar = land.x + reach - p.x;
        if (toNear > 0) {
          const through = toFar / 285 + 0.25;
          if (through > land.left && toNear < slide + 40) return o('S', 'short of a shadowed print', id);
        }
      }
      return o('R', 'it walks: go', id);
    }
    W.stillShown = false;
    return o('R', 'free');
  };
});
const held = new Set();
const down = async (k) => { if (!held.has(k)) { held.add(k); await page.keyboard.down(k); } };
const up = async (k) => { if (held.has(k)) { held.delete(k); await page.keyboard.up(k); } };
let n = 0; const shot = async (why) => { const f = `${out}/f${String(n++).padStart(3, '0')}-${why}.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 55 }); return f; };
const t0 = Date.now(); const T = () => ((Date.now() - t0) / 1000).toFixed(1);
let last = await page.evaluate(() => window.__lead33(0.25));
console.log(T(), 'START', JSON.stringify(last));
await shot('start');
let markOnSet = false, stuckN = 0; const LAG = +(process.env.LAG ?? 0); let lagged = false, lastKept = null;
const T0 = Date.now(), NAIVE_S = Number(process.env.NAIVE_S ?? 120);
let lastShot = 0, lastWhy = '', stuckX = last.x, stuckT = Date.now(), done = false, hits = 0, deaths = 0, k0 = last.knocks, tr0 = last.trod;
while (Date.now() - t0 < 600000 && !done) {
  const s = await page.evaluate(() => window.__lead33(0.25)).catch((err) => ({ err: String(err).slice(0, 120) }));
  if (s.err) { console.log(T(), 'EVAL', s.err); await sleep(300); continue; }
  if (s.id !== '3-3') { console.log(T(), 'STAGE LEFT ->', s.id); done = true; break; }
  if (s.hp < last.hp) { hits++; console.log(T(), `HIT hp ${last.hp}->${s.hp} at x ${s.x} (${s.ph})`); await shot('hit'); }
  if (s.lives < last.lives) { deaths++; console.log(T(), `LIFE LOST ${last.lives}->${s.lives} at x ${last.x}`); }
  if (s.knocks > last.knocks) { console.log(T(), `KNOCK (heard) at x ${s.x} t ${s.t} phases ${s.ph}`); await shot('knock'); }
  if (s.trod > last.trod) { console.log(T(), `TROD ON at x ${s.x} t ${s.t} phases ${s.ph}`); await shot('trod'); }
  if (s.why !== lastWhy) { console.log(T(), `t ${s.t} x ${s.x} vx ${s.vx} ${s.act} ${s.why} [run ${s.run ?? '-'}] ${s.ph}`); lastWhy = s.why; }
  if (s.nsaid > (last.nsaid ?? 0)) { lastShot = Date.now(); await shot('dot'); }
  else if (s.cph !== last.cph) { lastShot = Date.now(); await shot('close-' + s.cph); console.log(T(), `CLOSING ${last.cph} -> ${s.cph} at x ${s.x} t ${s.t}`); }
  else if (Date.now() - lastShot > 6000) { lastShot = Date.now(); await shot('tick'); }
  if (s.x >= s.exitX - 40) { await up('ArrowLeft'); await down('ArrowRight'); await sleep(4000); await shot('exit'); console.log(T(), 'AT THE EXIT x', s.x); done = true; break; }
  if (LAG > 0 && s.broke && !lagged) { lagged = true; for (const k of [...held]) await up(k); console.log(T(), `LAG: he stands ${LAG} s at x ${s.x} after the wall broke`); for (let i = 0; i < LAG * 2; i++) { await sleep(500); const q = await page.evaluate(() => window.__lead33(0.25)); if (i % 2 === 1) await shot('lag-' + (q.kept ? 'kept' : 'walks')); if (q.kept !== (i ? lastKept : !q.kept)) console.log(T(), `LAG t ${q.t} closing kept=${q.kept} ph ${q.cph} x ${q.x}`); lastKept = q.kept; } last = s; continue; }
  if (s.card) { for (const k of [...held]) await up(k); await page.mouse.click(vp.width / 2, vp.height / 2).catch(() => {}); await sleep(400); last = s; continue; }
  if (Math.abs(s.x - stuckX) >= 14 || s.act !== 'R') { stuckX = s.x; stuckT = Date.now(); }
  if (s.act === 'R' && stuckN >= 2 && !markOnSet) { markOnSet = true; await page.evaluate(() => { window.__W.markOn = true; }); console.log(T(), 'STUCK AT x', s.x, 'for 25 s: now he GOES BACK TO THE MARK'); await shot('stuck-wall'); stuckT = Date.now(); }
  if (s.act === 'R' && Date.now() - stuckT > 15000) { stuckN++; console.log(T(), 'STUCK going right at x', s.x, '- a jump'); await down('ArrowRight'); await page.keyboard.down('Space'); await sleep(300); await page.keyboard.up('Space'); stuckT = Date.now(); }
  if (s.act === 'S') { await up('ArrowLeft'); await up('ArrowRight'); } else if (s.act === 'L') { await up('ArrowRight'); await down('ArrowLeft'); } else { await up('ArrowLeft'); await down('ArrowRight'); }
  if (Date.now() - T0 > NAIVE_S * 1000) { console.log(T(), 'LEARN time up at x', s.x); break; }
  last = s; await sleep(30);
}
for (const k of [...held]) await up(k);
await sleep(2000); await shot('end');
const said = await page.evaluate(() => window.__W?.said ?? []).catch(() => []);
const e = last;
console.log('SAID', JSON.stringify(said));
const knew = await page.evaluate(() => window.__W?.knewAt ?? null).catch(() => null);
console.log('KNEW', JSON.stringify(knew));
console.log(T(), 'END', JSON.stringify({ setting, orient, done, x: e.x, hp: e.hp, lives: e.lives, hits, deaths, knocks: e.knocks - k0, trod: e.trod - tr0, misses: e.misses, pageErrors: errs.length, frames: n, wallS: +T() }));
await b.close(); server.close();
