/**
 * WHO NEEDS WORLD 1'S SHEET (proto/props-atlas.webp: 333 KB to fetch, 14.6 MB unpacked; the lead, 12-29; ENG-W6LEAF). Every world's own kit has the ground and the climbs; what it lacks comes from World 1's. That
 * is five pictures for most of them, and hardly a level holds one: so a world after the first asks for the sheet only when its level does (stageManifest.ts builtStageKeys 'first-kit'), or a page draws a log (the journal's)
 */
import { KIT_FRAMES } from './kitAtlasData.ts';
import { PROTO_FRAMES } from './protoAtlasData.ts';
import { stageLooks } from './stagePlan.ts';

/** the pictures only World 1 has: a pushed log at rest and moving, the golden seed, the leaves over a nook, shut and parted. Who draws one asks firstKitReady first (protoArt.ts) */
const FIRST_ONLY: ReadonlySet<string> = new Set(['log', 'logPush', 'seed', 'curtain', 'curtainOpen']);
/** worlds whose own painted liana is not a single hanging vine to swing on (protoArt.ts drawSwingLianaArt): they swing on World 1's */
export const SWING_LIANA_FROM_W1: ReadonlySet<number> = new Set([2, 9]);
/** the worlds proved to do without it: every level built and asked, and levels of each played whole on the page with every picture followed to the screen (reference/qa-reports/ENG-W6LEAF/dead-kits/LIST.md H) */
const PROVED: ReadonlySet<number> = new Set([2, 3, 4, 6, 7, 8, 9, 10]);
/** a world that asks for World 1's sheet with every level: the first, one not proved, one with no kit, and one whose kit lacks more than those five (World 5: no bough, no climb) */
const always = new Map<number, boolean>();
export function leansOnFirst(w: number): boolean {
  let a = always.get(w);
  if (a === undefined) { const own = KIT_FRAMES[w]; always.set(w, a = !PROVED.has(w) || !own || Object.keys(PROTO_FRAMES).some((n) => !FIRST_ONLY.has(n) && !(n in own))); }
  return a;
}
interface Built {
  config: { worldIndex: number; miniIndex: number };
  platforms: ReadonlyArray<{ push?: unknown; art?: string }>;
  collectibles?: ReadonlyArray<{ type: string }>;
  vines?: ReadonlyArray<{ vineType?: string }>;
  proto?: unknown;
  boss?: unknown;
}
/** whether a built level holds a picture of that sheet (a guardian's lair paints no kit: 2-10's old lair has a liana by its data and never drew it from there) */
export function holdsFirstKit(st: Built): boolean {
  if (st.boss) return false;
  const w = st.config.worldIndex, covers = (st.proto as { covers?: readonly unknown[] } | null | undefined)?.covers;
  return st.platforms.some((p) => (p.push && !p.art) || p.art === 'poolLog') || !!covers?.length
    || (!stageLooks(w, st.config.miniIndex).find && !!st.collectibles?.some((c) => c.type === 'seed'))
    || (SWING_LIANA_FROM_W1.has(w) && !!st.vines?.some((v) => v.vineType === 'swing_liana'));
}
