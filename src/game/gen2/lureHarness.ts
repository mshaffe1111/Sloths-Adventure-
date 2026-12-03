/**
 * THE CALL's toy (ENG-LURE, R-165.502), shared by w3Lure.test.ts and the bot toys that play it: one chime stone, one spore patch and one
 * ocelot laid by gen2 from World 3's OWN rows on 3-2's DRAFT row (World 3's own kit, a LEVEL row, laid along), with ONE test-only section
 * added to the row's pool here only. Lifted out of w3Lure.test.ts (box 2), as rootHarness.ts is for the root toy. On 3-2's row since box 3
 * (the lead's ruling, ENG-LURE-c): after ENG-CATCH (t-eng-w3 4f49571e0) 3-1's down tower lays the toy LEFTWARD, its sockets flip but its
 * spore span does not (pipeline.ts sporeZoneOn's call, sent to the lead), so the prowler's socket lands in the cloud; 3-3, the call's
 * stage, is a level row too (w3.ts W3_LEVEL_STAGES), and w3Noise.test.ts's call toy moved to 3-2's row the same way (R-165.564).
 */
import '../headlessDom.ts';
import { readied, readyDraft } from '../../../tools/engine/draft.ts';
import { generateAllLevels } from '../worldsData.ts';
import { buildGen2Stage } from './pipeline.ts';
import { LISTED } from './listed.ts';
import { soundSocket } from './soundLay.ts';
import { lureSocket } from './lureLay.ts';
import type { CreatureDef, SectionTemplate, WorldKit } from './types.ts';
import type { Enemy, LevelConfig, Platform } from '../types.ts';
import { W3_CAST, w3World } from './worlds/w3.ts';
import { toyBase } from './toyRowHarness.ts';

export const DRAFT = '3-2';
if (readied !== DRAFT) readyDraft(DRAFT);
export const cfg: LevelConfig = { ...generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!, unlocked: true };
export const realKit = LISTED[DRAFT].kit;
export const W3_OCELOT = W3_CAST.find((c) => c.enemy === 'ocelot')!;
/** the toy floor and the ocelot's lay cost (w3Noise.test.ts TOY_THREAT: a World 3 draft section's budget is under the ocelot's 3) */
export const TOY_W = 1000;
export const TOY_THREAT = 1;
/** the patch's clock: 3-3.md's teach patch (6.4 s, the cloud out 2.6 s) */
export const PATCH = { period: 6.4, warn: 1.0, active: 2.6 } as const;

/** THE CALL's rule (the lead's ruling (a), 12-02, ENG-LINE31-k; level.md World 3 notes; lureLay.ts callFaults): the animal is only ever
 *  CALLED into the cloud; its own round ends before the patch's reach, and the bell's call walks it along its floor past its round
 *  (core.ts drawn, `called`). The toy obeys it (ENG-LINE31-m): its prowler's round is laid by the enemy socket's own `patch` (types.ts
 *  Socket.patch, pipeline.ts) at ROUND of the floor, 500-800 px on the 1000 px floor: the patch at 300 reaches 210-390 and the stone
 *  at 220 rings (NOISE.bellHear 680) over the whole round. `luckSection` is the plant: the round left as the whole floor, over the cloud,
 *  so its own hunt of him can clear it by luck (lureBots' luck clear; callFaults names it). The REAL brick that must obey it: 3-3's call
 *  beat (its stone, patch and prowler; PICKS-33-35.md 3-3). */
