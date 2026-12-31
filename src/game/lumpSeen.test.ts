/** WHAT COSTS A HEART IN 9-5 IS IN THE PICTURE, BEFORE AND AFTER: the lump, and the lava (the lead, 12-30; flipPiece.ts frame, mustSee, FlipWall.why, PlateRoad.took): on every wall and on the lump's road, both settings, upright and sideways, for every
 *  step it can leap from onto the one he stands on: it is whole in the picture and not under the hearts, all the way; so it is while it hangs over him; and when it has taken a heart, his last one too, it is still there to be seen */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { hand95 } from '../../tools/engine/hand95.ts';
import { hudGeo, hudMode, hudSafeRect } from '../components/hud/hudLayout.ts';
import { setDifficulty } from './difficulty.ts';
import { tower95 } from './direct/level95.ts';
import { GameEngine } from './engine.ts';
import { BOULDER, boulderNext, FLIP, flipNext, type BoulderRun } from './flipStep.ts';
import type { FlipPiece } from './pieces/flipPiece.ts';
import { DT, RealPlay } from './realPlay.ts';

type Box = { x0: number; y0: number; x1: number; y1: number };
interface Eng { player: { x: number; y: number; hp: number; maxHp: number; vx: number; vy: number; grounded: boolean; invincibleTimer: number }; pieces: Array<{ kind: string }>; pieceHost: never; camera: { x: number; y: number; viewportWidth: number }; viewCssW: number; viewCssH: number; introT: number; lives: number; applyZoom(): void; updateCamera(): void; loseLife(r: string): void; down: unknown; callbacks: { onVictory(): void } }
const PHONES = [[390, 844], [844, 390], [800, 360], [932, 430]] as const, SETS = ['normal', 'easy'] as const, NOTCH = 47, HUD_Y = 50;
const open = (s: 'normal' | 'easy', W: number, H: number) => {
  setDifficulty(s); const r = new RealPlay('9-5', 1), e = r.e as unknown as Eng, f = e.pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece, own = GameEngine.prototype as unknown as Pick<Eng, 'updateCamera' | 'loseLife'>;
  e.updateCamera = own.updateCamera.bind(e); Object.assign(e, { viewCssW: W, viewCssH: H, introT: 99 }); e.applyZoom();
  /** what is wrong with the lump standing at (x, y): not whole in the picture, or under something of the screen's */
  const hidden = (x: number, y: number): string[] => {
    const c = e.camera, z = W / c.viewportWidth, G = hudSafeRect(W, H), R = BOULDER.r, x0 = (x - R - c.x) * z, x1 = (x + R - c.x) * z, y0 = (y - 2 * R - c.y) * z, y1 = (y - c.y) * z, o: string[] = [], must: Box[] = []; (f as { mustSee?: (o: Box[]) => void }).mustSee?.(must);
    if (x0 < 0 || x1 > W || y0 < 0 || y1 > H) o.push('off the picture'); if (x0 < G.leftEnd + NOTCH && y0 < hudGeo(hudMode(W, H), H).band) o.push('under the hearts'); if (x1 > G.rightStart && y0 < HUD_Y) o.push('under the menu leaf');
    // (the progress card goes all but away over whom he must see: hud/seeThrough.ts)
    if (G.counter && x1 > G.counter.x && x0 < G.counter.x + G.counter.w && y0 < G.counter.h && !must.some((b) => b.x0 <= x - R && b.x1 >= x + R && b.y0 <= y - 2 * R && b.y1 >= y)) o.push('under the progress card');
    return o.length ? [`${o.join(', ')} [${[x0, y0, x1, y1].map(Math.round)}] at ${z.toFixed(2)}`] : [];
  };
  return { r, e, f, own, hidden, T: tower95(s) };
};
/** the whole level by a sure hand; `at` is called once on each wall, as he stands on it */
function climb(p: ReturnType<typeof open>, at: (k: number) => void): number {
  let won = false, seed = 5; p.e.callbacks.onVictory = () => { won = true; }; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), hand = hand95(p.e as never, p.f, p.T, 'sure', rnd), seen = new Set<number>(), { r, f } = p;
  for (let t = 0; t < 420 && !won; t += DT) {
    if (f.on && !(f as unknown as { lift: unknown }).lift && Number.isNaN(f.over) && f.wall.still && !seen.has(f.k)) { seen.add(f.k); if (f.wall.row.boulder !== undefined) at(f.k); }
    const m = hand.next(t); if (f.on) { r.frame({}); if (f.on && m.flick) f.wall.flick(...m.flick); } else r.frame(m.pad ?? {});
  }
  assert.ok(won, `not home, at wall ${f.k + 1}`); return seen.size;
}
/** the lump's way from a to b at u (0..1) */
const way = (a: { x: number; y: number }, b: { x: number; y: number }, u: number, over: number) => [a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - over * 4 * u * (1 - u)] as const, US = [0, 0.15, 0.3, 0.5, 0.7, 0.85, 1];

