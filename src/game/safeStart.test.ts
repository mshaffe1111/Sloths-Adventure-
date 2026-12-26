/**
 * Worlds 8-10's safe start (WIP-6): the first SAFE_START px from the spawn of every running stage are plain ground, with no pit, zone,
 * river or animal (an animal's patch or a flier's sky included), so a new player who just runs right keeps his lives. Before the fix 210
 * of 324 builds had something there, and running right from the start of 8-2, 9-3 and 10-1 lost a life in the first 5 seconds every time.
 * One other start is as safe (the lead, 2026-12-26): a BOUGH THAT HOLDS HIM at its end (a sleepwalk row's `ends`). Its ground may end there; the engine then has to show that nothing he does up there costs him anything.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import type { DirectLayout } from './direct/lay.ts';
import { SLEEP_TOY, sleepPainted } from './direct/sleepwalkHarness.ts';
import { setDifficulty } from './difficulty.ts';
import type { RealPlay } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, setLayoutVariant, SAFE_START } from './stageGenerator.ts';
import type { GeneratedStage } from './stageGenerator.ts';

/** what stands in the first SAFE_START px of a stage (empty: safe) */
function inTheStart(st: GeneratedStage & { zones?: Array<{ x0: number; kind: string }>; rivers?: Array<{ x0: number }>; spawnY?: number }): string[] {
  const sx = st.spawnX, to = sx + SAFE_START, out: string[] = [];
  for (const z of st.zones ?? []) if (z.x0 < to) out.push(`zone ${z.kind}@${Math.round(z.x0)}`);
  for (const r of st.rivers ?? []) if (r.x0 < to) out.push(`river@${Math.round(r.x0)}`);
  for (const e of st.enemies) if (Math.min(e.x, e.patrolMinX ?? e.x) < to) out.push(`${e.type}@${Math.round(e.x)}`);
  // the ground runs unbroken from the spawn to the end of the safe start
  const y = st.spawnY ?? 0;
  let x = sx;
  for (const p of st.platforms.filter((q) => q.type !== 'fragile' && q.type !== 'bouncy' && q.y >= y - 400 && q.y <= y + 60).sort((a, b) => a.x - b.x)) {
    if (p.x > x + 1) break;
    x = Math.max(x, p.x + p.width);
  }
  if (x < to && !holdsAt(st, x)) out.push(`the ground ends at ${Math.round(x)}`);
  return out;
}

/** the floor he starts on ends at x, and holds him there: he cannot run off it */
function holdsAt(st: GeneratedStage & { spawnY?: number }, x: number): boolean {
  const row = st.sleepwalk; return [...(row?.ends ?? []), ...(row?.ground?.up?.ends ?? [])].some((e) => e.dir > 0 && Math.abs(e.x - x) < 1 && Math.abs(e.y - (st.spawnY ?? 0)) < 1);
}
/** is it such a start: its ground ends within SAFE_START, and it is let through only because it holds him */
const endsEarly = (st: GeneratedStage & { spawnY?: number }): boolean => st.platforms.some((p) => p.x <= st.spawnX && p.x + p.width >= st.spawnX && p.x + p.width < st.spawnX + SAFE_START && Math.abs(p.y - (st.spawnY ?? 0)) < 1 && holdsAt(st, p.x + p.width));
/** the engine, fetched only when it is asked for: with a canvas in the house 8-4 builds another stage than the one read here */
const engine = async () => { await import('./headlessDom.ts'); return { ...(await import('./realPlay.ts')), ...(await import('./direct/chairsToy.ts')) }; };
/** what a new player does up there, 8 s each: only right, only left, and hopping off its end */
const THUMBS: Array<[string, (k: number) => Record<string, boolean>]> = [['running right', () => ({ right: true })], ['running left', () => ({ left: true })], ['hopping right', (k) => ({ right: true, press: k % 24 === 0, jump: k % 24 < 10 })], ['jumping twice, right', (k) => ({ right: true, press: k % 40 === 0 || k % 40 === 12, jump: k % 40 < 24 })]];
/** what that costs him in the engine, his invincible time off (empty: nothing). Easy takes no heart for a fall out of the world: there it is the way he is set back that tells */
function costs(play: () => RealPlay): string[] {
  return THUMBS.flatMap(([name, keys]) => {
    const r = play(), lives = () => (r.e as unknown as { lives: number }).lives; r.safe = false; r.p.invincibleTimer = 0; r.frame({}); const hp0 = r.p.hp, lives0 = lives(); let hp = hp0, least = lives0, back = 0;
    for (let k = 0; k < 240; k++) { const { x, y } = r.p; r.frame(keys(k)); if (Math.hypot(r.p.x - x, r.p.y - y) > 250) back++; hp = Math.min(hp, r.p.hp); least = Math.min(least, lives()); }
    return hp < hp0 || least < lives0 || back ? [`${name}: hearts ${hp0} to ${hp}, lives ${lives0} to ${least}, set back ${back} times`] : [];
  });
}

