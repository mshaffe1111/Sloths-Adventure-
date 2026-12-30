/** THE BRANCH HAS KNEES (stickInsect.ts, pieces/stickInsectPiece.ts; ENG-W9FIRE), in the real engine: an ember that runs past him tickles it and it steps with him, standing or hanging; one that has him costs the step and no heart; it fetches who got off; at the end it is the way */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { sound } from './audio.ts';
import { chairToy, onChairToy } from './direct/chairsToy.ts';
import { LEVEL_93, level93Layout, S93 as T } from './direct/level93.ts';
import { FIRE } from './fireLine.ts';
import type { EmberBranchPiece } from './pieces/emberBranchPiece.ts';
import type { StickInsectPiece } from './pieces/stickInsectPiece.ts';
import { REACH_FIRE, RealReach } from './realReach.ts';
import { bestAt, dry, rainOver, rains, type Side, sideOf, STICK, stickFaults, type StickRow, wrongTap, inRow } from './stickInsect.ts';
import { handFor, WHO, won } from '../../tools/difficulty/fireHands.ts';
import { fireRun } from '../../tools/inspect/fireBots.ts';
import { FIRE_SKILL } from '../../tools/inspect/fireSkill.ts';

const SETS = ['normal', 'easy'] as const;
const on = (set: (typeof SETS)[number] = 'normal') => { const r = chairToy(LEVEL_93, level93Layout, set), P = (k: string) => (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === k); r.safe = false; return { r, K: P('stickInsect') as unknown as StickInsectPiece, B: P('emberBranch') as unknown as EmberBranchPiece }; };
/** he rides insect `i` to its `home`, on the right side each time and under its leaf when it rains (or, `wrong`, never moving); and what the step he goes with it is: where he is on it stays the same */
const ride = (o: ReturnType<typeof on>, i: number, wrong = false, most = 2600) => {
  const root = o.K.roots[i], s = o.K.runs[i]; let n = 0, wait = 0, slip = 0; const hung: boolean[] = [];
  while (s.phase !== 'home' && n++ < most) {
    const p = o.r.p, under = !!p.hanging, at = p.x - root.x0, q = o.K.fires.list.find((f) => f.phase === 'fly' && !f.past && f.x > p.x - 10 && f.x - p.x < 190), best = o.K.best(i), go = wrong || under || best === null ? 0 : best - p.x, up = best !== null && under && !(q && q.spec.side > 0), flip = !wrong && wait <= 0 && ((!!q && (q.spec.side < 0) === under) || up); wait = flip ? 14 : wait - 1;
    o.r.frame({ punch: flip, right: go > 20, left: go < -20 }); if (!flip && Math.abs(go) < 20 && (p.grounded || p.hanging) && Math.abs(p.vx) < 1) slip = Math.max(slip, Math.abs(o.r.p.x - root.x0 - at)); if (s.phase === 'steps') hung.push(!!p.hanging);
  }
  return { steps: s.k, slip, hung, n };
};
test('an ember that runs past him to its tail tickles it, and it takes a step with him on it or under it: he keeps his place on it to the pixel; both settings; its last step brings it to the far side, within a hop', () => {
  for (const set of SETS) for (const i of [0, 1]) {
    const o = on(set), r = o.K.roots[i], x0 = r.x0; o.r.stand(x0 + 150, T.y); const hp = o.r.p.hp, q = ride(o, i);
    assert.equal(q.steps, o.K.rows[i].steps.length, `${set} ${i}`); assert.ok(q.slip < 1.5, `${set} ${i}: he slid ${q.slip.toFixed(1)} px on it`); assert.ok(q.hung.includes(true) && q.hung.includes(false), 'standing and hanging'); assert.equal(o.r.p.hp, hp); assert.equal(o.K.fires.log.filter((e) => e.what === 'touch').length, 0);
    assert.ok(Math.abs(r.x0 - x0 - q.steps * STICK.stride) < 0.01); const far = i ? T.r3[0] : T.r2[0]; assert.ok(far - r.x1 >= 0 && far - r.x1 <= STICK.gap, `${far - r.x1} px to go`);
  }
});
test('the first that has him at a step goes out on him: no giggle, no step, no heart; it takes no step for him, on Easy or Normal: it waits, glows longer and asks again; on Normal one more in a row costs a heart, two on one ride and no more; Dot says once what helps; and then he does it', () => {
  for (const set of SETS) {
    const o = on(set); o.r.stand(o.K.roots[0].x0 + 150, T.y); const full = o.r.p.hp, s = o.K.runs[0], steps = o.K.rows[0].steps.length; let n = 0; while (!o.K.fires.log.some((q) => q.what === 'touch') && n++ < 200) o.r.frame({}); for (let i = 0; i < 8; i++) o.r.frame({}); assert.equal(s.k, 0); assert.equal(s.dx, 0); assert.equal(o.r.p.hp, full);
    let lost = 0; const at: number[] = []; for (let i = 0; i < 30 * 60; i++) { const p = o.r.p; o.r.frame({ left: p.x > o.K.roots[0].x0 + 200, right: p.x < o.K.roots[0].x0 + 110 }); if (o.r.p.hp < full) { lost += full - o.r.p.hp; at.push(o.K.fires.log.filter((q) => q.what === 'touch').length); o.r.p.hp = full; } }
    assert.equal(s.k, 0, `${set}: not one step by itself`); assert.ok(!o.r.died); assert.equal(lost, set === 'easy' ? 0 : STICK.most); if (set === 'normal') { assert.deepEqual(at, [2, 3], 'the second and the third, and never again'); assert.deepEqual(s.lost, [STICK.most, 0]); } assert.ok(o.K.fires.log.filter((q) => q.what === 'touch').length >= 8);
    const log = o.K.fires.log, glow = (q: number) => { const g = log.filter((e) => e.what === 'glow')[q], out = log.filter((e) => e.what === 'out')[q]; return out.t - g.t; }; assert.ok(glow(1) > glow(0) + STICK.wait - 0.1 && glow(3) > glow(0) + STICK.waits - 0.1, `${glow(0)} ${glow(1)} ${glow(3)}`); assert.equal(o.K.log.filter((q) => q.what === 'told').length, 1); assert.equal(o.K.heard.filter((q) => q === 'told').length, 1);
    const q = ride(o, 0); assert.equal(q.steps, steps, 'and then he does it'); assert.equal(o.r.p.hp, full);
  }
});
test('one that has him halfway round, and costs a heart, does not cost him his hold too: at every moment of a turn, up or down, near the end of a branch or of the insect, his thumb pushing on, he comes round to where his tap was taking him', () => {
  for (const where of ['branch', 'insect'] as const) for (const from of ['top', 'under'] as const) for (const push of [false, true]) for (let k = 0; k < 9; k++) {
    const o = on(), root = where === 'insect' ? o.K.roots[0] : o.B.roots[0], hit = o.r.e as unknown as { damagePlayer(n: number, x: number): void }; o.r.stand(root.x1 - 110, T.y); o.r.frame({}); if (from === 'under') { o.r.frame({ punch: true }); for (let i = 0; i < 16; i++) o.r.frame({}); assert.ok(o.r.p.hanging); }
    o.r.frame({ punch: true }); for (let i = 0; i < k; i++) o.r.frame({}); const turning = o.r.p.clawTurn !== undefined, hp = o.r.p.hp; if (!turning) continue; o.r.p.invincibleTimer = 0; hit.damagePlayer(1, o.r.p.x + 40); assert.equal(o.r.p.hp, hp - 1);
    let n = 0; while ((from === 'under' ? !o.r.p.grounded : o.r.p.clawTurn !== undefined) && n++ < 20) o.r.frame({ right: push }); assert.ok(from === 'under' ? o.r.p.grounded : !!o.r.p.hanging, `${where}, from ${from}, ${k} frames on: at ${Math.round(o.r.p.x)}, ${Math.round(o.r.p.y - T.y)}`); assert.ok(o.r.p.x < root.x1);
  }
});
test('A TAP THAT DOES HIM NO GOOD IS ANSWERED AT ONCE, never only silence: into the way of the one that comes, or with nothing coming, and it flinches, with a low note; out of the way, and it does not', () => {
  for (const set of SETS) for (const to of ['under', 'over'] as const) for (const kind of ['good', 'bad', 'nothing'] as const) {
    const o = on(set), s = o.K.runs[0], steps = o.K.rows[0].steps, k = steps.findIndex((q) => q === (kind === 'bad' ? (to === 'under' ? 'over' : 'under') : to)); /* (bad: he has turned out of its way, and taps again) */ Object.assign(s, { k, won: k, dx: k * STICK.stride }); o.r.stand(o.K.roots[0].x0 + 150 + k * STICK.stride, T.y); s.t = -9; o.r.frame({}); o.r.stand(o.K.roots[0].x0 + 150, T.y); for (let i = 0; i < 4; i++) o.r.frame({});
    if (to === 'over') { s.t = -9; o.r.frame({ punch: true }); for (let i = 0; i < 14; i++) o.r.frame({}); assert.ok(o.r.p.hanging); } o.K.log.length = 0; o.K.heard.length = 0; s.t = kind === 'nothing' ? -9 : 9; o.r.frame({}); if (kind !== 'nothing') assert.equal(o.K.fires.list.length, 1, `${set} ${to} ${kind}`);
    if (kind === 'bad') { const side = o.r.p.hanging; o.r.frame({ punch: true }); for (let i = 0; i < 12; i++) o.r.frame({}); assert.equal(!!o.r.p.hanging, !side); o.K.log.length = o.K.heard.length = 0; }
    o.r.frame({ punch: true }); o.r.frame({}); o.r.frame({}); const no = o.K.log.filter((q) => q.what === 'no').length; assert.equal(no, kind === 'good' ? 0 : 1, `${set}, ${to}, ${kind}: within a tenth of a second`); assert.equal(o.K.heard.filter((q) => q === 'no').length, no); for (let i = 0; i < 12; i++) o.r.frame({}); assert.equal(o.K.log.filter((q) => q.what === 'no').length, no, 'once a tap');
  }
  assert.ok(!wrongTap(1, null, true), 'up on it for its leaf, while it rains');
});
test('each ember is in sight a second or more before it can have him, wherever on it he stands; the one that follows on the same side comes at once, and he is out of its way already', () => {
  for (const set of SETS) for (const place of [40, 300]) {
    const o = on(set); o.r.stand(o.K.roots[0].x0 + place, T.y); let n = 0; while (!o.K.fires.log.some((q) => q.what === 'touch') && n++ < 300) o.r.frame({}); const log = o.K.fires.log, hit = log.find((q) => q.what === 'touch')!; assert.ok(hit.t - log.find((q) => q.what === 'glow')!.t >= FIRE.seen, `${set} at ${place}: ${(hit.t - log[0].t).toFixed(2)} s`);
  }
  // (the first ride asks one thing after the other; the second has two on one side)
  const o = on('normal'), S = o.K.rows[1].steps, k = S.findIndex((q, i) => i > 0 && q === S[i - 1] && !rains(q)); assert.ok(o.K.rows[0].steps.every((q, i, all) => !i || q !== all[i - 1]) && k > 0); o.r.stand(o.K.roots[1].x0 + 150, T.y); ride(o, 1); assert.equal(sideOf(S, k), sideOf(S, k - 1)); const n = S.filter((q) => q !== 'hat').reduce((m, q) => m + inRow(q), 0), g = o.K.fires.log.filter((q) => q.what === 'glow').map((q) => q.t), out = o.K.fires.log.filter((q) => q.what === 'out').length, at = S.slice(0, k).filter((q) => q !== 'hat').reduce((m, q) => m + inRow(q), 0); assert.equal(g.length, n); assert.equal(out, n - 1, 'the second of the two had no glow of its own'); assert.ok(g[at] - g[at - 1] < g[1] - g[0], `${g.map((q) => q.toFixed(1))}, the second of the two is ${at}`);
});
test('who gets off it too soon is fetched: it walks back for him, step by step; put back to his flag, it is at its own side again; played again, it begins there', () => {
  const o = on(), r = o.K.roots[0], x0 = r.x0; o.r.stand(x0 + 150, T.y); let n = 0; while (o.K.runs[0].k < 1 && n++ < 600) { const p = o.r.p, q = o.K.fires.list.find((f) => f.phase === 'fly' && !f.past && f.x - p.x < 190); o.r.frame({ punch: !!q && (q.spec.side < 0) === !!p.hanging && n % 3 === 0 }); } assert.equal(o.K.runs[0].k, 1); assert.ok(r.x0 > x0 + 100);
  o.r.stand(T.r1[1] - 60, T.y); for (let i = 0; i < 90; i++) o.r.frame({}); assert.equal(o.K.runs[0].k, 0); assert.ok(Math.abs(r.x0 - x0) < 0.01, `${r.x0 - x0}`);
  const q = on(), s = q.K.roots[1], y0 = s.x0; q.r.stand(y0 + 150, T.y); ride(q, 1, false, 260); assert.ok(s.x0 > y0 + 50); q.r.stand(T.r2[0] + 60, T.y); q.K.respawn({ player: q.r.p } as never); assert.equal(s.x0, y0);
  q.r.stand(y0 + 150, T.y); ride(q, 1, false, 260); const again = on(); assert.equal(again.K.roots[1].x0, y0); assert.equal(again.K.runs[1].k, 0);
});
test('SPARKS RAIN: each is seen a second or more before it can have him; under its leaf he is dry, and hanging from it; elsewhere on it he is hit, it costs the step and no heart', () => {
  for (const set of SETS) for (const where of ['leaf', 'tail', 'under'] as const) {
    const o = on(set), i = 1, s = o.K.runs[i], root = o.K.roots[i], k = o.K.rows[i].steps.indexOf('hat'); Object.assign(s, { k, won: k, dx: k * STICK.stride }); o.r.stand(o.K.roots[i].x0 + k * STICK.stride + 150, T.y); o.r.frame({}); o.r.stand(root.x0 + (where === 'leaf' ? root.x1 - root.x0 - 70 : 90), T.y); const hp = o.r.p.hp;
    let n = 0, seen = -1, wet = -1; const was = o.K.log.length; if (where === 'under') { o.r.frame({}); o.r.frame({ punch: true }); }
    while (s.k === k && wet < 0 && n++ < 400) { o.r.frame({}); const log = o.K.log.slice(was); seen = log.find((q) => q.what === 'rain')?.t ?? seen; wet = log.find((q) => q.what === 'wet')?.t ?? wet; }
    assert.ok(seen > 0, `${set} ${where}: it rains`); assert.equal(o.r.p.hp, hp);
    if (where === 'tail') { assert.ok(wet - seen >= 1, `${set}: seen ${(wet - seen).toFixed(2)} s`); assert.equal(s.k, k); n = 0; while (s.k === k && n++ < 500) o.r.frame({}); assert.equal(s.k, k, 'it takes no step for him'); assert.ok(o.K.log.filter((q) => q.what === 'wet').length >= 4); assert.equal(o.r.p.hp, hp - (set === 'easy' ? 0 : STICK.most)); assert.equal(o.K.log.filter((q) => q.what === 'told').length, 0, 'no tap helps in the rain'); } else { assert.equal(wet, -1, `${set} ${where}: wet`); assert.equal(s.k, k + 1); }
  }
});
test('NO RIDE PLAYS ITSELF: hands off, standing or hanging, not one of the three gets across, on Easy or Normal, and it costs two hearts at most; and each asks him to turn over four times or more', () => {
  const turns = (steps: readonly Side[]) => { let on = 1, n = 0; for (const q of steps) { const want = q === 'under' ? -1 : 1; if (want !== on) { n++; on = want; } } return n; }, o = on('easy'); for (const steps of [o.K.rows[0].steps, o.K.rows[1].steps, o.K.rows[1].next!.steps]) assert.ok(turns(steps) >= 4, `${steps}: ${turns(steps)}`);
  for (const set of SETS) for (const [i, part] of [[0, 0], [1, 0], [1, 1]] as const) for (const hangs of [false, true]) { const q = on(set), s = q.K.runs[i], full = q.r.p.hp; if (part) { q.r.stand(T.r4[0] + 90, T.y); q.K.respawn({ player: q.r.p } as never); } q.r.stand(q.K.roots[i].x0 + 150, T.y); q.r.frame({}); if (hangs) q.r.frame({ punch: true }); for (let k = 0; k < 30 * 45; k++) q.r.frame({}); assert.ok(!q.r.died && full - q.r.p.hp <= (set === 'easy' ? 0 : STICK.most), `${set}: ${full - q.r.p.hp} hearts`); assert.ok(s.phase !== 'home' && s.k <= 1, `${set}, ride ${i + part + 1}, ${hangs ? 'hanging' : 'standing'}: it went ${s.k} steps by itself`); }
});
test('IT IS AFRAID, AND FOR ITSELF: he comes upon it alone; a spark falls on its back, it jumps, one mark stays; its face is hidden till he is on it; it costs him nothing and asks him nothing; it is once, and it is seen before he is there', () => {
  for (const set of SETS) {
    const o = on(set), r = o.K.roots[0], t = (w: string) => o.K.log.find((q) => q.what === w)?.t ?? -1, hp = o.r.p.hp; o.r.stand(T.r1[0] - 160, T.y); let n = 0; while (o.r.p.x < T.r1[1] - 40 && n++ < 200) o.r.frame({ right: true }); assert.ok(t('spark') > 0 && t('singed') > t('spark'), `${set}: he runs, and it has happened before he is there`); assert.ok(o.r.t - t('singed') < 1.5); assert.equal(o.K.marks[0].length, 1); assert.equal(o.K.fires.log.length, 0);
    for (let i = 0; i < 60; i++) o.r.frame({}); const tucked = () => (o.K as unknown as { tucked(i: number): number }).tucked(0); assert.equal(tucked(), 1, 'it hides'); assert.equal(o.K.log.filter((q) => q.what === 'spark').length, 1); assert.equal(o.r.p.hp, hp);
    o.r.stand(r.x0 + 150, T.y); const on0 = o.r.t; n = 0; while (!o.K.fires.log.length && n++ < 90) o.r.frame({}); assert.ok(o.r.t - on0 >= STICK.alone.still - 0.1, `it holds still for him: ${(o.r.t - on0).toFixed(2)} s`); assert.equal(o.K.heard.filter((q) => q === 'jumps').length, 1);
  }
});
test('WHERE HE WAS NOT IT HAS IT: each fire he lets by leaves one mark on it, on that side, none on another; one that has him leaves none; the rain over it shakes itself and they are gone, and so they are when it is across', () => {
  for (const set of SETS) {
    const o = on(set); let most = 0; o.r.stand(o.K.roots[1].x0 + 150, T.y); const s = o.K.runs[1]; let n = 0, wait = 0, before = 0; while (s.phase !== 'home' && n++ < 2600) { const p = o.r.p, q = o.K.fires.list.find((f) => f.phase === 'fly' && !f.past && f.x > p.x - 10 && f.x - p.x < 190), best = o.K.best(1), under = !!p.hanging, go = under || best === null ? 0 : best - p.x, flip = wait <= 0 && ((!!q && (q.spec.side < 0) === under) || (best !== null && under && !(q && q.spec.side > 0))); wait = flip ? 14 : wait - 1; o.r.frame({ punch: flip, right: go > 20, left: go < -20 }); const M = o.K.marks[1]; most = Math.max(most, M.length); if (M.length > before && M.length > 1) { const a = M.at(-1)!; assert.ok(M.slice(0, -1).every((b) => b.side !== a.side || Math.abs(b.at - a.at) >= STICK.marks.apart - 0.01), 'none on another'); } before = M.length; }
    const count = (w: string) => o.K.log.filter((q) => q.what === w && q.row === 1).length, past = o.K.fires.log.filter((q) => q.what === 'past').length; assert.equal(s.phase, 'home'); assert.equal(count('marked'), past, `${set}`); assert.ok(most >= 2 && most <= STICK.marks.most, `${most}`); assert.equal(count('shakes'), o.K.rows[1].steps.filter((q) => rains(q) || inRow(q) > 1).length + 1, 'after each rain, after each row, and when it is across'); for (let i = 0; i < 30; i++) o.r.frame({}); assert.equal(o.K.marks[1].length, 0);
    const q = on(set); q.r.stand(q.K.roots[0].x0 + 150, T.y); n = 0; while (!q.K.fires.log.some((e) => e.what === 'touch') && n++ < 200) q.r.frame({}); assert.equal(q.K.log.filter((e) => e.what === 'marked').length, q.K.log.filter((e) => e.what === 'singed').length, 'that one had him');
  }
});
test('HE PICKS THE SIDE: on the third ride it holds its leaf now over its face and him, now over its tail end; dry there, wet where it was before; he sees it in time to run over', () => {
  const o = on(), w = o.K.rows[1].next!; assert.equal(w.steps.filter((q) => q === 'tail').length, 2); assert.equal(w.steps.filter(rains).length, 4); assert.ok(w.steps.length < o.K.rows[1].steps.length); { const t = o.K.rows[1].steps; assert.ok(t.indexOf('hat') >= 0 && t.indexOf('tail') > t.indexOf('hat'), 'over its face first; the way back is asked for from the second ride on (the lead, 12-28: the dull ride)'); }
  assert.ok(dry(bestAt(380, 'tail'), 380, 'tail') && !dry(bestAt(380, 'both'), 380, 'tail') && !dry(bestAt(380, 'tail'), 380, 'both')); assert.ok(bestAt(380, 'tail') > 60, 'on it');
  for (const set of SETS) for (const stays of [false, true]) { const q = on(set), s = q.K.runs[1], k = w.steps.indexOf('tail'); q.r.stand(T.r4[0] + 90, T.y); q.K.respawn({ player: q.r.p } as never); const root = q.K.roots[1]; Object.assign(s, { k, won: k, dx: s.base + k * STICK.stride, t: 0 }); q.r.frame({}); q.r.stand(root.x1 - 70, T.y); let n = 0; while (!q.K.raining(1) && n++ < 90) q.r.frame({}); assert.ok(q.K.raining(1), `${set}`); const hp = q.r.p.hp; n = 0; while (q.K.raining(1) && n++ < 160) { const go = stays ? 0 : q.K.best(1) === null ? 0 : q.K.best(1)! - q.r.p.x; q.r.frame({ left: go < -14, right: go > 14 }); } assert.equal(q.K.log.filter((e) => e.what === 'wet').length, stays ? 1 : 0, `${set}, ${stays ? 'he stays where it was' : 'he runs over as it opens'}`); assert.equal(q.r.p.hp, hp); }
});
test('its leaf covers what is dry, and no more: he stands wholly under what is drawn', () => { for (let x = 0; x < 400; x += 5) if (dry(x, 380)) assert.ok(x > 380 - STICK.hat.back && x < 380 + STICK.hat.front, `${x}`); const rain = rainOver(0, 380); for (let x = 0; x < 380; x++) assert.ok(rain.some((q) => Math.abs(q.x - x) < 25), `nothing falls on ${x}`); });
test('IT DARES: it stays with its eyes shut till he is past the first ember by himself, and nobody can stand on it; then it is never before him and never far behind; where he stands on ground again it goes over his head, higher than he is, and lies down as his way on', () => {
  for (const set of SETS) {
    const o = on(set), i = 1, s = o.K.runs[i], root = o.K.roots[i], n1 = o.K.rows[i].next!; o.r.safe = true; o.r.stand(root.x0 + 150, T.y); ride(o, i); assert.equal(s.phase, 'home'); if (o.r.p.hanging) { o.r.frame({ punch: true }); for (let k = 0; k < 14; k++) o.r.frame({}); } let n = 0; while (o.r.p.x < T.r3[0] + 120 && n++ < 200) o.r.frame({ right: true }); assert.equal(s.phase, 'afraid');
    const at = root.x1; for (let k = 0; k < 90; k++) o.r.frame({}); assert.equal(s.phase, 'afraid', 'it does not go first'); assert.equal(root.x1, at);
    const hand = handFor('child'); let far = 0, over = Infinity, crept = false; n = 0; while (!s.part && n++ < 1500) { const p = o.r.p; o.r.frame(hand(o.r.e as never)); if (s.phase === 'creeps') { crept = true; assert.ok(root.x1 < p.x - 40, `before him: ${root.x1 - p.x}`); if (s.t > 1.5) far = Math.max(far, p.x - root.x1); assert.ok(o.r.platforms.filter((q) => root.tops!.some((t) => t.id === q.id)).every((q) => q.broken)); } if (s.phase === 'over' && p.x > root.x0 && p.x < root.x1) over = Math.min(over, p.y - (root.y + root.thick)); }
    assert.ok(crept && s.part === 1, `${set}: ${s.phase}`); assert.ok(far < 330, `${set}: ${Math.round(far)} px behind`); assert.ok(over >= 84, `${set}: ${Math.round(over)} px over the ground: his head is 84`); assert.equal(root.x0, n1.x); assert.equal(root.y, T.y); assert.deepEqual(o.K.log.filter((q) => ['afraid', 'dares', 'over', 'down'].includes(q.what)).map((q) => q.what), ['afraid', 'dares', 'over', 'down']);
    o.r.stand(root.x0 + 150, T.y); const q = ride(o, i); assert.equal(q.steps, n1.steps.length); assert.ok(T.r5[0] - root.x1 >= 0 && T.r5[0] - root.x1 <= STICK.gap);
  }
});
test('set back, he has lost nothing he had with it: fallen from the branch it is afraid again where it was; fallen from its back, it takes the steps he has had by itself, no ember and no rain, in under a third of a second each', () => {
  const o = on(), i = 1, s = o.K.runs[i], root = o.K.roots[i]; o.r.stand(root.x0 + 150, T.y); ride(o, i, false, 700); const had = s.won; assert.ok(had >= 3, `${had}`); o.r.stand(T.r2[0] + 90, T.y); o.K.respawn({ player: o.r.p } as never); assert.equal(s.k, 0); assert.equal(root.x0, T.sB[0]);
  o.r.stand(root.x0 + 150, T.y); const sent = o.K.fires.log.length; let n = 0; while (s.k < had && n++ < 200) o.r.frame({}); assert.equal(s.k, had); assert.ok(n < had * 10 + 10, `${n} frames`); assert.ok(o.K.fires.log.length - sent <= 1, 'only the next one');
  const q = on(), b = q.K.runs[1], w = q.K.rows[1]; Object.assign(b, { phase: 'creeps', k: w.steps.length, won: w.steps.length, dx: 2200 }); q.r.stand(T.r3[0] + 100, T.y); q.K.respawn({ player: q.r.p } as never); assert.equal(b.phase, 'afraid'); assert.equal(q.K.roots[1].x1, T.sB[1] + w.steps.length * STICK.stride);
  q.r.stand(T.r4[0] + 90, T.y); q.K.respawn({ player: q.r.p } as never); assert.equal(b.phase, 'waits'); assert.equal(q.K.roots[1].x0, w.next!.x);
});
test('THE ANSWER: before the hiss there is no way to the door, and it is not there; the one with the leaf that took him over climbs into its leaves behind him, and after the hiss it lets itself down over the last fire: there are never two of it; nothing to do, nothing to lose', () => {
  const o = on(), [, was, r] = o.K.roots, [, B, C] = o.K.runs, w = o.K.rows[1]; assert.ok(o.K.rows[2].leaf && w.leaf && !o.K.rows[0].leaf); o.r.stand(T.r4[0] + 90, T.y); Object.assign(B, { phase: 'home', part: 0, k: w.steps.length }); o.K.respawn({ player: o.r.p } as never); o.r.stand(was.x0 + 150, T.y); ride(o, 1); assert.equal(B.phase, 'home');
  const seen = () => [B, C].filter((q) => q.lift < q.up - 40).length; let n = 0, two = 0; while (o.r.p.x < T.r5[0] + 60 && n++ < 200) o.r.frame({ right: true }); assert.equal(B.phase, 'home', 'it is still there as he steps off'); assert.equal(C.phase, 'up');
  o.r.stand(T.r5[0] + 180, T.y); for (let i = 0; i < 60; i++) { o.r.frame({}); two = Math.max(two, seen()); } assert.equal(B.phase, 'up'); for (const q of [was, r]) assert.ok(o.r.platforms.filter((k) => q.tops!.some((t) => t.id === k.id)).every((k) => k.broken)); assert.equal(seen(), 0);
  o.r.stand(T.flame, T.y); n = 0; while (!o.B.drip.done && n++ < 200) { o.r.frame({}); two = Math.max(two, seen()); } for (let i = 0; i < 45; i++) { o.r.frame({}); two = Math.max(two, seen()); } assert.equal(two, 1); assert.equal(r.y, T.y); assert.equal(C.phase, 'home');
  const sent = o.K.fires.log.length; n = 0; while (!won(o.r.e as never) && n++ < 400) o.r.frame({ right: true }); assert.ok(won(o.r.e as never), `at ${Math.round(o.r.p.x)}`); assert.equal(o.K.fires.log.length, sent);
});
test('it is heard: each giggle, each step, the end, counted at the speaker', () => {
  const said: string[] = [], s = sound as unknown as Record<string, (...a: unknown[]) => unknown>, names = ['playRoadStep', 'playPuzzle'], was = names.map((k) => s[k]); names.forEach((k, i) => { s[k] = (...a: unknown[]) => { const v = was[i].apply(sound, a); said.push(v === false ? 'no such sound' : k); return v; }; });
  const o = on(); try { o.r.stand(o.K.roots[0].x0 + 150, T.y); ride(o, 0); } finally { names.forEach((k, i) => { s[k] = was[i]; }); }
  assert.equal(said.filter((q) => q === 'playRoadStep').length, 5 + 1 + 2, 'five steps, the end, the spark that falls on it, and how it shakes itself'); assert.equal(said.filter((q) => q === 'playPuzzle').length, 5 + 1, 'five steps, and its jump'); assert.ok(!said.includes('no such sound'));
});
test('three thumbs to the door, on Normal the two that read, none loses more than three hearts; who taps blindly there runs out of hearts on it; the search player and the bots ride it; planted: one that never gets out of the way of an ember, or cannot flip, does not', () => {
  { const o = on('normal'), hand = handFor('never'); let n = 0; while (!o.r.died && n++ < 30 * 190) o.r.frame(hand(o.r.e as never)); assert.ok(o.r.died && o.r.p.x < T.r3[0], `blindly: at ${Math.round(o.r.p.x)}`); }
  for (const set of SETS) for (const who of WHO) { if (set === 'normal' && who === 'never') continue; const o = on(set), hand = handFor(who); let n = 0, lost = 0, hp = o.r.p.hp; while (!won(o.r.e as never) && n++ < 30 * 190) { o.r.frame(hand(o.r.e as never)); lost += Math.max(0, hp - o.r.p.hp); hp = o.r.p.hp; } assert.ok(won(o.r.e as never) && !o.r.died, `${set} ${who}: at ${Math.round(o.r.p.x)}`); assert.ok(lost <= 3, `${set} ${who}: ${lost}`); }
  const search = () => onChairToy(LEVEL_93, level93Layout, 'normal', () => new RealReach(LEVEL_93, 1).search()), r = search(); assert.ok(r.exitReached); assert.deepEqual(r.traps.map((a) => a.key), []);
  for (const [bot, set] of [['child', 'easy'], ['middle', 'normal']] as const) { const q = fireRun(bot, set, 1, LEVEL_93, level93Layout); assert.ok(q.pass, `${bot} ${set}: ${JSON.stringify(q.rescueWhat)}`); }
  REACH_FIRE.rides = false; try { assert.ok(!search().exitReached, 'planted: cannot ride'); FIRE_SKILL.reads = false; assert.ok(!fireRun('middle', 'normal', 1, LEVEL_93, level93Layout).pass, 'planted: reads no ember'); } finally { REACH_FIRE.rides = FIRE_SKILL.reads = true; }
});
test('a row that cannot be is refused, by name', () => {
  const root = { x0: 100, x1: 450, y: 700, tap: true as const, roll: true as const, catch: true as const, alive: true as const }, floors = [{ x0: 0, x1: 85, y: 700 }, { x0: 800, x1: 1200, y: 700 }], w = { branch: 0, steps: ['under', 'over', 'over'] as Array<'under' | 'over'> };
  const leaf = { ...w, leaf: true as const }, comes = { branch: 0, steps: [], leaf: true as const, comes: { on: 'x', was: 0 } }; assert.ok(!stickFaults([leaf, comes], [root], floors).join().includes('ridden')); assert.match(stickFaults([w, comes], [root], floors).join(), /ridden/);
  assert.deepEqual(stickFaults([w], [root], floors), []); assert.match(stickFaults([{ ...w, steps: ['under'] }], [root], floors).join(), /far side/); assert.match(stickFaults([w], [{ ...root, alive: undefined }], floors).join(), /alive/); assert.match(stickFaults([w], [root], [floors[1]]).join(), /its tail/);
});

