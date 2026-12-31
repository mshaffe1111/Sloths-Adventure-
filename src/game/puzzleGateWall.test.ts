/**
 * Audit C (puzzle), finding P-03 (brought into the suite by EN-F; it failed on its base).
 *
 * Two helpers answer the same moment. A room's shut gate is a door 118 px tall (puzzleKit.ts KIT.doorH) with its wall standing on it.
 * The engine's wall helper (engine.ts watchForStuck -> wallAhead: "a solid face ... taller than one jump climbs but one a double jump
 * clears", 100..DOUBLE_RISE + 10 px) reads only the door, not the wall on it, so three plain jumps at a locked puzzle gate make Dot
 * say "Too tall for one jump! ... jump twice": advice that cannot work, over the room's own line about the shut door. In World 7 it
 * is a Dot line in a world where Dot is away (STAGE-RULES §1 "World 7").
 *
 * Correct: at a shut room gate the wall helper stays quiet (the room's own lines explain a locked exit).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import './oldStages.ts'; // (the old 3-2's builder, out of the game)
import type { KitPlay } from './puzzlePlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';

// (this file plays the OLD hand-built 3-2's puzzle room (protoStage.ts) through the stage loader. 3-2 is now a direct level
//  (direct/registry.ts, which the loader asks first), so here the old build is asked for by taking 3-2 out of the registry for this
//  file's own process. The old build and these 3-2 cases are deleted together: reference/qa-reports/DIRECT-32/REPORT.md)
delete DIRECT_LEVELS['3-2'];

// (2-9's court gate went with its hand build, BUILD-29 11-26: the kit stage's own gated room stands in for it)
// (of the rolled ones, those still rolled: a level laid by hand has the rooms its own rows lay)
for (const id of ['3-2', 'kit', ...['7-3', '6-7'].filter((q) => !DIRECT_LEVELS[q])]) {
  test(`P-03: ${id}: jumping at the room's shut gate never brings the "jump twice" line`, () => {
    const sim = new RealPlay(id, 1);
    // (RealPlay switches the stuck watch off as cosmetic: the engine's own is put back)
    delete (sim.e as Record<string, unknown>).watchForStuck;
    const kit = sim.e.kit as KitPlay;
    const room = kit.rooms.find((r) => r.gates.length)!;
    const g = room.gates[0];
    sim.stand(g.x - 75, g.y);
    sim.frame({ right: true });
    sim.frame({ right: true });
    for (let k = 0; k < 4; k++) {
      sim.frame({ press: true });
      for (let i = 0; i < 40; i++) sim.frame();
    }
    assert.equal(g.open, false, 'the gate is shut');
    const wrong = sim.said.filter((s) => /jump twice/i.test(s.text)).map((s) => s.text);
    assert.deepEqual(wrong, [], `${room.spec.id}: Dot's wall helper spoke at a locked door`);
  });
}
