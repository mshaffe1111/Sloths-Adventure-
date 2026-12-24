/**
 * THE RULED CUTS IN THE SAND (the lead, 12-23: 6-4's hill at x 9,076, 6-1's bank at x 21,424; it has no known list: what it finds is cured in the drawing).
 * Every clear water, tide or lit gray lays sand on its floors, and draws the same sand with the sea in and the sea out. Each end of a strip must be one of: worn off
 * ('open'), thinning out under a face ('under'), or carried on by the next strip at the same height. Any other end is a straight upright line, 30 to 50 px tall.
 *   npx tsx tools/engine/sandCuts.ts 6-4 [6-1 ...]        every layout, both settings
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { FACE_STEP, SAND_UP, WATER_FRAMES, type Bed } from '../../src/game/openWaterArt.ts';
import type { OpenWaterRow } from '../../src/game/openWater.ts';
import type { GeneratedStage } from '../../src/game/stageGenerator.ts';
import type { Platform } from '../../src/game/types.ts';
import { bedsOf, fitBeds } from '../../src/game/pieces/openWaterPiece.ts';
import { swimsGray } from '../../src/game/waterLight.ts';
import { groundBanks, groundCeilings, groundSoil, insideOutline, setKitWorld } from '../../src/game/protoArt.ts';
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

export interface Smear { x: number; y: number; end: 'left' | 'right'; /** the most of it that lies on the painted rock (px) */ on: number }
/** the ends that run in under a bank and lie on its painted face, more than `slack` px of it (the lead and READ-2, 12-23: a soft gray smear on the roots at every pool's foot in 6-6). The rock is
 *  read from the ground's own soil outlines, whole stage at once, not from what the sand was fitted to */
export function smears(beds: readonly Bed[], platforms: readonly Platform[], slack = 5): Smear[] {
  const banks = groundBanks(platforms), soil = groundSoil(banks, undefined, groundCeilings(platforms, banks)), out: Smear[] = [];
  for (const b of beds) if (!b.bare) for (const [end, how, x, dir, face] of [['left', b.endL, b.x0, -1, b.faceL], ['right', b.endR, b.x1, 1, b.faceR]] as const) {
    // (nor where the next strip's sand lies over it: a narrow hill's foot, sand on both sides)
    if (how !== 'under' || beds.some((k) => k !== b && !k.bare && Math.abs(k.y - b.y) <= 14 && k.x0 < x && k.x1 > x)) continue;
    const walls = soil.filter((q) => q.p.y < b.y - 4 && q.p.y + q.p.height > b.y - SAND_UP), inner = x - dir * (face?.wide ?? WATER_FRAMES.sandUnder.w);
    let on = 0;
    // (where the sand is thick: from its top to the bed; under that the two earths are one)
    for (let y = b.y - 10; y <= b.y - 2; y += 2) {
      const row = Math.floor((y - b.y + SAND_UP) / FACE_STEP), cut = face && Number.isFinite(face.at[row]) ? (face.from + dir * face.at[row] - x) * dir : 0, last = x + dir * Math.min(0, cut);
      let n = 0;
      for (let q = inner; (last - q) * dir > 0; q += dir) if (walls.some((w) => insideOutline(w.pts, q, y))) n++;
      on = Math.max(on, n);
    }
    if (on > slack) out.push({ x, y: b.y, end, on });
  }
  return out;
}

/** every cut in a laid stage's sand, in its own hour */
export function sandCuts(stage: Pick<GeneratedStage, 'openWater' | 'platforms'>, width: number, id: string): SandCut[] { return read(stage, id, (beds) => cutsOf(beds, [0, width])); }
/** every end of a laid stage's sand that lies on painted rock */
export function sandSmears(stage: Pick<GeneratedStage, 'openWater' | 'platforms'>, id: string): Smear[] { return read(stage, id, (beds) => smears(beds, stage.platforms as Platform[])); }
function read<T>(stage: Pick<GeneratedStage, 'openWater' | 'platforms'>, id: string, of: (beds: Bed[]) => T): T {
  setKitWorld(Number(id.split('-')[0]));
  setSkyHour(stageBackdropStem(id));
  try {
    const rows = (stage.openWater ?? []) as OpenWaterRow[], platforms = stage.platforms as Platform[];
    return of(rows.filter((r) => r.kind === 'clear' || swimsGray(r, rows)).flatMap((r) => { const beds = bedsOf(r, platforms); fitBeds(r, beds, platforms); return beds; }));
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
    const over = sandSmears(q.stage, id);
    n += cuts.length + over.length;
    if (over.length) console.log(`${id} ${q.setting} layout ${q.layout}: sand on the rock at ${over.map((c) => `x ${c.x} y ${c.y}, ${c.on} px at its ${c.end} end`).join('; ')}`);
    console.log(`${id} ${q.setting} layout ${q.layout}: ${cuts.length ? cuts.map((c) => `x ${c.x} y ${c.y}, the ${c.end} end of the sand over ${c.bed[0]} to ${c.bed[1]}`).join('; ') : 'no ruled cut'}`);
  }
  process.exit(n ? 1 : 0);
}
