// EACH OF DOT'S LINES IN THE REAL 3-10, READ OFF THE SCREEN (the lead, 12-30: a line may be said and never shown): `npx vite --port 5199` in the repo, then node reference/art/w3-cat/words.mjs <out> [up|side] [right|left|tall|chase] [easy]
// A hand with real touches earns every line by doing what it is for (it stands and never throws, it runs after the light, it always throws the same way, it stays far from him ...), waits till the whole line stands in Dot's bubble, inside the picture,
// writes a picture of it and goes on. `right` or `left`: which way the next purple one lies when it dawdles in round two; `chase`: in round one it does nothing but run after the light, till the paw came down on him twice, and tells how long Dot's line stood between the two hearts; `tall`: no dawdling, only the line for the tall one (dawdle, and the cat lights it himself). It ends with the lines nobody saw; exit 1 if there is one
import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), [out, how = 'up', side = 'right', set = 'normal'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const size = how === 'side' ? { width: 844, height: 390 } : { width: 390, height: 844 }, b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ viewport: size, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5 }), p = await ctx.newPage(), cdp = await ctx.newCDPSession(p), wait = (ms) => new Promise((r) => setTimeout(r, ms));
await ctx.route(/script\.google\.com/, (q) => q.abort()); p.on('pageerror', (e) => console.log('PAGE ERROR', e.message.slice(0, 200)));
await p.addInitScript((d) => { const L = localStorage; L.setItem('sloth_howto_seen', '1'); L.setItem('sloth_coach_done', '1'); L.setItem('sloth_difficulty', d); }, set);
await p.goto('http://localhost:5199/', { timeout: 200000 }); await p.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 120000 }); await wait(1500); await p.evaluate(() => window.__play('3-10', 1));
/** what stands on the glass, and what this hand does next */
const look = ([side, seen, gaveUp]) => {
  const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine, q = e?.pieces?.find((k) => k.kind === 'guardian'); if (!q) return null; const g = q.g, H = g.rounds[0].H, R = H.R, b = H.bead, P = e.player, row = q.row ?? g.row, has = (re) => (side === 'tall' && !re.test('That one is tall')) || [...seen, ...gaveUp].some((s) => re.test(s));
  const bub = document.querySelector('.dg-bub'), r = bub?.getBoundingClientRect(), root = document.querySelector('.dg-root'), shown = !!r && r.width > 40 && r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && +getComputedStyle(bub).opacity > 0.9 && +getComputedStyle(root).opacity > 0.6 && getComputedStyle(bub).visibility !== 'hidden';
  const s = { t: e.gameTime, i: g.i, part: g.part, text: (bub?.innerText ?? '').replace(/\s+/g, ' ').replace(/^\s*Dot\s+/, '').replace(/\s*Tap here when.*$/, '').trim(), shown, said: g.word?.word.text ?? '', /* (how much of his face her card lies over) */ over: (() => { const w = q.cast.wants?.(g)?.[0]; if (!w || !shown) return 0; const cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0].getBoundingClientRect(), k = cv.width / e.camera.viewportWidth, X = (x) => cv.left + (x - e.camera.x) * k, Y = (y) => cv.top + (y - e.camera.y) * k, a = Math.min(r.right, X(w.x1)) - Math.max(r.left, X(w.x0)), b = Math.min(r.bottom, Y(w.y1)) - Math.max(r.top, Y(w.y0)); return a > 0 && b > 0 ? (a * b) / ((X(w.x1) - X(w.x0)) * (Y(w.y1) - Y(w.y0))) : 0; })(), bead: b.mode, mode: H.mode, x: Math.round(P.x), cat: Math.round(H.x), lit: H.lit.map(Number).join(''), hp: P.hp, under: H.under, wants: '', goes: 0, tap: false, jump: false, over: g.part === 'over' || g.part === 'end' };
  const wants = (line, d = {}) => Object.assign(s, { wants: line }, d), std = () => { const d = q.cast.knows(g, { x: P.x, y: P.y, vx: P.vx, vy: P.vy, grounded: P.grounded, facing: P.facing, thumb: true, pushes: 0 }); return Object.assign(s, { goes: d.goes ?? 0, tap: !!d.punch, jump: !!d.jump }); };
  if (b.mode === 'mouth') { if (!has(/Get it back/)) return wants('Get it back'); return std(); }
  if (g.part !== 'plays') return s;
  if (side === 'chase' && g.i === 0 && (H.under < 2 || s.t - (window.__h2 ??= s.t) < 6)) return Object.assign(s, b.mode === 'held' ? { tap: true } : { goes: Math.abs(b.x - P.x) > 12 ? Math.sign(b.x - P.x) : 0 });
  if (g.i === 0) {
    if (b.mode === 'held' && !has(/a cat\. Throw/)) return wants('a cat. Throw'); if (b.mode === 'held' && !has(/Tap to throw/)) return wants('Tap to throw');
    if (!has(/Let him chase/)) { if (b.mode === 'flies' || b.mode === 'rests') return wants('Let him chase', { goes: Math.abs(b.x - P.x) > 12 ? Math.sign(b.x - P.x) : 0 }); if (b.mode === 'held') return wants('Let him chase', { tap: true }); return s; }
    if (!has(/Go past him/)) { if (b.mode === 'held') { const d = P.facing < 0 ? -1 : 1, room = d > 0 ? R.x1 - P.x : P.x - R.x0; return wants('Go past him', (H.knows || room > 420) ? { tap: H.mode !== 'leaps' && H.mode !== 'puzzled' } : { goes: -d }); } return s; }
    return std();
  }
  if (g.i === 1) {
    if (b.mode === 'held' && !has(/on a purple one/)) return wants('on a purple one');
    const order = side !== 'left' ? [1, 2, 0, 4, 3] : [4, 2, 1, 0, 3], n = H.lit.slice(0, 5).filter(Boolean).length, line = side === 'right' ? /on the right!$/ : /purple one, on the left/, far = side === 'right' ? n >= 3 : side === 'left' && n >= 2;
    if (b.mode !== 'held') return std();
    if (far && !has(line)) { const away = side === 'right' ? 300 : R.x1 - 90; return wants(side === 'right' ? 'purple one, on the right' : 'purple one, on the left', { goes: Math.abs(P.x - away) > 60 ? Math.sign(away - P.x) : 0 }); }
    const k = order.find((q) => !H.lit[q]); if (k === undefined) return s; if (k === 3 && !has(/That one is tall/)) return wants('That one is tall');
    const high = R.caps[k].high, tall = high > 140, reach = H.constructor.reach(high, tall ? 95 : 0) + 18, cap = R.caps[k].x, right = cap - reach > R.x0 + 30, x = right ? cap - reach : cap + reach, d = right ? 1 : -1;
    if (Math.abs(x - P.x) > 45) return Object.assign(s, { goes: Math.sign(x - P.x) }); if ((P.facing < 0 ? -1 : 1) !== d) return Object.assign(s, { goes: d }); if (tall) return Object.assign(s, P.grounded ? { jump: true } : { tap: true }); return Object.assign(s, { tap: true });
  }
  if (b.mode !== 'held') return s;
  if (!has(/^Go to him!/)) return wants('^Go to him!', { goes: H.apart ? 0 : P.x > R.x0 + 60 ? -1 : 0 });
  if (!has(/He sits on the right/)) return wants('He sits on the right', { goes: H.apart ? 0 : P.x > R.x0 + 60 ? -1 : 0 });
  if (!has(/Stand still/)) return wants('Stand still', { goes: H.apart ? Math.sign(H.x - P.x) : 0 });
  return std();
};
const send = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(x), y: Math.round(y) }] }), L = { x: size.width * 0.28, y: size.height * 0.78 }, A = { x: size.width * 0.7, y: size.height * 0.72 }; let down = 0;
const steer = async (d) => { if (d === down) return; if (down) await send('touchEnd'); down = d; if (d) { await send('touchStart', L.x, L.y); await send('touchMove', L.x + d * 24, L.y); await send('touchMove', L.x + d * 52, L.y); } };
const seen = [], gaveUp = [], saidAll = new Set(), t0 = Date.now(); const stood = {}; let hp = null, chased = 0, lookedAt = 0; let none = 0, since = 0, was = '', acted = -9, n = 0, lastLog = '', home = false;
for (; Date.now() - t0 < 560000;) {
  if (await p.locator('.boss-card .pm-go:visible').count()) { await p.locator('.boss-card .pm-go:visible').first().evaluate((e) => e.click()); await wait(800); continue; }
  const s = await p.evaluate(look, [side, seen, gaveUp]); if (!s) { /* (vite may load the page anew once, as it gets its parts together) */ if (++none % 60 === 0) await p.evaluate(() => window.__play?.('3-10', 1)); await wait(200); continue; } if (s.over) { home = true; break; }
  /* (chase: how long her line stood whole between one heart and the next) */ if (side === 'chase') { if (hp !== null && s.hp < hp) { console.log(`${s.t.toFixed(1)} s, round ${s.i + 1}: a heart, ${s.hp} left; since the one before "Let him chase it" stood whole for ${chased.toFixed(1)} s`); chased = 0; } hp = s.hp; if (s.shown && /^Let him chase/.test(s.text) && lookedAt) chased += Math.min(0.3, s.t - lookedAt); lookedAt = s.t; }
  if (s.said) saidAll.add(s.said);
  /* (how long each stands there whole: a child reads it once) */ if (s.shown && s.text) { const q = (stood[s.text] ??= { from: s.t, at: s.t }); if (s.t - q.at > 1) q.from = s.t; q.at = s.t; q.most = Math.max(q.most ?? 0, s.t - q.from); q.over = Math.max(q.over ?? 0, s.over); }
  if (s.shown && s.text && !seen.includes(s.text) && s.text === s.said) { seen.push(s.text); await p.screenshot({ path: `${out}/${how}-${side}-${String(n++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 82 }); console.log(`${s.t.toFixed(0)} s, round ${s.i + 1}: SEEN "${s.text}"`); }
  if (s.wants !== was) { was = s.wants; since = s.t; } if (s.wants && s.t - since > 60) { gaveUp.push(s.wants.replace(/^\^/, '')); console.log(`${s.t.toFixed(0)} s, round ${s.i + 1}: NOT SEEN in 60 s: "${s.wants}" (bead ${s.bead}, he ${s.mode}, Pokey ${s.x}, cat ${s.cat}, lit ${s.lit}, said now "${s.said}", in the bubble "${s.text}")`); }
  await steer(s.goes);
  if (s.jump && s.t - acted > 0.9) { acted = s.t; await steer(0); await send('touchStart', A.x, A.y); for (const u of [22, 52, 88]) { await wait(12); await send('touchMove', A.x, A.y - u); } await wait(70); await send('touchEnd'); await wait(110); await send('touchStart', A.x, A.y); await wait(60); await send('touchEnd'); }
  else if (s.tap && s.t - acted > 0.7) { acted = s.t; await steer(0); await send('touchStart', A.x, A.y); await wait(60); await send('touchEnd'); }
  await wait(30);
}
await steer(0); const lost = [...saidAll].filter((t) => !seen.includes(t)); console.log(`${how} ${side} ${set}: ${home ? 'home' : 'NOT HOME'}; seen in the bubble ${seen.length}; not seen, given up: ${gaveUp.join(' | ') || 'none'}; said by the frame and never whole in Dot's bubble (his own lines are painted, not hers): ${lost.join(' | ') || 'none'}`);
for (const [k, q] of Object.entries(stood)) console.log(`   whole for ${q.most.toFixed(1)} s${q.over > 0.03 ? `, over ${Math.round(q.over * 100)} % of his face at the worst` : ''}: ${k}`);
await b.close(); process.exit(gaveUp.length || !home || (side === 'tall' && !seen.some((q) => /one is tall/.test(q))) ? 1 : 0);
