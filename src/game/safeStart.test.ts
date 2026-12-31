/**
 * Worlds 8-10's safe start (WIP-6): the first SAFE_START px from the spawn of every running stage are plain ground, with no pit, zone,
 * river or animal (an animal's patch or a flier's sky included), so a new player who just runs right keeps his lives. Before the fix 210
 * of 324 builds had something there, and running right from the start of 8-2, 9-3 and 10-1 lost a life in the first 5 seconds every time.
 * One other start is as safe (the lead, 2026-12-26): a BOUGH THAT HOLDS HIM at its end (a sleepwalk row's `ends`). Its ground may end there; the engine then has to show that nothing he does up there costs him anything.
 * And so is one OVER SOFT WATER (8-4, DIRECT-68, 2026-12-26): he runs off it, falls in with a splash, and stands on the bough he left. The same engine has to show it: no heart, no life, and never set back further than that (SOFT_BACK).
 * And one whose FIRST LAVA IS FREE (9-5, the lead, 2026-12-30): the rule is the same, nothing there hurts, and the engine measures it: at every plate of that road he comes down on it twice and sinks, runs off it and hops off it, and it costs no
 * heart and no life, and he stands again on the plate he left. The first lava that does cost lies past SAFE_START, and past two plates or more that have sunk under him for nothing.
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
  if (x < to && !holdsAt(st, x) && !softUnder(st) && !walled(st) && !freeRoad(st)) out.push(`the ground ends at ${Math.round(x)}`);
  return out;
}

/** the floor he starts on ends at x, and holds him there: he cannot run off it */
function holdsAt(st: GeneratedStage & { spawnY?: number }, x: number): boolean {
  const row = st.sleepwalk; return [...(row?.ends ?? []), ...(row?.ground?.up?.ends ?? [])].some((e) => e.dir > 0 && Math.abs(e.x - x) < 1 && Math.abs(e.y - (st.spawnY ?? 0)) < 1);
}
/** he begins in a shaft (riseHeat.ts: 9-2): solid rock from over his head down to his floor, left and right of him, both within SAFE_START: he cannot come to where the ground ends */
function walled(st: GeneratedStage & { spawnY?: number }): boolean {
  const y = st.spawnY ?? 0, wall = (from: number, to: number) => st.platforms.some((p) => p.type === 'solid' && !p.broken && p.x >= from && p.x + p.width <= to && p.y <= y - 600 && p.y + p.height >= y - 1);
  return !!st.rises?.length && wall(st.spawnX - SAFE_START, st.spawnX) && wall(st.spawnX, st.spawnX + SAFE_START);
}
/** under every bough of this stage lies water that only wets him (homeFlowers.ts: 8-4) */
const softUnder = (st: GeneratedStage): boolean => !!st.homeFlowers;
/** his first road lies over lava that costs him nothing (plateRoad.ts `free`: 9-5), it reaches past SAFE_START, and two plates or more lie in it */
const freeRoad = (st: GeneratedStage): boolean => { const r = st.flips?.[0]?.road; return !!r?.free && r.x1 >= st.spawnX + SAFE_START && r.plates.filter((q) => !q.black && q.x > st.spawnX && q.x < st.spawnX + SAFE_START).length >= 2; };
/** ... and he stands again on the bough he fell from, or so far at most from where he last stood (px); or, gone the wrong way (behind where he began), where he began */
const SOFT_BACK = 400;
/** is it such a start: its ground ends within SAFE_START, and it is let through only because it holds him, or because he falls soft */
const endsEarly = (st: GeneratedStage & { spawnY?: number }): boolean => st.platforms.some((p) => p.x <= st.spawnX && p.x + p.width >= st.spawnX && p.x + p.width < st.spawnX + SAFE_START && Math.abs(p.y - (st.spawnY ?? 0)) < 1 && (holdsAt(st, p.x + p.width) || softUnder(st) || walled(st)));
/** the engine, fetched only when it is asked for (the stages above are read without a drawing surface, as they always were) */
const engine = async () => { await import('./headlessDom.ts'); return { ...(await import('./realPlay.ts')), ...(await import('./direct/chairsToy.ts')) }; };
/** what a new player does up there, 8 s each: only right, only left, and hopping off its end */
const THUMBS: Array<[string, (k: number) => Record<string, boolean>]> = [['running right', () => ({ right: true })], ['running left', () => ({ left: true })], ['hopping right', (k) => ({ right: true, press: k % 24 === 0, jump: k % 24 < 10 })], ['jumping twice, right', (k) => ({ right: true, press: k % 40 === 0 || k % 40 === 12, jump: k % 40 < 24 })]];
/** what that costs him in the engine, his invincible time off (empty: nothing). Easy takes no heart for a fall out of the world: there it is the way he is set back that tells */
function costs(play: () => RealPlay, soft = false): string[] {
  return THUMBS.flatMap(([name, keys]) => {
    const r = play(), lives = () => (r.e as unknown as { lives: number }).lives; r.safe = false; r.p.invincibleTimer = 0; r.frame({}); const hp0 = r.p.hp, lives0 = lives(); let hp = hp0, least = lives0, back = 0, stood = r.p.x; const began = r.p.x, under = () => (r.e.platforms as Array<{ id: number; x: number; y: number; width: number }>).find((q) => Math.abs(q.y - r.p.y) < 6 && q.x - 20 <= r.p.x && q.x + q.width + 20 >= r.p.x)?.id; let bough = under();
    for (let k = 0; k < 240; k++) { const { x, y } = r.p; r.frame(keys(k)); if (Math.hypot(r.p.x - x, r.p.y - y) > 250 && !(soft && (Math.abs(r.p.x - stood) <= SOFT_BACK || (bough !== undefined && under() === bough) || (x < began && Math.abs(r.p.x - began) < 100)))) back++; if (r.p.grounded) { stood = r.p.x; bough = under() ?? bough; } hp = Math.min(hp, r.p.hp); least = Math.min(least, lives()); }
    return hp < hp0 || least < lives0 || back ? [`${name}: hearts ${hp0} to ${hp}, lives ${lives0} to ${least}, set back ${back} times`] : [];
  });
}

