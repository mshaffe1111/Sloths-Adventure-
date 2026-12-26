/**
 * WHO TALKS OVER THE TEN (DIRECT-61; the lead's find, 12-24): the shrine's lesson ("Reach the shrine to finish the stage.") on a new save, place by place in 7-3, on the engine with its real lessonTick
 * (realPlay.ts stubs it out as cosmetic: no test of a level can see a lesson). Prints which lessons are asked at each place while he is there for four seconds.
 *   npx tsx reference/qa-reports/DIRECT-61/7-3/tools/goalLesson.mts
 */
import '../../../../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../../../../src/game/direct/registry.ts';
import { chairToy } from '../../../../../src/game/direct/chairsToy.ts';
import { CROWNS_TOY, layout73, MARKS_73 } from '../../../../../src/game/direct/level73.ts';
import { lessonsSeen } from '../../../../../src/game/lessons.ts';
const M = MARKS_73.normal; (globalThis as any).window.location ??= {}; try { (globalThis as any).window.location.search = '?lessons=all'; } catch { Object.defineProperty((globalThis as any).window, 'location', { value: { search: '?lessons=all' }, configurable: true }); }
import { lessonsOn } from '../../../../../src/game/lessons.ts'; console.log('lessons on:', lessonsOn());
for (const [name, x, y] of [['the sill', M.ten + 125, M.terrace], ['the ninth/tenth, left column', M.ten + 25, M.court - 880], ['the tenth, right column', M.ten + 225, M.court - 880], ['his own chair', M.eleventh.x, M.eleventh.y], ['down in the room', M.eleventh.x + 100, M.room]] as const) {
  const r = chairToy(CROWNS_TOY, (s) => { const L = layout73(s); for (const b of L.beats) { delete b.pictures; delete b.lookAlong; for (const w of b.chairWalls ?? []) (w as any).from = w.from.map(() => [0, 1, 2, 3, 4]); } return L; }, 'normal'), e = r.e as any, got: string[] = []; delete e.lessonTick; e.callbacks.onLesson = (id: string) => got.push(`${id} at ${e.gameTime.toFixed(1)} s`); r.safe = false;
  for (let i = 0; i < 100; i++) r.frame({}); got.length = 0; r.stand(x, y); let end = ''; for (let i = 0; i < 120; i++) { Object.assign(r.p, { x, y, vx: 0, vy: 0, grounded: true }); r.frame({}); }   console.log(name.padEnd(30), got.join(', ') || 'nothing', '| he is at', Math.round(r.p.x), Math.round(r.p.y));
}
