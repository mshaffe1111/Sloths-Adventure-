/** 5-10 IN GRAY (direct/teaHarness.ts; ENG-W89, 12-29): her three tables, held against the page of the day (COMMON.md, 12-29): every hand, the blind thumb, nothing done at all, no dead end, and the frame's new hook */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAIR, CUP, faceOf, faceY, glowOf, MUG, SPANS, POURS, Pours, SEATS, shelf, Sits, TEA, TEA_ROW, TEA_TOY, teaLayout } from './direct/teaHarness.ts';
import { readFileSync } from 'node:fs';
import { ASKS, CX, footOf, HOSTESS, LACE, leaves } from './teaCast.ts';
import { anyCakeEaten } from './w5Kit.ts';
import type { StageStats } from './badges.ts';
import { GUARDIANS, guardianFaults, type GuardDoes } from './guardian.ts';
import { GUARD_HANDS, guardianPlay, guardianToy, type GuardHand } from './guardianPlay.ts';

const BOTH = ['normal', 'easy'] as const, F = 900, broke = (r: ReturnType<typeof guardianPlay>) => r.q.g.rounds.filter((q) => q instanceof Pours).map((q) => (q as Pours).broke), play = (s: 'normal' | 'easy', h: GuardHand, o = {}) => guardianPlay(TEA_TOY, teaLayout, s, h, { most: 200, ...o });
/** a toy with his hands free: begun, his rule on */
function free(s: 'normal' | 'easy', from = 0) {
  const t = guardianToy(TEA_TOY, teaLayout, s), f = (p = {}, n = 1) => { for (let i = 0; i < n; i++) { t.glass(Object.keys(p).length > 0); t.sim.frame(p); } }, r = () => t.q.g.round as Pours; if (from) t.q.resume((t.sim.e as unknown as { pieceHost: Parameters<typeof t.q.resume>[0] }).pieceHost, [from]); for (let i = 0; i < 400 && t.q.g.part !== 'plays'; i++) f(); return { ...t, f, r, p: t.sim.p };
}
test('the row: nothing wrong with it; Dot says 8 words at the most, she 12', () => { assert.deepEqual(guardianFaults(TEA_ROW), []); for (const w of TEA_ROW.words) assert.ok(w.text.split(' ').length <= (w.who === 'Dot' ? 8 : 12), w.text); });
test('what she pours: seen a second and more before it slides; never two on their way on the two tables furthest apart, nor on one; and the quick one first, then the slow one, is time enough for both', () => {
  assert.ok(CUP.tips >= 1 && CUP.easyTips >= CUP.tips); const RUN = 285, long = TEA.right - TEA.left, over = 0.65; // (his run, px/s; one table up or down, s)
  for (const s of BOTH) { const tips = s === 'easy' ? CUP.easyTips : CUP.tips, teeters = s === 'easy' ? CUP.easyTeeters : CUP.teeters, falls = (v: number) => tips + (long - 14) / v + 0.2 + teeters, there = (v: number) => tips + (long - 14 - TEA.end) / v + 0.2;
    for (const round of POURS[s]) round.forEach((q, i) => { if (q.with === undefined) return; const a = round[i - 1], at = (z: typeof q) => (z === q ? q.with! : 0), first = falls(a.v) < q.with! + falls(q.v) ? a : q, then = first === a ? q : a;
      assert.equal(Math.abs(a.table - q.table), 1, `${s} ${i}`); assert.ok(a.with === undefined, 'two, never three');
      const left = at(then) + falls(then.v) - (Math.max(at(first) + there(first.v), 0) + over + (long - TEA.end - 40) / RUN); assert.ok(left >= (s === 'easy' ? 0.9 : 0.45), `${s}, pour ${i}: ${left.toFixed(2)} s to spare`); }); }
});
for (const s of BOTH) {
  test(`${s}: every hand gets to the end: sure and all but nothing broken; ordinary; a child; a finger later still; one that flicks again and again`, () => {
    const extra = s === 'easy' ? 0.17 : 0.1, H = GUARD_HANDS; let lost = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const sure = play(s, { ...H['knows it'], seed }); assert.ok(sure.won, `sure ${seed}`); lost += broke(sure)[0] + broke(sure)[1]; assert.equal(sure.hp, 5);
      for (const [n, h] of [['ordinary', H.ordinary], ['child', H.child], ['late phone', { ...H.ordinary, late: H.ordinary.late + extra }], ['impatient', { ...H.ordinary, twice: 0.9 }]] as const) { const r = play(s, { ...h, seed }); assert.ok(r.won && r.hp > 0, `${n} ${seed}: ${r.t.toFixed(0)} s, broken ${broke(r)}`); /* (110 and 80 for two rounds; the third and the end are 17 s more) */ assert.ok(r.t < (n === 'child' ? 127 : 97), `${n} ${seed}: ${r.t.toFixed(0)} s`); }
    } assert.ok(lost <= 1, `the sure hand broke ${lost} in six plays`);
  });
  test(`${s}: a thumb that knows nothing gets nowhere: right held, and a flick or a pull every 1.5 to 4 s; either way held; one that flicks on the spot. And who falls in the corner is not stuck`, () => {
    for (const way of [{ right: true }, { left: true }, {}] as const) for (let seed = 1; seed <= 4; seed++) { let z = seed * 7919; const rnd = () => (z = (z * 48271) % 2147483647) / 2147483647, q = free(s); let next = 1.5; for (let t = 0; t < 120; t += 1 / 30) { const act = t >= next; if (act) next = t + 1.5 + 2.5 * rnd(); q.f({ ...way, ...(act ? (rnd() < 0.7 ? { jump: true, press: true } : { down: true }) : {}) }); } assert.ok(q.q.g.i === 0 || (s === 'easy' && q.q.g.count[0].given) /* (Easy gives him a round after a minute) */, `${JSON.stringify(way)} ${seed}: he is in round two`); if (Object.keys(way).length && q.q.g.i === 0) assert.ok(q.r().caught < 3 || q.q.g.have < 3, `${JSON.stringify(way)}: ${q.q.g.have}`); }
  });
  test(`${s}: nothing done at all: she is happy, pours no more, says so once, and it costs nothing, ever; and a touch is enough and she pours again`, () => {
    const q = free(s); q.f({}, 30 * 40); assert.equal(q.p.hp, 5); assert.ok(q.q.g.hasSaid('Do stay, darling.')); assert.equal(q.r().cups.length, 0); const n = q.r().caught + q.r().broke; assert.ok(n <= 3, `${n} cups`);
    q.f({ left: true }, 3); let t = 0; for (; t < 4 && !q.r().cups.length; t += 1 / 30) q.f(); assert.ok(t < 1.5, `she pours again after ${t.toFixed(1)} s`);
  });
  test(`${s}: who waits at the end a cup is going to is not doing nothing: he has it without a touch, and the next one comes`, () => { const q = free(s); for (let i = 0; i < 30 * 12 && !q.r().caught; i++) q.f(); assert.equal(q.r().caught, 1); for (let i = 0; i < 60 && !q.r().cups.some((c) => c.phase === 'tips'); i++) q.f(); assert.ok(q.r().cups.some((c) => c.phase === 'tips')); });
  test(`${s}: no dead end: he who only walks and hops (never a pull down) has the next cup within 15 s, from every table, from both corners of the floor, wherever he stands`, () => {
    for (const from of [0, 1]) for (const y of [F, ...TEA.tops]) for (const x of [TEA.x0 + 20, TEA.left + 4, 292, TEA.right - 4, TEA.x1 - 20]) {
      if (y !== F && (x < TEA.left || x > TEA.right)) continue; const q = free(s, from); q.sim.stand(x, y); let t = 0, act = 0; const had = q.r().caught;
      for (; t < 15 && q.r().caught === had; t += 1 / 30) {
        // (to the cup's table: up by a hop, down by walking off the end; to its end)
        const k = q.r().open[0], p = q.p; act -= 1 / 30; if (!k) { q.f(); continue; } const top = TEA.tops[k.p.table], end = k.way > 0 ? TEA.right - 24 : TEA.left + 24, go = (d: number) => ({ jump: act > 0.3, ...(Math.abs(d) < 10 ? {} : d > 0 ? { right: true } : { left: true }) });
        if (p.y < top - 40) q.f(go((k.way > 0 ? 1 : -1) * 900)); else if (p.y > top + 40) { const in_ = p.x > TEA.left + 8 && p.x < TEA.right - 8; if (!in_) q.f(go(292 - p.x)); else if (p.grounded && act <= 0) { act = 0.6; q.f({ jump: true, press: true }); } else q.f({ jump: act > 0.3 }); } else q.f(go(end - p.x));
      } assert.ok(q.r().caught > had, `round ${from + 1}, from ${x}, ${F - y}: nothing in 15 s; he is at ${Math.round(q.p.x)}, ${Math.round(F - q.p.y)}`);
    }
  });
}
test('WHAT BREAKS COSTS A HEART, always, on Normal (the lead, 12-30: a child must be able to guess the rule); what costs nothing does not break: her leg has it over the floor, and one sees that. The first one lost in a round, one after two broken in a row, one right after another, and whatever falls while he only sits; on Easy none costs: she has the first one there too, and the others break', () => {
  /* (near an end: she pours on his side, so none of them comes by him; what touches him is his, from the floor too) */ for (const s of BOTH) for (const x of [130, 460]) { const q = free(s), seen: string[] = []; let had = 5; for (let i = 0; i < 30 * 75 && seen.length < 6; i++) { const r = q.r(), was = r.cups.map((c) => [c, c.phase] as const); q.f({ jump: i % 60 === 0 } as object); q.sim.stand(x, F); for (const [c, p] of was) if (p === 'falls' && c.phase !== 'falls') { q.f({}, 3); seen.push(`${c.phase} ${had - q.p.hp}`); if (q.p.hp < 3) q.p.hp = 5; had = q.p.hp; } }
    assert.deepEqual(seen, s === 'easy' ? ['saved 0', ...Array.from({ length: 5 }, () => 'broken 0')] : ['saved 0', 'broken 1', 'broken 1', 'saved 0', 'broken 1', 'broken 1'], `${s} at ${x}`); }
  // (three on their way to the floor, and he has let go of everything)
  const q = free('normal'); for (let i = 0; i < 30 * 60 && !q.r().cups.some((c) => c.phase === 'saved'); i++) { q.f({ jump: i % 60 === 0 } as object); q.sim.stand(292, F); } for (let i = 0; i < 30 * 30; i++) q.f(); assert.equal(q.p.hp, 5); assert.ok(q.r().sat > 1);
});
test('NO HIDDEN HELP (the lead\'s page, 12-30): after a broken one comes her great mug, alone, till he has one again; it is another thing and one sees it, always as slow and always as long on the edge; and no cup of the others ever changes its time', () => {
  for (const s of BOTH) { const q = free(s, 1), z = q.r(), T = s === 'easy' ? [CUP.easyTeeters, MUG.easyTeeters, MUG.easy] : [CUP.teeters, MUG.teeters, MUG.v]; let n = 0, mugs = 0; for (let i = 0; i < 30 * 60 && n < 5; i++) { q.f({ jump: i % 60 === 0 } as object); q.sim.stand(130, F); n = z.broke; for (const c of z.cups) { assert.equal(z.teeters(c.p), c.p.great ? T[1] : T[0]); if (c.p.great) { mugs++; assert.equal(c.p.v, T[2]); } else assert.ok(POURS[s][1].includes(c.p)); } if (n > 1 && z.open.length) assert.ok(z.open.length === 1 && z.open[0].p.great); } assert.ok(mugs > 30); }
});
test('THE HOOK (guardianPiece.ts asks the cast before each step): a pull down lets him through one table and only one, a held one too; without a pull every table holds him; and from the floor there is nothing to fall through', () => {
  assert.ok(GUARDIANS.hostess.steps); const q = free('normal'); for (const [i, y] of [...TEA.tops].reverse().entries()) { q.sim.stand(292, y); q.f({}, 20); assert.equal(q.p.y, y, 'it holds him'); q.f({ down: true }, 25); q.f({}, 12); assert.equal(q.p.y, i < 2 ? TEA.tops[1 - i] : F, `from table ${3 - i}`); }
  q.f({ down: true }, 5); q.f({}, 20); assert.equal(q.p.y, F);
});
test('one flick up is one table: from every table, and from the floor, anywhere under the next one; with 10 px and more to spare', () => { assert.ok(TEA.tops[0] - TEA.tops[1] <= 88 && TEA.tops[1] - TEA.tops[2] <= 88); const q = free('normal'), up = [F, ...TEA.tops]; for (let i = 0; i < 3; i++) for (const x of [TEA.left + 8, 200, 292, 400, TEA.right - 8]) { q.sim.stand(x, up[i]); q.f({}, 6); q.f({ jump: true, press: true }); q.f({ jump: true }, 8); q.f({}, 30); assert.equal(q.p.y, up[i + 1], `from ${i} at ${x}`); } });
test('what one does who knows it is a hand and nothing more: it asks for no jump in the air, and for no pull on the floor', () => { play('normal', GUARD_HANDS['knows it'], { watch: (sim: { p: { grounded: boolean; y: number } }, q: { g: Parameters<NonNullable<(typeof GUARDIANS)[string]['knows']>>[0] }) => { const p = sim.p as unknown as Parameters<NonNullable<(typeof GUARDIANS)[string]['knows']>>[1], d: GuardDoes = GUARDIANS.hostess.knows!(q.g, { ...p, thumb: true, pushes: 0 }); assert.ok(!(d.jump && !p.grounded)); assert.ok(!(d.pull && p.y >= F)); } }); });

