/** HE'S A CAT (lightCat.ts, direct/catHarness.ts; ENG-W6HERD): 3-10 anew, gray, on the real engine */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAT_CAST, CAT_HALL, CAT_ROW, CAT_TOY, catLayout } from './direct/catHarness.ts';
import { guardianFaults, type GuardHim } from './guardian.ts';
import { GUARD_HANDS, guardianPlay, guardianToy } from './guardianPlay.ts';
import { CAT, CatHall, type CatRound } from './lightCat.ts';
import { collarLight, poseOf, wiggleOf } from './lightCatArt.ts';
import type { PieceHost } from './stagePiece.types.ts';

type T = ReturnType<typeof guardianToy>;
const toy = (s: 'normal' | 'easy' = 'normal', from = 0): T & { H: CatHall; run(n: number, pad?: Parameters<T['sim']['frame']>[0]): void } => { const q = guardianToy(CAT_TOY, catLayout, s), H = (q.q.g.rounds[0] as CatRound).H; if (from) { q.q.resume((q.sim.e as unknown as { pieceHost: PieceHost }).pieceHost, [from]); q.sim.frame({}); } return { ...q, H, run: (n, pad = {}) => { for (let i = 0; i < n * 30 - 1e-6; i++) { q.glass(!!(pad.left || pad.right)); q.sim.frame(pad); } } }; };
/** in play, the light in his hands, at x and looking that way */
const holds = (t: ReturnType<typeof toy>, x: number, d: 1 | -1) => { t.run(1.5); Object.assign(t.H.bead, { mode: 'held' }); t.H.held = 0; t.H.mode = 'sits'; Object.assign(t.sim.p, { x, vx: 0, facing: d }); t.H.thrown = Math.max(1, t.H.thrown); };
const throws = (t: ReturnType<typeof toy>) => { t.sim.frame({ punch: true }); t.run(0.3); };
const HIM: GuardHim = { x: 0, y: 900, vx: 0, vy: 0, grounded: true, facing: 1, thumb: true, pushes: 0 };