test('Worlds 8-10: nothing that hurts in the first 1,300 px of a running stage, on every layout and both difficulties', async () => {
  const stages = generateAllLevels().filter((l) => l.worldIndex >= 8 && !l.secret && l.objectiveType !== 'boss_lair' && l.objectiveType !== 'ascent');
  assert.ok(stages.length >= 20);
  const bad: string[] = [], held: Array<[(typeof stages)[number], number | null, 'normal' | 'easy']> = [];
  for (const cfg of stages) {
    for (const seed of [null, 1, 2]) {
      for (const diff of ['normal', 'easy'] as const) {
        setLayoutVariant(seed);
        const st = generateStage({ ...cfg, unlocked: true }, diff);
        setLayoutVariant(null);
        const what = inTheStart(st as never);
        if (!what.length && endsEarly(st as never)) held.push([cfg, seed, diff]);
        if (what.length) bad.push(`${cfg.id} layout ${seed ?? 'designed'} ${diff}: ${what.join(', ')}`);
      }
    }
  }
  if (held.length) {
    const { RealPlay } = await engine();
    for (const [cfg, seed, diff] of held) { setDifficulty(diff); for (const c of costs(() => new RealPlay(cfg.id, seed as number, { ...cfg, unlocked: true }))) bad.push(`${cfg.id} layout ${seed ?? 'designed'} ${diff}: ${c}`); }
    setDifficulty('normal');
  }
  assert.deepEqual(bad, []);
});

test('a start on a bough that holds him at its end passes, on both difficulties; and it is caught when an animal, a zone or a river is planted there, when the bough holds him no more, and when what lies below costs him', async () => {
  const { RealPlay, onChairToy } = await engine();
  type Lay = (d: DirectLayout) => DirectLayout; const same: Lay = (d) => d;
  // (what he lands on taken away: hopping off its end is then a fall out of the world)
  const noFloor: Lay = (d) => ({ ...d, beats: d.beats.map((b) => ({ ...b, floors: b.floors?.filter((f) => f.y < 1000) })) }), top = (d: DirectLayout) => (d.spawn as { floor: number }).floor;
  const loose: Lay = (d) => { const row = d.sleepwalk!, up = row.ground!.up!; return { ...d, sleepwalk: { ...row, ground: { ...row.ground!, up: { ...up, ends: up.ends!.filter((e) => e.y !== top(d)) } } } }; };
  for (const diff of ['normal', 'easy'] as const) {
    const on = <X>(lay: Lay, fn: () => X): X => onChairToy(SLEEP_TOY, (s) => lay(sleepPainted('level', s)), diff, fn), made = (lay: Lay) => on(lay, () => generateStage({ ...threadFixtureLevel(SLEEP_TOY), unlocked: true }, diff)), cost = (lay: Lay) => costs(() => on(lay, () => new RealPlay(SLEEP_TOY, 1)));
    const st = made(same); assert.ok(endsEarly(st), `${diff}: it is such a start`); assert.deepEqual(inTheStart(st), [], diff); assert.deepEqual(cost(same), [], diff);
    const x = st.spawnX + 600, y = st.spawnY ?? 0; assert.deepEqual(inTheStart({ ...st, enemies: [{ type: 'boar', x, y, patrolMinX: x - 40, patrolMaxX: x + 40 } as never] }), [`boar@${Math.round(x)}`]);
    assert.deepEqual(inTheStart({ ...st, zones: [{ kind: 'thorns', x0: x }] } as never), [`zone thorns@${Math.round(x)}`]); assert.deepEqual(inTheStart({ ...st, rivers: [{ x0: x }] } as never), [`river@${Math.round(x)}`]);
    const off = made(loose); assert.equal(endsEarly(off), false); assert.equal(inTheStart(off).length, 1, `${diff}: the bough holds him no more`); assert.ok(cost((d) => loose(noFloor(d))).some((c) => c.startsWith('running right')), `${diff}: and he runs off it to his cost`);
    assert.deepEqual(inTheStart(made(noFloor)), []); assert.ok(cost(noFloor).some((c) => c.startsWith('hopping right')), `${diff}: hopping off it costs him`); assert.ok(!cost(noFloor).some((c) => c.startsWith('running right')), `${diff}: running he is held`);
  }
  setDifficulty('normal');
});
