/** 9-6 IN GRAY, four thumbs from the start to the door, both settings (ENG-W9HEAT; tools/testlink/coathand.mjs): one that has understood, a child's, a late one, one that never stops */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { COAT_TOY, COAT_TOY_ROW as T, coatToyLayout } from './direct/coatHarness.ts';
import type { CoatPiece } from './pieces/coatPiece.ts';
// @ts-ignore (a plain .mjs tool: the page's own player uses it too)
import { coatHand } from '../../tools/testlink/coathand.mjs';

const seeded = (n: number) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
export function play(s: 'normal' | 'easy', who: string, seed: number) {
  const sim = chairToy(COAT_TOY, coatToyLayout, s); sim.safe = false; sim.p.invincibleTimer = 0; // (a RealPlay cannot be hurt unless told)
  const coat = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'coat') as unknown as CoatPiece, hand = coatHand(who, seeded(seed * 7919)), t0 = sim.t, up: number[] = [];
  let held = 0, second = -1, high = false, lost = 0, hp = sim.p.hp, still = 0, most = 0, was = 0;
  while (sim.p.x < T.exit.x - 40 && sim.t - t0 < 300) {
    const m = hand({ still: Math.abs(sim.p.vx) < 60, t: sim.t, x: sim.p.x, y: sim.p.y, g: sim.p.grounded, c: sim.p.climbing, on: coat.run.on, floors: T.floors, shelves: T.shelves, puddles: T.coat.puddles, hunters: T.coat.hunters.map((h, i) => ({ ...h, x: coat.run.hunters[i].x, phase: coat.run.hunters[i].phase, given: coat.run.hunters[i].given })) }) as { d: number; hop?: true; high?: true; up?: true; once?: true; climb?: true };
    const pad: Pad = m.d > 0 ? { right: true } : m.d < 0 ? { left: true } : {};
    if (m.hop && sim.p.grounded) { held = Math.round(0.6 / DT); second = Math.round(0.3 / DT); high = !m.once; }
    if (m.climb) { pad.up = true; held = 0; }
    if (held > 0) { pad.jump = true; pad.press = held === Math.round(0.6 / DT) || (high && --second === 0); held--; }
    sim.frame(pad);
    if (sim.p.hp < hp) lost += hp - sim.p.hp; hp = sim.p.hp;
    still = Math.abs(sim.p.x - was) < 0.5 && sim.p.grounded ? still + DT : 0; most = Math.max(most, still); was = sim.p.x;
    const k = T.floors.findIndex((f) => f.y === sim.p.y && sim.p.grounded); if (k > up.length) up.push(Math.round(sim.t - t0));
  }
  return { ok: sim.p.x >= T.exit.x - 40, t: sim.t - t0, x: sim.p.x, lost, up, coats: coat.log.filter((e) => e.what === 'mud').length, takes: coat.log.filter((e) => e.what === 'takes' || e.what === 'given').length, robbed: coat.log.filter((e) => e.what === 'takes' && T.coat.hunters[e.who].who === 'small').length, most };
}
for (const s of ['normal', 'easy'] as const) for (const who of ['knows', 'kind', 'child', 'late', 'never', 'hops']) test(`${s}: the thumb "${who}" gets to the door`, (tc) => {
  for (let seed = 1; seed <= (who === 'knows' || who === 'kind' || who === 'never' || who === 'hops' ? 1 : 5); seed++) {
    const r = play(s, who, seed);
    tc.diagnostic(`${s} ${who} ${seed}: ${r.ok ? '' : 'NOT AT THE DOOR '}${r.t.toFixed(0)} s, x ${Math.round(r.x)}, hearts ${r.lost}, coats ${r.coats}, taken ${r.takes} (${r.robbed} by a greedy one), ledges at ${r.up.join(' ')}, stood ${r.most.toFixed(1)}`);
    assert.ok(r.ok, `seed ${seed}: ${JSON.stringify(r)}`); assert.ok(r.most < 4, `stood ${r.most.toFixed(1)} s`);
  }
});