for (const s of SETS) for (const [W, H] of PHONES) test(`${s}, ${W} by ${H}: what can take a heart is in the picture before it does, on every wall and on the road; what hangs over him too`, { timeout: 240_000 }, () => {
  const p = open(s, W, H), bad: string[] = []; let walls = 0, looked = 0;
  const n = climb(p, (k) => {
    walls++; const w = p.f.wall, S = w.row.steps, near = boulderNext(w.row), keep = { at: w.at, x: w.x, y: w.y, it: w.it, mate: w.mate }, step = w.step; w.step = () => {};
    const stand = (to: number) => { Object.assign(w, { at: to, x: S[to].x, y: S[to].y }); for (let i = 0; i < 40; i++) p.r.frame({}); }, look = (what: string, x: number, y: number) => { looked++; bad.push(...p.hidden(x, y).map((q) => `wall ${k + 1}, ${what}: ${q}`)); };
    for (let to = 0; to < S.length; to++) {
      if (w.row.far?.includes(to)) continue;
      Object.assign(w, { it: null, mate: null }); stand(to); for (let i = 0; i < S.length; i++) if (near[i].includes(to)) for (const u of US) look(`from step ${i} onto ${to} (${u})`, ...way(S[i], S[to], u, BOULDER.over));
      if (to !== w.row.boulder && to !== w.row.boulder2) continue;
      w.it = { at: to, to, phase: 'drop', t: 0, hangs: true, x: S[to].x, y: S[to].y - BOULDER.hangs }; stand(to); look(`over step ${to}`, S[to].x, S[to].y - BOULDER.hangs);
    }
    Object.assign(w, keep); w.step = step;
  });
  assert.equal(n, 9, 'every wall'); assert.equal(walls, 6, 'every wall with a lump'); assert.ok(looked > 500, String(looked));
  // the lump's road, back from its turn
  const q = open(s, W, H), k = q.T.rows.findIndex((r) => r.road?.chase); q.f.restored(q.e.pieceHost, [k]); const R = q.f.roads[k]!, P = R.row.plates, by = R.row.chase!.by; R.step = () => false;
  by.forEach((to, i) => { for (const from of [by[i - 1], by[i + 1]]) { if (from === undefined) continue; R.it = { at: from, to: from, phase: 'sits', t: 0.2, x: P[from].x, y: P[from].y }; for (let n = 0; n < 60; n++) { Object.assign(q.e.player, { x: P[to].x, y: P[to].y, vx: 0, vy: 0, grounded: true }); q.r.frame({}); } for (const u of US) bad.push(...q.hidden(...way(P[from], P[to], u, 2 * BOULDER.over)).map((z) => `the road, ${from} to ${to} (${u}): ${z}`)); } });
  setDifficulty('normal'); assert.deepEqual(bad, []);
});