/** what the free road costs him after all (empty: nothing), and whether the first lava past it does cost (Normal) */
function freeFaults(play: () => RealPlay, diff: 'normal' | 'easy'): string[] {
  const out: string[] = [], n = play().stage.flips![0].road!.plates.length; let sank = 0;
  for (let k = 0; k < n; k++) for (const how of ['stands', 'runs right', 'runs left', 'hops off'] as const) {
    const r = play(), f = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'flip') as unknown as { roads: Array<{ fell: number; on: number; row: { lava: number; plates: Array<{ x: number; y: number }> } }> }, road = f.roads[0], at = road.row.plates[k], lives = () => (r.e as unknown as { lives: number }).lives; r.safe = false; r.p.invincibleTimer = 0;
    for (let i = 0; i < 15; i++) r.frame({}); const hp = r.p.hp, had = lives(); Object.assign(r.p, { x: at.x, y: at.y - 1, vx: 0, vy: 0 }); for (let i = 0; i < 5; i++) r.frame({}); if (road.on !== k) { out.push(`plate ${k}: he does not stand on it`); continue; }
    // (it is black under him at his first landing: he comes down on it a second time, and stands)
    let left = { x: r.p.x, y: r.p.y }, t = 0; for (; t < 240 && !road.fell; t++) { if (r.p.grounded) left = { x: r.p.x, y: r.p.y }; r.frame(how === 'stands' ? { press: t === 0, jump: t < 3 } : how === 'runs right' ? { right: true } : how === 'runs left' ? { left: true } : { right: true, press: t === 0, jump: t < 6 }); }
    if (!road.fell) { if (how === 'stands' && !r.stage.platforms.some((q) => q.y >= at.y && q.y < road.row.lava && at.x > q.x && at.x < q.x + q.width && q.height > 30)) out.push(`plate ${k}: it never sank under him`); continue; } /* (one that lies on the rock drops him nowhere) */ if (how === 'stands') sank++;
    for (let i = 0; i < 60; i++) r.frame({}); if (r.p.hp < hp || lives() < had) out.push(`plate ${k}, he ${how}: hearts ${hp} to ${r.p.hp}, lives ${had} to ${lives()}`); if (Math.hypot(r.p.x - left.x, r.p.y - left.y) > 60) out.push(`plate ${k}, he ${how}: set back to ${Math.round(r.p.x)}, ${Math.round(r.p.y)}, not where he left (${Math.round(left.x)}, ${Math.round(left.y)})`);
  }
  if (sank < 2) out.push(`only ${sank} plates sank under him for nothing`);
  // (planted: the same lava, not free, costs a heart on Normal: so the measure can say no)
  if (diff === 'normal') { const r = play(), road = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'flip') as unknown as { roads: Array<{ fell: number; row: { free?: true; plates: Array<{ x: number; y: number }> } }> }, q = road.roads[0]; q.row = { ...q.row, free: undefined }; r.safe = false; r.p.invincibleTimer = 0; for (let i = 0; i < 15; i++) r.frame({}); const hp = r.p.hp, at = q.row.plates[1]; Object.assign(r.p, { x: at.x, y: at.y - 1, vx: 0, vy: 0 }); for (let i = 0; i < 160 && !q.fell; i++) r.frame({ press: i === 6, jump: i > 5 && i < 9 }); for (let i = 0; i < 60; i++) r.frame({}); if (r.p.hp !== hp - 1) out.push(`planted: lava that is not free costs ${hp - r.p.hp} hearts`); }
  return out;
}