export const ROUND: [number, number] = [0.5, 0.8];
const callSection = (round?: [number, number]): SectionTemplate => ({
  id: 'w3-lure-toy', name: 'a call toy', archetypes: 'any', phases: ['ten', 'ketsu'], difficulty: 2, maxPerStage: 1, mirrorable: false,
  pieces: [{ key: 'floor', shape: 'bank', w: [TOY_W, TOY_W], place: { kind: 'start' }, main: true }],
  sockets: [
    soundSocket('stone', 'floor', [0.22, 0.22]),
    lureSocket('patch', 'floor', [0.3, 0.3], 'spore'),
    { id: 'prowler', role: 'enemy', on: 'floor', t: [0.62, 0.62], maxThreat: TOY_THREAT, chance: 1, ...(round ? { patch: round } : {}) },
  ],
  zones: [{ kind: 'spore', on: 'floor', ...PATCH, span: [0.1, 0.4] }],
  entry: { piece: 'floor', kind: 'ground' }, exit: { piece: 'floor', kind: 'ground' }, exitDy: 0,
});
export const section: SectionTemplate = callSection(ROUND);
/** the PLANT (the luck clear): the toy with its prowler's round the whole floor, over the cloud (the toy before ENG-LINE31-m) */
export const luckSection: SectionTemplate = callSection();
export { TOY_POOL, toyBase } from './toyRowHarness.ts';
/** the toy's kit: the frozen row (toyBase) with the toy section added (`row` is kept for callers; the pool never reads the row's kit) */
export const kitOf = (_row: string = DRAFT, world: () => WorldKit = w3World, toy: SectionTemplate = section): WorldKit => {
  const k = toyBase(world);
  const ocelot: CreatureDef = { ...W3_OCELOT, threat: TOY_THREAT };
  return {
    ...k,
    spawn: (e, c, out) => {
      k.spawn?.(e, c, out);
      const cast = (out.proto.cast ??= { kinds: [], traps: [] });
      if (!cast.kinds.includes(e.type)) cast.kinds.push(e.type);
    },
    manifest: { ...k.manifest, creatures: [ocelot, ...k.manifest.creatures.filter((c) => c.enemy !== 'ocelot')], sections: [...k.manifest.sections, toy] },
  };
};
export const onFloor = (platforms: readonly Platform[], x: number, y: number) => platforms.find((p) => p.x <= x && p.x + p.width >= x && Math.abs(p.y - y) < 3 && p.width >= TOY_W);
/** THE TOY'S OCELOT (R-165.628, KIT-W3b-e; THE CALL's rule, ENG-LINE31-m): the ocelot standing on the STONE's own floor whose round
 *  holds no part of the patch's reach (it is only ever called into the cloud). Never 'the first ocelot on any floor >= TOY_W': a level
 *  row's own bricks (W3_ROOTS' stone floors) lay ocelots on long floors BEFORE the toy, and that pick took a root brick's ocelot whose
 *  round missed the stone on every roll. `luck`: the plant's pick, the ocelot on that floor whose round runs over the patch */
export function toyOcelot(st: { platforms: readonly Platform[]; enemies: readonly Enemy[] }, stone: { x: number; y: number }, patch: { x: number; reach: number }, luck = false): Enemy | undefined {
  const floor = onFloor(st.platforms, stone.x, stone.y);
  if (!floor) return undefined;
  return st.enemies.find((q) => q.type === 'ocelot' && Math.abs(q.y + (W3_OCELOT.footY ?? 0) - floor.y) < 3 && q.x >= floor.x && q.x <= floor.x + floor.width
    && (q.patrolMaxX >= patch.x - patch.reach && q.patrolMinX <= patch.x + patch.reach) === luck);
}

type Made = { st: ReturnType<typeof buildGen2Stage>; kit: WorldKit; seed: number };
const made = new Map<boolean, Made>();
const missed = new Map<boolean, Error>();
/** how many seeds the search tries: a miss fails fast, once per file (the lead's ruling, ENG-LURE-c: not 80 s a test) */
export const SEARCH = 20;
/** the first clean roll (seeds 1..SEARCH, Normal) that lays the toy: stone, patch and ocelot on one floor, its round short of the patch's
 *  reach (THE CALL's rule). `luck`: the PLANT's toy (luckSection), its ocelot's round over the patch. A miss is remembered: every later
 *  call throws the same error at once */
export function built(luck = false): Made {
  const was = made.get(luck);
  if (was) return was;
  const miss = missed.get(luck);
  if (miss) throw miss;
  const kit = kitOf(DRAFT, w3World, luck ? luckSection : section);
  for (let seed = 1; seed <= SEARCH; seed++) {
    const st = buildGen2Stage({ config: cfg, kit, seed, difficulty: 'normal' });
    if (st.gen2.errors?.length) continue;
    const stone = st.proto?.cast?.sounds?.[0];
    const patch = st.proto?.cast?.lures?.[0];
    if (!stone || !patch) continue;
    if (toyOcelot(st, stone, patch, luck)) {
      const m = { st, kit, seed };
      made.set(luck, m);
      return m;
    }
  }
  const e = new Error(`no roll of ${DRAFT}'s draft (seeds 1-${SEARCH}) lays the call toy${luck ? ' (the luck plant)' : ''}`);
  missed.set(luck, e);
  throw e;
}

