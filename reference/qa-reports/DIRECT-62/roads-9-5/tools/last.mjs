// node road.mjs side|up ordinary|child <seed> <road 0..3|all> [pics]
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/testlink/x.mjs')('playwright');
const [how, who, seed0, which, pics0, worst] = process.argv.slice(2), pics = pics0 === '-' ? null : pics0, urlArg = undefined; const WORST = { first: [8], second: [8, 18], third: [7] };
const HANDS = { sure: { late: .15, early: 40 }, ordinary: { late: .35, early: 20 }, child: { late: .6, early: 12 }, dawdler: { late: .6, early: 12, slow: 2.5 } }, B = { see: .2, stood: .15, flick: .5, hop: 110, reach: 150, edge: 34, off: 36, again: .12, high: [60, 110], beat: .3, wide: [110, 170], top: .05, hold: .28, vine: .3 }, H = HANDS[who];
let r = +seed0 * 7919 + 58; const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296; for (let i = 0; i < 5; i++) rnd();
const ramp = (v, [a, b]) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
const ROADS = [
  { to: 0, name: 'opening', at: [172, 6199], holds: [2, 28, 2, 29, 30, 31, 3, 32, 33, 34, 35, 4] },
  { to: 3, name: 'first', at: [3400, 5063], holds: [5, 36, 37, 38, 6, 8, 9, 39, 40, 10] },
  { to: 5, name: 'second', at: [3400, 3799], holds: [12, [41, 42], [43, 44], [45, 46], [47, 48], [49, 50], [51, 52], 53, 54, 13, 14, 15, 55, 56, 57, 58, 59, 60, 61, 16] },
  { to: 8, name: 'third', at: [3400, 1854], holds: [21, 68, 69, 22, 23, 24, 70, 71, 25] }];
