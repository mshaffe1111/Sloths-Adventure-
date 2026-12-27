/**
 * 8-1'S PAINTED TOY PLAYED THROUGH BY TOUCH, on the real page, in its own time, from the first bough to the door (ENG-W5T): npx vite --port 5301 --host 127.0.0.1, then
 *   node tools/inspect/sunTouch.mjs <out dir> <upright|sideways> [style: read] [react: 9] [seed: 1]          ALL=1: a picture of everything that happens on the way too
 * STAGE=8-1 plays the level itself in the game (default: the toy, 8-82), with all that is said in it, to its END CARD: every bubble is printed with its second, and has its picture (NEW=1: on a save that has had no lesson yet). FIND=1: he goes for the find
 * Two thumbs on the glass (touch events on the game's own touch surface): one steers, one flicks up to jump and holds. SunHand decides, from what is on the screen, nobody is ever put anywhere.
 * It takes a picture at each thing that happens at the end, and prints when each thing of the way was, the falls, the time, and how the night stood when the star came.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const STAGE = process.env.STAGE ?? '8-82', GAME = STAGE !== '8-82';
const [out, shape = 'upright', style = 'read', react = '9', seed = '1'] = process.argv.slice(2), [W, H] = shape === 'upright' ? [390, 844] : [844, 390];
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await c.route(/script\.google/, (r) => r.abort());
const p = await c.newPage(); let bad = 0; p.on('pageerror', (e) => { bad++; console.log('ERR', e.message.slice(0, 300)); });
await p.goto('http://127.0.0.1:5301/' + (process.env.NEW ? '?layout=0' : '?lessons=off&layout=0'), { timeout: 200000 }); await p.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 200000 });
const eng = () => (typeof window.__engine === 'function' ? window.__engine() : window.__engine); await p.evaluate(`window.__eng = ${eng}`);
for (let k = 0; k < 20; k++) { await p.evaluate((s) => window.__play(s, 1), STAGE); if (GAME && !k) { await p.waitForTimeout(1600); await p.screenshot({ path: `${out}/${shape}-00-title.png` }); } await p.waitForTimeout(3500); if (GAME && !k) await p.screenshot({ path: `${out}/${shape}-00-goal.png` }); if (await p.evaluate((s) => window.__eng()?.currentStage?.config?.id === s, STAGE)) break; }
await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1' && window.__eng().player.grounded, null, { timeout: 60000 });
await p.evaluate(async ([style, react, seed, W, H, FIND]) => {
  const m = await import('/tools/inspect/sunHand.ts'), e = window.__eng(), P = e.pieces.find((q) => q.kind === 'sun'), hand = new m.SunHand(P, react, style, seed), glass = document.querySelector('.touch-none.fixed.inset-0');
  const T = window.__T = { t: 0, n: 0, marks: [], done: false, glass: !!glass }, on = new Map();
  const fire = (type, id) => { const t = new Touch({ identifier: id, target: glass, clientX: on.get(id).x, clientY: on.get(id).y, radiusX: 8, radiusY: 8 }); if (type === 'touchend') on.delete(id); const all = [...on].map(([i, q]) => new Touch({ identifier: i, target: glass, clientX: q.x, clientY: q.y })); glass.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: all, targetTouches: all, changedTouches: [t] })); };
  const down = (id, x, y) => { on.set(id, { x, y }); fire('touchstart', id); }, move = (id, dx, dy) => { const q = on.get(id); q.x += dx; q.y += dy; fire('touchmove', id); };
  let dir = '', was = 0, slid = 0, find = FIND ? -1 : 999, said = '';
  // (the find: up the high way of its tree, still on the last leaf till it folds, and off it)
  const pad = () => { const X = P.sun.row.find, up = X && P.sun.leaves.filter((l) => l.row.of === X.tree && l.row.way === 'up').at(-1); if (!X || find > 70) return hand.pad(e.player); if (find < 0 && P.sun.tree === X.tree) hand.way = 'up';
    if (find < 0 && e.player.grounded && Math.abs(e.player.x - up.row.x) < 60 && Math.abs(e.player.y - up.row.y) < 6) find = 0; if (find === 0 && up.is === 'folds') find = 1; else if (find > 0) find++;
    return find < 0 ? hand.pad(e.player) : find === 0 ? {} : { press: find === 1 || find === 14, jump: find < 12 || (find > 13 && find < 28), right: e.player.x < X.x - 8, left: e.player.x > X.x + 8 }; };
  const thumb = (q) => {
    const want = q.left ? 'l' : q.right ? 'r' : q.up ? 'u' : '';
    if (e.player.climbing && !q.press && (want === '' || want === 'u') && (dir === 'u' || dir === 'rest')) { /* (on the vine the thumb stays on the glass: lifted after a short slide it is a flick, and he is off) */ if (want === 'u') { if (slid < 14) { slid++; move(1, 0, -6); } dir = 'u'; } else if (slid) { move(1, 0, 6 * slid); slid = 0; dir = 'rest'; } return; }
    if (want !== dir) { if (on.has(1)) fire('touchend', 1); if (want) { down(1, W * 0.28, H * 0.75); slid = 0; if (want !== 'u') for (let i = 0; i < 4; i++) move(1, want === 'l' ? -14 : 14, 0); } dir = want; } else if (want === 'u' && slid++ < 14) move(1, 0, -6); /* (up is a slide, not a flick: a thumb climbs) */
    if (q.press) { if (on.has(2)) fire('touchend', 2); down(2, W * 0.76, H * 0.75); /* (off a vine the flick leans over: a straight one always climbs) */ const lean = e.player.climbing ? (q.left ? -11 : 11) : 0; for (let i = 0; i < 4; i++) move(2, lean, -16); } else if (on.has(2) && !q.jump) fire('touchend', 2);
  };
  const up = e.update.bind(e); e.update = (dt) => {
    up(dt); if (T.done) return; T.t += dt; T.n++; thumb(pad()); { const b = document.querySelector('.dg-bub-body'), w = b && getComputedStyle(b.closest('.dg-root')).visibility !== 'hidden' ? b.textContent.trim() : ''; if (w !== said) { said = w; if (w) T.marks.push({ s: +T.t.toFixed(1), what: 'said', w, x: Math.round(e.player.x), y: Math.round(e.player.y), night: 0 }); } }
    for (; was < P.log.length; was++) { const q = P.log[was]; T.marks.push({ s: +T.t.toFixed(1), what: q.what, x: Math.round(e.player.x), y: Math.round(e.player.y), night: +(P.hourBy?.()?.k ?? 0).toFixed(2) }); }
    const O = P.sun.row.last?.out; if (P.sun.last && P.sun.last.at >= P.sun.last.n && (O ? e.exitTotemReached : P.sun.last.hop > 2.6)) { T.done = true; for (const id of [...on.keys()]) fire('touchend', id); }
  };
}, [style, Number(react), Number(seed), W, H, !!process.env.FIND]);
let seen = 0, shot = 0, late = 0; const END = new Set(['out', 'star', 'holds', 'away', 'light', 'drops', 'opens']), t0 = Date.now(), snap = async (n) => p.screenshot({ path: `${out}/${shape}-${String(++shot).padStart(2, '0')}-${n}.png` });
await snap('start');
for (;;) {
  const T = await p.evaluate(() => ({ n: window.__T.marks.length, marks: window.__T.marks, done: window.__T.done, t: window.__T.t, last: window.__eng().pieces.find((q) => q.kind === 'sun').sun.last?.stood ?? 0, glass: window.__T.glass }));
  if (!T.glass) { console.log('no glass'); bad++; break; }
  if (T.last > 0.2 && !late) { late = 1; await snap('in-the-last-sun'); }
  while (seen < T.n) { const q = T.marks[seen++]; if (q.what === 'said') await p.waitForTimeout(350); if (END.has(q.what) || q.what === 'said' || q.what === 'finds' || (process.env.ALL && q.what !== 'petal')) await snap(q.what); }
  if (T.done) { await snap('the-door'); if (GAME) { for (let k = 0; k < 60 && !(await p.$('.clr-stars')); k++) await p.waitForTimeout(500); await p.waitForTimeout(6000); await snap('end-card'); console.log('END CARD:', await p.evaluate(() => `${document.querySelector('.clr-stars')?.getAttribute('aria-label')} | ${(document.querySelector('.clr-stars')?.closest('[class*=clr-]')?.parentElement?.parentElement ?? document.body).innerText.replace(/\s+/g, ' ').slice(0, 500)}`)); } break; } if (process.env.TREES && T.marks.filter((q) => q.what === 'tree').length >= Number(process.env.TREES)) break; if (Date.now() - t0 > 420000) { console.log('OUT OF TIME'); bad++; await snap('late'); break; }
  await p.waitForTimeout(60);
}
const T = await p.evaluate(() => window.__T), n = (w) => T.marks.filter((q) => q.what === w).length; console.log(`${shape}: ${T.done ? 'to the door' : 'NOT there'} in ${T.t.toFixed(1)} s of play (${((Date.now() - t0) / 1000).toFixed(0)} s on the clock), falls ${n('falls')}, petals ${n('petal')}, trees ${n('tree')}`);
console.log(`  trees at ${T.marks.filter((q) => q.what === 'tree').map((q) => q.s).join(' ')}`);
for (const q of T.marks.filter((r) => END.has(r.what) || r.what === 'falls' || r.what === 'said' || r.what === 'finds')) console.log(`  ${q.s} s ${q.what}${q.w ? ` "${q.w}"` : ''} at ${q.x},${q.y}, night ${q.night}`);
await b.close(); process.exit(bad ? 1 : 0);