test('the row has no faults, and it ends as the last spot of the great mushroom wakes', () => { assert.deepEqual(guardianFaults(CAT_ROW), []); const r = guardianPlay(CAT_TOY, catLayout, 'normal', { ...GUARD_HANDS['knows it'], seed: 1 }), H = (r.q.g.rounds[0] as CatRound).H; assert.ok(r.won); assert.ok(H.lit.every(Boolean) && H.spots === 3); assert.equal(H.log.filter((l) => l === `cap ${H.last}`).length, 3); assert.ok(H.log.includes('pat')); assert.equal(H.log.filter((l) => l === 'takes it').length, 4); });
test('three people get home on both settings, Easy takes no heart; it takes an ordinary hand 75 to 130 s in the middle play, nobody less than 75 and nobody more than four and a half minutes', () => { /* (the lead, 12-30, 6:48 PM: a guardian stands outside Matt\'s two-minute rule, which is about stages one walks; for all six an ordinary hand is to take about 75 to 130 s. This test held 3-10 to two minutes for the quickest hand) */ const middle: number[] = []; for (const s of ['normal', 'easy'] as const) for (const w of ['knows it', 'ordinary', 'child'] as const) for (let seed = 1; seed <= 4; seed++) { const r = guardianPlay(CAT_TOY, catLayout, s, { ...GUARD_HANDS[w], seed }, { most: 300 }); assert.ok(r.won, `${s} ${w} ${seed}`); if (s === 'easy') assert.equal(r.hp, 5); assert.ok(r.t >= 75 && r.t < 270, `${s} ${w} ${seed} ${r.t}`); if (w === 'ordinary') middle.push(r.t); } middle.sort((a, b) => a - b); assert.ok(middle[4] >= 75 && middle[4] <= 130, `${middle}`); });
test('within ten seconds of play he has wiggled and pounced, nothing done but walking, and it cost nothing', () => { const t = toy(); let wig = 0, leap = 0; for (let i = 0; i < 30 * 10; i++) { t.glass(true); t.sim.frame({ right: true }); if (t.H.mode === 'wiggles' && !wig) wig = i / 30; if (t.H.mode === 'leaps' && !leap) leap = i / 30; } assert.ok(wig > 0 && wig < 4, `${wig}`); assert.ok(leap > wig && leap < 6.5, `${leap}`); const T2 = toy(); T2.run(0.9); while (T2.H.pounces < 1) T2.run(1 / 30, { right: true }); assert.equal(T2.q.g.count[0].misses, 0); assert.equal(T2.sim.p.hp, 5); });
test('thrown away from him: he pounces on nothing, looks under his paw, and it rolls home', () => { const t = toy(); holds(t, 300, 1); const have = t.q.g.have; throws(t); assert.equal(t.H.bead.mode, 'flies'); while (t.H.mode !== 'puzzled') t.run(1 / 30); assert.equal(t.H.bead.mode, 'under'); assert.equal(t.q.g.have, have + 1); assert.equal(t.sim.p.hp, 5); t.run(CAT.normal.under + CAT.throw.home + 0.2); assert.equal(t.H.bead.mode, 'held'); });
test('a child who runs after the light is under his paw: a heart, after the first', () => { const t = toy(); let n = 0; for (let k = 0; k < 3 && t.q.g.i === 0; k++) { holds(t, 300, 1); throws(t); for (let i = 0; i < 30 * 5 && t.H.mode !== 'puzzled'; i++) { const to = t.H.bead.x; t.glass(true); t.sim.frame(Math.abs(to - t.sim.p.x) < 45 ? {} : to > t.sim.p.x ? { right: true } : { left: true }); } n = t.q.g.count[0].misses; t.run(3); } assert.ok(n >= 2, `${n}`); assert.ok(t.sim.p.hp < 5); });
test('who keeps the light is what he looks at: on Normal he comes, on Easy he only sighs', () => { for (const s of ['normal', 'easy'] as const) { const t = toy(s); holds(t, 300, 1); t.run(CAT[s].holds + CAT[s].eyes + 2.2); assert.equal(t.q.g.count[0].misses, s === 'normal' ? 1 : 0); assert.equal(t.H.log.includes('sighs'), s === 'easy'); } });
test('round two: on the mushroom it wakes; beside it he lands on nothing, and after two the light finds it from further off', () => {
  const t = toy('normal', 1); holds(t, CAT_HALL.caps[1].x - CatHall.reach(92) - 18, 1); throws(t); while (t.H.mode !== 'puzzled') t.run(1 / 30); assert.deepEqual(t.H.lit, [false, true, false, false, false, false]); assert.equal(t.H.h, 92); assert.equal(t.q.g.have, 1);
  const far = CAT_HALL.caps[2].x - CatHall.reach(92) - 220, u = toy('normal', 1); u.H.lit[0] = u.H.lit[1] = true; u.H.took = 3; for (let k = 0; k < 3; k++) { holds(u, far, 1); throws(u); for (let i = 0; i < 200 && u.H.mode !== 'puzzled'; i++) u.run(1 / 30); assert.equal(u.H.lit[2], k === 2, `throw ${k + 1} ${u.H.tries}`); if (k < 2) u.run(3); }
});
test('nothing ahead and a dark mushroom behind: he turns round for it, and throws there', () => { const t = toy('normal', 1); t.H.lit[0] = true; holds(t, 210, -1); throws(t); assert.equal(t.sim.p.facing, 1); for (let i = 0; i < 200 && t.H.mode !== 'puzzled'; i++) t.run(1 / 30); assert.equal(t.H.lit[1], true); });
test('the tall one: from the ground the throw stays under it, out of a hop it is up there; and after two that failed, from the ground too', () => {
  const T = CAT_HALL.caps[3], at = T.x - CatHall.reach(T.high, 95) - 18, only = (t: ReturnType<typeof toy>) => { t.H.lit = [true, true, true, false, true, false]; t.H.took = 3; }; assert.ok(Number.isNaN(CatHall.reach(T.high)));
  const t = toy('normal', 1); only(t); const go = () => { holds(t, at, 1); throws(t); for (let i = 0; i < 240 && t.H.mode !== 'puzzled'; i++) t.run(1 / 30); }; go(); assert.equal(t.H.lit[3], false); t.run(3); go(); assert.equal(t.H.lit[3], false); t.run(3); go(); assert.equal(t.H.lit[3], true);
  const u = toy('normal', 1); only(u); holds(u, at, 1); u.glass(true); u.sim.frame({ press: true, jump: true, up: true }); for (let i = 0; i < 6; i++) u.sim.frame({ jump: true }); u.sim.frame({ punch: true, jump: true }); for (let i = 0; i < 240 && u.H.mode !== 'puzzled'; i++) u.run(1 / 30); assert.equal(u.H.lit[3], true, u.H.log.join(' '));
});
test('round three: what he sees leave he bats back; be calm, and he washes; spot by spot he is slyer', () => {
  const ready = (spots = 0) => { const t = toy('normal', 2); holds(t, 1290, 1); t.H.spots = spots; t.H.mode = 'sits'; t.H.t = 0; return t; }, washes = (t: ReturnType<typeof toy>) => { for (let i = 0; i < 150 && (t.H.mode as string) !== 'washes'; i++) t.run(1 / 30); assert.equal(t.H.mode, 'washes'); };
  const t = ready(); throws(t); t.run(1.2); assert.equal(t.H.bats, 1); assert.equal(t.H.spots, 0);
  for (const spots of [0, 1, 2]) { const u = ready(spots); washes(u); while (!u.H.gone) u.run(1 / 30); throws(u); u.run(4); assert.equal(u.H.bats, 0); assert.equal(u.H.spots, spots + 1); }
  // (with one eye open he sees it; and while he only blinks he sees it too)
  for (const spots of [1, 2]) { const u = ready(spots); washes(u); u.run(0.3); throws(u); u.run(1.5); assert.equal(u.H.bats, 1, `${spots}`); assert.equal(u.H.spots, spots); }
  // (who runs after an unseen throw wakes nobody; who moves, or taps and taps, with the light in his hands is looked at)
  const r = ready(); washes(r); while (!r.H.gone) r.run(1 / 30); throws(r); r.run(4, { right: true }); assert.equal(r.H.spots, 1);
  const m = ready(); for (let i = 0; i < 30 * 4; i++) { m.run(1 / 30, i % 20 < 10 ? { right: true } : { left: true }); assert.notEqual(m.H.mode, 'washes'); }
  // (one throw he has seen is one throw: after it he washes again. 12-29: he never did, and there was no way on)
  const s = ready(); throws(s); s.run(9); Object.assign(s.H.bead, { mode: 'held' }); for (let i = 0; i < 30 * 12 && (s.H.mode as string) !== 'washes'; i++) s.run(1 / 30); s.run(0.4); assert.equal(s.H.mode, 'washes');
});
test('he runs off with it: nothing can go wrong, he lets himself be caught, and who does not come gets it brought', () => {
  const t = toy('normal', 1); t.H.lit = [false, true, false, false, false, false]; holds(t, CAT_HALL.caps[2].x - CatHall.reach(92) - 18, 1); throws(t); for (let i = 0; i < 200 && t.H.bead.mode !== 'mouth'; i++) t.run(1 / 30); assert.equal(t.H.bead.mode, 'mouth');
  let s = 0; for (; s < 30 && t.H.bead.mode === 'mouth'; s += 1 / 30) { const d = t.H.x - t.sim.p.x; t.run(1 / 30, Math.abs(d) < 60 ? {} : d > 0 ? { right: true } : { left: true }); } assert.ok(t.H.log.includes('caught') && s > 3 && s < 22, `${s}`); assert.equal(t.q.g.count[1].misses, 0);
  const u = toy('normal', 1); u.H.lit = [false, true, false, false, false, false]; holds(u, CAT_HALL.caps[2].x - CatHall.reach(92) - 18, 1); throws(u); u.run(14); assert.ok(u.H.log.includes('brings it')); assert.equal(u.H.bead.mode, 'held');
});
test('he himself is soft: to stand in him costs nothing', () => { const t = toy(); holds(t, 500, 1); for (let i = 0; i < 60; i++) { t.sim.p.x = t.H.x; t.H.held = 0; t.run(1 / 30); } assert.equal(t.q.g.count[0].misses, 0); });
test('a lost life begins its round again, with what is lit before it', () => { const t = toy('normal', 1); t.H.lit[0] = true; const h = (t.sim.e as unknown as { pieceHost: PieceHost }).pieceHost; t.q.respawn(h); assert.ok(t.H.lit.every((v) => !v)); const u = toy('normal', 2); u.q.respawn(h); assert.deepEqual(u.H.lit, [true, true, true, true, true, false]); assert.equal(u.H.bead.mode, 'held'); });
test('the wiggle: small, then faster and wider, and still for a blink before he leaps; his hips high, his chest low', () => {
  const s = 1.2, at = (a: number, b: number) => { let m = 0, turns = 0, was = 0; for (let t = a; t < b; t += 0.005) { const w = wiggleOf(t, s); m = Math.max(m, Math.abs(w)); if (w * was < 0) turns++; if (w) was = w; } return { m, turns }; };
  assert.ok(at(0.6, 1.1).turns >= at(0.15, 0.6).turns && at(0.7, 1.1).m > at(0.15, 0.45).m); assert.equal(at(1.13, 1.2).m, 0);
  const H = new CatHall(CAT_HALL, CAT.normal, false); H.mode = 'wiggles'; H.t = 0.6; H.secs = s; const p = poseOf(H, 0); assert.ok(p.back > p.front + 35 && p.wide === 1); H.step(0, HIM, null);
});

