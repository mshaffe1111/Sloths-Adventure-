// ENG-48F: the frame cost of a horn lookout's send-back (capuchin.ts SCOOT, w4Play.ts sendBack) against a plain frame, on the horn toy
// (4-64), headless: the engine's whole step for the frame it blows (the send-back starts), each scoot frame, and plain frames standing in
// the water. No drawing is added by the send-back (it moves him; the rock, the horn and the float were there before), so this is step time.
//   npx tsx tools/inspect/scootcost.ts [reps]
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { looking, watchLeft } from '../../src/game/capuchin.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { HORN_LOOK_ROW as T, HORN_LOOK_TOY, hornLookToyLayout } from '../../src/game/direct/hornLookHarness.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';

const reps = +(process.argv[2] ?? 40);
const ms = (f: () => void) => { const a = process.hrtime.bigint(); f(); return Number(process.hrtime.bigint() - a) / 1e6; };
const med = (a: number[]) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
DIRECT_LEVELS[HORN_LOOK_TOY] = { id: HORN_LOOK_TOY, layouts: [{ normal: hornLookToyLayout('normal'), easy: hornLookToyLayout('easy') }] };
const blow: number[] = [], scoot: number[] = [], plain: number[] = [];
withFixtureConfig(threadFixtureLevel(HORN_LOOK_TOY), () => {
  for (let r = 0; r < reps; r++) {
    const sim = new RealPlay(HORN_LOOK_TOY, 1);
    const w4 = sim.w4 as unknown as { monkeys: Array<{ mode: string }>; w4: { monkeys: never[] }; scoot: unknown; sendBacks: number };
    const m = w4.w4.monkeys[0], st = () => w4.monkeys[0] as never;
    sim.stand(T.veils[1] + T.veilW / 2, T.floor);
    for (let f = 0; f < 30 * 20 && !(looking(m, sim.t, st()) && watchLeft(m, sim.t, st()) > 2.5); f++) sim.frame();
    for (let f = 0; f < 10; f++) plain.push(ms(() => sim.frame()));
    sim.stand(1760, T.floor);
    for (let f = 0; f < 30 * 4 && !w4.sendBacks; f++) { const t = ms(() => sim.frame()); if (w4.sendBacks) blow.push(t); }
    for (let f = 0; f < 30 * 2 && w4.scoot; f++) scoot.push(ms(() => sim.frame()));
  }
});
console.log(`# scootcost reps ${reps}: plain ${plain.length} frames median ${med(plain).toFixed(3)} ms; blow (send-back starts) ${blow.length} median ${med(blow).toFixed(3)} ms; scoot ${scoot.length} frames median ${med(scoot).toFixed(3)} ms`);
