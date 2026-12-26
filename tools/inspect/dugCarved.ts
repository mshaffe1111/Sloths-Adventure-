/**
 * WHAT A HAND DUG IS WALKED (ENG-W6LIGHTS on ENG-W7DIG's join): the three carvings dug on the engine by digHand.ts, each hand and each way of playing, the hall fallen by it; then by the phone's
 * own touch alone: to the way out, back to the sill where the carving hangs; every thin bay trodden on and gone, whichever way it drops him; to the sill again; put back, all whole; and out.
 *   npx tsx tools/inspect/dugCarved.ts [--seeds 1-4]
 */
import '../../src/game/headlessDom.ts';
import { DT, type RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { DUG_ROW } from '../../src/game/direct/dugHarness.ts';
import { DIG_TOY, digHallLayout } from '../../src/game/direct/digHarness.ts';
import type { DigGame } from '../../src/game/pictures/dig.ts';
import type { PicturePiece } from '../../src/game/pieces/picturePiece.ts';
import type { DugHallPiece } from '../../src/game/pieces/dugHallPiece.ts';
import { BAY, leftOf, nodeKey, rockAt, SILL, thinAt, topOf, type DugNode } from '../../src/game/dugHall.ts';
import { digHand, type Kind } from '../difficulty/digHand.ts';
import { playStep, roadTo, whereNow } from './dugPlay.ts';

const HAND = { left: { left: true }, right: { right: true }, up: { up: true }, down: { down: true } } as const, i0 = process.argv.indexOf('--seeds'), [a, b] = (i0 > 0 ? process.argv[i0 + 1] : '1-2').split('-').map(Number);
const whys = new Map<string, number>(), T = { halls: 0, red: 0, undone: 0, steps: 0, drops: 0, thin: 0, replans: 0, secs: 0, longest: 0 }, bays = new Map<string, number>(), stand = new Map<string, Map<number, number>>();
for (const [kind, way] of [['dig', 'short'], ['dig-second', 'short'], ['dig-deep', 'short'], ['dig-deep', 'neat'], ['dig-deep', 'greedy']] as Array<[string, Kind]>) for (const who of ['sure', 'ordinary', 'child'] as const) for (const set of ['normal', 'easy'] as const) for (let seed = a; seed <= (b ?? a); seed++) {
  const r: RealPlay = chairToy(DIG_TOY, (s) => digHallLayout(s, kind, seed), set), find = <X,>(k: string) => (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === k) as unknown as X, W = find<PicturePiece>('picture'), H = find<DugHallPiece>('dugHall'), h = H.hall, name = `${kind} ${way} ${who} ${set} ${seed}`;
  const say = (why: string) => { T.red++; if (T.red < 8) console.log(`${name}: ${why}\n${h.rows.join('\n')}`); };
  for (let i = 0; i < 300 && r.p.x < DUG_ROW.x0 + BAY.w / 2 - 30; i++) r.frame({ right: true });
  for (let i = 0; i < 150 && !W.run?.full; i++) r.frame({});
  const g = (W.run as unknown as { game: { game: DigGame } }).game.game, hand = digHand(g, who, seed, way);
  for (let i = 0; i < 240 * 30 && !g.done; i++) { const w = hand(DT); r.frame(w ? HAND[w] : {}); }
  if (!g.done) { T.undone++; continue; }
  for (let i = 0; i < 500 && (H.mode as string) !== 'open'; i++) r.frame({});
  T.halls++;
  if ((H.mode as string) !== 'open') { say(`the hall is ${H.mode}`); continue; }
  if (H.opened) say('its road had to be opened');
  const by = stand.get(`${kind} ${way}`) ?? stand.set(`${kind} ${way}`, new Map()).get(`${kind} ${way}`)!;
  for (let c = 0; c < 9; c++) if (h.rows[1][c] === '#' && !H.thin.has(c)) by.set(c, (by.get(c) ?? 0) + 1);
  for (const c of H.thin.keys()) if (c < 9) { const k = `${kind} ${way}`; bays.set(k, (bays.get(k) ?? 0) + 1); by.set(-c, (by.get(-c) ?? 0) + 1); }
  r.safe = true; r.useRealInput();
  let f = 0;
  const go = (goal: (q: DugNode) => boolean, where: string): boolean => {
    for (let n = 0; n < 14; n++) {
      for (let k = 0; k < 90 && !whereNow(h, r); k++) r.frame({});
      const at = whereNow(h, r), road = at && roadTo(h, at, goal);
      if (!road) { say(`no road to ${where} from ${at ? nodeKey(at) : 'the air'} (${Math.round(r.p.x)}, ${Math.round(r.p.y)})`); return false; }
      let why = '';
      for (const s of road) {
        T.steps++;
        if (!s.drop) { const q = playStep(h, r, s.to); f += q.frames; if (!q.ok) { why = `${q.why}`; break; } continue; }
        T.drops++; let ok = false;
        for (let k = 0; k < 200 && !ok; k++) { const q = whereNow(h, r); ok = !!q && nodeKey(q) === nodeKey(s.to); if (!ok) { f++; r.frame(q && q.s === 'C' ? { down: k % 6 < 3 } : q && q.s !== 'F' ? { press: k % 10 === 0, jump: true, ...(q.s === 'R' ? { left: true } : { right: true }) } : {}); } }
        if (!ok) { why = `let go for ${nodeKey(s.to)}, not there`; break; }
      }
      if (!why) return true;
      T.replans++; { const w = why.replace(/\d+,\d+,/g, '').replace(/\d+/g, ''); whys.set(w, (whys.get(w) ?? 0) + 1); } if (n === 13) say(`${why}, on the way to ${where}, fourteen times`);
    }
    return false;
  };
  const row = h.falls!.door.r, out = (q: DugNode) => q.c === 9 && q.r === row, sill = (q: DugNode) => q.c === SILL && q.r === 0;
  if (!go(out, 'the way out') || !go(sill, 'the carving')) continue;
  let bad = false;
  for (const [k0, q] of H.thin) {
    if (q.gone) continue;
    const { c, r: row } = thinAt(h, k0), y0 = topOf(h, row);
    Object.assign(r.p, { x: leftOf(h, c) + BAY.w / 2, y: y0 - 3, vx: 0, vy: 0, grounded: false, hanging: false, climbing: false }); (r.e as unknown as { dugHold: unknown }).dugHold = null;
    for (let k = 0; k < 110; k++) r.frame({});
    if (!q.gone) { say(`thin square ${c}, ${row} never went`); bad = true; break; }
    T.thin++;
    if (r.p.y < y0 + 20) { say(`thin square ${c}, ${row} went and he stands on the air (${Math.round(r.p.y)})`); bad = true; break; }
    if (!go(sill, `the carving, thin square ${c}, ${row} gone`)) { bad = true; break; }
  }
  if (bad || !go(out, 'the way out, the thin floor gone')) continue;
  const thin = [...H.thin.keys()]; H.respawn();
  if (thin.some((k) => { const q = thinAt(h, k); return !rockAt(h, q.c, q.r) || H.thin.get(k)!.gone; })) { say('put back, a thin bay is not whole'); continue; }
  for (let k = 0; k < 400 && !(r.e as unknown as { exitOn: boolean }).exitOn; k++) { const q = whereNow(h, r); r.frame(q && q.s === 'C' ? { down: k % 6 < 3 } : { right: true }); }
  if (!(r.e as unknown as { exitOn: boolean }).exitOn) say('not out by the door');
  T.secs += f / 30; T.longest = Math.max(T.longest, f / 30);
}
console.log(`dugCarved ${a}-${b ?? a}: ${T.halls} halls dug by a hand and walked, ${T.red} RED (${T.undone} digs not done in 240 s); ${T.steps} steps, ${T.drops} let go, ${T.thin} thin bays gone under him, ${T.replans} times he planned again; longest ${T.longest.toFixed(0)} s`);
for (const [k, n] of whys) console.log(`AGAIN ${n} times: ${k}`);
for (const [k, m] of stand) console.log(`FLOOR ${k}: stays ${[...'ABCDEFGHI'].map((L, c) => `${L} ${m.get(c) ?? 0}${c ? ` thin ${m.get(-c) ?? 0}` : ''}`).join(', ')}`);
process.exit(T.red ? 1 : 0);