/** plays by a pad made anew each step, till it is over or he is down */
const hand = (s: 'normal' | 'easy', most: number, pad: (H: CatHall, p: { x: number }, i: number, said: (n: string) => boolean) => Parameters<T['sim']['frame']>[0], from = 0) => { const t = toy(s, from); let i = 0; const said = (n: string) => t.q.log.some((l) => l.e.what === 'word' && l.e.word.when === 'help' && l.e.word.round === +n); for (; i < 30 * most && t.q.g.part !== 'over' && !t.sim.died; i++) { const k = pad(t.H, t.sim.p, i, said)!; t.glass(!!(k.left || k.right || k.jump)); t.sim.frame(k); } return { over: t.q.g.part === 'over', died: t.sim.died, t: i / 30, g: t.q.g, H: t.H }; };
const to = (x: number, p: { x: number }, near = 30) => (Math.abs(x - p.x) < near ? {} : x > p.x ? { right: true } : { left: true });
test('a child who always runs after the light is slower, never killed, and gets home on Normal (the lead, 12-29)', () => {
  for (const s of ['normal', 'easy'] as const) for (const beat of [30, 41]) { const r = hand(s, 300, (H, p, i, said) => (H.bead.mode !== 'held' ? to(H.bead.x, p) : H.round === 2 && said('2') ? (Math.abs(p.x - 1300) < 150 ? (H.gone && i % 8 === 0 ? { punch: true } : {}) : to(1300, p)) : i % beat === 0 ? { punch: true } : {})); assert.ok(r.over && !r.died, `${s} ${beat} ${r.t} ${JSON.stringify(r.g.count)}`); assert.ok(r.g.count.every((c) => c.hearts <= 1)); assert.ok(r.g.count[0].t < 60, `${r.g.count[0].t}`); }
});
test('the blind thumb never reaches the end on Normal: right held, a tap or a flick every 1.5 to 4 s; nor who only holds, only taps, or does nothing', () => {
  for (const kind of ['taps', 'flicks and taps', 'holds', 'nothing', 'taps on the spot']) for (let seed = 1; seed <= 3; seed++) { let s = seed * 7919, next = 45, k = 0; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, r = hand('normal', 270, () => { const base = kind === 'nothing' || kind === 'taps on the spot' ? {} : { right: true }; if (kind === 'holds' || kind === 'nothing' || --next > 0) return base; next = 45 + Math.floor(75 * rnd()); return kind === 'flicks and taps' && k++ % 2 ? { ...base, press: true, jump: true, up: true } : { ...base, punch: true }; }); assert.ok(!r.over, `${kind} ${seed}`); assert.ok(!r.died); }
});
test('NO DEAD ENDS: from every start, who only walks gets on within 15 s: under a dark mushroom with the light he is what the cat leaps at', () => {
  let worst = 0, at = '';
  for (const round of [0, 1, 2]) for (const x of [70, 260, 640, 980, 1290, 1720]) for (const bead of ['held', 'rests', 'home', 'mouth'] as const) for (const spots of round === 2 ? [0, 1, 2] : [0]) for (const lit of round === 1 ? [0, 1, 3] : [0]) {
    if (bead === 'mouth' && round !== 1) continue; const t = toy('normal', round); holds(t, x, 1); t.H.spots = spots; if (round === 1) for (let k = 0; k < lit; k++) t.H.lit[k] = true; t.H.under = 3; t.H.took = 3; t.H.x = Math.max(200, Math.min(1500, x + 300));
    if (bead === 'rests') Object.assign(t.H.bead, { mode: 'rests', x: Math.min(1700, x + 60), h: 10, t: 0, on: null }); if (bead === 'home') Object.assign(t.H.bead, { mode: 'home', from: x + 200, vy: 10, t: 0 }); if (bead === 'mouth') { t.H.bead.mode = 'mouth'; t.H.off = 1; (t.H as { mode: string }).mode = 'dares'; t.H.t = 0; }
    const was = `${t.q.g.i} ${t.q.g.have}`; let s = 0;
    for (; s < 30 && `${t.q.g.i} ${t.q.g.have}` === was && t.q.g.part === 'plays'; s += 1 / 30) { const p = t.sim.p, H = t.H; let go: ReturnType<typeof to> = {}; if (H.bead.mode === 'mouth') go = to(H.x, p, 60); else if (round === 0) go = H.mode === 'leaps' ? (p.x < 800 ? { right: true } : { left: true }) : { }; else { let k = -1; CAT_HALL.caps.forEach((c, i) => { if (H.wants(i) && (k < 0 || Math.abs(c.x - p.x) < Math.abs(CAT_HALL.caps[k].x - p.x))) k = i; }); if (k >= 0) go = to(CAT_HALL.caps[k].x, p, 25); } t.run(1 / 30, go); }
    if (s > worst) { worst = s; at = `round ${round + 1} x ${x} ${bead} spots ${spots} lit ${lit}`; }
  }
  assert.ok(worst <= 15, `${worst.toFixed(1)} s: ${at}`);
});
test('a danger is announced 0.9 s before it is there, on both settings, and in the picture with him, upright and sideways', () => {
  for (const s of ['normal', 'easy'] as const) { let from = 0, least = 9; const t = toy(s); holds(t, 300, 1); let was = ''; for (let i = 0; i < 30 * 60; i++) { if (i % 30 === 0 && t.H.bead.mode === 'held') t.sim.frame({ punch: true }); else t.run(1 / 30, t.H.bead.mode === 'held' ? {} : to(t.H.bead.x, t.sim.p)); if (t.H.mode === 'wiggles' && was !== 'wiggles') from = i; if (t.H.mode === 'puzzled' && was === 'leaps') least = Math.min(least, (i - from) / 30); was = t.H.mode; } assert.ok(least >= 0.9, `${s} ${least}`); }
  for (const v of [{ w: 440, h: 950 }, { w: 1300, h: 600 }]) for (const dx of [-420, -200, 0, 200, 420]) { const t = toy(); holds(t, 800, 1); t.H.bead.x = 820; Object.assign(t.H, { mode: 'wiggles', x: 800 + dx, to: 800, d: dx > 0 ? -1 : 1 }); const box = CAT_CAST.look!(t.q.g, t.sim.p, v)!; assert.ok(box.x0 <= 780 && box.x1 >= 820, 'Pokey'); const head = 800 + dx + t.H.d * 90; assert.ok(box.x0 <= head && box.x1 >= head, `his face, ${v.w} ${dx}`); }
});
test('a finger 0.10 s later still gets home on Normal, 0.17 s on Easy; and with every help there is, from the first step', () => {
  for (const [s, more] of [['normal', 0.1], ['easy', 0.17]] as const) for (const w of ['ordinary', 'child'] as const) { const h = GUARD_HANDS[w], r = guardianPlay(CAT_TOY, catLayout, s, { ...h, late: h.late + more, seed: 5 }, { most: 330 }); assert.ok(r.won, `${s} ${w}`); }
  for (const s of ['normal', 'easy'] as const) for (const w of ['knows it', 'ordinary', 'child'] as const) { let first = true; const r = guardianPlay(CAT_TOY, catLayout, s, { ...GUARD_HANDS[w], seed: 3 }, { most: 300, watch: (_sim, q) => { const H = (q.g.rounds[0] as CatRound).H; H.tries = H.tries.map((n) => Math.max(n, 4)); if (first) { H.under = 3; first = false; } } }); assert.ok(r.won, `helped ${s} ${w} ${r.t}`); }
});
test('the impatient one, who does something again after a second in which nothing has moved, gets home on Normal', () => {
  for (let seed = 1; seed <= 6; seed++) { let was = '', since = 0, down = 0; const r = hand('normal', 300, (H, p, i) => {
    const g = CAT_CAST.knows!({ i: H.round, part: 'plays', rounds: [{ H }], row: CAT_ROW } as never, { ...HIM, x: p.x, y: (p as { y?: number }).y ?? 900, vx: 0, facing: (p as { facing?: number }).facing ?? 1, grounded: (p as { grounded?: boolean }).grounded ?? true });
    const now = `${H.mode} ${H.bead.mode} ${H.sees} ${Math.round(p.x / 20)} ${Math.round(H.x / 20)}`; if (now !== was) { was = now; since = i; } if (down > 0) down--;
    if (g.goes) return g.goes > 0 ? { right: true } : { left: true }; if (g.jump) return { press: true, jump: true, up: true }; if ((g.punch || i - since > 30 + ((seed * 7) % 9)) && !down) { down = 10; since = i; return { punch: true }; } return {}; });
    assert.ok(r.over, `${seed} ${r.t.toFixed(0)} s, round ${r.g.i + 1}, spots ${r.H.spots}, ${JSON.stringify(r.g.count.map((c) => Math.round(c.t)))}`); }
});
test('EVERY CAP CATCHES THE LIGHT, dark or lit; the great one is not there before round three (DIRECT-62: one let it fall through)', () => {
  for (const lit of [false, true]) for (const k of [1, 2, 4]) { const t = toy('normal', 1); if (lit) t.H.lit = [true, true, true, false, true, false]; holds(t, CAT_HALL.caps[k].x - CatHall.reach(92) - 18, 1); throws(t); let on: number | null = null; for (let i = 0; i < 60; i++) { t.run(1 / 30); if (t.H.bead.mode === 'rests') { on = t.H.bead.on; break; } } assert.equal(on, k, `cap ${k} ${lit}`); }
  const t = toy('normal', 1); assert.equal(t.H.grown, 0); assert.ok(!t.H.open(t.H.last)); const u = toy('normal', 2); u.run(1); assert.ok(u.H.open(u.H.last));
});
test('THE LIGHT NEVER LIES AT HIS OWN FEET, however he throws: not under the tall one, not at the wall, not batted back; and no cat comes down on who stands still after his throw', () => {
  for (const round of [0, 1, 2]) for (let x = 70; x <= 1730; x += 60) for (const d of [1, -1] as const) for (const spots of round === 2 ? [0, 2] : [0]) { const t = toy('normal', round); t.H.pounces = round ? 0 : 1; holds(t, x, d); t.H.spots = spots; t.H.took = 3; const from = t.sim.p.hp; throws(t); let least = Infinity; for (let i = 0; i < 30 * 5 && t.H.mode !== 'puzzled'; i++) { t.run(1 / 30); const b = t.H.bead; if (b.mode === 'rests' && b.on === null) least = Math.min(least, Math.abs(b.x - t.sim.p.x)); } assert.ok(least > CAT.lands + 40, `round ${round + 1} x ${x} ${d} ${least}`); assert.equal(t.sim.p.hp, from); }
});
test('ROUND ONE, THREE RINGS (the lead, 12-30): two for nothing; then he posts himself before Pokey, and wherever it comes to rest it is his, till Pokey has gone past him; two in a row, and he lets one go; and never the same wait twice', () => {
  assert.equal(CAT_ROW.rounds[0].need ?? CAT_ROW.need, 3);
  for (const x of [170, 600, 900, 1300, 1640]) for (const cat of [-300, 300]) {
    // (he posts himself, on the side with room behind him, and sits there; and does not go for who only stands and holds the light)
    const t = toy(); holds(t, x, 1); t.H.pounces = 2; t.H.x = Math.max(130, Math.min(1670, x + cat)); t.H.mode = 'sits'; t.run(4); const H = t.H, side = H.side; assert.ok((H.x - t.sim.p.x) * side > 120 && Math.abs(H.x - t.sim.p.x) <= 310, `${x} ${cat}: ${H.x}`); assert.ok((side > 0 ? 1760 - H.x : H.x - 40) > 250, 'there is room behind him to throw it into');
    t.run(8); assert.equal(H.mode, 'sits', `${x} ${cat}`); assert.equal(H.past, false); assert.equal(t.sim.p.hp, 5); assert.equal(t.q.g.have, 0);
    // (either way: he has it, and is pleased with himself; twice)
    for (const d of [1, -1] as const) { t.sim.p.facing = d; throws(t); for (let i = 0; i < 30 * 6 && !H.smug; i++) t.run(1 / 30); assert.ok(H.smug, `${x} ${cat} ${d}`); t.run(CAT.waitsThere.secs + CAT.throw.home + 1.2); assert.equal(H.bead.mode, 'held'); assert.equal(t.q.g.have, 0); }
    assert.equal(H.mine, 2); throws(t); for (let i = 0; i < 30 * 8 && !t.q.g.have; i++) t.run(1 / 30); assert.equal(t.q.g.have, 1, 'the third he lets go: nobody is stuck');
    // (past him: nothing on the way hurts, and the next throw is the ring)
    const u = toy(); holds(u, x, 1); u.H.pounces = 2; u.H.x = t.H.R.x0 + 0 + Math.max(90, Math.min(1630, x + cat)); u.H.mode = 'sits'; u.run(2); const go = u.H.side > 0 ? { right: true } : { left: true }; for (let i = 0; i < 30 * 5 && !u.H.past; i++) { u.glass(true); u.sim.frame(go); } assert.ok(u.H.past, `${x} ${cat}`); assert.equal(u.sim.p.hp, 5); u.glass(false); u.run(0.2); throws(u); for (let i = 0; i < 30 * 8 && !u.q.g.have; i++) u.run(1 / 30); assert.equal(u.q.g.have, 1); assert.equal(u.H.mine, 0);
  }
  const far = new CatHall(CAT_HALL, CAT.normal, false).lies(600, 1); assert.ok(far > 950 && far < 1200, `${far}`);
  const waits = CAT.aloof.filter(Boolean); assert.equal(new Set(waits).size, waits.length); assert.ok(waits.every((v, i) => !i || v < waits[i - 1]));
});
test("the first throw that flies through under the tall one has her say so, whatever is left; and nobody says \"on a purple one\" to who has just done that (DIRECT-63, 12-30)", () => {
  const T = CAT_HALL.caps[3], t = toy('normal', 1); assert.equal(t.H.lit.some(Boolean), false); holds(t, T.x - 200, 1); throws(t); t.run(5); const said = (w: RegExp) => CAT_ROW.words.some((q) => w.test(q.text) && t.q.g.hasSaid(q.text)); assert.ok(said(/^That one is tall/)); assert.equal((t.q.g.round as CatRound).helpWaits, true); t.run(CAT.low); assert.equal((t.q.g.round as CatRound).helpWaits, false);
  t.H.lit = [true, true, true, false, true, false]; assert.equal((t.q.g.round as CatRound).helpWaits, true, 'only the tall one is left'); const u = toy('normal', 1); holds(u, CAT_HALL.caps[1].x - CatHall.reach(92) - 18, 1); throws(u); u.run(4); assert.equal(CAT_ROW.words.some((q) => /^That one is tall/.test(q.text) && u.q.g.hasSaid(q.text)), false, 'one that lands says nothing of it');
});
test('WHAT LOOKS LIKE A STEP IS A STEP: he lands on every mushroom he can hop on, from above only; none bears him before it is up; and from up there the light gets where it should, the tall one in the way or not (DIRECT-63, 12-30)', () => {
  for (const [k, c] of CAT_HALL.caps.entries()) for (const round of [0, 1, 2]) {
    const t = toy('normal', round), p = t.sim.p; t.run(0.1); if (round) { t.H.up = 1; t.H.grown = round === 2 ? 1 : 0; } t.H.x = c.x > 900 ? 300 : 1500; t.H.mode = 'puzzled'; t.H.t = -9; p.x = c.x; p.y = CAT_HALL.floor - c.high - 60; p.vy = 0; for (let i = 0; i < 30; i++) t.sim.frame({}); const up = t.H.open(k); assert.equal(Math.round(CAT_HALL.floor - p.y), up ? c.high : 0, `cap ${k} round ${round + 1}`);
    p.x = c.x; p.y = CAT_HALL.floor; p.vy = 0; t.run(0.1); assert.equal(Math.round(CAT_HALL.floor - p.y), 0, 'under it he stands on the ground');
  }
  const H = new CatHall(CAT_HALL, CAT.normal, false); H.up = 1; H.round = 1; assert.equal(H.behind(800, 92, 4), true); assert.equal(H.behind(800, 0, 4), false); assert.equal(H.behind(800, 92, 3), false); assert.equal(H.behind(125, 92, 1), false);
});
test('upright, the last mushroom awake: who stands still is not alone in the picture for more than two seconds (DIRECT-63 stood there for five)', () => {
  for (const [x, k] of [[620, 2], [300, 0], [1200, 4], [900, 3], [760, 1]] as const) { const v = { w: 523, h: 1130 }, t = toy('normal', 1), H = t.H; holds(t, x, 1); H.lit = [true, true, true, true, true, false]; H.lit[k] = false; (t.q.g as { have: number }).have = 4; H.took = 2; H.onto = k; H.from = { x: H.x, h: 0 }; H.to = CAT_HALL.caps[k].x; H.x = H.to; H.long = 0.1; H.mode = 'leaps'; H.t = 0; H.bead.mode = 'rests'; H.bead.on = k; H.bead.x = H.to; H.bead.h = CAT_HALL.caps[k].high + 8;
    let alone = 0, most = 0; for (let i = 0; i < 30 * 20 && t.q.g.i === 1; i++) { t.run(1 / 30); const b = CAT_CAST.look!(t.q.g, t.sim.p, v)!, mid = (b.x0 + b.x1) / 2, a = Math.max(40, mid - 262), z = a + 523, there = (q: number) => q > a + 10 && q < z - 10; alone = there(H.x + H.d * 70) || there(H.bead.x) ? 0 : alone + 1 / 30; most = Math.max(most, alone); } assert.equal(t.q.g.i, 2, `${x} ${k}: ${H.mode} ${H.bead.mode}`); assert.ok(most <= 2, `from ${x}, the last at ${H.to}: alone for ${most.toFixed(1)} s`); }
});
test('before him with the light, and nothing done: who has never thrown it is told how, who has, that he must get past him; and no help says "far away from you" while he holds that side', () => {
  for (const thrown of [0, 2]) { const t = toy(); t.run(4); holds(t, 600, 1); t.H.pounces = 2; t.H.x = 830; t.H.mode = 'sits'; t.H.thrown = thrown; t.H.held = 0; for (let i = 0; i < 30 * 12; i++) t.sim.frame({}); const said = (w: RegExp) => CAT_ROW.words.some((q) => w.test(q.text) && t.q.g.hasSaid(q.text)); assert.equal(said(/^Tap to throw/), !thrown); assert.equal(said(/^Go past him/), !!thrown); assert.equal((t.q.g.round as CatRound).helpWaits, !!thrown); }
});
test('no thumb on the glass, the light in his hands: on both settings he is told what to do with it, in round one and in round two', () => {
  for (const s of ['normal', 'easy'] as const) for (const round of [0, 1]) { const t = toy(s, round); if (!round) { t.run(4); holds(t, 300, 1); t.H.thrown = 0; } let i = 0; const helped = () => CAT_ROW.words.some((q) => q.when === 'help' && q.round === round && t.q.g.hasSaid(q.text)); for (; i < 30 * 40 && !helped(); i++) t.sim.frame({}); assert.ok(i < 30 * 24, `${s} round ${round + 1}: ${(i / 30).toFixed(1)} s`); }
});
test('round three opens on the two of them, and within 2 s he may throw', () => {
  for (const v of [{ w: 390, h: 844 }, { w: 844, h: 390 }]) for (const w of ['knows it', 'ordinary', 'child'] as const) for (let seed = 1; seed <= 3; seed++) { let at = -1, gone = -1, i = 0, seen = false; guardianPlay(CAT_TOY, catLayout, 'normal', { ...GUARD_HANDS[w], seed }, { most: 300, watch: (sim, q) => { i++; const H = (q.g.rounds[0] as CatRound).H; if (q.g.i !== 2 || H.spots) return; if (q.g.part === 'plays') { if (at < 0) at = i; if (i - at < 45) { const b = CAT_CAST.look!(q.g, sim.p, v)!; if (b.x0 <= H.x + 20 && b.x1 >= CAT_HALL.caps[5].x + 70) seen = true; } if (gone < 0 && H.bead.mode === 'held' && H.gone) gone = i; } } }); assert.ok(seen, `${w} ${seed} ${v.w}`); if (w === 'knows it') assert.ok((gone - at) / 30 <= 2, `${seed} ${(gone - at) / 30}`); }
});
test('nobody comes for the light in his mouth: he hops nearer by himself, twice, and does not reach him', () => { const t = toy('normal', 1); holds(t, 400, 1); Object.assign(t.H, { mode: 'dares', x: 800, t: 0, off: 2 }); t.H.bead.mode = 'mouth'; t.run(CAT.teases.each * 3); assert.ok(t.H.x < 800 - 1.6 * CAT.teases.hop && t.H.x > 400 + CAT.steals.near, `${t.H.x}`); });
test('a short push the other way turns him, and throws nothing; a tap that slipped, but turned nobody, throws (DIRECT-62, 12-29)', () => {
  const t = toy(); holds(t, 500, 1); const push = (pad: Parameters<T['sim']['frame']>[0], n: number) => { for (let i = 0; i < n; i++) { t.glass(true); t.sim.frame(pad); } t.glass(false); for (let i = 0; i < 8; i++) t.sim.frame({}); };
  const was = t.H.thrown; push({ left: true }, 2); assert.equal(t.sim.p.facing, -1); assert.equal(t.H.thrown, was); assert.equal(t.H.bead.mode, 'held'); push({}, 6); assert.equal(t.H.thrown, was + 1);
});
test('he tires of batting it back: who taps every second, eyes open or not, still wakes the last spot', () => { const t = toy('normal', 2); holds(t, 1290, 1); t.H.spots = 2; let since = 0; for (let i = 0; i < 30 * 60 && t.H.spots < 3; i++) { if (t.H.bead.mode === 'held' && ++since >= 30) { since = 0; t.sim.frame({ punch: true }); } else t.run(1 / 30); } assert.equal(t.H.spots, 3, `${t.H.bats} ${t.H.log.slice(-9).join(' ')}`); });
test('ROUND THREE DOES NOT WIN ITSELF: who stands still, under the great one or anywhere, light in hand, for 60 s gets no spot, and sees him wash wherever he stands (the lead after DIRECT-62, 12-29)', () => {
  for (const s of ['normal', 'easy'] as const) for (const x of [1600, 1570, 1640, 1290, 1700]) for (const thumb of [false, true]) { const t = toy(s, 2); holds(t, x, 1); let washed = -1; for (let i = 0; i < 30 * 58; i++) { t.glass(thumb); t.sim.frame({}); if (washed < 0 && t.H.mode === 'washes') washed = i / 30; } assert.equal(t.H.spots, 0, `${s} ${x} ${thumb} ${t.H.log.join(' ')}`); assert.equal(t.q.g.have, 0); assert.ok(washed >= 0 && washed < 2.5, `${s} ${x} washes after ${washed}`); assert.equal(t.sim.p.hp, 5); }
  // (who walks there for it, is what he leaps at, once; and then he has to come again)
  const w = toy('normal', 2); holds(w, 1420, 1); for (let i = 0; i < 30 * 30; i++) w.run(1 / 30, to(1600, w.sim.p, 20)); assert.equal(w.H.spots, 1, w.H.log.join(' '));
});
test('the whole of it, and nobody touches the glass from the fifth mushroom on: round three does not end', () => { const t = toy('normal', 1); t.H.lit = [true, true, false, true, true, false]; t.H.took = 2; holds(t, CAT_HALL.caps[2].x - CatHall.reach(92) - 18, 1); t.q.g.have = 4; throws(t); for (let i = 0; i < 30 * 75; i++) { t.glass(false); t.sim.frame({}); } assert.equal(t.q.g.i, 2); assert.equal(t.H.spots, 0, t.H.log.join(' ')); });
test('from the fifth mushroom to round three it is 8 s at the most, whether he goes for the light or stands (the lead, 12-29)', () => {
  for (const goes of [true, false]) for (const x of [250, 800, 1500]) { const t = toy('normal', 1); t.H.lit = [true, true, false, true, true, false]; t.H.took = 2; holds(t, CAT_HALL.caps[2].x - CatHall.reach(92) - 18, 1); throws(t); for (let i = 0; i < 300 && !t.H.lit[2]; i++) t.run(1 / 30); assert.ok(t.H.lit[2]); t.sim.p.x = x; let s = 0; for (; s < 40 && t.H.bead.mode !== 'held'; s += 1 / 30) t.run(1 / 30, goes && t.H.bead.mode === 'mouth' ? to(t.H.x, t.sim.p, 40) : {}); assert.ok(s <= 8, `${goes} ${x} ${s.toFixed(1)}`); }
});
test('a window glows only for a mushroom that will count', () => { const t = toy('normal', 1), R = t.q.g.rounds[1]; Object.assign(t.H, { mode: 'wiggles', onto: 1 }); t.H.bead.mode = 'rests'; assert.equal(R.glows, 1); t.H.lit[1] = true; assert.equal(R.glows, 0); });
test('HIS COLLAR STAYS ON: its light burns in the fight, goes out as he is himself again, and is back, faintly, in the last picture (the lead, 12-30)', () => {
  const at = (mode: 'sits' | 'flat', t: number) => collarLight({ mode, t }); assert.equal(at('sits', 3), 1); assert.equal(at('flat', CAT.pat), 1); assert.equal(at('flat', CAT.pat + 2), 0); const last = at('flat', CAT_ROW.end.lasts); assert.ok(last > 0.2 && last < 0.5, `${last}`);
});

