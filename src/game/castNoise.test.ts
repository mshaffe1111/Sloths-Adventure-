// THE NOISE CHANNEL with no engine (ENG-NOISE; castPlay.ts noise/ring/soundAt, heroNoise.ts landingNoise): every noise reaches the
// cast on one channel in the order made; his punch is heard only from the world that teaches noise (roster.ts TAUGHT.noise), so no
// World 1 or World 2 stage hears a blow; quiet ground takes any fall without a sound; a sounding thing fired by the stage is heard as
// a struck one is. The played rows are gen2/noiseRow.test.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CastPlay, type CastHero } from './castPlay.ts';
import type { CastData, SoundPost } from './castPlay.types.ts';
import { LOUD, landingNoise, punchNoise } from './heroNoise.ts';
import { TAUGHT } from './predators/roster.ts';
import type { Enemy, Platform } from './types.ts';

const DT = 1 / 30;
const floor = { id: 1, x: 0, y: 400, width: 2400, height: 30, type: 'solid' } as Platform;
const ocelot = (over: Partial<Enemy> = {}): Enemy => ({
  id: 700, type: 'ocelot', x: 1000, y: 385, vx: 0, vy: 0, width: 52, height: 30, hp: 1, maxHp: 1, facing: -1, patrolMinX: 0, patrolMaxX: 2400,
  attackCooldown: 0, telegraphTimer: 0, isAttacking: false, animTimer: 0, hitFlashTimer: 0, defeated: false, koTimer: 0, behaviorTimer: 0, ...over,
} as Enemy);
const hero = (over: Partial<CastHero> = {}): CastHero => ({ x: 400, y: 400, vx: 0, vy: 0, facing: 1, grounded: true, holding: false, ...over });
const stone: SoundPost = { x: 600, y: 400, w: 60, h: 70, sound: 'bell' };
const cast = (world: number, e: Enemy[], sounds: SoundPost[] = []) => new CastPlay({ kinds: ['ocelot'], traps: [], sounds } as CastData, e, [floor], world);

test('quiet ground: no landing noise from any fall; other ground as before (heroNoise.landingNoise reads the ground)', () => {
  for (const fell of [LOUD.landing.soft + 1, 400, 2000]) {
    assert.equal(landingNoise(0, 0, 0, fell, { quiet: true }), null, `${fell} px onto quiet ground`);
    assert.deepEqual(landingNoise(0, 0, 0, fell, { quiet: false }), landingNoise(0, 0, 0, fell), `${fell} px onto other ground: unchanged`);
    assert.ok(landingNoise(0, 0, 0, fell, null)?.r, 'no ground named: as before');
  }
  assert.equal(landingNoise(0, 0, 0, 400)!.r, 360, 'a 400 px fall carries 360 px (180 + 200 x 0.9)');
});

test('his punch is heard only from the world that teaches noise: no World 1 or 2 cast hears a blow (nothing shipped moves)', () => {
  assert.equal(TAUGHT.noise, 3);
  // (World 1's snake: the one kind every world's cast may name, asleep 200 px off)
  for (const world of [1, 2, 3, 4]) {
    const e = ocelot({ type: 'snake', asleep: true });
    const c = new CastPlay({ kinds: ['snake'], traps: [] } as CastData, [e], [floor], world);
    assert.ok(e.kit?.asleep, `world ${world}: the kit runs it, asleep`);
    c.step(hero(), DT, 0, false);
    c.noise(punchNoise(1000 - 200, 400, DT));
    const r = c.step(hero(), DT, DT, false);
    const loud: boolean = world >= TAUGHT.noise;
    assert.deepEqual(r.heard.map((n) => n.from), loud ? ['punch'] : [], `world ${world}`);
    assert.equal(!e.kit!.asleep, loud, `world ${world}: the sleeper 200 px off ${loud ? 'wakes' : 'sleeps on'}`);
  }
});

