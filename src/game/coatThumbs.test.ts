/** 9-6 IN GRAY, four thumbs from the start to the door, both settings (ENG-W9HEAT; tools/testlink/coathand.mjs): one that has understood, a child's, a late one, one that never stops */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { COAT_TOY_ROW as T } from './direct/coatHarness.ts';
import { PILE } from './mudCoat.ts';
import { play } from '../../tools/difficulty/coatHand.ts';

for (const s of ['normal', 'easy'] as const) for (const who of ['knows', 'kind', 'child', 'late', 'never', 'hops']) test(`${s}: the thumb "${who}" gets to the door`, (tc) => {
  for (let seed = 1; seed <= (who === 'knows' || who === 'kind' || who === 'never' || who === 'hops' ? 1 : 5); seed++) {
    const r = play(s, who, seed);
    tc.diagnostic(`${s} ${who} ${seed}: ${r.ok ? '' : 'NOT AT THE DOOR '}${r.t.toFixed(0)} s, x ${Math.round(r.x)}, hearts ${r.lost}, coats ${r.coats}, taken ${r.takes} (${r.robbed} by a greedy one), ledges at ${r.up.join(' ')}, stood ${r.most.toFixed(1)}`);
    assert.ok(r.ok, `seed ${seed}: ${JSON.stringify(r)}`); assert.ok(r.most < 4, `stood ${r.most.toFixed(1)} s`);
  }
});

/** THE BLIND THUMB (the lead, 12-29): right held for ever, and a tap every 1.5 to 4 s. On Normal it never gets to the end: somebody has to think of somebody */
for (const s of ['normal', 'easy'] as const) test(`${s}: a blind thumb never gets to the end`, (tc) => {
  for (let seed = 1; seed <= 6; seed++) { const r = play(s, 'blind', seed, { secs: 240 }); tc.diagnostic(`${s} blind ${seed}: x ${Math.round(r.x)}, ledges at ${r.up.join(' ')}, hearts ${r.lost}`); assert.ok(!r.ok, `seed ${seed}: at the door after ${r.t.toFixed(0)} s`); assert.equal(r.lost, 0); }
});
for (const [s, lag] of [['normal', 0.1], ['easy', 0.17]] as const) test(`${s}: a finger that is felt ${lag} s late, and an impatient one: at the door`, (tc) => {
  for (const who of ['knows', 'late', 'child', 'impatient']) { const r = play(s, who, 2, { lag }); tc.diagnostic(`${s} ${who}, ${lag} s late: ${r.t.toFixed(0)} s, hearts ${r.lost}, coats ${r.coats}, ledges at ${r.up.join(' ')}`); assert.ok(r.ok, `${who}: ${JSON.stringify(r)}`); }
});
/**
 * NO DEAD END (the lead, 12-29): from every place, whoever lies wherever he can lie, with a coat and without, a plain hand gets up on to the next floor. The states: nobody has anything; everybody who can has;
 * and each one alone; who follows asleep at both ends of his way and in its middle. Out of order counts: who comes to the shelf with nobody under it, up to the tired one before the pile, all of it
 */
for (const s of ['normal', 'easy'] as const) test(`${s}: from every state of every place he gets on`, (tc) => {
  let n = 0, worst = 0, where = '', calm = 0;
  T.floors.slice(0, -1).forEach((f, k) => {
    const mine = T.coat.hunters.map((h, i) => i).filter((i) => { const h = T.coat.hunters[i]; if (h.normal && s === 'easy') return false; return h.y === f.y || (T.floors[k].deck && h.y === T.floors[k - 1].y) || (T.floors[k + 1].deck && h.y === T.floors[k + 1].y) || (h.tail && Math.abs(h.tail.bottom + 18 - f.y) < 8); });
    type One = [i: number, x: number, how: 'sleeps' | 'given'];
    const each: One[][] = mine.flatMap((i): One[][] => { const h = T.coat.hunters[i]; return [...(h.follows ? [h.follows[0], (h.follows[0] + h.follows[1]) / 2, h.follows[1]] : [h.x]).map((x): One[] => [[i, x, 'sleeps']]), ...(h.gives !== undefined ? [[[i, h.x, 'given'] as One]] : [])]; });
    for (const state of [[], ...each, mine.map((i): One => [i, T.coat.hunters[i].follows?.[1] ?? T.coat.hunters[i].x, 'sleeps'])]) for (const on of [false, true]) for (const from of [0.12, 0.55, 0.97]) for (const who of ['late', 'hops']) { // ('hops' runs on to the wall and pushes there: he found the one dead end 'late' never came to, 12-29)
      const r = play(s, who, 3, { upTo: k + 1, secs: 45, set: (sim, coat) => {
        coat.run.on = on; coat.run.bare = !on;
        for (const [i, x, how] of state) { const h = coat.run.hunters[i], row = T.coat.hunters[i]; if (how === 'given') { h.given = true; h.phase = row.lifts ? 'offers' : 'shy'; continue; } h.phase = 'sleeps'; h.t = 5; h.x = x; h.given = row.gives !== undefined; if (row.pile !== undefined) { h.nth = coat.run.hunters.filter((q, j) => q.nth >= 0 && T.coat.hunters[j].pile === row.pile).length; h.x = row.pile - PILE[h.nth].off; } }
        sim.stand(Math.min(f.x1 - 26, f.x0 + (f.x1 - f.x0) * from), f.y); /* (never inside the wall) */
      } });
      n++; if (r.t > worst) { worst = r.t; where = `${f.name}, ${JSON.stringify(state)}, ${on ? 'in a coat' : 'bare'}, from ${from}, ${who}`; }
      calm = Math.max(calm, r.longest); assert.ok(r.longest < 15, `${f.name}, ${JSON.stringify(state)}, from ${from}, ${who}, ${on ? 'in a coat' : 'bare'}: ${r.longest.toFixed(0)} s and nothing happened`);
      assert.ok(r.ok, `${f.name}, ${JSON.stringify(state)}, ${on ? 'in a coat' : 'bare'}, from ${from}, ${who}: 45 s, and still at ${Math.round(r.x - f.x0)}`);
    }
  });
  tc.diagnostic(`${s}: ${n} states, the longest ${worst.toFixed(0)} s: ${where}; never more than ${calm.toFixed(1)} s in which nothing happened`);
});