test('Worlds 8-10: nothing that hurts in the first 1,300 px of a running stage, on every layout and both difficulties', async () => {
  const stages = generateAllLevels().filter((l) => l.worldIndex >= 8 && !l.secret && l.objectiveType !== 'boss_lair' && l.objectiveType !== 'ascent');
  assert.ok(stages.length >= 20);
  let free = 0; const bad: string[] = [], held: Array<[(typeof stages)[number], number | null, 'normal' | 'easy', boolean]> = [];
  for (const cfg of stages) {
    for (const seed of [null, 1, 2]) {
      for (const diff of ['normal', 'easy'] as const) {
        setLayoutVariant(seed);
        const st = generateStage({ ...cfg, unlocked: true }, diff);
        setLayoutVariant(null);
        const what = inTheStart(st as never);
        if (!what.length && endsEarly(st as never)) held.push([cfg, seed, diff, softUnder(st)]);
        if (what.length) bad.push(`${cfg.id} layout ${seed ?? 'designed'} ${diff}: ${what.join(', ')}`);
      }
    }
  }
  if (held.length) {
    const { RealPlay } = await engine();
    for (const [cfg, seed, diff, soft] of held) { setDifficulty(diff); for (const c of costs(() => new RealPlay(cfg.id, seed as number, { ...cfg, unlocked: true }), soft)) bad.push(`${cfg.id} layout ${seed ?? 'designed'} ${diff}: ${c}`); }
    setDifficulty('normal');
  }
  // (the free lava, measured: every plate of that road, both settings: he stands on it till it sinks, runs off it to either side, hops off it. No heart, no life, back on the plate he left; and the next road's lava does cost)
  for (const cfg of stages) if (freeRoad(generateStage({ ...cfg, unlocked: true }, 'normal'))) { const { RealPlay } = await engine(); for (const diff of ['normal', 'easy'] as const) { setDifficulty(diff); bad.push(...freeFaults(() => new RealPlay(cfg.id, 1), diff).map((q) => `${cfg.id} ${diff}: ${q}`)); } setDifficulty('normal'); free++; }
  assert.equal(free, 1, '9-5, and no other');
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

test('a start over soft water passes, on both difficulties; and it is caught when an animal, a zone or a river is planted there, when the water is taken away, when a fall costs him a heart, and when it sets him far back', async () => {
  const { RealPlay } = await engine(), cfg = generateAllLevels().find((l) => l.id === '8-4')!;
  type Back = (x: number, y: number, as: 'loss' | 'way', paid?: boolean) => void;
  /** 8-4 in the engine, what a fall does to him changed */
  const play = (change?: (r: RealPlay, was: Back) => Back) => () => { const r = new RealPlay('8-4', 1), host = (r.e as unknown as { pieceHost: { setBack: Back } }).pieceHost; if (change) host.setBack = change(r, host.setBack.bind(host)); return r; };
  for (const diff of ['normal', 'easy'] as const) {
    setDifficulty(diff); const st = generateStage({ ...cfg, unlocked: true }, diff);
    assert.ok(softUnder(st) && endsEarly(st), `${diff}: it is such a start`); assert.deepEqual(inTheStart(st), [], diff);
    let fell = 0; assert.deepEqual(costs(play((_r, was) => (...a) => { fell++; was(...a); }), true), [], diff); assert.ok(fell > 0, `${diff}: he did fall in`);
    const x = st.spawnX + 600, y = st.spawnY ?? 0; assert.deepEqual(inTheStart({ ...st, enemies: [{ type: 'boar', x, y, patrolMinX: x - 40, patrolMaxX: x + 40 } as never] }), [`boar@${Math.round(x)}`]);
    assert.deepEqual(inTheStart({ ...st, zones: [{ kind: 'thorns', x0: x }] } as never), [`zone thorns@${Math.round(x)}`]); assert.deepEqual(inTheStart({ ...st, rivers: [{ x0: x }] } as never), [`river@${Math.round(x)}`]);
    assert.equal(inTheStart({ ...st, homeFlowers: undefined }).length, 1, `${diff}: no water, no soft fall`);
    assert.ok(costs(play((r, was) => (...a) => { was(...a); r.p.hp--; }), true).length, `${diff}: a fall that takes a heart`);
    assert.ok(costs(play((_r, was) => (bx, by, ...a) => was(bx - 900, by, ...a)), true).length, `${diff}: a fall that sets him far back`);
  }
  setDifficulty('normal');
});

test('a start in a shaft passes: rock on both sides holds him, and 8 s of any thumb cost him nothing; with one wall away, or an animal in it, it is caught', async () => {
  const { RealPlay } = await engine(), cfg = generateAllLevels().find((l) => l.id === '9-2')!;
  for (const diff of ['normal', 'easy'] as const) {
    setDifficulty(diff); const st = generateStage({ ...cfg, unlocked: true }, diff); assert.ok(endsEarly(st)); assert.deepEqual(inTheStart(st), []); assert.deepEqual(costs(() => new RealPlay('9-2', 1)), []);
    const y = st.spawnY ?? 0, open = { ...st, platforms: st.platforms.filter((p) => !(p.x > st.spawnX && p.width < 60 && p.y <= y - 600 && p.y + p.height >= y - 1)) }; assert.equal(inTheStart(open).length, 1, `${diff}: no wall at his right`);
    assert.deepEqual(inTheStart({ ...st, enemies: [{ type: 'boar', x: st.spawnX + 200, y, patrolMinX: st.spawnX + 160, patrolMaxX: st.spawnX + 240 } as never] }), [`boar@${Math.round(st.spawnX + 200)}`]);
  }
  setDifficulty('normal');
});
