/**
 * Where a World 5 piece is met, found BY PROPERTY (tests only; DIRECT-51, 12-22): the old hand-built 5-1 held World 5's first soft chairs,
 * awake spiders and second-jump stumps, and its tests named it. The stage and layout that hold such a thing now are looked for here among
 * the world's hand-built stages, in game order; a thing no stage holds THROWS, so a test never passes on nothing.
 */
import { buildProtoStage, HAND_STAGES } from './protoStage.ts';
import { levelConfig } from './realPlay.ts';
import type { W5Extras } from './w5Kit.ts';
import type { W5Info } from './w5Stages.ts';

export type W5Built = ReturnType<typeof buildProtoStage> & { w5info: W5Info; proto: { w5: W5Extras } };
/** the stages w5Stages.ts builds (5-4 is w5Stage54.ts's: no stumps, no chairs) */
export const W5_HAND = ['5-2', '5-3', '5-5'] as const;

export function w5Where(what: string, has: (st: W5Built) => boolean, layouts = 16): { id: (typeof W5_HAND)[number]; seed: number; st: W5Built } {
  for (const id of W5_HAND) for (let seed = 1; seed <= layouts; seed++) {
    const st = buildProtoStage(levelConfig(id), seed, HAND_STAGES[id]) as W5Built;
    if (has(st)) return { id, seed, st };
  }
  throw new Error(`no hand-built World 5 stage holds ${what} (layouts 1 to ${layouts})`);
}
/** a soft chair he can sit in */
export const softChair = (st: W5Built) => (st.proto.w5.chairs ?? []).find((c) => !c.wrapped);
/** the awake spiders, left to right */
export const awakeSpiders = (st: W5Built) => (st.proto.w5.spiders ?? []).filter((s) => !s.doze).map((s) => st.enemies.find((e) => e.id === s.id)!).filter(Boolean).sort((a, b) => a.x - b.x);