ROADS[0].holds = [2, 29, 30, 31, 3, 32, 33, 34, 35, 4];
const DT = .0333, [W, HH] = how === 'up' ? [390, 844] : [844, 390], b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ viewport: { width: W, height: HH }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
page.on('pageerror', (e) => console.log('PAGE ERROR', e.message.slice(0, 200)));
await page.clock.install({ time: new Date('2026-12-29T12:00:00Z') }); await page.goto(urlArg ?? 'http://127.0.0.1:5702/');
await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 60000 }); await page.waitForTimeout(2500);
await page.evaluate(() => { window.__play('9-5'); }); await page.waitForFunction(() => typeof window.__engine === 'function' && !!window.__engine()?.pieceHost, null, { timeout: 60000 }); await page.waitForTimeout(1500);
await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 300)));
let clock = 0; const run = async (ms) => { clock += ms / 1000; await page.clock.runFor(ms); };
// two thumbs, real touches: a lift names the finger that leaves
const L0 = how === 'up' ? [110, 660] : [230, 300], R0 = how === 'up' ? [300, 660] : [650, 280]; let wasOn = [], dir = 0, held = false, ly = [...L0], ry = [...R0];
const pts = () => [...(dir ? [{ id: 1, x: ly[0], y: ly[1] }] : []), ...(held ? [{ id: 2, x: ry[0], y: ry[1] }] : [])];
const send = async (type) => { const now = pts(); if (type === 'touchEnd') { const up = wasOn.filter((p) => !now.some((q) => q.id === p.id)); wasOn = now; if (up.length) await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: up }); return; } wasOn = now; await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: now }); };
const steer = async (n) => { if (n === dir) return; if (dir) { dir = 0; await send('touchEnd'); } if (n) { dir = n; ly = [...L0]; await send('touchStart'); ly[0] += 30 * n; await send('touchMove'); ly[0] += 30 * n; await send('touchMove'); } };
const release = async () => { if (held) { held = false; await send('touchEnd'); } };
const frame = async (pad) => { await steer(pad.right ? 1 : pad.left ? -1 : 0); if (pad.press) { await release(); held = true; ry = [...R0]; await send('touchStart'); await run(9); for (let i = 1; i <= 3; i++) { ry[1] = R0[1] - 27 * i; await send('touchMove'); await run(8); } } else { if (held && !pad.jump) await release(); await run(33); } };
const see = () => page.evaluate(() => { const e = window.__engine(); if (!e) return null; const h = e.pieceHost, p = h.player; const F = e.pieces.find((q) => q.forFlag), rs = F.roads.filter(Boolean), cur = F.roads[F.walk ? F.k + 1 : F.k]; return { fell: rs.reduce((a, q) => a + q.fell, 0), had: rs.reduce((a, q) => a + q.had, 0), missed: rs.reduce((a, q) => a + q.missed, 0), wall: F.k, onWall: F.on, lift: !!F.lift, out: e.outOfLives, red: cur ? cur.steps.map((q, i) => (q.red ? cur.row.ids[i] : 0)).filter(Boolean) : [], lump: cur?.it ? { ph: cur.it.phase, x: Math.round(cur.it.x), id: cur.row.ids[cur.it.at] } : null, liz: cur?.lizard ? Math.round(cur.lizard.x) : null, x: p.x + p.width / 2, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, climbing: !!p.climbing, hp: p.hp, lives: e.lives, inv: p.invuln ?? p.invincible, plats: h.platforms.map((q) => ({ id: q.id, x: q.x, y: q.y, width: q.width, broken: !!q.broken, going: q.fragileTimer !== undefined })), foes: (h.enemies ?? e.enemies ?? []).filter((q) => !q.dead && Math.abs(q.x - p.x) < 520 && Math.abs(q.y - p.y) < 200).map((q) => ({ t: q.type ?? q.kind, x: Math.round(q.x + (q.width ?? 0) / 2), y: Math.round(q.y), w: q.width })) }; });
const say = (...a) => console.log(clock.toFixed(1).padStart(6), ...a);
const put = (x, y) => page.evaluate(([x, y]) => { const e = window.__engine(), p = e.pieceHost.player; p.x = x - p.width / 2; p.y = y; p.vx = p.vy = 0; }, [x, y]);
let shotN = 0; const shot = async (tag) => { if (pics) await page.screenshot({ path: `${pics}/${String(shotN++).padStart(3, '0')}-${tag}.jpg`, type: 'jpeg', quality: 80 }); }; if (pics) fs.mkdirSync(pics, { recursive: true });
const short = (p, to, go) => { const near = (go > 0 ? to.x - p.x : p.x - to.x - to.width) - 6, over = to.y - p.y; if (near <= 0 && over >= 0) return false; if (over < 0) return true; const v = p.vy * DT, n = (-v + Math.sqrt(v * v + 4.8 * over)) / 2.4; return near > Math.max(0, p.vx * go * DT) * n; };
export async function road(R) {
  const T0 = clock, ev = [], pick = {}, HO = R.holds; R = { ...R, holds: HO.map((q) => (Array.isArray(q) ? q[1] : q)) }; const choose = (j) => { const q = HO[j]; if (!Array.isArray(q)) return; const red = q.filter((id) => p.red.includes(id)); R.holds[j] = follow && red.length === 1 ? red[0] : q[rnd() < .5 ? 0 : 1]; }; let nets = 0, lumpWas = null, lumps = 0, doneW = new Set(), stoodMax = 0; let p = await see(), hp = p.hp, lives = p.lives, fell = p.fell, had = p.had, missed = p.missed, thr = 0, k = 0, best = 0, wait = -1, late = rnd() * H.late, blind = rnd() < 1 / H.early, went = false, off = 0, hold = 0, press = 0, flick = 0, stood = 0, still = 0, air = 0, beat = 0, high = false, wide = false, open = null, lastX = p.x, sinceK = clock, lostAt = null, foe = 0;
  const reset = () => { went = false; wait = -1; off = 0; stood = 0; late = rnd() * (H.slow ?? H.late); blind = rnd() < 1 / H.early; sinceK = clock; foe = 0; };
  while (clock - T0 < 240) {
    p = await see(); if (!p) { say('LEVEL OVER'); break; }
    const P = (id) => p.plats.find((q) => q.id === id); if (p.grounded) HO.forEach((q, j) => { if (Array.isArray(q)) for (const id of q) { const f = P(id); if (Math.abs(p.y - f.y) < 10 && p.x >= f.x - 24 && p.x <= f.x + f.width + 24) R.holds[j] = id; } }); let now = P(R.holds[k]), to = P(R.holds[k + 1]);
    const coldNow = p.lump?.ph === 'cold' && lumpWas !== 'cold'; lumpWas = p.lump?.ph; if (coldNow || (p.lump?.ph === 'cold' && Math.abs(p.x - p.lump.x) < 60 && p.vy < -640 && clock - thr > .5)) { if (coldNow) lumps++; thr = clock; const j = R.holds.findIndex((id, j) => { const f = P(id); return Math.abs(j - k) <= 1 && j >= k && p.x > f.x - 30 && p.x < f.x + f.width + 30; }); say(`thrown up by the lump at ${Math.round(p.x)},${Math.round(p.y)}`); if (j > k) k = j; went = true; off = 1; hold = .2; high = wide = false; press = 0; now = P(R.holds[k]); to = P(R.holds[k + 1]); }
    if (p.missed > missed) { nets++; say(`on a net stone, leap ${k + 1} at ${Math.round(p.x)},${Math.round(p.y)}`); } missed = p.missed; if (p.fell > fell || p.hp < hp || p.lives < lives) { const e = { what: p.had > had ? 'the lump has him' : p.fell > fell ? 'lava' : 'hit', heart: hp - p.hp, k, t: +(clock - T0).toFixed(1), x: Math.round(p.x), y: Math.round(p.y), hp: p.hp, lives: p.lives, life: p.lives < lives, foes: p.foes.map((f) => `${f.t}@${f.x},${f.y}`).join(' ') }; ev.push(e); if (!open || k > open.k) open = open ? { ...open, k: Math.max(k, open.k) } : { k, t: clock, life: e.life }; if (e.life) open.life = true; say(`${e.life ? 'LIFE LOST' : e.what} on leap ${k + 1} (${R.holds[k]}>${R.holds[k + 1]}) at ${e.x},${e.y} hp ${p.hp} lives ${p.lives} ${e.foes}`); await shot(`${R.name}-hit`); } fell = p.fell; had = p.had;
    hp = p.hp; lives = p.lives;
    if (p.grounded) { // where he stands
      const on = R.holds.findIndex((id, j) => { const f = P(id); return f && !f.broken && Math.abs(p.y - f.y) < 24 && p.x >= f.x - 24 && p.x <= f.x + f.width + 24 && Math.abs(j - k) < 20 && !(j < k - 0 && off === 0 && went); });
      let o = on; if (on >= 0) { const same = R.holds.map((id, j) => [id, j]).filter(([id]) => { const f = P(id); return f && !f.broken && Math.abs(p.y - f.y) < 24 && p.x >= f.x - 24 && p.x <= f.x + f.width + 24; }).map((q) => q[1]); o = same.sort((a, c) => Math.abs(a - k) - Math.abs(c - k))[0]; }
      if (o >= 0 && o !== k) { if (o < k) say(`back on hold ${o} (was ${k}) at ${Math.round(p.x)},${Math.round(p.y)}`); k = o; reset(); if (open && k > open.k) { const c = +(clock - open.t).toFixed(1); say(`  there again: cost ${c} s${open.life ? ' (a life)' : ''}`); ev.at(-1).cost = c; open = null; } if (k + 1 === R.holds.length) break; continue; }
      if (o === k) stoodMax = Math.max(stoodMax, stood);
      if (o < 0 && went && off > 0 && hold > B.hold + .1) { if (!lostAt) say(`stands on no hold: ${Math.round(p.x)},${Math.round(p.y)} (leap ${k + 1})`); lostAt = clock; went = false; off = 0; wait = -1; stood = 0; }
      if (o === k && went && off > 0 && hold > B.hold + .1) { went = false; off = 0; wait = -1; stood = 0; }
      if (o >= 0) lostAt = null;
    }
    if (clock - sinceK > 40) { say(`STUCK on leap ${k + 1} at ${Math.round(p.x)},${Math.round(p.y)}`); await shot(`${R.name}-stuck`); break; }
    if (worst && p.grounded && !open && WORST[R.name]?.includes(k) && !doneW.has(k)) { doneW.add(k); say(`ON PURPOSE: one heart left, off the plate ${R.holds[k]} (hold ${k})`); await page.evaluate(() => { window.__engine().pieceHost.player.hp = 1; }); hp = 1; const t0 = clock; while (clock - t0 < 4) { await frame({ right: true }); const q = await see(); if (q.lives < lives || q.fell > fell) break; } continue; }
    const pad = {}, go = to.x + to.width / 2 >= now.x + now.width / 2 ? 1 : -1, edge = go > 0 ? now.x + now.width : now.x, gap = go > 0 ? to.x - edge : edge - to.x - to.width, last = k + 2 === R.holds.length, aim = to.width > 110 ? (go > 0 ? to.x + 38 : to.x + to.width - 38) : to.x + to.width / 2, left = (aim - p.x) * go;
    if (p.grounded && !went) { stood += DT; wait = Math.max(0, wait) + DT; if (wait > B.see + late || (blind && stood > B.stood)) { choose(k + 1); went = true; press = 0; flick = rnd() * H.late * B.flick; off = 0; air = 0; high = rnd() < ramp(now.y - to.y, B.high); wide = rnd() < ramp(gap, B.wide); beat = B.beat + (rnd() - .5) * H.late; } else if (k > 0 && now.width <= 140 && Math.abs(p.x - now.x - now.width / 2) > 12) pad[p.x < now.x + now.width / 2 ? 'right' : 'left'] = true; }
    if (went) {
      if (left > 8) pad[go > 0 ? 'right' : 'left'] = true; else if (left < -14 && !p.grounded) pad[go > 0 ? 'left' : 'right'] = true;
      press += DT; const atEdge = (p.x - edge) * go >= -B.edge + flick * 2 * B.off, moving = Math.abs(p.vx) > 20, reach = (go > 0 ? to.x - p.x : p.x - to.x - to.width) <= B.reach || atEdge;
      if (off === 0 && (!p.grounded || (gap > B.hop ? atEdge : press > flick && reach && (moving || press > 1.2)))) { pad.press = true; off = 1; hold = 0; }
      if (off >= 1 && off !== 2) { hold += DT; if (hold < B.hold) pad.jump = true; }
      if (off === 1 && !p.grounded) air += DT;
      if (off === 1 && high && !p.grounded && air >= beat) { pad.press = true; off = 3; }
      else if (off === 1 && !high && !p.grounded && p.vy > 0 && (wide || short(p, to, go))) { off = 2; hold = -((wide ? B.top : B.again) + rnd() * H.late * .5); }
      else if (off === 2) { hold += DT; if (hold >= 0) { pad.press = true; off = 3; } }
      else if (off === 3) pad.jump = true;
    }
    still = p.grounded && (pad.left || pad.right) && Math.abs(p.x - lastX) < .4 ? still + 1 : 0; if (still > 8) { still = 0; pad.press = true; off = 1; hold = 0; }
    lastX = p.x; await frame(pad);
  }
  // the last of the road: to the step that lifts him
  if (R.to && k + 1 === R.holds.length) { const t0 = clock; while (clock - t0 < 12) { p = await see(); if (p.onWall) break; await frame({ left: p.x > 3392, right: p.x < 3388 }); } say(p.onWall ? 'on the lift' : 'NO LIFT'); }
  await steer(0); await release(); await run(100);
  const out = { road: R.name, how, who, seed: +seed0, done: k + 1 === R.holds.length, s: +(clock - T0).toFixed(1), follow, hits: ev.length, hearts: ev.reduce((a, e) => a + Math.max(0, e.heart), 0), nets, lumps, stoodMax: +stoodMax.toFixed(1), lives: ev.filter((e) => e.life).length, ev }; say('RESULT', JSON.stringify(out)); return out;
}
const follow = +seed0 % 2 === 0;
const F0 = () => page.evaluate(() => { const e = window.__engine(); if (!e) return null; const F = e.pieces.find((q) => q.forFlag), w = F.walls[F.k], p = e.pieceHost.player; return { x: p.x + p.width / 2, y: Math.round(p.y), g: p.grounded, hp: p.hp, lives: e.lives, k: F.k, on: F.on, walk: F.walk, lift: !!F.lift, over: Number.isNaN(F.over) ? 0 : 1, red: w?.steps.filter((q) => q.red).length, still: w?.still, gameOver: e.isGameOver }; });
const push = async (dx, dy) => { dir = 1; ly = [...L0]; await send('touchStart'); await run(17); for (let i = 1; i <= 3; i++) { ly[0] = L0[0] + dx * 18 * i; ly[1] = L0[1] + dy * 15 * i; await send('touchMove'); await run(9); } dir = 0; await send('touchEnd'); };
const all = { hearts: 0, lives: 0 }; let wasK = -1, wallT = clock, q = await F0(), hpW = q.hp, lvW = q.lives, pushes = 0, wallHits = 0; const T1 = clock;
const tell = () => { say(`wall ${wasK} done: ${(clock - wallT).toFixed(0)} s, ${pushes} pushes, hearts lost ${wallHits}, now ${q.hp} hearts ${q.lives} lives`); };
let doneRoad = -1; if (process.argv[7] === 'last') { await page.evaluate(() => { const e = window.__engine(), F = e.pieces.find((q) => q.forFlag), h = e.pieceHost, p = h.player; F.restored(h, [8, 0]); p.x = 3390 - p.width / 2; p.y = 1555; p.vx = p.vy = 0; }); doneRoad = 8; await run(2000); }
while (clock - T1 < 1500) { q = await F0(); if (!q) { say('LEVEL OVER (the page left it)'); break; } if (q.over) { tell(); say('THE LAST STEP: the look back begins'); await run(3000); await shot('end'); break; } if (q.gameOver) { say('GAME OVER'); await shot('gameover'); break; }
  if (!q.on && (q.walk || q.k === 0)) { const to = q.walk ? q.k + 1 : 0; if (wasK >= 0 && q.walk) { tell(); wasK = -1; }
    if (to === 7) { say('the island before wall 7'); const t = clock; while (clock - t < 15) { q = await F0(); if (q.on) break; await frame({ right: q.x < 3666, left: q.x > 3674 }); } await steer(0); say(q.on ? 'on the lift' : 'NO LIFT'); }
    else if (doneRoad !== to) { doneRoad = to; await run(300); await shot('road' + to); await road(ROADS.find((r) => r.to === to)); }
    else { say(`off the first wall at ${Math.round(q.x)}: walks away and back`); const t = clock; let turn = false; while (clock - t < 12) { q = await F0(); if (q.on) break; if (q.x < 2770) turn = true; await frame(turn ? { right: true } : { left: true }); } await steer(0); }
    q = await F0(); if (q) { hpW = q.hp; lvW = q.lives; } continue; }
  if (!q.on) { await steer(0); await run(100); continue; } if (q.k !== wasK) say('the wall has him at ' + Math.round(q.x) + ', wall ' + q.k);
  if (q.k !== wasK) { if (wasK >= 0) tell(); wasK = q.k; wallT = clock; pushes = wallHits = 0; await steer(0); await release(); }
  if (q.lives < lvW) { say(`LIFE LOST on wall ${q.k}, at ${q.x | 0},${q.y}`); wallHits++; } else if (q.hp < hpW) wallHits++; hpW = q.hp; lvW = q.lives;
  if (q.lift || !q.still) { await run(66); continue; }
  await run(Math.round((.2 + rnd() * H.late) * 1000)); const u = rnd(); pushes++; await push(...(u < .28 ? [1, 0] : u < .56 ? [-1, 0] : u < .7 ? [1, 1] : u < .84 ? [-1, 1] : [0, -1.4])); await run(260); }
say('WHOLE', how, who, seed0, `${(clock - T1).toFixed(0)} s`);
await b.close();