test('one channel, in the order made: his landing first, then what was made since the last step; heard once, never again', () => {
  const e = ocelot({ asleep: true, x: 5000 });
  const c = cast(3, [e], [stone]);
  c.step(hero({ grounded: false, y: 0 }), DT, 0, false);
  c.noise(punchNoise(400, 400, DT));
  c.ring(0, DT);
  const r = c.step(hero({ grounded: true, y: 400 }), DT, DT, false);
  assert.deepEqual(r.heard.map((n) => n.from), ['landing', 'punch', 'bell']);
  assert.equal(r.landed?.from, 'landing');
  assert.deepEqual(c.step(hero(), DT, 2 * DT, false).heard, [], 'the next step hears nothing new');
});

test('a sounding thing the stage FIRES (ring) is heard as a struck one is: its bell at its place draws an awake ocelot to it', () => {
  const e = ocelot();
  const c = cast(3, [e], [stone]);
  c.step(hero({ x: 100 }), DT, 0, false);
  const n = c.ring(0, DT)!;
  assert.deepEqual({ x: n.x, y: n.y, r: n.r, from: n.from }, { x: stone.x, y: stone.y, r: LOUD.bell.r, from: 'bell' });
  c.step(hero({ x: 100 }), DT, DT, false);
  assert.ok(e.kit!.drawn && e.kit!.goalX === stone.x, 'drawn to the stone (core.ts hear)');
  assert.equal(c.ring(5, DT), null, 'no such thing: nothing made');
});

test('a blow\'s box finds the sounding thing it reaches (its box over the surface it stands on), and none it misses', () => {
  const c = cast(3, [], [stone]);
  assert.equal(c.soundAt({ x: 560, y: 350, w: 20, h: 20 }), 0, 'its left edge, chest high');
  assert.equal(c.soundAt({ x: 520, y: 350, w: 20, h: 20 }), -1, 'short of it');
  assert.equal(c.soundAt({ x: 590, y: 300, w: 20, h: 20 }), -1, 'over its top');
  assert.equal(c.soundAt({ x: 590, y: 402, w: 20, h: 20 }), -1, 'under the surface it stands on');
  assert.equal(cast(3, [], [{ ...stone, x: NaN }]).soundAt({ x: 560, y: 350, w: 20, h: 20 }), -1, 'a post with no place is never laid');
});

test('a flag clears what was made and not yet heard (castPlay.ts calm)', () => {
  const e = ocelot({ asleep: true });
  const c = cast(3, [e]);
  c.noise(punchNoise(900, 400, 0));
  c.calm(false);
  assert.deepEqual(c.step(hero(), DT, DT, false).heard, []);
  assert.ok(e.kit!.asleep);
});

test('the seam: the cast takes { way, x, y, r } events (CastEvent); a noise way reaches it as noise() does, in order, from World 3 on', () => {
  const e = ocelot({ asleep: true, x: 1000 });
  const c = cast(3, [e]);
  c.step(hero(), DT, 0, false);
  c.take({ way: 'noise', ...punchNoise(1000 - LOUD.punch.r - 40, 400, DT) });
  c.take({ way: 'noise', ...punchNoise(1000 - 200, 400, DT) });
  const r = c.step(hero(), DT, DT, false);
  assert.deepEqual(r.heard.map((n) => n.x), [1000 - LOUD.punch.r - 40, 800], 'both heard, in the order taken');
  assert.equal(r.woke, 1, 'the one in reach wakes it; the one past 240 px does not');
  assert.ok(!e.kit!.asleep);
  // before the world that teaches noise, a punch event is dropped at the seam (as noise() drops it)
  const e2 = ocelot({ type: 'snake', asleep: true });
  const c2 = new CastPlay({ kinds: ['snake'], traps: [] } as CastData, [e2], [floor], 2);
  c2.step(hero(), DT, 0, false);
  c2.take({ way: 'noise', ...punchNoise(800, 400, DT) });
  assert.deepEqual(c2.step(hero(), DT, DT, false).heard, [], 'World 2: no blow is heard');
});