for (const s of SETS) for (const [W, H] of PHONES.slice(0, 2)) test(`${s}, ${W} by ${H}: the lump that takes a heart is there to be seen, on him, his last heart too; and then this wall begins anew`, { timeout: 240_000 }, () => {
  let last = 0, more = 0;
  climb(open(s, W, H), () => {}); // (the hand comes home: what follows is another play, stopped on each wall)
  for (const only of [3, 4, 5, 6, 7, 8]) for (const hp of [3, 1]) {
    const p = open(s, W, H), { r, e, f } = p; let done = false;
    try { climb(p, (k) => {
      if (k !== only) return;
      const w = f.wall, S = w.row.steps, near = boulderNext(w.row), to = S.findIndex((_, i) => i !== w.row.start && !w.row.far?.includes(i) && near.some((n) => n.includes(i))), from = near.findIndex((n) => n.includes(to));
      const it: BoulderRun = { at: from, to, phase: 'leap', t: BOULDER.leap - 0.1, x: S[from].x, y: S[from].y }; w.steps[to].red = false; Object.assign(w, { at: to, x: S[to].x, y: S[to].y, it, mate: null, lizard: null, tries: 5 }); f.log.length = 0;
      r.safe = false; e.loseLife = p.own.loseLife.bind(e); e.player.invincibleTimer = 0; e.player.hp = hp; const lives = e.lives;
      for (let i = 0; i < 12 && e.player.hp === hp; i++) r.frame({}); assert.equal(e.player.hp, hp - 1, `wall ${k + 1}: a heart`); assert.equal(!!e.down, hp === 1);
      const seen = () => { assert.ok(w.it && w.it.phase === 'sits' && w.it.at === to, `wall ${k + 1}, with ${hp - 1} left: who took it is gone`); assert.deepEqual(p.hidden(w.it.x, w.it.y), [], `wall ${k + 1}`); }; seen();
      if (hp === 1) { let n = 0; while (e.down && n < 90) { r.frame({}); if (e.down) { n++; seen(); assert.ok(Math.hypot(e.player.x - w.it!.x, e.player.y - w.it!.y) < FLIP.w, 'and he under it'); } } assert.ok(n > 15, `${n} frames of it`); assert.equal(e.lives, lives - 1); last++; }
      else { for (let i = 0; i < 24; i++) { r.frame({}); seen(); } for (let i = 0; i < 30; i++) r.frame({}); more++; }
      assert.ok(f.wall.still && f.wall.at === f.wall.row.start, 'and he stands at its foot again'); { const v = f.wall, S0 = v.place(v.row.start!), S1 = v.place(flipNext(v.row, v.row.start!).find((i) => i >= 0)!); v.flick(S1.x - S0.x, S1.y - S0.y); assert.ok(v.hop, 'and a flick goes'); } done = true; throw new Error('seen');
    }); } catch (x) { if ((x as Error).message !== 'seen') throw x; }
    assert.ok(done);
  }
  assert.deepEqual([last, more], [6, 6]);
  // on its road: he lies there, and it is on him, till he is back
  const p = open(s, W, H), { r, e, f } = p, k = p.T.rows.findIndex((q) => q.road?.chase); if (s === 'easy') { setDifficulty('normal'); return; } // (there it costs nothing)
  f.restored(e.pieceHost, [k]); const R = f.roads[k]!, P = R.row.plates, by = R.row.chase!.by, tile = () => (e as unknown as { currentStage: { platforms: Array<{ id: number; y: number }> } }).currentStage.platforms.find((q) => q.id === R.row.ids![by[1]])!;
  const stand = () => { Object.assign(e.player, { x: P[by[1]].x, y: tile().y, vx: 0, vy: 0 }); }; stand(); for (let i = 0; i < 20; i++) r.frame({}); assert.equal(R.on, by[1]);
  R.it = { at: by[0], to: by[1], phase: 'leap', t: 0, x: P[by[0]].x, y: P[by[0]].y }; r.safe = false; e.loseLife = p.own.loseLife.bind(e); e.player.invincibleTimer = 0; e.player.hp = 1;
  for (let i = 0; i < 20 && !e.down; i++) r.frame({}); assert.ok(e.down, 'the road: his last heart'); assert.ok(R.took && R.took.at === by[1]); assert.deepEqual(p.hidden(R.took.x, R.took.y), []);
  for (let i = 0; i < 60; i++) r.frame({}); assert.ok(!e.down && !R.took, 'and it is gone when he is back'); setDifficulty('normal');
});

