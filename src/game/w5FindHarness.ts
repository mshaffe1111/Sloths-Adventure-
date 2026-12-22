/**
 * Where a World 5 piece is met, found BY PROPERTY (tests only; DIRECT-51, 12-22): the old hand-built 5-1 held World 5's first soft chairs,
 * awake spiders and second-jump stumps, and its tests named it. The stage and layout that hold such a thing now are looked for here among
 * the world's hand-built stages, in game order; a thing no stage holds THROWS, so a test never passes on nothing.
 */
import { buildProtoStage, G, HAND_STAGES } from './protoStage.ts';
import { levelConfig, RealPlay } from './realPlay.ts';
import type { W5Extras } from './w5Kit.ts';
import type { W5Info } from './w5Stages.ts';

export type W5Built = ReturnType<typeof buildProtoStage> & { w5info: W5Info; proto: { w5: W5Extras } };
/** the stages w5Stages.ts builds (5-4 is w5Stage54.ts's: no stumps, no chairs) */
export const W5_HAND = ['5-3', '5-5'] as const;

export function w5Where(what: string, has: (st: W5Built) => boolean, layouts = 16): { id: (typeof W5_HAND)[number]; seed: number; st: W5Built } {
  for (const id of W5_HAND) for (let seed = 1; seed <= layouts; seed++) {
    const st = buildProtoStage(levelConfig(id), seed, HAND_STAGES[id]) as W5Built;
    if (has(st)) return { id, seed, st };
  }
  throw new Error(`no hand-built World 5 stage holds ${what} (layouts 1 to ${layouts})`);
}
/** the live World 5 stages after the direct ones, in game order: what no hand-built stage holds any more (the Butler, since 5-2 is the direct
 *  level "Manners", DIRECT-52 12-22) is looked for in the stages as the game builds them */
export const W5_LIVE = ['5-3', '5-4', '5-5', '5-7', '5-8', '5-9'] as const;
export function w5Live(what: string, has: (w5: W5Extras) => boolean, layouts = 8): { id: string; seed: number } {
  for (const id of W5_LIVE) for (let seed = 1; seed <= layouts; seed++) {
    const w5 = (new RealPlay(id, seed).stage as unknown as { proto?: { w5?: W5Extras } }).proto?.w5;
    if (w5 && has(w5)) return { id, seed };
  }
  throw new Error(`no live World 5 stage holds ${what} (layouts 1 to ${layouts})`);
}
/** a stump of a stage raised in place to `h` px (tests only): no live stage lays a stump only the second jump climbs since the old 5-2 went
 *  (DIRECT-52, 12-22), and what such a wall asks of him, of the jump and of Dot's help is still the engine's */
export function raiseStump(sim: RealPlay, s: { x: number; h: number }, h: number): { x: number; h: number } {
  const p = sim.platforms.find((q) => q.type === 'solid' && Math.abs(q.x - s.x) < 2 && Math.abs(q.y - (G - s.h)) < 2);
  if (!p) throw new Error(`no stump at ${s.x}, ${s.h} px high`);
  Object.assign(p, { y: G - h, height: p.height + h - s.h });
  return { x: s.x, h };
}
/** a soft chair he can sit in */
export const softChair = (st: W5Built) => (st.proto.w5.chairs ?? []).find((c) => !c.wrapped);
/** the awake spiders, left to right */
export const awakeSpiders = (st: W5Built) => (st.proto.w5.spiders ?? []).filter((s) => !s.doze).map((s) => st.enemies.find((e) => e.id === s.id)!).filter(Boolean).sort((a, b) => a.x - b.x);