// ── DIRECT-62's third play and the lead, 12-30 ──
const said = (t: ReturnType<typeof toy>, cue: string) => (t.q as unknown as { log: Array<{ e: { what: string; word?: { cue?: string; when?: string; text: string } } }> }).log.filter((l) => l.e.what === 'word' && (l.e.word!.cue === cue || l.e.word!.when === cue)).map((l) => l.e.word!.text);
test('HIS TABLE CATCHES IT from wherever he throws before it, from right under it too: it never flies past to the wall', () => {
  const R = CAT_HALL, g = R.caps[R.caps.length - 1].x;
  for (const x of [g - 420, g - 300, g - 200, g - 120, g - 60, g - 10, g + 40]) { const t = toy('normal', 2); holds(t, x, 1); Object.assign(t.H, { mode: 'washes', t: 0, x: R.guards }); while (!t.H.gone) t.run(1 / 30); t.sim.frame({ punch: true }); for (let i = 0; i < 90 && t.H.bead.on === null; i++) t.run(1 / 30); assert.equal(t.H.bead.on, R.caps.length - 1, `from ${x - g} px beside it: ${JSON.stringify(t.H.bead)} ${t.H.mode}`); }
});
test('Dot in round two says which: a purple one; and where there is none in the picture, on which side, in eight words at the most', () => {
  for (const w of CAT_ROW.words) if (w.who === 'Dot') assert.ok(w.text.split(' ').length <= 8, w.text);
  assert.match(CAT_ROW.words.find((w) => w.when === 'help' && w.round === 1)!.text, /purple/);
  for (const [lit, x, cue] of [[[true, true, true, false, false, false], 250, 'right'], [[false, false, true, true, true, false], 1300, 'left']] as const) {
    const t = toy('normal', 1); t.H.lit = [...lit]; for (let i = 0; i < 30 * 30 && !said(t, cue).length; i++) { Object.assign(t.sim.p, { x }); t.H.held = 0; t.run(1 / 30); } assert.equal(said(t, cue).length, 1, cue); assert.equal(said(t, cue === 'left' ? 'right' : 'left').length, 0);
  }
  // (one stands beside him: nothing of a side is said)
  const t = toy('normal', 1); for (let i = 0; i < 30 * 25; i++) { Object.assign(t.sim.p, { x: 470 }); t.H.held = 0; t.run(1 / 30); } assert.equal(said(t, 'left').length + said(t, 'right').length, 0);
});
test('who stands before his paws in round three and does nothing: after his second wash Dot says what may be done, well before half a minute', () => {
  const t = toy('normal', 2); t.run(1); Object.assign(t.sim.p, { x: CAT_HALL.guards - 110 }); let at = 0; for (let i = 0; i < 30 * 30 && !at; i++) { t.run(1 / 30); if (said(t, 'help').length) at = i / 30; } assert.ok(at > 4 && at < 20, `${at}`);
});
test('HE FALLS ASLEEP IN THE PICTURE, all of him and what he pats, upright and sideways, wherever it was thrown from', () => {
  for (const v of [{ w: 523, h: 1130 }, { w: 1100, h: 508 }]) for (const x of [700, 1100, 1300, 1500, 1700]) { const t = toy('normal', 2); holds(t, x, 1); t.H.lit = t.H.lit.map(() => true); Object.assign(t.H, { spots: 3, mode: 'flat', t: 4, x: 1460, d: -1, h: 0 }); const b = CAT_CAST.look!(t.q.g, t.sim.p, v)!; assert.ok(b.x0 <= 1460 - 230 && b.x1 >= 1460 + 150 && b.x1 - b.x0 <= Math.max(523, 900), `${v.w} ${x}: ${b.x0} to ${b.x1}`); if (v.w === 523) assert.ok(b.x1 - b.x0 <= 523); }
});
test('nobody stands before his face as he falls asleep: whoever threw from there has stepped aside before he lies', () => {
  for (const x of [1300, 1420, 1500, 1590, 1640]) { const t = toy('normal', 2); holds(t, x, 1); t.H.spots = 2; t.q.g.have = 2; Object.assign(t.H, { mode: 'leaps', onto: 5, to: 1600, from: { x: 1400, h: 0 }, long: 0.5, t: 0 }); Object.assign(t.H.bead, { mode: 'rests', x: 1600, h: 118, on: 5 });
    for (let i = 0; i < 30 * 12 && (t.H.mode as string) !== 'flat'; i++) t.run(1 / 30); assert.equal(t.H.mode, 'flat'); assert.equal(Math.round(t.H.x), t.H.lying); t.run(CAT.pat - 0.3); const him = t.sim.p.x; assert.ok(him < t.H.x - 270 || him > t.H.x + 95, `${x}: he stands ${Math.round(him - t.H.x)} px from him`); t.run(1); assert.ok(Math.abs(t.sim.p.x - him) < 6 && t.sim.p.facing === 1 || him > t.H.x); }
});
test('A PURPLE ONE, RIGHT BESIDE HIM: the first throw that flies over it is his own, the next goes up and down on it (a child stood there half a minute, 12-30)', () => {
  const R = CAT_HALL, c = R.caps[1].x; for (const x of [c - 100, c - 60, c - 5]) { const t = toy('normal', 1); t.H.lit[0] = true; holds(t, x, 1); throws(t); for (let i = 0; i < 60 && t.H.bead.mode === 'flies'; i++) t.run(1 / 30); assert.notEqual(t.H.bead.on, 1, `the first, ${x - c}`); t.run(6); holds(t, x, 1); t.H.tries[1] = Math.max(1, t.H.tries[1]); throws(t); for (let i = 0; i < 60 && t.H.bead.mode === 'flies'; i++) t.run(1 / 30); assert.equal(t.H.bead.on, 1, `the second, ${x - c}`); }
});
test('ROUND THREE NEVER BEGINS WITH HIM OUT OF THE PICTURE (DIRECT-62, 12-30: the last of round two was the far left one, and he washed where nobody saw it): the picture goes with him till he sits; Dot sends Pokey to him; he washes when Pokey is there', () => {
  for (const v of [{ w: 523, h: 1130 }, { w: 1100, h: 508 }]) {
    const t = toy('normal', 1), R = CAT_HALL, box = () => CAT_CAST.look!(t.q.g, t.sim.p, v)!; t.H.lit = [false, true, true, true, true, false]; t.H.took = 2; t.q.g.have = 4; holds(t, R.caps[0].x + CatHall.reach(92) + 18, -1); throws(t); for (let i = 0; i < 300 && !t.H.lit[0]; i++) t.run(1 / 30); assert.ok(t.H.lit[0], 'the far left one is the last');
    for (let i = 0; i < 30 * 20 && t.q.g.i < 2; i++) t.run(1 / 30, t.H.bead.mode === 'mouth' ? to(t.H.x, t.sim.p, 40) : {}); assert.equal(t.q.g.i, 2);
    // (he only stands there)
    Object.assign(t.sim.p, { x: 300, vx: 0 }); let seen = 0, off = 0, washed = false; for (let i = 0; i < 30 * 16; i++) { t.run(1 / 30); washed ||= t.H.mode === 'washes'; if (t.H.shown < CAT.far.shown) { const b = box(); seen++; if (t.H.x - 60 < b.x0 - 1 || t.H.x + 60 > b.x1 + 1) off++; } }
    assert.ok(seen > 30, `${seen}`); assert.equal(off, 0, 'while he walks and sits down he is the picture'); assert.equal(washed, false, 'nobody washes for nobody'); assert.ok(t.H.shown >= CAT.far.shown);
    assert.equal(said(t, 'go').length, 1); assert.equal(said(t, 'go2').length, 1); assert.equal(said(t, 'help').length, 0, 'never "stand still" from there'); { const b = box(); assert.ok(b.x0 <= t.sim.p.x && b.x1 >= t.sim.p.x, 'and then Pokey is'); }
    // (he goes: and there it is as ever)
    for (let i = 0; i < 30 * 12 && t.H.apart; i++) t.run(1 / 30, { right: true }); t.run(0.2, { right: true }); assert.equal(t.H.apart, false); for (let i = 0; i < 30 * 6 && (t.H.mode as string) !== 'washes'; i++) t.run(1 / 30); assert.equal(t.H.mode, 'washes');
  }
});
test("Dot's card is told his face, on whichever side of him it is, and the light; the light under his paw is nobody's to see (12-30: her card lay over his face, sideways)", () => {
  const t = toy(), H = t.H, G = t.q.g, wants = () => CAT_CAST.wants!(G); Object.assign(H, { mode: 'runs', x: 700, h: 0, d: 1 }); Object.assign(H.bead, { mode: 'rests', x: 300, h: 10 });
  const [face, light] = wants(); assert.ok(face.x0 >= 700 && face.x1 > 800); assert.ok(light.x0 < 300 && light.x1 > 300); H.d = -1; assert.ok(wants()[0].x1 <= 700); H.bead.mode = 'under'; assert.equal(wants().length, 1);
});
