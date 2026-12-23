/**
 * STEPS AND PADS THAT COME AND GO, for the level check and the bots' route (ENG-W5H 12-22, found by DIRECT-58): the engine marks a place that is away for now
 * `broken`, the same word as one that is really gone, and the level check (levelCheck.ts validateStage) and findRoute drop every broken platform as the stage stands at 0 s. So a stage of
 * light-only steps, dark-flower steps, the walk-on's flowers or leaf pads traced 'failed', and a bot with no way on walked the straight line
 * to the shrine: down the wrong one of two roads. Here the places a stage's own rows say come back are handed over as there, and only those:
 *   w5.moons (w5Moon.ts)       each step once: its bark, or a light-only step's petal
 *   w5.web.groups (w5Pads.ts)  each leaf pad
 *   courts (courtWall.ts)      each chair of a court's wall, on the order it is laid on (ENG-W6MUD)
 * A platform no such row names stays as it is: really gone is gone. A stage with neither is handed back itself, the same object.
 * Test, with its plants: src/game/comesAndGoes.test.ts.
 */
import type { Platform } from './types.ts';
import { courtSeats, type CourtLaid } from './courtWall.ts'; // (ENG-W6MUD)

interface Rows {
  moons?: ReadonlyArray<{ steps: ReadonlyArray<{ petal?: number; bark?: number }> }>;
  web?: { groups?: ReadonlyArray<{ pads: ReadonlyArray<{ plat: number }> }> };
}
/** test plant: off, the tracer reads the stage as it stands at 0 s */
export const COMES = { on: true };

export function asIfThere<S extends { platforms: Platform[] }>(stage: S): S {
  const w5 = (stage as { proto?: { w5?: Rows } }).proto?.w5;
  const courts = (stage as { courts?: readonly CourtLaid[] }).courts ?? [];
  if (!COMES.on || (!w5?.moons?.length && !w5?.web?.groups?.length && !courts.length)) return stage;
  const steps = (w5?.moons ?? []).flatMap((m) => m.steps);
  const there = new Set<number | undefined>([...steps.map((q) => q.bark ?? q.petal), ...(w5?.web?.groups ?? []).flatMap((g) => g.pads.map((p) => p.plat)), ...courtSeats(courts)]);
  // (a step with both is one place: its petal, 30 px over its bark, would be a second floor over the first)
  const twice = new Set(steps.flatMap((q) => (q.bark !== undefined && q.petal !== undefined ? [q.petal] : [])));
  return { ...stage, platforms: stage.platforms.map((p) => (there.has(p.id) ? { ...p, broken: false } : twice.has(p.id) ? { ...p, broken: true } : p)) };
}
