/**
 * Every attack is seen coming (2026-10-26, QA play of 1-10): Venom Fang's lunge has a rear-back of at least 0.6 s with a hiss,
 * and Dot's tip for it comes well before the first one.
 * The idle gap and the on-screen wind-ups are checked in the real fights in bossFair.test.ts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BossPlay } from './bossPlay.ts';
import { venomPose, VF } from './venomFang.ts';
import { hitLabel, hitsLeft } from './bossHits.ts';
import { bodyHurts } from './bossAI.ts';
import type { BossEntity } from './types.ts';

test("1-10: Dot's tip comes before the first lunge, which rears back for at least 0.6 s with a hiss", () => {
  const sim = new BossPlay('1-10');
  sim.skipEntrance();
  for (let i = 0; i < 30 * 30 && sim.tells.filter((t) => t.move === 'sweep').length < 3; i++) sim.frame();
  const tip = sim.guides.find((g) => /rears back/i.test(g.text));
  assert.ok(tip, "Dot's lunge tip was never said");
  const lunges = sim.tells.filter((t) => t.move === 'sweep');
  assert.ok(lunges.length >= 2);
  assert.ok(lunges[0].t0 - tip.t >= 3, `the first lunge came ${(lunges[0].t0 - tip.t).toFixed(1)} s after Dot's tip`);
  for (const l of lunges.slice(0, -1)) assert.ok(l.dur >= 0.6, `a wind-up of ${l.dur.toFixed(2)} s`);
  // (his hiss as he rears back is his own tell sound: audio.ts playBossTell, SN-4)
  assert.match(readFileSync(new URL('./engine.ts', import.meta.url), 'utf8'), /sound\.playBossTell\(/);
  // the head draws up and back over the first 0.6 s of the wind-up, so it reads as a rear-back, not a twitch
  assert.ok(VF.rear >= 0.6);
  const b = sim.boss;
  const at = (t: number) => venomPose({ ...b, ai: { ...b.ai!, state: 'tell', move: 'sweep', t } } as BossEntity, sim.arena.floor, 0);
  const moved = (t: number) => Math.hypot(at(t).jx - at(0).jx, at(t).jy - at(0).jy);
  const rise = moved(VF.rear);
  const half = moved(VF.rear / 2);
  assert.ok(rise > 80 && half < rise * 0.85, `the head moves ${rise.toFixed(0)} px (half way ${half.toFixed(0)})`);
});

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

test("2-10 on a fresh phone: Dot's first-time tips are said (the opening, and each move the first time), and the new look keeps them", async () => {
  const { swapLine } = await import('./dotLines.ts');
  const sim = new BossPlay('2-10');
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
    const sw = swapLine(w, '2-10');
    assert.ok(!sw || sw.text, `the new look cuts "${w}"`);
  }
});

test('1-10 upright: the tree, the stump and the vine stay in view through every lunge', () => {
  const sim = new BossPlay('1-10', false, { w: 390, h: 844 });
  sim.skipEntrance();
  const a = sim.arena;
  const c = sim.e.camera as { x: number; viewportWidth: number };
  let lunges = 0;
  let quiet = 0;
  // Pokey goes to different spots through the fight (by the tree, the stump, the middle, near the coils)
  const spots = [a.left + 40, a.left + 400, a.left + 800, a.left + 1100];
  for (let i = 0; i < 30 * 40; i++) {
    const x = spots[Math.floor(i / 150) % spots.length];
    sim.frame(Math.abs(sim.p.x - x) > 20 ? (sim.p.x < x ? { right: true } : { left: true }) : {});
    const st = sim.boss.ai!.state;
    // (not just after he is hurt or comes back from a lost life: the view snaps to him then and eases back)
    if ((sim.p as { invincibleTimer: number }).invincibleTimer > 0) quiet = 30;
    if (quiet > 0) quiet--;
    else if ((st === 'tell' || st === 'act') && sim.boss.ai!.move === 'sweep' && sim.boss.ai!.t > 0.4) {
      lunges++;
      const v0 = c.x, v1 = c.x + c.viewportWidth;
      for (const dx of [20, 330, 660]) assert.ok(a.left + dx > v0 && a.left + dx < v1, `refuge at ${dx} out of view (${Math.round(v0 - a.left)}..${Math.round(v1 - a.left)}) with Pokey at ${Math.round(sim.p.x - a.left)}`);
    }
  }
  assert.ok(lunges > 10);
});

test("1-10: his coils never hurt by touch, and Dot's cracking-stump line waits until Pokey stands on the cracking stump", () => {
  const sim = new BossPlay('1-10');
  sim.skipEntrance();
  const b = sim.boss;
  for (const mv of Object.keys(sim.def.moves)) {
    for (const [state, t] of [['tell', 0.8], ['act', 0.2], ['rec', 0.2], ['idle', 0]] as const) {
      assert.equal(bodyHurts({ ...b, ai: { ...b.ai!, state, move: mv, t } } as BossEntity, sim.def), false, `${mv} ${state}`);
    }
  }
  assert.equal(sim.def.guide?.[3], undefined, 'no cracking line at the phase change');
  // into phase 3, on open ground: nothing said about the stump
  b.hp = Math.floor(b.maxHp * 0.3);
  for (let i = 0; i < 90; i++) sim.frame();
  const crack = sim.def.crackTip!;
  assert.ok(!sim.guides.some((g) => g.text === crack), 'said while on open ground');
  // up on the stump: said
  const stump = (sim.e.platforms as Array<{ x: number; y: number; width: number; crackFrom?: number }>).find((p) => p.crackFrom !== undefined)!;
  sim.p.x = stump.x + stump.width / 2;
  sim.p.y = stump.y - 30;
  sim.p.vy = 0;
  for (let i = 0; i < 30; i++) sim.frame();
  assert.ok(sim.guides.some((g) => g.text === crack), 'not said on the cracking stump');
});

test("2-10: a move's first wind-up, when Dot names it, runs long enough to read her line before it strikes", () => {
  const sim = new BossPlay('2-10');
  sim.skipEntrance();
  const moves = { ...sim.def.moves };
  for (const k of Object.keys(sim.def.moves)) if (k !== 'tailWhip') delete (sim.def.moves as Record<string, unknown>)[k];
  try {
    for (let i = 0; i < 30 * 30 && sim.tells.length < 3; i++) sim.frame(i % 60 < 30 ? { left: true } : { right: true });
    const [first, second] = sim.tells;
    assert.ok(first.dur >= 1.5, `the first tail winds up for ${first.dur.toFixed(2)} s`);
    assert.ok(Math.abs(second.dur - sim.def.moves.tailWhip.tell) < 0.1, `later ones for ${second.dur.toFixed(2)} s`);
    const tip = sim.guides.find((g) => /^Tail!/.test(g.text))!;
    assert.ok(tip && tip.t <= first.t0 + 0.05, 'the tip comes as the wind-up begins');
  } finally {
    Object.assign(sim.def.moves, moves);
  }
});

test("2-10, 4-10 and 5-10: the body never hurts by touch while the boss winds up (QA, Matt's 2up4: 4 of 8 hearts in 2-10 were touching a winding-up caiman)", () => {
  for (const id of ['2-10', '4-10', '5-10']) {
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
  // 2-10: the body itself never hurts; the roll and the whip carry their own strike boxes once the move begins
  const croc = new BossPlay('2-10');
  croc.skipEntrance();
  for (const mv of Object.keys(croc.def.moves)) {
    assert.equal(bodyHurts({ ...croc.boss, ai: { ...croc.boss.ai!, state: 'act', move: mv, t: 0.1 } } as BossEntity, croc.def), false, `2-10 ${mv} act`);
  }
});

test('2-10: Pokey standing against the caiman through his wind-ups is never hurt before a move begins', () => {
  const sim = new BossPlay('2-10');
  sim.skipEntrance();
  const log = (sim.e as unknown as { bossHurtLog: Array<{ by: string; state: string; move: string | null }> }).bossHurtLog;
  let tells = 0;
  let was = '';
  for (let i = 0; i < 30 * 60; i++) {
    // glued to his side, with no safe time after a hit (so every touch that would hurt is logged)
    const b = sim.boss;
    sim.p.x = b.x - b.width / 2 + 10;
    sim.p.y = sim.arena.floor - sim.p.height;
    sim.p.vx = 0;
    sim.p.invincibleTimer = 0;
    sim.p.hp = sim.p.maxHp;
    sim.frame();
    const st = sim.boss.ai?.state ?? '';
    if (st === 'tell' && was !== 'tell') tells++;
    was = st;
  }
  assert.ok(tells >= 5, `only ${tells} wind-ups in a minute`);
  assert.deepEqual(log.filter((h) => h.state === 'tell' && !h.by.startsWith('hazard')), [], 'hurt during a wind-up');
  assert.ok(!log.some((h) => h.by === 'body'), 'hurt by touching his body');
  // (and the moves themselves still land: the test would pass for a boss that never hurt)
  assert.ok(log.some((h) => h.state === 'act'), 'never hurt by a move either');
});
