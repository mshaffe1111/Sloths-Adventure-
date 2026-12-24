/**
 * climbView — WHAT THE LEVEL CHECK SEES of the stones that climb with him and the noses that sneeze (ENG-W6LEAF; levelCheck.ts validateStage). The check reads
 * a stage standing still. A stone waits at the lowest of its places over his head (climbStones.ts `own`, proven on the real engine from every ground of a
 * shaft: climbStones.test.ts), so each of its places is a ledge to him when he needs it; a nose throws him as far up as its row says, with no second jump on
 * the way. Each of a stone's places is marked as one that leaves by itself (Platform.leaves), for the walk-under rule.
 * A stage with neither is handed back as it is.
 */
import { STONE, ledgeAt, type ClimbLaid } from './climbStones.ts';
import type { NoseLaid } from './sneeze.ts';
import { PHYS } from './physics.ts';
import type { Platform } from './types.ts';

/**
 * how far to the side a throw `rise` px up carries him by the time he comes down to `dy` px over where he left (px; -1: it does not get that high, or by less than
 * the few px a landing wants). Its own sum, since physics.ts's tables answer no landing over about 400 px up. He starts with no speed to the side (airAcc), and leans a moment late (20 px)
 */
export function throwReach(rise: number, dy: number): number {
  if (dy > rise - 8) return -1;
  const time = Math.sqrt((2 * rise) / PHYS.gravUp) + Math.sqrt((2 * (rise - dy)) / PHYS.gravDown);
  return Math.max(0, PHYS.maxRun * time - PHYS.maxRun ** 2 / (2 * PHYS.airAcc) - 20);
}

export function climbView<S extends { platforms: Platform[]; climbStones?: ClimbLaid[]; noses?: NoseLaid[] }>(stage: S): S {
  if (!stage.climbStones?.length && !stage.noses?.length) return stage;
  const stones = new Set((stage.climbStones ?? []).flatMap((c) => c.ids)), noses = new Map((stage.noses ?? []).map((n) => [n.id, n]));
  let id = 1 + Math.max(0, ...stage.platforms.map((p) => p.id));
  const platforms = stage.platforms.filter((p) => !stones.has(p.id)).map((p) => { const n = noses.get(p.id); return n ? { ...p, type: 'bouncy' as const, throwUp: n.rise } : p; });
  for (const c of stage.climbStones ?? []) c.stones.forEach((s, i) => { const own = stage.platforms.find((p) => p.id === c.ids[i]); for (const q of s.places) { const at = ledgeAt(s, q); platforms.push({ ...own, id: id++, x: at.x, y: q.y, width: at.w, height: STONE.thin, type: 'solid', broken: false, leaves: s.home ? 'home' : true } as Platform); } });
  return { ...stage, platforms };
}
