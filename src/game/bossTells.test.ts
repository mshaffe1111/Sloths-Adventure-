/**
 * Every attack is seen coming (2026-10-26, QA play of 1-10): Venom Fang's lunge has a rear-back of at least 0.6 s with a hiss,
 * and Dot's tip for it comes well before the first one.
 * The idle gap and the on-screen wind-ups are checked in the real fights in bossFair.test.ts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BossPlay } from './bossPlay.ts';
import { hitLabel, hitsLeft } from './bossHits.ts';
import { bodyHurts } from './bossAI.ts';
import type { BossEntity } from './types.ts';

test('the hit pop says what came off the bar: half a hit, one, or two', () => {
  // Venom: 12 hit points, 6 segments (2 a segment). A jab (1) from full takes half, the next one a whole segment
  assert.equal(hitsLeft(12, 12, 6), 6);
  assert.equal(hitsLeft(11, 12, 6), 6);
  assert.equal(hitsLeft(10, 12, 6), 5);
  assert.equal(hitLabel(6, 6, false, 100), '½ hit');
  assert.equal(hitLabel(6, 5, false, 100), '1 hit');
  // a hook on a stunned boss (3) can take two at once: it says so
  assert.equal(hitsLeft(3, 12, 6) - hitsLeft(0, 12, 6), 2);
  assert.equal(hitLabel(2, 0, true, 100), '2 hits');
});

test("5-10 on a fresh phone: Dot's first-time tips are said (the opening, and each move the first time), and the new look keeps them", async () => {
  const { swapLine } = await import('./dotLines.ts');
  const sim = new BossPlay('5-10');
  sim.skipEntrance();
  // every move once
  const seen = new Set<string>();
  for (let i = 0; i < 30 * 120 && seen.size < Object.keys(sim.def.moves).length; i++) {
    sim.frame(i % 40 < 20 ? { left: true } : { right: true });
    if (sim.boss.ai!.state === 'tell' && sim.boss.ai!.move) seen.add(sim.boss.ai!.move);
    if (i === 30 * 20) sim.boss.hp = Math.floor(sim.boss.maxHp * 0.6);
  }
  const said = sim.guides.map((g) => g.text);
  const want = [sim.def.guide!.start!, ...Object.entries(sim.def.moves).filter(([k, m]) => m.guide && seen.has(k)).map(([, m]) => m.guide!)];
  assert.ok(want.length >= 2, `tips to check: ${want.length}`);
  for (const w of want) {
    assert.ok(said.includes(w), `never said: "${w}"`);
    // the new look says Matt's words for a line, or the line itself; it never cuts a boss tip
    const sw = swapLine(w, '5-10');
    assert.ok(!sw || sw.text, `the new look cuts "${w}"`);
  }
});

test("5-10: the body never hurts by touch while the boss winds up (QA, Matt's 2up4: 4 of 8 hearts in the old 2-10 were touching a boss who wound up)", () => {
  for (const id of ['5-10']) {
    const sim = new BossPlay(id);
    sim.skipEntrance();
    const b = sim.boss;
    for (const mv of Object.keys(sim.def.moves)) {
      for (const t of [0, 0.3, 0.5, 0.9, 2]) {
        assert.equal(bodyHurts({ ...b, ai: { ...b.ai!, state: 'tell', move: mv, t } } as BossEntity, sim.def), false, `${id} ${mv} tell ${t}`);
      }
      for (const state of ['rec', 'idle', 'stun'] as const) {
        assert.equal(bodyHurts({ ...b, ai: { ...b.ai!, state, move: mv, t: 0.2 } } as BossEntity, sim.def), false, `${id} ${mv} ${state}`);
      }
    }
  }
});