test('IT IS A WAY ON to the check that asks where he can get to: every flag, the petal over its back and the door are in reach, both settings, painted; planted: it stays where it was laid, and all past it is out of reach', async () => {
  const { STICK_VIEW } = await import('./stickInsect.ts'), { validateStage } = await import('./levelCheck.ts'), { layDirect } = await import('./direct/lay.ts'), { LEVEL_93_REAL } = await import('./direct/level93.ts'), { generateAllLevels } = await import('./worldsData.ts');
  const config = generateAllLevels().find((q) => q.id === '9-2')!; for (const set of ['normal', 'easy'] as const) {
    const stage = layDirect({ ...config, id: '9-3' }, LEVEL_93_REAL.layouts[0][set], set); assert.deepEqual(validateStage(stage).errors, [], set);
    STICK_VIEW.rides = false; try { const e = validateStage(stage).errors.join('; '); assert.match(e, /exit platform \d+ is not reachable/); assert.match(e, /checkpoint at x=7542/); } finally { STICK_VIEW.rides = true; }
  }
});
test('HER HEAD STOPS HIM, as every branch did (READ-1: seven falls with the thumb held right): he stands at it while she walks, at her tail too, and at the edge of the rock till she lies there; he walks off only onto something; a flick there comes down on her again, and takes him off only where the next rock is within the hop; planted: no such stop, and he is in the fire', () => {
  for (const set of SETS) {
    const o = on(set), r = o.K.roots[0]; o.r.stand(r.x0 + 200, T.y); let low = 0, past = -99; for (let i = 0; i < 120; i++) { o.r.frame({ right: true }); o.r.p.hp = 5; low = Math.max(low, o.r.p.y - T.y); past = Math.max(past, o.r.p.x - r.x1); } assert.ok(low < 4 && past < 0 && past > -24, `${set}, head: ${Math.round(low)} under it, ${Math.round(past)}`);
    const e = on(set); e.r.stand(T.r4[0] + 100, T.y); for (let i = 0; i < 90; i++) e.r.frame({ right: true }); assert.ok(e.r.p.grounded && T.r4[1] - e.r.p.x < 24 && T.r4[1] - e.r.p.x > 0, `${set}, the rock's edge: ${Math.round(e.r.p.x - T.r4[1])}`);
  }
  for (const set of SETS) for (const back of [4, 14, 60, 160]) for (const held of [3, 12]) for (const twice of [false, true]) { const f = on(set), r = f.K.roots[0]; f.r.stand(r.x1 - back, T.y); f.r.frame({}); let low = 0; for (let i = 0; i < 70; i++) { f.r.frame({ right: true, press: i === 2 || (twice && i === 14), jump: (i >= 2 && i < 2 + held) || (twice && i >= 14 && i < 24) }); f.r.p.hp = 5; low = Math.max(low, f.r.p.y - T.y); } assert.ok(low < 4 && (f.r.p.grounded || f.r.p.x < r.x1), `${set}, a flick ${back} px before her head${twice ? ', and one more' : ''}: ${Math.round(low)} under it`); }
  { const f = on(), r = f.K.roots[0], s = f.K.runs[0]; s.dx = T.r2[0] - 24 - 60 - T.sA[1]; f.r.frame({}); f.r.stand(r.x1 - 30, T.y); f.r.frame({}); for (let i = 0; i < 40; i++) f.r.frame({ right: true, press: i === 2, jump: i >= 2 && i < 12 }); assert.ok(f.r.p.x > T.r2[0], `the next rock is within the hop: ${Math.round(f.r.p.x)}`); }
  const K = STICK as { brink: number }, was = K.brink; K.brink = -400; try { const p = on(), q = p.K.roots[0]; p.r.stand(q.x1 - 60, T.y); for (let i = 0; i < 40; i++) p.r.frame({ right: true }); assert.ok(p.r.p.y > T.y + 60, 'planted'); } finally { K.brink = was; }
});
test('A THUMB THAT NEVER LETS GO OF RIGHT, the other one tapping as a child does: at the door, both settings, never once in the fire; wet three times at one step, and she holds her leaf where he is', () => {
  for (const set of SETS) { const o = on(set), hand = handFor('stubborn'); let n = 0, lost = 0, hp = o.r.p.hp; while (!won(o.r.e as never) && n++ < 30 * 200) { o.r.frame(hand(o.r.e as never)); lost += Math.max(0, hp - o.r.p.hp); hp = o.r.p.hp; } const B = o.r.e.pieces.find((q: { kind: string }) => q.kind === 'emberBranch') as unknown as { log: Array<{ what: string }> }; assert.ok(won(o.r.e as never) && !o.r.died, `${set}: at ${Math.round(o.r.p.x)}`); assert.equal(B.log.filter((q) => q.what === 'sinks').length, 0); assert.ok(lost <= 4, `${set}: ${lost}`); }
});
