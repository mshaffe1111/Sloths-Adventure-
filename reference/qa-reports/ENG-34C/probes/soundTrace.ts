// ENG-34C probe: every call the engine makes to the game's sound, and the music state it hands it, on stages that do NOT hum, for 30 s of
// scripted play; printed as a count and a hash, to be run in a worktree at the base and at the head (the lead's condition (ii), 12-08).
//   npx tsx <this> 2-9 3-2
import '../../../../src/game/headlessDom.ts';
import { createHash } from 'node:crypto';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { sound } from '../../../../src/game/audio.ts';

const s = sound as unknown as Record<string, unknown>;
const log: string[] = [];
const proto = Object.getPrototypeOf(sound);
for (const k of Object.getOwnPropertyNames(proto)) {
  const f = s[k];
  if (k === 'constructor' || typeof f !== 'function') continue;
  s[k] = function (this: unknown, ...a: unknown[]) {
    log.push(k + ' ' + JSON.stringify(a));
    return (f as (...x: unknown[]) => unknown).apply(this, a);
  };
}
for (const id of process.argv.slice(2)) {
  for (const setting of ['normal', 'easy'] as const) {
    log.length = 0;
    setDifficulty(setting);
    const sim = new RealPlay(id, 1);
    const states: string[] = [];
    for (let i = 0; i < 900; i++) {
      sim.frame(i % 50 < 35 ? { right: true } : i % 50 < 40 ? { jump: true } : {});
      const m = { ...(sim.e as unknown as { musicState(n: number): Record<string, unknown> }).musicState(9999) };
      // (the head's new field, null off a hum stage, is checked to be null and left out, so the two hash the same thing)
      if ('band' in m) {
        if (m.band !== null) throw new Error(`${id}: band ${m.band}`);
        delete m.band;
      }
      states.push(JSON.stringify(m));
    }
    const h = (x: string[]) => createHash('sha256').update(x.join('\n')).digest('hex').slice(0, 16);
    const names = [...new Set(log.map((l) => l.split(' ')[0]))].sort().join(',');
    console.log(`${id} ${setting}: ${log.length} sound calls (${names}) hash ${h(log)}; ${states.length} music states hash ${h(states)}; at x ${sim.p.x.toFixed(1)}`);
  }
}
