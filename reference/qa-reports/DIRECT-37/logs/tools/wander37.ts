// DIRECT-37: ENG-37B's wanderer (tools/inspect/doorBots.ts) on 3-7: back and forth over ground already seen by the spawn; Dot's lost help
// must come rung 1 then rung 2, toward the first place (the dead end), on both settings. Usage: npx tsx wander37.ts [seeds 1-4]
import '../../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../../src/game/difficulty.ts';
import { LOST } from '../../../../../src/game/lostWatch.ts';
import { LINES_37, X } from '../../../../../src/game/direct/level37.ts';
let bad = 0;
for (const setting of ['normal', 'easy'] as const) {
  const C = LOST[setting];
  for (const seed of [1, 2, 3, 4]) {
    setDifficulty(setting);
    const sim = new RealPlay('3-7', seed);
    let dir = 1;
    for (let i = 0; i < 30 * (C.rung1 + C.rung2 + 15); i++) {
      if (sim.p.x > X.spawn + 250) dir = -1;
      if (sim.p.x < X.spawn - 250) dir = 1;
      sim.frame(dir > 0 ? { right: true } : { left: true });
    }
    setDifficulty('normal');
    const said = sim.said.filter((l) => l.o?.lost).map((l) => ({ t: +l.t.toFixed(1), x: Math.round(l.x), key: l.o!.lost!.key, at: l.o!.lost!.at ? { x: Math.round(l.o!.lost!.at.x), y: Math.round(l.o!.lost!.at.y) } : null, text: l.text }));
    const ok = said.length === 2 && said[0].key.endsWith(':0:1') && said[1].key.endsWith(':0:2') && said[0].text === LINES_37.lostDead && !!said[1].at && said[1].at.x > said[1].x;
    if (!ok) bad++;
    console.log(JSON.stringify({ setting, seed, said, line: ok ? 'PASS' : 'FAIL' }));
  }
}
console.log(bad ? `wanderer 3-7: FAIL (${bad})` : 'wanderer 3-7: 8/8 heard rung 1 then rung 2 toward the dead end, both settings');
