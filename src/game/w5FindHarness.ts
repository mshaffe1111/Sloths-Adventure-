/**
 * Where a World 5 piece is met, found BY PROPERTY (tests only; DIRECT-51, 12-22): the old hand-built 5-1 held World 5's first soft chairs,
 * awake spiders and second-jump stumps, and its tests named it. The stage and layout that hold such a thing now are looked for here among
 * the world's rolled stages, in game order; a thing no stage holds THROWS, so a test never passes on nothing.
 */
import { G } from './protoStage.ts';
import { RealPlay } from './realPlay.ts';
import type { Orchid, W5Extras } from './w5Kit.ts';
import { chairToy } from './direct/chairsToy.ts';
import { CHAIR_TOY } from './direct/chairsHarness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';

export type W5Built = RealPlay['stage'] & { proto: { w5: W5Extras } };
/** the stages World 5's old pieces are met on now: 5-7 and 5-9, rolled (gen2/worlds/w5.ts); 5-1 to 5-6 and 5-8 are, or become, direct levels, and w5Stages.ts
 *  went with the old 5-5 (12-22). When 5-7 and 5-9 are laid too, the pieces only these hold go, and their tests with them (the lead, release B) */
export const W5_ROLLED = ['5-7', '5-9'] as const;
export function w5Where(what: string, has: (st: W5Built) => boolean, layouts = 8): { id: (typeof W5_ROLLED)[number]; seed: number; st: W5Built } {
  for (const id of W5_ROLLED) for (let seed = 1; seed <= layouts; seed++) {
    const st = new RealPlay(id, seed).stage as W5Built;
    if (st.proto?.w5 && has(st)) return { id, seed, st };
  }
  throw new Error(`no rolled World 5 stage holds ${what} (layouts 1 to ${layouts})`);
}
/** the live World 5 stages after the direct ones, in game order: what no hand-built stage holds any more (the Butler, since 5-2 is the direct
 *  level "Manners", DIRECT-52 12-22) is looked for in the stages as the game builds them */
export const W5_LIVE = ['5-7', '5-9'] as const;
export function w5Live(what: string, has: (w5: W5Extras) => boolean, layouts = 8): { id: string; seed: number } {
  for (const id of W5_LIVE) for (let seed = 1; seed <= layouts; seed++) {
    const w5 = (new RealPlay(id, seed).stage as unknown as { proto?: { w5?: W5Extras } }).proto?.w5;
    if (w5 && has(w5)) return { id, seed };
  }
  throw new Error(`no live World 5 stage holds ${what} (layouts 1 to ${layouts})`);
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

/** CAKES on open flat floor on the live stages (5-7 and 5-9 roll them; the old hand-built 5-2 held these tests' till 12-22), found by property: floor at one
 *  height from `before` px in front of it to `after` px past it, with no step, no animal, no other cake by it, and nothing there that slows him (flown: he comes to it at his full run); fewer than `n` THROWS */
export function w5OpenCakes(n: number, before = 300, after = 220, layouts = 8): Array<{ id: string; seed: number; x: number; floor: number }> {
  const out: Array<{ id: string; seed: number; x: number; floor: number }> = [];
  for (const id of ['5-7', '5-9']) for (let seed = 1; seed <= layouts && out.length < n; seed++) {
    const sim = new RealPlay(id, seed), w5 = (sim.stage as unknown as { proto?: { w5?: W5Extras } }).proto?.w5, all = w5?.cakes ?? [];
    for (const c of all) {
      const a = c.x - before, b = c.x + after, floor = c.y + 34;
      const flat = sim.platforms.some((q) => q.type === 'solid' && !q.soft && Math.abs(q.y - floor) < 1 && q.x <= a && q.x + q.width >= b);
      const clear = !sim.platforms.some((q) => q.x < b && q.x + q.width > a && q.y < floor - 2 && q.y > floor - 260)
        && !all.some((o) => o !== c && o.x > a - 60 && o.x < b + 60) && !(sim.stage.enemies ?? []).some((e) => e.x > a - 200 && e.x < b + 200) && !(w5!.threads ?? []).some((t) => t.x0 < b && t.x1 > a) && !(w5!.butlers ?? []).some((t) => t.x > a - 80 && t.x < b + 80);
      if (!flat || !clear || out.length >= n) continue;
      sim.stand(c.x - before + 10, floor);
      for (let i = 0; i < 60 && sim.p.x < c.x - 90; i++) sim.frame({ right: true });
      if (sim.p.vx > 240) out.push({ id, seed, x: c.x, floor });
    }
  }
  if (out.length < n) throw new Error(`only ${out.length} of ${n} cakes on open floor on 5-7 and 5-9, layouts 1 to ${layouts}`);
  return out;
}

/** STEPS on World 5's own engine rules, on a laid toy that no level's change can take away (the old hand-built stages held these tests' stumps till 12-22):
 *  open floor at G from x 0, and a solid block `wide` px across standing on it for each height, the first at STEP_X, 500 px apart. `x` = its near face */
export const STEP_X = 1200;
export function stepToy(heights: readonly number[], wide = 80, setting: Setting = 'normal'): { sim: RealPlay; steps: Array<{ x: number; h: number }> } {
  const steps = heights.map((h, i) => ({ x: STEP_X + i * 500, h })), width = STEP_X + heights.length * 500 + 900;
  const lay = (): DirectLayout => ({
    width, height: 900, spawn: { x: 160, floor: G }, exit: { x: width - 200, floor: G },
    beats: [{ name: 'steps', x0: 0, x1: width, floors: [{ x0: 0, x1: width, y: G, style: 'moss_stone' }, ...steps.map((q) => ({ x0: q.x, x1: q.x + wide, y: G - q.h, style: 'moss_stone' as const }))], softBeds: [{ kind: 'mossBed', x: 600, floor: G }] }],
  });
  return { sim: chairToy(CHAIR_TOY, lay, setting), steps };
}
/** a DIP in the same laid way: open floor at G with a pit 110 px deep and 400 across in it, and steps up out of it at its far
 *  side, each `ups` px over the foot; the bank itself is the last step */
export function dipToy(ups: readonly number[]): { sim: RealPlay; pit: { edge: number; far: number } } {
  const edge = 1200, far = 1600, foot = G + 110, n = ups.length;
  const lay = (): DirectLayout => ({
    width: 3000, height: 1000, spawn: { x: 160, floor: G }, exit: { x: 2800, floor: G },
    beats: [{ name: 'dip', x0: 0, x1: 3000, floors: [
      { x0: 0, x1: edge, y: G, style: 'moss_stone' }, { x0: edge, x1: far, y: foot, style: 'moss_stone' }, { x0: far, x1: 3000, y: G, style: 'moss_stone' },
      ...ups.map((u, i) => ({ x0: far - (n - i) * 120, x1: far - (n - i - 1) * 120, y: foot - u, style: 'moss_stone' as const })),
    ], softBeds: [{ kind: 'mossBed', x: 600, floor: G }] }],
  });
  return { sim: chairToy(CHAIR_TOY, lay, 'normal'), pit: { edge, far } };
}
