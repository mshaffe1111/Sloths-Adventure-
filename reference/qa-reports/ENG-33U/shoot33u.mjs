// ENG-33U stills on the built page: the careful player (play33b.mjs's rules, unchanged) plays 3-3; each case is STAGED where it says
// so (he is set where the case puts him, and stands), then shot at the moments he sees.
// Usage: node shoot33u.mjs <normal|easy> <upright|sideways> <outdir> <dist>
import { createRequire } from 'node:module';
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [setting, orient, out, distArg] = process.argv.slice(2);
const dist = path.resolve(distArg);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { const p = path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!p.startsWith(dist) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(res); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
fs.mkdirSync(out, { recursive: true });
const vp = orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_story_w3', '1'); } catch {} }, setting);
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => { errs.push(e.message.slice(0, 200)); console.log('PAGEERROR', e.message.slice(0, 200)); });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?autostart=1&level=3-3&layout=1`, { timeout: 300000 });
const FIND = () => { const root = document.getElementById('root'); const key = root && Object.keys(root).find((k) => k.startsWith('__reactContainer$')); if (!key) return false; const seen = new Set(); const stack = [root[key]]; while (stack.length) { const f = stack.pop(); if (!f || seen.has(f)) continue; seen.add(f); let h = f.memoizedState; for (let n = 0; h && typeof h === 'object' && n < 400; n++, h = h.next) { const v = h.memoizedState; const c = v && typeof v === 'object' && 'current' in v ? v.current : null; if (c && c.player && c.currentStage && typeof c.update === 'function' && c.input) { window.__tapeEngine = c; return true; } } stack.push(f.child, f.sibling); } return false; };
let found = false;
for (let t0 = Date.now(); Date.now() - t0 < 180000 && !found; ) { await sleep(500); found = await page.evaluate(FIND).catch(() => false); if (found) found = await page.evaluate(() => { const e = window.__tapeEngine; return e?.currentStage?.config?.id === '3-3' && !!e.pieces?.find((q) => q.kind === 'gait'); }).catch(() => false); }
if (!found) { console.log('NO ENGINE'); process.exit(1); }
await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
// (play33b.mjs's player, lines 50-105, verbatim but for its name; and the stage director's reads)
await page.evaluate(() => {
  window.__engine = () => window.__tapeEngine;
  window.__G = { along: (d, x) => (x - d.from) * (d.to >= d.from ? 1 : -1), stretchLen: (d) => Math.abs(d.to - d.from), noseMark: (d) => d.x + d.dir * (d.far + d.stride), headUp: () => 0 };
  const W = (window.__W = { noseLeft: new Set(), stillSince: -1, stillShown: false });
  const rearmost = (r) => (r.def.dir > 0 ? Math.min(...r.feet) : Math.max(...r.feet));
  window.__lead33 = (react) => {
    const e = window.__engine(), p = e.player, G = window.__G, piece = e.pieces?.find((q) => q.kind === 'gait'), t = e.gameTime;
    const o = (act, why) => ({ act, why, x: Math.round(p.x), card: document.documentElement.dataset.hudCard === '1', id: e.currentStage?.config?.id, exitX: e.currentStage?.exitTotemX });
    if (!piece) return o('R', 'no giant');
    const slide = Math.abs(p.vx) * 0.16 + 8;
    for (const r of piece.runs) {
      const ph = r.s.phase, id = r.def.id;
      if (ph === 'wait' || ph === 'rest' || ph === 'gone' || ph === 'settle' || ph === 'asleep') continue;
      const rear = rearmost(r);
      if (ph === 'home' && r.def.intoDark && r.def.dir === 1 && rear - p.x > 0 && p.grounded) return o('S', 'let it walk into the dark');
      const a = G.along(r.def, p.x);
      const byIt = (ph === 'home' || (ph === 'off' && !!r.def.closing?.nose)) && p.x > Math.min(rear, r.lead) - 200 && p.x < Math.max(rear, r.lead) + 200;
      if (a < 0 || (a > G.stretchLen(r.def) && !byIt)) continue;
      const L = piece.landing(r), reach = (L ? L.half : 45) + 10 + 12;
      if (ph !== 'off') W.noseLeft.delete(id); else if ((rear - p.x) * r.def.dir > reach + 52) W.noseLeft.add(id);
      if (r.def.closing?.nose && ph !== 'stop' && !W.noseLeft.has(id)) {
        const mark = G.noseMark(r.def);
        if (Math.abs(p.vx) < 5 && Math.abs(p.x - mark) <= 14) return o('S', 'on the mark, under its nose');
        if (Math.abs(mark - p.x) <= slide) return o('S', 'sliding onto the mark');
        return o(mark > p.x ? 'R' : 'L', 'to the mark');
      }
      const still = !r.link.unseen && (ph === 'stop' || ph === 'tell' || ph === 'stamp' || ph === 'stand' || (ph === 'walk' && G.headUp(r.set, r.s) > 0));
      if (still !== W.stillShown) { W.stillShown = still; W.stillSince = t; }
      const stillRead = still && t - W.stillSince >= react;
      const land = L && L.left <= r.set.shadow ? L : null;
      const onShadow = !!land && Math.abs(land.x - p.x) < reach;
      if (onShadow) { const fwd = land.x + reach - p.x, back = p.x - (land.x - reach); return o(fwd <= back ? 'R' : 'L', 'off the shadowed print'); }
      if (stillRead) return o('S', 'it listens: stand');
      if (still) return o(p.vx > 5 ? 'R' : 'S', 'its head is up (reading)');
      const follows = r.def.dir === 1 && rear - p.x > 0;
      if (follows && rear - p.x <= reach + 40 + slide) return o('S', 'a pace behind its hind foot');
      if (land) { const toNear = land.x - reach - p.x, toFar = land.x + reach - p.x; if (toNear > 0) { const through = toFar / 285 + 0.25; if (through > land.left && toNear < slide + 40) return o('S', 'short of a shadowed print'); } }
      return o('R', 'it walks: go');
    }
    W.stillShown = false;
    return o('R', 'free');
  };
  // (the director's read: the giant whose case is being shot)
  window.__gs = () => {
    const e = window.__engine(), p = e.player, piece = e.pieces.find((q) => q.kind === 'gait');
    return { t: e.gameTime, x: p.x, vx: p.vx, hush: piece.hush(p.x).n, runs: piece.runs.map((r) => ({ id: r.def.id, ph: r.s.phase, t: r.s.t, beat: r.s.beat, half: !!r.set.beats[r.s.beat % (r.set.beats.length || 1)]?.half, nextHalf: !!r.set.beats[(r.s.beat + 1) % (r.set.beats.length || 1)]?.half, foot: r.s.foot, still: !!r.s.still, whole: !!r.s.whole, kept: !!r.s.kept, broke: !!r.s.broke, held: r.s.held, up: r.look?.up ?? 0, feet: [...r.feet], rear: r.def.dir > 0 ? Math.min(...r.feet) : Math.max(...r.feet), lead: r.def.x + r.def.dir * r.s.moved, nose: !!r.def.closing?.nose, stopLen: r.s.stopLen, trod: r.trod, air: !!piece.landing(r), wall: r.wall ? r.wall.x : null })) };
  };
  window.__place = (x) => { const p = window.__engine().player; p.x = x; p.vx = 0; };
});
const held = new Set();
const down = async (k) => { if (!held.has(k)) { held.add(k); await page.keyboard.down(k); } };
const up = async (k) => { if (!held.has(k)) return; held.delete(k); await page.keyboard.up(k); };
const stand = async () => { await up('ArrowRight'); await up('ArrowLeft'); };
let n = 0; const shot = async (why) => { const f = `${out}/${String(n++).padStart(2, '0')}-${why}.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 72 }); console.log('SHOT', f); return f; };
const gs = () => page.evaluate(() => window.__gs());
const log = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(1), ...a);
const T0 = Date.now();
const CASES = new Set((process.env.CASES ?? 'half,nose,keep').split(','));
const done = { half: !CASES.has('half'), nose: !CASES.has('nose'), keep: !CASES.has('keep'), wall: !CASES.has('wall') };
let stuckX = 0, stuckT = Date.now();
while (Date.now() - T0 < 900000) {
  const s = await page.evaluate(() => window.__lead33(0.25)).catch((err) => ({ err: String(err) }));
  if (s.err) { await sleep(200); continue; }
  if (s.id !== '3-3' || s.x >= s.exitX - 40) { log('END at x', s.x); break; }
  if (s.card) { await stand(); await page.mouse.click(vp.width / 2, vp.height / 2).catch(() => {}); await sleep(400); continue; }
  const g = await gs();
  // CASE 1 (STAGED): the half-step with him at its heel. In the stop before a half-step, when its hindmost foot is the one due, he is set
  // 12 px behind that foot (where the careful player stood on the base) and stands: the still step, its head up, the stop, the walk on.
  const hr = g.runs.find((r) => r.ph === 'stop' && r.nextHalf && !r.nose && r.feet[r.foot % 4] === r.rear && r.t > 0.5);
  if (!done.half && hr) {
    await stand();
    const heel = hr.rear - 12;
    await page.evaluate((x) => window.__place(x), heel);
    log('CASE half-step: set at', heel, 'its hind foot at', hr.rear);
    const seen = new Set();
    for (const tEnd = Date.now() + 9000; Date.now() < tEnd; ) {
      const q = (await gs()).runs.find((r) => r.id === hr.id);
      const me = await gs();
      if (process.env.POLL) log(`    poll: ${q.ph} beat ${q.beat} t ${q.t.toFixed(2)} still ${q.still} whole ${q.whole} air ${q.air} foot ${q.foot % 4} him ${Math.round(me.x)} rear ${Math.round(q.rear)}`);
      const k = q.ph === 'stop' && q.beat === hr.beat ? 'a-look-stop' : q.ph === 'walk' && q.still && q.up < 0.2 ? 'b-still-step-head-low' : q.ph === 'walk' && q.still && q.up >= 0.3 && q.up < 0.5 ? 'c1-head-lifting-before-half' : q.ph === 'walk' && q.still && q.up >= 0.5 && q.up < 0.75 ? 'c2-head-lifting-past-half' : q.ph === 'walk' && q.still && q.up >= 0.75 ? 'c-still-step-head-up-sign' : q.ph === 'stop' ? 'd-the-stop-sign' : q.ph === 'walk' && q.air && !q.still ? 'e-walk-on-foot-up' : null;
      if (k && !seen.has(k)) { seen.add(k); await shot(`half-${k}`); log(`  ${k}: phase ${q.ph} still ${q.still} head ${q.up.toFixed(2)} sign ${me.hush.toFixed(2)} foot in air ${q.air} trod ${q.trod}`); }
      if (seen.has('e-walk-on-foot-up')) { await sleep(500); await shot('half-f-walk-on-landed'); break; }
      await sleep(60);
    }
    done.half = true;
    continue;
  }
  // CASE 4 (STAGED): at the wall. As the closing sets off he is set 60 px short of its wall and stands: it comes to him there, stands
  // over him, sniffs, and walks on over him; its near front leg comes over him and its stamp breaks the wall with him under its belly.
  const wr = g.runs.find((r) => r.nose && r.ph === 'walk' && r.wall !== null);
  if (!done.wall && wr) {
    await stand();
    const at = wr.wall - 60;
    await page.evaluate((x) => window.__place(x), at);
    log('CASE at the wall: set at', at);
    const seen = new Set(); let brokeAt = 0;
    for (const tEnd = Date.now() + 40000; Date.now() < tEnd; ) {
      const q = (await gs()).runs.find((r) => r.id === wr.id), me = await gs();
      const nearFront = Math.abs(q.feet[0] - me.x);
      if (q.broke && !brokeAt) brokeAt = Date.now();
      // (its near front leg in the air over him: the step of foot 0 (FEET[0], frontNear) half way through, from behind him to ahead)
      const over = q.ph === 'off' && q.air && q.foot % 4 === 0 && q.t > 0.3 && q.t < 0.6 && q.feet[0] < me.x;
      const k = q.ph === 'stand' && !seen.has('a') ? 'a' : over && !seen.has('b') ? 'b' : q.broke && !seen.has('c') ? 'c' : brokeAt && Date.now() - brokeAt > 900 && !seen.has('d') ? 'd' : null;
      const name = { a: 'stands-over-him-at-the-wall', b: 'near-front-leg-over-him', c: 'the-stamp-breaks-the-wall', d: 'after-the-stamp' }[k];
      if (k) { seen.add(k); await shot(`wall-${k}-${name}`); log(`  ${name}: phase ${q.ph} near front foot ${Math.round(q.feet[0])} him ${Math.round(me.x)} (${Math.round(nearFront)} px) trod ${q.trod}`); }
      if (seen.has('d')) break;
      await sleep(50);
    }
    done.wall = true; done.nose = true; done.keep = true;
    continue;
  }
  // CASE 2 (STAGED): behind the closing's nose. As it stands over him at its mark, he is set under its chest, a stride behind its lead
  // (between its front feet), and stands: it stands, no sign, it sniffs within the hold, walks on over him and breaks the wall.
  const nr = g.runs.find((r) => r.nose && r.ph === 'stand');
  if (!done.nose && nr) {
    await stand();
    await sleep(300);
    const under = nr.lead - 84;
    await page.evaluate((x) => window.__place(x), under);
    log('CASE behind its nose: set at', under, 'its lead at', nr.lead);
    const t0 = Date.now(); const seen = new Set();
    for (const tEnd = Date.now() + 16000; Date.now() < tEnd; ) {
      const q = (await gs()).runs.find((r) => r.id === nr.id), me = await gs();
      const k = q.ph === 'stand' && Date.now() - t0 > 800 && !seen.has('a') ? 'a' : q.ph === 'stand' && q.held > 3.5 && !seen.has('b') ? 'b' : q.ph === 'sniff' && !seen.has('c') ? 'c' : q.ph === 'off' && !seen.has('d') ? 'd' : q.broke && !seen.has('e') ? 'e' : null;
      const name = { a: 'stands-he-is-behind-its-nose-no-sign', b: 'held-3-5s-behind-its-nose', c: 'sniffs', d: 'walks-on-over-him', e: 'the-stamp-breaks-the-wall' }[k];
      if (k) { seen.add(k); await shot(`nose-${k}-${name}`); log(`  ${name}: phase ${q.ph} held ${q.held.toFixed(1)} sign ${me.hush.toFixed(2)} trod ${q.trod} x ${Math.round(me.x)}`); }
      if (seen.has('e')) break;
      await sleep(80);
    }
    done.nose = true;
    continue;
  }
  // CASE 3 (STAGED): after its stamp he stands still where he is: it stands for him (NOSE_KEEP) no longer than the hold, then walks on.
  const kr = g.runs.find((r) => r.nose && r.ph === 'off' && r.broke);
  if (!done.keep && kr) {
    await stand();
    log('CASE he stands after the stamp at', Math.round(g.x));
    const seen = new Set(); let keptAt = 0;
    for (const tEnd = Date.now() + 30000; Date.now() < tEnd; ) {
      const q = (await gs()).runs.find((r) => r.id === kr.id), me = await gs();
      if (q.kept && !keptAt) keptAt = Date.now();
      const k = q.kept && !seen.has('a') ? 'a' : q.kept && keptAt && Date.now() - keptAt > 3000 && !seen.has('b') ? 'b' : keptAt && !q.kept && !seen.has('c') ? 'c' : null;
      const name = { a: 'it-stands-for-him', b: 'stood-3s', c: 'walks-on-after-the-hold' }[k];
      if (k) { seen.add(k); await shot(`keep-${k}-${name}`); log(`  ${name}: phase ${q.ph} kept ${q.kept} gap ${Math.round(q.rear - me.x)} x ${Math.round(me.x)}`); }
      if (seen.has('c') || q.ph === 'gone') break;
      await sleep(80);
    }
    done.keep = true;
    continue;
  }
  if (Math.abs(s.x - stuckX) >= 14 || s.act !== 'R') { stuckX = s.x; stuckT = Date.now(); }
  if (s.act === 'R' && Date.now() - stuckT > 15000) { await down('ArrowRight'); await page.keyboard.down('Space'); await sleep(300); await page.keyboard.up('Space'); stuckT = Date.now(); }
  if (s.act === 'R') { await up('ArrowLeft'); await down('ArrowRight'); } else if (s.act === 'L') { await up('ArrowRight'); await down('ArrowLeft'); } else await stand();
  await sleep(30);
}
await stand();
console.log('END', JSON.stringify({ setting, orient, done, pageErrors: errs.length, shots: n }));
await b.close(); server.close();
