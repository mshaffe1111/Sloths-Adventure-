/**
 * THE RULED CUTS IN THE SAND (the lead, 12-23: 6-4's hill at x 9,076, 6-1's bank at x 21,424; it has no known list: what it finds is cured in the drawing).
 * Every clear water, tide or lit gray lays sand on its floors, and draws the same sand with the sea in and the sea out. Each end of a strip must be one of: worn off
 * ('open'), thinning out under a face ('under'), or carried on by the next strip at the same height. Any other end is a straight upright line, 30 to 50 px tall.
 *   npx tsx tools/engine/sandCuts.ts 6-4 [6-1 ...]        every layout, both settings
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import type { Bed } from '../../src/game/openWaterArt.ts';
import type { OpenWaterRow } from '../../src/game/openWater.ts';
import type { GeneratedStage } from '../../src/game/stageGenerator.ts';
import type { Platform } from '../../src/game/types.ts';
import { bedsOf, fitBeds } from '../../src/game/pieces/openWaterPiece.ts';
import { swimsGray } from '../../src/game/waterLight.ts';
import { setKitWorld } from '../../src/game/protoArt.ts';
import { setSkyHour } from '../../src/game/skyHours.ts';
import { layDirect, type Setting } from '../../src/game/direct/lay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel, toyLayoutOf } from '../../src/game/threadFixtureStage.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { stageBackdropStem } from '../../src/game/stageBackdrops.ts';

export interface SandCut { x: number; y: number; end: 'left' | 'right'; bed: [number, number] }

/** the ends of fitted beds that stop on an upright line, all the waters' together (one may carry on another's); `ends`: the level's own two sides, where the picture stops with it */
export function cutsOf(all: readonly Bed[], ends: readonly [number, number] = [-Infinity, Infinity]): SandCut[] {
  const beds = all.filter((b) => !b.bare), out: SandCut[] = [];
  for (const b of beds) for (const [end, how, x] of [['left', b.endL, b.x0], ['right', b.endR, b.x1]] as const) {
    if (how || (end === 'left' ? x <= ends[0] : x >= ends[1])) continue;
    // (the next strip's own worn end there carries nothing on)
    const on = beds.some((k) => k !== b && k.y === b.y && (end === 'left' ? k.x0 < x - 1 && k.x1 >= x - 0.5 && !(k.endR && k.x1 < x + 1) : k.x1 > x + 1 && k.x0 <= x + 0.5 && !(k.endL && k.x0 > x - 1)));
    if (!on) out.push({ x, y: b.y, end, bed: [b.w0, b.w1] });
  }
  return out;
}

/** every cut in a laid stage's sand, in its own hour */
export function sandCuts(stage: Pick<GeneratedStage, 'openWater' | 'platforms'>, width: number, id: string): SandCut[] {
  setKitWorld(Number(id.split('-')[0]));
  setSkyHour(stageBackdropStem(id));
  try {
    const rows = (stage.openWater ?? []) as OpenWaterRow[], platforms = stage.platforms as Platform[];
    return cutsOf(rows.filter((r) => r.kind === 'clear' || swimsGray(r, rows)).flatMap((r) => { const beds = bedsOf(r, platforms); fitBeds(r, beds, platforms); return beds; }), [0, width]);
  } finally { setSkyHour(null); setKitWorld(1); }
}

/** a hand-made level or a toy as laid: every layout, both settings */
export function laidStages(id: string): Array<{ setting: Setting; layout: number; width: number; stage: GeneratedStage }> {
  const toy = toyLayoutOf(id), config = toy ? threadFixtureLevel(id) : generateAllLevels().find((l) => l.id === id);
  if (!config) throw new Error(`no level ${id}`);
  const layouts = toy ? [{ normal: toy('normal'), easy: toy('easy') }] : (DIRECT_LEVELS[id]?.layouts ?? []);
  return layouts.flatMap((l, k) => (['normal', 'easy'] as const).map((setting) => ({ setting, layout: k + 1, width: l[setting].width, stage: layDirect({ ...config, unlocked: true }, l[setting], setting) })));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let n = 0;
  for (const id of process.argv.slice(2)) for (const q of laidStages(id)) {
    const cuts = sandCuts(q.stage, q.width, id);
    n += cuts.length;
    console.log(`${id} ${q.setting} layout ${q.layout}: ${cuts.length ? cuts.map((c) => `x ${c.x} y ${c.y}, the ${c.end} end of the sand over ${c.bed[0]} to ${c.bed[1]}`).join('; ') : 'no ruled cut'}`);
  }
  process.exit(n ? 1 : 0);
}