// ── the soft chair ──
for (const s of BOTH) {
  test(`${s}, the soft chair: nothing done at all, and it comes, seen two seconds before; it has him, and costs no heart, ever; one touch, any touch, and he is out, and she pours again`, () => {
    for (const y of [F, ...TEA.tops]) for (const way of [{ left: true }, { right: true }, { jump: true, press: true }, { down: true }]) {
      const q = free(s); q.sim.stand(292, y); let seen = 0; for (let i = 0; i < 30 * 12 && !q.r().holds; i++) { q.f(); if (q.r().chair) seen += 1 / 30; }
      assert.ok(q.r().holds && seen > 1.7, `on ${F - y}: seen ${seen.toFixed(1)} s`); q.f({}, 30 * 9); assert.ok(q.r().holds); assert.ok(q.q.g.hasSaid('There.')); assert.equal(q.p.x, q.r().chair!.x); q.f(way, 3); q.f({}, 30); assert.ok(!q.r().holds, JSON.stringify(way)); assert.equal(q.p.hp, 5); assert.ok(q.q.g.hasSaid('So soon?')); let t = 0; for (; t < 4 && !q.r().open.length; t += 1 / 30) q.f({ left: true }); assert.ok(t < 2, `she pours again after ${t.toFixed(1)} s`);
    }
  });
  test(`${s}: the first soft chair is a kindness (the lead, 12-29): nobody warns him, and it lets him go by itself within 15 s; the second, and Dot calls`, () => {
    const q = free(s, 1); q.sim.stand(292, TEA.tops[1]); let t = 0; for (; t < 12 && !q.r().holds; t += 1 / 30) q.f(); assert.ok(q.r().holds); assert.ok(!q.q.g.hasSaid('Don\'t wait there! A chair!')); for (t = 0; t < 20 && q.r().holds; t += 1 / 30) q.f(); assert.ok(t > CHAIR.pours + 2 && t < 15, `${t.toFixed(1)} s`); assert.ok(!q.q.g.hasSaid('Too comfy! Hop out!'));
    for (t = 0; t < 15 && !q.r().holds; t += 1 / 30) q.f(); assert.ok(q.q.g.hasSaid('Don\'t wait there! A chair!')); q.f({}, 30 * 15); assert.ok(q.q.g.hasSaid('Too comfy! Hop out!')); q.f({}, 30 * 40); assert.equal(q.p.hp, 5);
  });
  test(`${s}, round two: who only waits at one end, his thumb down or not, has it coming, seen a second and more before; who goes in time is never caught; in round one, and in the middle of a table, none comes to a thumb`, () => {
    const waits = (from: number, x: number, goes = false) => { const q = free(s, from); let seen = 0, had = false; for (let i = 0; i < 30 * 30; i++) { if (goes && q.r().chair?.k === 'comes' && q.r().chair!.t > 0.7) return { seen, had: (q.f({ left: true }, 20), q.f({}, 20), q.r().holds) }; if (!q.r().holds) { q.sim.stand(x, TEA.tops[1]); q.r().still = 0; } q.sim.frame({}); q.glass(true); if (q.r().chair?.k === 'comes') seen += 1 / 30; if (q.r().holds) { had = true; break; } } return { seen, had }; };
    const two = waits(1, TEA.right - 24); assert.ok(two.had && two.seen >= 1.2, `${two.had}, seen ${two.seen.toFixed(2)} s`); assert.equal(waits(1, TEA.right - 24, true).had, false); assert.equal(waits(1, 292).had, false); assert.equal(waits(0, TEA.right - 24).had, false); const W = s === 'easy' ? CHAIR.easyWaits : CHAIR.waits; assert.ok(W[1] - W[0] >= 1.2);
  });
  test(`${s}: who plays is never caught by it: sure, ordinary, late, impatient; a child at most once`, () => {
    for (const [n, h, most] of [['sure', GUARD_HANDS['knows it'], 0], ['ordinary', GUARD_HANDS.ordinary, 0], ['late', { ...GUARD_HANDS.ordinary, late: 0.47 }, 0], ['impatient', { ...GUARD_HANDS.ordinary, twice: 0.9 }, 0], ['child', GUARD_HANDS.child, 1]] as const) for (const seed of [1, 2, 3]) { let had = 0, was = false; play(s, { ...h, seed }, { from: 1, one: true, watch: (_: unknown, q: { g: { round: unknown } }) => { const now = q.g.round instanceof Pours && q.g.round.holds && !q.g.round.chair!.asks; /* (the one that asks for a hop is another: ASKS, below) */ if (now && !was) had++; was = now; } }); assert.ok(had <= most, `${n} ${seed}: ${had}`); }
  });
}
// ── round three ──
const last = (s: 'normal' | 'easy') => { const q = free(s, 2); return { ...q, z: () => q.q.g.round as unknown as Sits }; };
test('round three: the tables are away, in the other two they stand; the wooden chair comes down on the side he is not, never on his head, the tall one on the other', () => {
  for (const from of [0, 1]) { const q = free('normal', from); assert.equal(q.sim.e.platforms.filter((f: { broken?: boolean }) => f.broken).length, 0); }
  const q = last('normal'); q.f({}, 2); assert.equal(q.sim.e.platforms.filter((f: { broken?: boolean }) => f.broken).length, 3); assert.equal(q.p.y, F);
  for (const x of [60, 200, 291, 293, 400, 530]) { const z = new Sits(false), h = { x, y: F, vx: 0, vy: 0, grounded: true, facing: 1, thumb: false, pushes: 0 as const }; z.rests(0.1, h); assert.ok(Math.abs(z.x - x) > SEATS.near, `${x}: ${z.x}`); assert.ok(z.x > TEA.x0 + 40 && z.x < TEA.x1 - 40); assert.equal(z.x + z.tall, TEA.x0 + TEA.x1); }
});
for (const s of BOTH) {
  test(`${s}, round three: from everywhere he who walks to it and stops sits within 15 s, and before that Dot has told him; whoever runs by does not sit; a thumb that holds one way and flicks never does`, () => {
    for (const x of [50, 140, 292, 440, 534]) { const q = last(s); q.sim.stand(x, F); let t = 0; for (; t < 15 && q.z().k !== 'sits'; t += 1 / 30) { const d = q.z().x - q.p.x; q.f(q.z().landed && Math.abs(d) > 40 ? (d > 0 ? { right: true } : { left: true }) : {}); } assert.ok(t < 11, `from ${x}: ${t.toFixed(1)} s`); q.f({}, 60); assert.ok(q.q.g.hasSaid('Pokey. Sit.')); }
    for (const way of [{ right: true }, { left: true }]) for (let seed = 1; seed <= 4; seed++) { let z = seed * 7919; const rnd = () => (z = (z * 48271) % 2147483647) / 2147483647, q = last(s); let next = 1.5; for (let t = 0; t < (s === 'easy' ? 40 : 120); t += 1 / 30) { const act = t >= next; if (act) next = t + 1.5 + 2.5 * rnd(); q.f({ ...way, ...(act ? { jump: true, press: true } : {}) }); } assert.equal(q.z().k, 'stands', JSON.stringify(way)); }
  });
  test(`${s}, round three, nothing done: she and Dot say their words in their order, the chair comes nearer, Dot goes first, and at 40 s he sits by himself, slowly; not a heart; and it is over`, () => {
    const q = last(s), words: string[] = []; let t = 0, x = NaN; const w = () => { const v = q.q.g.word?.word.text; if (v && words.at(-1) !== v) words.push(v); };
    for (; t < 80 && q.q.g.part === 'plays'; t += 1 / 30) { q.f(); w(); if (Number.isNaN(x) && q.z().landed) x = q.z().x; } const self = q.z().lands + SEATS.self; assert.ok(q.z().lands < 8 && t > self - 1 && t < self + 6, `${t.toFixed(1)} s`); assert.ok(Math.abs(q.z().x - 292) < Math.abs(x - 292), 'nearer'); assert.ok(q.z().dot > 10); for (; t < 100 && q.q.g.part !== 'over'; t += 1 / 30) { q.f(); w(); }
    assert.equal(q.q.g.part, 'over'); assert.equal(q.p.hp, 5); assert.deepEqual(words.filter((v) => v !== 'That one is only wood.'), ['That was the last cup. You\'ll be going, then.', 'Not that one, darling. That one is taken.', 'Pokey. Sit.', '...If you like, darling.', 'I\'ll go first.', '...Oh.', 'It\'s only a chair, darling.', 'Nine years, and it still pours.']);
  });
}
test('the tall one is not his: she says so, once he has walked to it and stopped, and nothing else comes of it; on Easy whose thumb never rests sits by himself in the end', () => {
  const q = last('normal'); q.f({}, 30 * 4); for (let i = 0; i < 90; i++) { const d = q.z().tall - q.p.x; q.f(Math.abs(d) > 30 ? (d > 0 ? { right: true } : { left: true }) : {}); } q.f({}, 90); assert.ok(q.q.g.hasSaid('Not that one, darling. That one is taken.')); assert.equal(q.z().k, 'stands'); assert.equal(q.p.hp, 5);
  const e = last('easy'); let t = 0; for (; t < 70 && e.q.g.part === 'plays'; t += 1 / 30) e.f({ right: true }); assert.ok(t < 62, `${t.toFixed(0)} s`);
});
test('THE LAST CUP IS NO TREAT: played to its end, the medal "Not One Crumb" (stats.tookTreat, w5Tempt.ts) has nothing against him', () => {
  const r = play('normal', GUARD_HANDS['knows it']); assert.ok(r.won); assert.ok(r.words.includes('Nine years, and it still pours.')); const st = (r.sim.e as unknown as { buildStats(win: boolean, stars: number): StageStats }).buildStats(true, 3); assert.notEqual(st.tookTreat, true); assert.equal(anyCakeEaten(), false, 'nor is a cup kept from it');
});
test('the shelves: every cup in the picture, none on another; upright over her, sideways beside her tables, clear of her head and of her words (the lead, 12-30)', () => {
  for (const wide of [true, false]) for (const need of [4, 5, 7]) { const all = Array.from({ length: need }, (_, n) => shelf(n, need, wide)); all.forEach((q, i) => { assert.ok(wide ? Math.abs(q.x - CX) > SPANS.side + SPANS.past + 10 && Math.abs(q.x - CX) < 390 : q.x > TEA.x0 + 12 && q.x < TEA.x1 - 12 && q.y < TEA.tops[2] - 60, `${wide} ${need} ${i}`); all.slice(i + 1).forEach((p) => assert.ok(Math.abs(p.x - q.x) >= TEA.cup.w * q.k || Math.abs(p.y - q.y) > 40)); }); }
});
test('the first cup slips away before the round begins, it breaks, she says "Oh.", and it is nobody\'s fault: no miss, no heart, none broken; and only then Dot: catch it, and that one comes to him', () => {
  for (const s of BOTH) { for (const h of [GUARD_HANDS['knows it'], GUARD_HANDS.child, { late: 9 }]) { const r = play(s, h, { most: 9 }); assert.deepEqual(r.words.slice(0, 2), ['Oh.', 'Catch it! That\'s her best china!'], `${s}, ${h.late} s late: ${r.words.join(' | ')}`); }
    const q = free(s); assert.ok(q.r().cups.some((c) => c.p.lost && (c.phase === 'falls' || c.phase === 'broken')), 'it is off the table'); assert.equal(q.r().open.length, 0); for (let i = 0; i < 30 * 9 && !q.r().caught; i++) { q.f(); if (!q.r().open.length && !q.r().caught) assert.ok(!q.r().happy, 'who watches it is not doing nothing'); } assert.equal(q.r().caught, 1, 'the next comes to him by itself'); assert.equal(q.q.g.count[0].misses, 0); assert.equal(q.r().broke, 0); }
});
test('round one is no waiting: who is there early has the next poured already, with time enough for it; so a quick hand is through sooner than a slow one', () => {
  const at = (h: GuardHand) => play('normal', { ...h, seed: 1 }, { one: true }).t; const quick = at({ late: 0.1 }), slow = at({ late: 0.75 }); assert.ok(slow - quick > 1.2, `${quick.toFixed(1)} s, ${slow.toFixed(1)} s`);
});
test('her face is always over the top table, both ways up, and never the same smile: busy, glad, brave, polite, "oh", and the true one only when he sits', () => {
  const seen = new Set<string>(); play('normal', GUARD_HANDS.child, { watch: (_: unknown, q: { g: Parameters<typeof faceOf>[0] }) => { const f = faceOf(q.g); seen.add(f); const w = q.g.word?.word.cue; if (w?.startsWith('broke')) assert.ok(f === 'brave' || (q.g.round instanceof Pours && q.g.round.happy), `${w}: ${f}`); if (f === 'true' || f === 'oh') assert.ok(q.g.round instanceof Sits && q.g.round.k === 'sits'); } }); for (const f of ['busy', 'glad', 'brave', 'polite', 'oh', 'true']) assert.ok(seen.has(f), f);
  const q = free('normal'); q.f({}, 30 * 14); assert.equal(faceOf(q.q.g), 'glad', 'he does nothing: she is happy'); for (const wide of [true, false]) for (const table of [null, 0, 1, 2] as const) assert.ok(faceY(wide, table) + 22 < TEA.tops[2], `${wide} ${table}`);
});
test('PULL DOWN: said once to who stands over the table he is wanted on and has never pulled, and he does not count as idle: no smile, no soft chair (W8-PITCH-1); never said to who has pulled', () => {
  const q = free('normal', 1); let said = false; for (let i = 0; i < 30 * 25; i++) { const k = q.r().open[0]; if (k && k.p.table < 2) { q.sim.stand(k.way > 0 ? TEA.right - 30 : TEA.left + 30, TEA.tops[2]); if (k.phase === 'slides' && q.r().over > 0.2) { assert.ok(!q.r().happy); assert.ok(q.r().still < 0.2); assert.equal(q.r().camps, 0); } } else q.sim.stand(292, TEA.tops[2]); q.f(k ? {} : { left: i % 40 < 3 }); if (q.q.g.hasSaid('Pull down! Drop through!')) said = true; } assert.ok(said);
  const p = free('normal', 1); p.sim.stand(292, TEA.tops[2]); p.f({ down: true }, 2); p.f({}, 20); for (let i = 0; i < 30 * 20; i++) { p.sim.stand(292, TEA.tops[2]); p.f({ left: i % 40 < 3 }); assert.equal(p.r().over, 0); } assert.ok(!p.q.g.hasSaid('Pull down! Drop through!'));
});
test('THE HOOK (GuardianCast.unstruck, PieceHurt.hold "stands"): a cup that breaks across the room takes the heart, and he runs on, and jumps, as if nothing had touched him', () => {
  const run = (hearts: boolean) => { const q = free('normal', 1); let n = 0; for (let i = 0; i < 30 * 60 && n < 1; i++) { q.f({ jump: i % 60 === 0 } as object); q.sim.stand(292, F); n = q.r().broke; } for (let i = 0; i < 30 * 60; i++) { const c = q.r().cups.find((k) => k.phase === 'falls'); q.f({ jump: i % 60 === 0 } as object); if (i > 60 && c && c.y > F - 60) break; q.sim.stand(292, F); } q.sim.stand(200, F); if (!hearts) q.p.invincibleTimer = 9; const xs: number[] = []; for (let i = 0; i < 24; i++) { q.f(i === 14 ? { right: true, jump: true, press: true } : { right: true, ...(i > 14 && i < 20 ? { jump: true } : {}) }); xs.push(Math.round(q.p.x), Math.round(q.p.y)); } return { xs, hp: q.p.hp }; };
  const hurt = run(true), whole = run(false); assert.equal(hurt.hp, whole.hp - 1); assert.deepEqual(hurt.xs, whole.xs);
});
test('when it is over the last picture stays: her true smile, his cup', () => { const r = play('normal', GUARD_HANDS['knows it']); assert.equal(r.q.g.part, 'over'); assert.equal(faceOf(r.q.g), 'true'); });
test('a child late by three quarters of a second is home on Normal without losing a life', () => {
  for (let seed = 1; seed <= 6; seed++) { const r = play('normal', { ...GUARD_HANDS.child, late: 0.75, seed }); assert.ok(r.won, `${seed}`); assert.equal(r.rounds.reduce((n, c) => n + c.lives, 0), 0, `${seed}: a life`); }
});
test('round two on Normal: a heart on the lowest table, for who has lost one; whole he runs through it and it stays; once; on Easy, and in round one, there is none', () => {
  const at = (s: 'normal' | 'easy', from: number, hp: number) => { const q = free(s, from); q.p.hp = hp; q.sim.stand(q.r().gift.x, TEA.tops[0]); q.f({ left: true }, 1); return q; };
  assert.equal(at('normal', 1, 3).p.hp, 4); assert.equal(at('normal', 1, 5).r().gift.taken, false); assert.equal(at('normal', 0, 3).p.hp, 3); assert.equal(at('easy', 1, 3).p.hp, 3); const q = at('normal', 1, 2); q.sim.stand(q.r().gift.x, TEA.tops[0]); q.f({}, 5); assert.equal(q.p.hp, 3); q.r().again(); assert.ok(q.r().gift.taken);
});
test('WHOEVER TOUCHES IT HAS IT (the lead, 12-29): walking, in a jump, with his head from below, and one that falls past him; 30 px beyond his body to both sides; but not while it is hers, nor through a table he only stands under', () => {
  const him = (x: number, y: number, grounded: boolean) => ({ x, y, vx: 0, vy: 0, grounded, facing: 1, thumb: true, pushes: 0 as const }), z = new Pours(POURS.normal[1], false, true), at = (u: number, phase: 'slides' | 'teeters' | 'falls', y: number = TEA.tops[1]) => ({ p: POURS.normal[1][0], way: 1 as const, x: TEA.left + u * (TEA.right - TEA.left), y, vy: 0, phase, t: 0, n: 0, up: 0 });
  for (const u of [0.55, 0.7, 1]) { const c = at(u, u === 1 ? 'teeters' : 'slides'); for (const d of [-49, 0, 49]) { assert.ok(z.touches(c, him(c.x + d, TEA.tops[1], true)), `stands ${d}`); assert.ok(z.touches(c, him(c.x + d, TEA.tops[1] - 38, false)), 'in a jump, over it'); assert.ok(z.touches(c, him(c.x + d, TEA.tops[0] - 50, false)), 'his head, from below'); } assert.ok(!z.touches(c, him(c.x, TEA.tops[0], true)), 'under the table'); assert.equal(z.touches(c, him(c.x + 60, TEA.tops[1], true)), u === 1, 'on its way 52 px; on the edge the whole lace'); }
  assert.ok(!z.touches(at(0.3, 'slides'), him(at(0.3, 'slides').x, TEA.tops[1], true)), 'it is hers'); for (const y of [F - 20, F - 70, F - 94]) assert.ok(z.touches(at(1.03, 'falls', y), him(TEA.right + 20, F, true)), `falls, ${F - y} over the floor`);
});
test('THE GENERAL\'S IRON never comes off her (the lead, 12-30: World 10 shows how): it glows, goes out after "...Oh.", and only then her true face; in the very last picture it glows again, faintly', () => {
  const seen: Array<[string, number]> = []; const r = play('normal', GUARD_HANDS['knows it'], { watch: (_: unknown, q: { g: Parameters<typeof faceOf>[0] }) => { seen.push([faceOf(q.g), glowOf(q.g)]); } }); const i = seen.findIndex(([f]) => f === 'oh'), k = seen.findIndex(([f]) => f === 'true'); assert.ok(i > 0 && k > i);
  assert.ok(seen.slice(0, i).every(([, a]) => a > 0.5)); assert.equal(seen[k][1], 0); assert.ok(seen.slice(k, k + 90).every(([, a]) => a === 0)); const last = glowOf(r.q.g); assert.ok(last > 0.2 && last < 0.45, `${last}`);
});
test('upright her tables are shorter, and it is the same game: a cup as long on its way, every hand home; and turned over in the middle of it, he, his cup and the tables are where they were, and nobody falls', () => {
  const S = SPANS as { side: number }, was = S.side;
  try { S.side = SPANS.up; for (const [n, h] of [['sure', GUARD_HANDS['knows it']], ['ordinary', GUARD_HANDS.ordinary], ['child', GUARD_HANDS.child]] as const) for (const seed of [1, 2, 3]) { const r = play('normal', { ...h, seed }); assert.ok(r.won && r.rounds.every((c) => !c.lives), `${n} ${seed}`); if (n === 'sure') assert.equal(broke(r)[0] + broke(r)[1], 0); } } finally { S.side = was; }
  const q = free('normal', 1), wide = () => q.sim.e.platforms.find((f: { y: number }) => f.y === TEA.tops[1])!; for (let i = 0; i < 300 && !q.r().open.some((c) => c.phase === 'slides'); i++) q.f({ jump: i % 60 === 0 } as object); q.sim.stand(TEA.right - 10, TEA.tops[1]); q.f(); const c = q.r().open.find((k) => k.phase === 'slides')!, a = q.r().way(c), left = q.r().left(c), side = wide().width;
  try { S.side = SPANS.up; q.f(); } finally { S.side = was; } assert.ok(wide().width < side); assert.equal(q.p.y, TEA.tops[1]); assert.ok(q.p.x < wide().x + wide().width && q.p.x > wide().x + wide().width - 14); assert.ok(Math.abs(q.r().way(c) - a) < 0.03 && Math.abs(q.r().left(c) - left) < 0.1); q.f(); assert.equal(wide().width, side);
});
// ── the lead's seven, after DIRECT-63's cold play of the real level (12-30) ──
test('NO CUP GOES THROUGH HIM: while it is hers her leg holds it up over whoever stands or hops in its way, the one that slips too; then it comes down, and he has it. In every play of every hand, and for one who stands at her pot', () => {
  const was = HOSTESS.knows!; let lifted = 0; /** (one or two steps while it goes up are nothing one sees) */ const inHim = new Map<unknown, number>(); const watch = (sim: { p: { x: number; y: number; grounded: boolean } }, q: { g: { round: unknown } }) => {
    const r = q.g.round; if (!(r instanceof Pours)) return; for (const c of r.cups) if (c.phase === 'slides' && (c.p.lost || r.way(c) < 0.5)) { const y = c.y - c.up; if (c.up > 40) lifted++; const n = Math.abs(c.x - sim.p.x) < 34 && y > sim.p.y - 80 && y - 30 < sim.p.y - 16 ? (inHim.get(c) ?? 0) + 1 : 0; inHim.set(c, n); if (n > 3) assert.fail(`${c.p.v} px/s, at ${(r.way(c) * 100).toFixed(0)}%, ${(sim.p.y - y).toFixed(0)} px over his feet, lifted ${c.up.toFixed(0)}`); }
  };
  for (const h of [GUARD_HANDS['knows it'], GUARD_HANDS.ordinary, GUARD_HANDS.child]) for (const s of ['normal', 'easy'] as const) play(s, h, { watch });
  try { HOSTESS.knows = (g, h) => { const r = g.round, k = r instanceof Pours ? r.open[0] : undefined; if (g.part !== 'plays' || !k || (r as Pours).holds) return was.call(HOSTESS, g, h); (k as { way: number }).way *= -1; const d = was.call(HOSTESS, g, h); (k as { way: number }).way *= -1; return d; }; play('normal', { ...GUARD_HANDS.ordinary, }, { watch, most: 60 }); } finally { HOSTESS.knows = was; }
  assert.ok(lifted > 20, `${lifted} steps`);
});
test('EVERYBODY AT ONCE: part two asks for eleven, and at its end three are on their way at once, the fast one on the top table, the middle one under it, the slow one on the lowest; never three before that, and never in part one', () => {
  for (const s of ['normal', 'easy'] as const) for (const h of [GUARD_HANDS['knows it'], GUARD_HANDS.ordinary]) {
    let most = 0, first = -1; const seen = new Set<string>(); const r = play(s, h, { watch: (_: unknown, q: { g: { i: number; have: number; need: number; round: unknown } }) => { const z = q.g.round; if (!(z instanceof Pours)) return; const on = z.open; if (on.length === 3) { if (first < 0) first = q.g.need - q.g.have; assert.equal(q.g.i, 1); assert.deepEqual([...on].sort((a, b) => a.p.v - b.p.v).map((c) => c.p.table), [0, 1, 2]); seen.add('three'); } most = Math.max(most, on.length); } });
    assert.equal(r.won, true); assert.equal(most, 3, `${s}: ${most}`); assert.equal(first, 3, 'three are wanted still'); assert.ok(seen.has('three'));
  }
  assert.deepEqual([TEA_ROW.rounds[1].need, TEA_ROW.rounds[1].easyNeed], [11, 8]);
});
test('she is seen pouring the first one, a second and more after the sign has gone, and it breaks before the rule begins; then Dot has her say, and the next is poured only after it', () => {
  let begun = -1, poured = -1, broke = -1, told = -1, real_ = -1; const r = play('normal', GUARD_HANDS['knows it'], { most: 12, watch: (sim: { t: number }, q: { g: { part: string; word: { word: { text: string } } | null; round: unknown } }) => {
    const z = q.g.round, t = sim.t; if (!(z instanceof Pours)) return; if (begun < 0 && q.g.part === 'opens') begun = t; const c = z.cups[0]; if (c?.p.lost && c.phase === 'tips' && c.t > 0 && poured < 0) poured = t; if (c?.p.lost && c.phase === 'broken' && broke < 0) { broke = t; assert.equal(q.g.part, 'opens'); } if (q.g.word?.word.text.startsWith('Catch it') && told < 0) told = t; if (z.open.length && real_ < 0) real_ = t;
  } }); void r;
  assert.ok(poured - begun >= 0.4 && broke > poured + 1, `${begun} ${poured} ${broke}`); assert.ok(real_ > broke + 1.4, `poured ${real_ - broke} s after it broke`); assert.ok(told > 0 && told < real_ + 3.2);
});
test('everybody hears whose the tall one is, whichever way he goes; and "It\'s only a chair, darling." only who tried it or could not make up his mind', () => {
  const quickly = play('normal', GUARD_HANDS['knows it']); assert.ok(quickly.words.includes('Not that one, darling. That one is taken.')); assert.ok(!quickly.words.includes('It\'s only a chair, darling.'));
  const z = new Sits(false), said: string[] = [], tell = { cue: (n: string) => void said.push(n), told: (n: string) => said.includes(n), got() {} } as never, h = (x: number, vx = 0) => ({ x, y: F, vx, vy: 0, grounded: true, facing: 1, thumb: true, pushes: 0 as const }); for (let t = 0; t < 3.3; t += 1 / 30) z.step(1 / 30, h(CX + 60) as never, tell); assert.ok(!said.includes('tall')); assert.equal(z.landed, false); for (let t = 0; t < 3; t += 1 / 30) { z.step(1 / 30, h(CX + 60) as never, tell); if (said.includes('tall') && said.filter((n) => n === 'tall').length === 1) assert.equal(z.landed, false, 'the wooden one is not there yet'); } assert.ok(said.includes('tall') && z.landed); assert.ok(!said.includes('doubts')); for (let t = 0; t < SEATS.says; t += 1 / 30) z.step(1 / 30, h(CX + 60) as never, tell); assert.ok(said.includes('doubts'));
});
test('a full shelf is put away cup after cup, and only then it is longer; both shelves hold eleven inside the room', () => {
  for (const wide of [false, true]) { const Q = Array.from({ length: 11 }, (_, n) => shelf(n, 11, wide)); assert.ok(Q.every((q) => Math.abs(q.x - CX) < (wide ? 390 : TEA.x1 + 40 - CX))); for (let i = 1; i < 11; i++) if (!wide || Q[i].y === Q[i - 1].y && (Q[i].x - CX) * (Q[i - 1].x - CX) > 0) assert.ok(Q[i].x - Q[i - 1].x > 44 * Q[i].k * 0.75, `${wide} ${i}`); }
  const src = readFileSync(new URL('./teaCast.ts', import.meta.url), 'utf8'); assert.match(src, /since > 2\.5 \|\| !away\(/);
});
test('on every phone, upright, her shelf hangs under the hearts and the lights, and there is room for her words over her head (320 x 568 had neither, 12-30)', () => {
  for (const [w, h] of [[320, 568], [360, 640], [375, 667], [360, 740], [390, 844], [412, 915]]) { const zoom = w / 528, v = { w: 528, h: h / zoom, zoom }, top = F + 40 - v.h * footOf(v), css = (y: number) => (y - top) * zoom; assert.ok(css(shelf(0, 11, false).y - 30) >= 84, `${w} x ${h}: the shelf ${css(shelf(0, 11, false).y - 30).toFixed(0)}`); assert.ok(css(faceY(false, null) - 108) - 12 - 57 >= 96, `${w} x ${h}: her words`); assert.ok(css(F) < h * 0.8, 'the floor over the thumbs'); }
});
test('THE LIT LACE SAYS HERE: a cup on the edge is his from anywhere on that lace, all of its width, and from nowhere further in (a heart lost without a fault, DIRECT-65 12-30)', () => {
  for (const way of [1, -1] as const) for (const table of [0, 1, 2] as const) { const z = new Pours(POURS.normal[1], false, true), far = way > 0 ? TEA.right : TEA.left, c = { p: { table, v: 90 }, way, x: far, y: TEA.tops[table], vy: 0, phase: 'teeters' as const, t: 0, n: 0, up: 0 }, him = (x: number) => ({ x, y: TEA.tops[table], vx: 0, vy: 0, grounded: true, facing: 1, thumb: true, pushes: 0 as const });
    for (let d = -8; d <= LACE; d += 2) assert.ok(z.touches(c, him(far - way * d)), `${d} px in`); assert.ok(LACE >= TEA.end); assert.ok(!z.touches(c, him(far - way * (LACE + 6)))); }
});
test('Dot shows the way down to who stands over the table he is wanted on and has never pulled, once one was lost under him; not to who knows it; and "So soon?" is only for who gets up himself', () => {
  const q = free('normal'); let shown = 0; for (let i = 0; i < 30 * 40 && shown < 30; i++) { q.f({ right: i % 40 < 20, left: i % 40 >= 20 } as object); q.sim.stand(292, TEA.tops[2]); const k = q.r().open[0]; if (k?.p.table === 2) { k.phase = 'caught'; k.t = 0; } if (q.r().shows !== null) shown++; } assert.ok(shown >= 30, `${shown}`); assert.equal(q.r().dotOut(), true);
  const r = free('normal', 1); for (let i = 0; i < 30 * 40 && !r.r().sat; i++) r.f(); assert.equal(r.r().sat, 1); for (let i = 0; i < 30 * 16; i++) r.f(); assert.ok(!r.q.g.hasSaid('So soon?'));
});

// ── DIRECT-63's second look and the lead's list, 12-30, 7:36 PM ──
/** he stands at x on y, and one cup is put on that table's way, past the half, going to him */
const comes = (s: 'normal' | 'easy', table: 0 | 1 | 2, x: number, y: number) => { const q = free(s, 1), z = q.r(), way = x > CX ? 1 : -1 as 1 | -1; z.cups = [{ p: { table, v: 90 }, way, x: CX + way * 10, y: TEA.tops[table], vy: 0, phase: 'slides', t: 1, n: 0, up: 0 }]; const c = z.cups[0]; let through = false; for (let i = 0; i < 30 * 7 && c.phase !== 'broken' && c.phase !== 'saved' && c.phase !== 'caught'; i++) { q.sim.stand(x, y); q.sim.frame({}); q.glass(true); z.cups = z.cups.filter((k) => k === c); if (c.phase === 'slides' && Math.abs(c.x - x) < 20 && c.y - c.up > y - 89 && c.y - c.up - 33 < y) through = true; } return { c, through }; };
test('A CUP THAT TOUCHES HIM IS HIS: from the floor beside the lowest table too, wherever its way goes by him, and none ever slides through him; one on a table over his head is not (DIRECT-63, the lead 12-30)', () => {
  for (const s of BOTH) for (const x of [TEA.left - 20, TEA.left + 10, TEA.left + 70, 180, 400, TEA.right - 40, TEA.right + 20]) { const { c, through } = comes(s, 0, x, F); assert.equal(c.phase, 'caught', `${s} at ${x}`); assert.ok(!through, `${s} at ${x}: through him`); }
  const { c } = comes('normal', 2, TEA.right - 40, F); assert.notEqual(c.phase, 'caught');
  // (and while it is hers it goes over his head there as well)
  const q = free('normal', 1), z = q.r(); z.cups = [{ p: { table: 0, v: 90 }, way: 1, x: TEA.left + 14, y: TEA.tops[0], vy: 0, phase: 'slides', t: 1, n: 0, up: 0 }]; const k = z.cups[0]; let up = 0; while (k.phase === 'slides' && z.way(k) < CUP.hers) { q.sim.stand(150, F); q.sim.frame({}); q.glass(true); if (Math.abs(k.x - 150) < 24) { up++; assert.ok(k.y - k.up <= F - 89, `at his chest: ${k.up.toFixed(0)}`); } } assert.ok(up > 3);
});
test('the great mug and the red cup stay what they are, on their way to the shelf and on it', () => {
  const kinds = new Set<string>(); play('normal', { ...GUARD_HANDS.child, seed: 4 }, { from: 1, one: true, watch: (_: unknown, q: { g: { round: unknown } }) => { const r = q.g.round; if (r instanceof Pours) { assert.equal(r.kept.length, r.caught); r.kept.forEach((n) => kinds.add(n)); for (const c of r.cups) if (c.phase === 'caught') assert.equal(r.kept[c.n], c.p.great ? 'great' : c.p.v >= 180 ? 'quick' : 'cup'); } } }); assert.ok(kinds.has('quick') && kinds.has('cup'), [...kinds].join());
});
test('"Too comfy! Hop out!" again every twelve seconds while he still sits', () => {
  const q = free('normal', 1); let said = 0, last: unknown = null; q.sim.stand(CX, TEA.tops[1]); q.r().sat = 1; for (let i = 0; i < 30 * 60; i++) { q.f(); const w = q.q.g.word; if (w && w !== last && w.word.text === 'Too comfy! Hop out!') said++; last = w; } assert.ok(said >= 3 && said <= 4, `${said}`); assert.equal(q.p.hp, 5);
});
test('THE ONE DEMAND (the lead, 12-30): once in round two, on Normal, about the fifth cup, a chair comes for one who waits rightly for the slow one; out up to 1.8 s after it has him he is there again in time; who never hops loses that one cup, no heart, and it goes over his head, never through him; on Easy it does not come', () => {
  const run = (s: 'normal' | 'easy', hops: number | null) => { const q = free(s, 1), z = q.r(); z.caught = q.q.g.have = ASKS.from; z.cups = []; let came = 0, had = 0, was = false, cup: Pours['cups'][number] | null = null, fate = '', through = false, seen = 0;
    for (let i = 0; i < 30 * 16; i++) { const C = z.chair?.asks ? z.chair : null; cup = C?.asks ?? cup; if (C && !was) came++; was = !!C; if (C?.k === 'comes') seen += 1 / 30; if (C?.k === 'has') had += 1 / 30;
      const out = C?.k === 'has' && hops !== null && had >= hops, k = z.open[0], end = k ? (k.way > 0 ? TEA.right - 30 : TEA.left + 30) : CX; if (out) q.f({ jump: true }, 2); else if (C?.k === 'has') q.f(); else if (!q.p.grounded) q.f(Math.abs(end - q.p.x) < 10 ? {} : { [end > q.p.x ? 'right' : 'left']: true });
      else if (k && k.p === ASKS.cup && !C && !cup) { q.sim.stand(end, TEA.tops[k.p.table]); q.sim.frame({}); q.glass(true); } else q.f(Math.abs(end - q.p.x) < 10 || (!cup && !k) ? {} : { [end > q.p.x ? 'right' : 'left']: true });
      if (cup) { if (cup.phase === 'slides' && z.holds && Math.abs(cup.x - q.p.x) < 20 && cup.y - cup.up > q.p.y - 89) through = true; if (['caught', 'saved', 'broken'].includes(cup.phase)) { fate = cup.phase; break; } } } return { came, had, fate, through, seen, hp: q.p.hp }; };
  for (const late of [0.1, 0.5, 1, 1.8]) { const r = run('normal', late); assert.deepEqual([r.came, r.fate, r.hp], [1, 'caught', 5], `${late} s: ${JSON.stringify(r)}`); assert.ok(r.seen > 1); }
  const sits = run('normal', null); assert.deepEqual([sits.came, sits.fate, sits.hp, sits.through], [1, 'saved', 5, false], JSON.stringify(sits)); assert.equal(run('easy', null).came, 0);
});
test('who is sitting down is helped no more: "That one is only wood." came up as he sat, and her "...Oh." waited two seconds for it (DIRECT-63, 12-30)', () => {
  for (let at = 17; at < 40; at += 0.7) { const q = last('normal'); let sat = -1, oh = -1; for (let i = 0; i < 30 * 60 && oh < 0; i++) { const z = q.z(), t = i / 30, on = t >= at && z.landed && Math.abs(z.x - q.p.x) > 20; if (z.k === 'stands') q.f(on ? { [z.x > q.p.x ? 'right' : 'left']: true } : {}); else { if (sat < 0) sat = t; q.f(); } const w = q.q.g.word; if (sat >= 0 && w && w.t < 0.05) assert.notEqual(w.word.when, 'help', `${at}`); if (w?.word.text === '...Oh.') oh = t; } /* (one other sentence of Dot's may end first: 'I'll go first.' is up for 3.6 s) */ assert.ok(oh > 0 && oh - sat < 4.6, `he sat at ${sat.toFixed(1)}, she says it at ${oh.toFixed(1)}`); }
});
test('the round given to who sits in her chair: her pour over him goes on and pauses as ever, it does not stand still in the air (ENG-W5H, 12-30)', () => {
  const q = free('easy', 1), z = q.r(); q.sim.stand(CX, TEA.tops[1]); for (let i = 0; i < 30 * 30 && !(z.holds && z.chair!.t > CHAIR.pours + 0.7); i++) q.f(); assert.ok(z.holds); q.q.g.have = q.q.g.need; const was = z.chair!.t; let n = 0; while (q.q.g.round === z && n < 90) { q.f(); n++; } assert.ok(n > 20, `${n}`); assert.ok(z.chair && Math.abs(z.chair.t - was - n / 30) < 0.12, `${z.chair?.t} ${was} ${n}`);
});
test('what he sat in goes softly: a round given to who sits in her chair, and the next one begun, it fades where it stood and never goes from one picture to the next (ENG-W5H\'s film, 12-31); out of it by a tap it slides as ever, and only napkin, pot and cup fade', () => {
  for (const i of [0, 1]) { const q = free('easy', i), z = q.r(); q.sim.stand(CX, TEA.tops[1]); let t = 0; const f = () => { q.f(); t += 1 / 30; return leaves(q.q.g, t); }; for (let n = 0; n < 30 * 30 && !(z.holds && z.chair!.t > CHAIR.pours + 0.7); n++) assert.equal(f(), null); const x = z.chair!.x; q.q.g.have = q.q.g.need; let L = f(); for (let n = 0; n < 200 && q.q.g.round === z; n++) L = f();
    assert.ok(q.q.g.round !== z); const seen: number[] = []; while (L && seen.length < 40) { assert.deepEqual([L.S.x, L.slides], [x, false]); seen.push(L.a); L = f(); } assert.ok(seen.length >= 10 && seen.length <= 14, `${seen.length}`); assert.ok(seen.every((a, k) => a > 0 && a <= 1 && (k === 0 ? a > 0.9 : a < seen[k - 1])), seen.map((a) => a.toFixed(2)).join(' ')); }
  const q = free('easy', 1), z = q.r(); q.sim.stand(CX, TEA.tops[1]); let t = 0; const f = (d = {}) => { q.f(d); t += 1 / 30; return leaves(q.q.g, t); }; for (let n = 0; n < 30 * 30 && !z.holds; n++) f(); assert.ok(z.holds); let L = null; for (let n = 0; n < 20 && !L; n++) L = f({ jump: true }); assert.ok(L?.slides && L.a > 0.9);
});
test('round three, to and fro past the bench and never still: Dot has a word for him every 20 s at the latest, on both settings (guardianFair.test.ts found 80 s of nothing, 12-30)', () => {
  for (const s of BOTH) for (const half of [20, 34, 50]) { const q = last(s); let quiet = 0, worst = 0, up: unknown = null; for (let i = 0; i < 30 * 110 && q.z().k === 'stands' && q.q.g.part !== 'end'; i++) { q.f(Math.floor(i / half) % 2 ? { left: true } : { right: true }); const w = q.q.g.word; quiet = w && w !== up ? 0 : quiet + 1 / 30; up = w; worst = Math.max(worst, quiet); } assert.ok(worst <= 20.5, `${s}, turning every ${(half / 30).toFixed(1)} s: ${worst.toFixed(1)} s without a word`); }
});