for (const s of SETS) for (const [W, H] of PHONES.slice(0, 2)) test(`${s}, ${W} by ${H}: whom the lava has taken is seen in it, his last heart too, on every wall over it and on the roads; then he is thrown back, and this wall begins anew`, { timeout: 240_000 }, () => {
  /** he, lying: is he whole in the picture? */
  const inside = (e: Eng) => { const c = e.camera, z = W / c.viewportWidth, x = (e.player.x - c.x) * z, y = (e.player.y - c.y) * z; assert.ok(x > 30 && x < W - 30 && y > 60 && y < H, `he lies at ${x.toFixed(0)}, ${y.toFixed(0)}`); };
  const rows = tower95(s).rows; let seen = 0;
  for (let only = 0; only < 9; only++) for (const hp of [3, 1]) {
    if (!rows[only].lava) continue; const p = open(s, W, H), { r, e, f } = p; let done = false, won = false, seed = 5; e.callbacks.onVictory = () => { won = true; }; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), hand = hand95(e as never, f, p.T, 'sure', rnd);
    for (let t = 0; t < 420 && !won && !done; t += DT) {
      if (f.on && f.k === only && !(f as unknown as { lift: unknown }).lift && f.wall.still) {
        const w = f.wall; for (let i = 0; i < 40; i++) r.frame({}); w.it = w.mate = null; w.tries = 5; (f as unknown as { sunk: boolean }).sunk = true; f.log.length = 0; r.safe = false; e.loseLife = p.own.loseLife.bind(e); e.player.invincibleTimer = 0; e.player.hp = hp; w.fall = { v: 0, y: w.row.bed, to: null };
        for (let i = 0; i < 40 && e.player.hp === hp; i++) r.frame({}); assert.equal(e.player.hp, hp - 1, `wall ${only + 1}: a heart`); assert.equal(!!e.down, hp === 1);
        const there = () => { assert.ok(w.why?.burnt && Math.abs(e.player.y - w.row.bed) < 12, `wall ${only + 1}: he lies ${(w.row.bed - e.player.y).toFixed(0)} px over the lava that took him`); inside(e); }; there();
        if (hp === 1) { let n = 0; while (e.down && n < 90) { r.frame({}); if (e.down) { n++; there(); } } assert.ok(n > 15, `${n} frames of it`); }
        for (let i = 0; i < 24; i++) r.frame({}); assert.ok(w.still && w.at === w.row.start && !w.why, 'and he stands at its foot again'); const S = w.place(w.row.start!); assert.ok(Math.hypot(e.player.x - S.x, e.player.y - S.y) < 3); done = true; seen++; break;
      }
      const m = hand.next(t); if (f.on) { r.frame({}); if (f.on && m.flick) f.wall.flick(...m.flick); } else r.frame(m.pad ?? {});
    }
    assert.ok(done, `wall ${only + 1}`);
  }
  assert.ok(seen >= 12, `${seen} looks`);
  // the roads (Normal: on Easy they cost nothing)
  if (s === 'normal') rows.forEach((row, k) => {
    if (!row.road || row.road.free || k === 0 || !row.road.plates.length) return; const p = open(s, W, H), { r, e, f } = p; f.restored(e.pieceHost, [k]); const R = f.roads[k]!, q = R.row.plates[0];
    for (let i = 0; i < 30; i++) { Object.assign(e.player, { x: q.x, y: q.y, vx: 0, vy: 0 }); r.frame({}); } assert.ok(R.last); r.safe = false; e.loseLife = p.own.loseLife.bind(e); e.player.invincibleTimer = 0; e.player.hp = 1;
    Object.assign(e.player, { x: q.x + FLIP.w, y: R.row.lava - 40, vx: 0, vy: 300, grounded: false }); for (let i = 0; i < 40 && !e.down; i++) r.frame({}); assert.ok(e.down, `the road to wall ${k + 1}: his last heart`);
    for (let i = 0; i < 12; i++) { assert.ok(Math.abs(e.player.y - R.row.lava) < 40, `the road to wall ${k + 1}, ${i}: he lies ${(R.row.lava - e.player.y).toFixed(0)} px over the lava`); inside(e); r.frame({}); } seen++;
  });
  assert.ok(s === 'easy' || seen >= 14, `${seen} with the roads`); setDifficulty('normal');
});
