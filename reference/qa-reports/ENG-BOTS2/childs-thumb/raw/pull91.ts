/** 9-1: WHICH PULLS ARE HEARD (ENG-BOTS2): he bounces on his stick on cool ground, thumb down; one short pull (0.1 s) so long after it touched the ground: does the next landing go deep?   npx tsx tools/inspect/pull91.ts */
import '../../src/game/headlessDom.ts';
import { pepperToy } from '../difficulty/pepperHand.ts';
import { PEPPER as T } from '../../src/game/direct/stickHarness.ts';
for (const s of ['normal', 'easy'] as const) for (const how of ['pulls down', 'flicks again'] as const) {
  const out: string[] = []; let period = 0;
  for (let d = 0; d < 24; d++) {
    const { sim, k } = pepperToy(s); for (let i = 0; i < 600 && !k.run.has; i++) sim.frame({ right: true }); for (let i = 0; i < 12; i++) sim.frame({}); sim.frame({ press: true, jump: true });
    let n = k.log.length, seen = 0, at = -1, second = -1; for (let i = 0; i < 200; i++) { sim.frame({ jump: true, down: how === 'pulls down' && at >= 0 && i - at >= d && i - at < d + 3, press: how === 'flicks again' && at >= 0 && i - at === d }); for (; n < k.log.length; n++) if (k.log[n].what === 'lands') { seen++; if (seen === 2) at = i + 1; if (seen === 3 && !period) period = i + 1 - at; if (seen >= 3 && second < 0) second = seen; } if (k.log.some((l) => l.what === 'deep') || seen > 5) break; }
    const deep = k.log.findIndex((l) => l.what === 'deep'), lands = k.log.slice(0, deep < 0 ? 0 : deep).filter((l) => l.what === 'lands').length; out.push(`${(d / 30).toFixed(2)}: ${deep < 0 ? 'NOT HEARD' : lands === 2 ? 'deep at once' : 'deep at the next'}`);
  }
  console.log(`${s}, ${how}, so long after it touched the ground (one bounce is ${(period / 30).toFixed(2)} s)\n   ${out.join(' | ')}`);
}
void T;
