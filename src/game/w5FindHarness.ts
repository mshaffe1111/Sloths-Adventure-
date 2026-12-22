/**
 * Where a World 5 piece is met, found BY PROPERTY (tests only; DIRECT-51, 12-22): the old hand-built 5-1 held World 5's first soft chairs,
 * awake spiders and second-jump stumps, and its tests named it. The stage and layout that hold such a thing now are looked for here among
 * the world's hand-built stages, in game order; a thing no stage holds THROWS, so a test never passes on nothing.
 */
import { buildProtoStage, HAND_STAGES } from './protoStage.ts';
import { levelConfig, RealPlay } from './realPlay.ts';
import type { Orchid, W5Extras } from './w5Kit.ts';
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

/**
 * CLOSING ORCHIDS over ground, on the stages players meet them in now (5-7 and 5-9 since the direct 5-3, 12-22), found by property: each with
 * a petal in its cup (the petal pass thins a cup to one there) and hard ground straight under it (`ground`, its top). `n` of them, from different layouts; fewer THROWS
 */
export function w5Orchids(n: number, layouts = 12): Array<{ id: '5-7' | '5-9'; seed: number; k: number; o: Orchid; ground: number }> {
  const out: Array<{ id: '5-7' | '5-9'; seed: number; k: number; o: Orchid; ground: number }> = [];
  for (let seed = 1; seed <= layouts; seed++) for (const id of ['5-7', '5-9'] as const) {
    if (out.length >= n) return out;
    const sim = new RealPlay(id, seed);
    const all = (sim.stage as unknown as { proto?: { w5?: W5Extras } }).proto?.w5?.orchids ?? [];
    const k = all.findIndex((o) => (o.petalIds ?? []).filter((c) => sim.collectibles.some((q) => q.id === c)).length >= 1 && groundUnder(sim, o) !== null);
    if (k >= 0) out.push({ id, seed, k, o: all[k], ground: groundUnder(sim, all[k])! });
  }
  if (out.length < n) throw new Error(`only ${out.length} of ${n} closing orchids over ground on 5-7 and 5-9, layouts 1 to ${layouts}`);
  return out;
}
/** the top of the solid ground under all of an orchid's bloom and 130 px before it, within a plain hop of it; null when there is none */
function groundUnder(sim: RealPlay, o: Orchid): number | null {
  const g = sim.platforms.filter((q) => q.type === 'solid' && q.id !== o.platformId && q.y > o.y + 40 && q.y <= o.y + 100 && q.x <= o.x - o.w / 2 - 130 && q.x + q.width >= o.x + o.w / 2 + 20).sort((a, b) => a.y - b.y)[0];
  return g ? g.y : null;
}