// THE CALL's rule (ENG-LINE31-k, the lead's ruling (a), PICKS-33-35.md:9 "the noise calls the prowler into the sleepy mushrooms"): the
// animal is only ever CALLED into the cloud. Its own round ends before the patch; a bell's call walks it along its own FLOOR past its
// round's end to the stone, and the patch there sends it home (core.ts drawn). Toy: floor 0-2400, the ocelot home at 1000 on its round
// 1000-1400; the stone and the spore patch (reach 90) at 750, the cloud 650-850, short of the round. Planted: CALL.toRound (the call
// clamped to the round, as before): never cleared. The luck clear (the lureBots toy's: the ocelot hunting HIM, held short of the stone,
// walks into the patch), planted: a round that runs into the patch is cleared with no ring; the round short of it never is.
test('a bell calls the ocelot along its floor past its round\'s end into the patch, which clears it; clamped to its round (the plant) it never reaches it; its own hunt never does', async () => {
  const { CALL } = await import('./predators/core.ts');
  const patch = { x: 750, y: 400, fear: 'spore', reach: 90 };
  // (the patch's cloud, out the whole time: the toy judges where the ocelot goes, not the cloud's clock)
  const cloud = { kind: 'spore' as const, x0: 650, x1: 850, top: 0, bottom: 410, baseY: 400, dir: 1 as const, period: 10, warn: 0, active: 10, offset: 0, force: 0 };
  const run = (o: { ring: boolean; round: [number, number]; heroX: number; loud?: boolean }) => {
    const e = ocelot({ patrolMinX: o.round[0], patrolMaxX: o.round[1], x: 1000 });
    const c = new CastPlay({ kinds: ['ocelot'], traps: [], sounds: [{ ...stone, x: 750 }], lures: [patch] } as CastData, [e], [floor], 3, [], [cloud]);
    let minX = Infinity, t = 0;
    c.step(hero({ x: o.heroX }), DT, t, false);
    if (o.ring) c.ring(0, DT);
    // (his own noise where he stands: a hunter at rest comes looking for him, core.ts hear)
    if (o.loud) c.noise(landingNoise(o.heroX, 400, DT, 2000)!);
    for (let i = 0; i < 30 * 12; i++) { t += DT; c.step(hero({ x: o.heroX }), DT, t, false); minX = Math.min(minX, e.kit!.x); }
    const m = (c as unknown as { members: Array<{ e: Enemy; cleared: boolean; s: { beatenBy?: string | null } }> }).members[0];
    return { cleared: m.cleared, by: m.s.beatenBy, minX: Math.round(minX) };
  };
  // (he stands far off, behind the ocelot's back: only the bell moves it)
  const called = run({ ring: true, round: [1000, 1400], heroX: 2300 });
  assert.ok(called.cleared && called.by === 'lure' && called.minX <= 750 + 90, `called in and cleared: ${JSON.stringify(called)}`);
  CALL.toRound = true;
  try {
    const planted = run({ ring: true, round: [1000, 1400], heroX: 2300 });
    assert.ok(!planted.cleared && planted.minX >= 1000 - 1, `the plant (the call clamped to its round) still reaches the patch: ${JSON.stringify(planted)}`);
  } finally {
    CALL.toRound = false;
  }
  // (its own hunt of HIM, held short of the stone past the patch, stops at its round's end: no clear with no ring)
  const hunt = run({ ring: false, round: [1000, 1400], heroX: 600, loud: true });
  assert.ok(!hunt.cleared && hunt.minX >= 1000 - 1, `cleared or in the patch with no ring (a luck clear) on a round short of it: ${JSON.stringify(hunt)}`);
  // (the luck clear, planted: a round that runs into the patch, and its hunt of him there clears it with no ring)
  const luck = run({ ring: false, round: [0, 2400], heroX: 600, loud: true });
  assert.ok(luck.cleared && luck.by === 'lure', `the planted luck clear (a round into the patch) was not cleared, so the toy cannot see one: ${JSON.stringify(luck)}`);
});