/**
 * BE THE BAIT's toy (ENG-LURE-e, R-165.502; 3-3.md beat 6 "TWIST: be the bait", its bait row): no stone. He climbs to a high ledge
 * 400 px over the floor, walks off its end and lands LOUD (landingNoise: 400 px -> ~358 px of noise) on a short landing bank; a step
 * down, the ocelot's round, its near end the patch (between his landing and the round); a root on the landing bank beside where he
 * lands, never in his fall line (a root caught in the air ends the fall with no landing and no noise, heroNoise.ts stepFall). The
 * ocelot hears his landing ('alert', predators/core.ts hear), hunts toward it, and the patch's cloud sends it home while he holds on
 * the root over its sight. Laid by gen2 from the same draft row, ONE test-only section (the call toy's twin).
 */
export const BAIT = { drop: 400, land: 200, floor: 600, root: 220 } as const;
export const baitSection: SectionTemplate = {
  id: 'w3-bait-toy', name: 'a bait toy', archetypes: 'any', phases: ['ten', 'ketsu'], difficulty: 2, maxPerStage: 1, mirrorable: false,
  pieces: [
    { key: 'in', shape: 'bank', w: [300, 300], place: { kind: 'start' } },
    { key: 'up', shape: 'vine', w: 0, place: { kind: 'climb', on: 'in', at: [0.9, 0.9], h: [BAIT.drop, BAIT.drop] } },
    { key: 'ledge', shape: 'branch', w: [520, 520], place: { kind: 'over', on: 'up', at: 0, dy: 0 } },
    { key: 'land', shape: 'bank', w: [BAIT.land, BAIT.land], place: { kind: 'walk', after: 'ledge', dy: [BAIT.drop, BAIT.drop] } },
    { key: 'root', shape: 'vine', w: 0, place: { kind: 'climb', on: 'land', at: [0.8, 0.8], h: [BAIT.root, BAIT.root] } },
    { key: 'floor', shape: 'bank', w: [BAIT.floor, BAIT.floor], place: { kind: 'walk', after: 'land', dy: [20, 20] }, main: true },
  ],
  sockets: [
    lureSocket('patch', 'floor', [0.06, 0.06], 'spore'),
    { id: 'prowler', role: 'enemy', on: 'floor', t: [0.4, 0.4], maxThreat: TOY_THREAT, chance: 1 },
  ],
  zones: [{ kind: 'spore', on: 'floor', ...PATCH, span: [0, 0.16] }],
  entry: { piece: 'in', kind: 'ground' }, exit: { piece: 'floor', kind: 'ground' }, exitDy: 20,
};
/** the bait toy's kit: the call toy's kit with the bait section in place of the call section */
export const baitKitOf = (row: string = DRAFT): WorldKit => {
  const k = kitOf(row);
  return { ...k, manifest: { ...k.manifest, sections: [...k.manifest.sections.filter((s) => s.id !== section.id), baitSection] } };
};
let baitMade: { st: ReturnType<typeof buildGen2Stage>; kit: WorldKit; seed: number } | null = null;
let baitMissed: Error | null = null;
/** the first clean roll (seeds 1..SEARCH, Normal) that lays the bait toy: the patch and the ocelot on one floor, the patch on its round,
 *  a ledge BAIT.drop over the landing bank before it */
export function baitBuilt() {
  if (baitMade) return baitMade;
  if (baitMissed) throw baitMissed;
  const kit = baitKitOf();
  for (let seed = 1; seed <= SEARCH; seed++) {
    const st = buildGen2Stage({ config: cfg, kit, seed, difficulty: 'normal' });
    if (st.gen2.errors?.length) continue;
    const patch = st.proto?.cast?.lures?.[0];
    if (!patch) continue;
    const floor = st.platforms.find((p) => p.x <= patch.x && p.x + p.width >= patch.x && Math.abs(p.y - patch.y) < 3 && Math.abs(p.width - BAIT.floor) < 2);
    const e = floor && st.enemies.find((q) => q.type === 'ocelot' && Math.abs(q.y + (W3_OCELOT.footY ?? 0) - floor.y) < 3 && q.x >= floor.x && q.x <= floor.x + floor.width);
    if (!floor || !e || patch.x < e.patrolMinX || patch.x > e.patrolMaxX) continue;
    return (baitMade = { st, kit, seed });
  }
  throw (baitMissed = new Error(`no roll of ${DRAFT}'s draft (seeds 1-${SEARCH}) lays the bait toy`));
}
