/**
 * graystand — WHERE A LEVEL LETS HIM STAND IN GRAY WATER over his ankles (openWater.ts GRAY_ANKLE; the lead, 12-23: the gray costs a heart everywhere he is in it).
 *   npx tsx tools/engine/graystand.ts [id ...]     every hand-made level with open water, or these; both settings; a tide out, and in
 * One line a place: the floor's stretch in the gray, how deep, and whether it is gray from the start, once its mud has come, or with the tide. `was free`: 36 px or
 * less, where it cost nothing until that day. It lists; it judges nothing: a road that needs such a place is the level check's to refuse (openWater.ts aboveGray)
 */
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { generateStage, type GeneratedStage } from '../../src/game/stageGenerator.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { stageAt } from '../../src/game/tide.ts';
import { GRAY_ANKLE, GRAY_UNDER } from '../../src/game/openWater.ts';

const DEEP = 160, want = process.argv.slice(2), ids = generateAllLevels().filter((l) => DIRECT_LEVELS[l.id] && (!want.length || want.includes(l.id)));
let n = 0;
for (const l of ids) for (const s of ['normal', 'easy'] as const) {
  const st = generateStage(l, s);
  if (!st.openWater?.length) continue;
  const seen = new Set<string>();
  for (const [when, at] of [['as laid', false], ['its tide in', true]] as const) {
    if (at && !st.tides?.length) continue;
    const v = st.tides?.length ? (stageAt(st as never, () => at) as GeneratedStage) : st;
    for (const r of v.openWater!) {
      if (r.kind !== 'gray' && !r.mud) continue;
      for (const p of v.platforms) {
        const a = Math.round(Math.max(p.x, r.x0)), b = Math.round(Math.min(p.x + p.width, r.x1)), down = Math.round(p.y - r.y), key = `${a}-${b}:${down}`;
        if (p.type !== 'solid' || b - a < 20 || down <= GRAY_ANKLE || down > DEEP || p.y > r.bed - 20 || seen.has(key)) continue;
        // (a floor with another standing on it there is no place to stand)
        if (v.platforms.some((q) => q !== p && q.type === 'solid' && q.y < p.y && q.y + q.height >= p.y && q.x <= a + 2 && q.x + q.width >= b - 2)) continue;
        seen.add(key); n++;
        console.log(`${l.id} ${s}: x ${a}-${b}, ${down} px under${down <= GRAY_UNDER ? ' (was free)' : ''}, ${r.lights?.length ? 'gray with a light on it' : r.kind === 'gray' ? 'gray' : 'once its mud has come'}${at ? ', ' + when : ''}`);
      }
    }
  }
}
console.log(`${ids.length} levels, ${n} places`);
