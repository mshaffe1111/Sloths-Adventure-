// instrumented lcdump wrapper: same build as lcdump, prints reach stats at exit
import { INST, instFar } from './src/game/physics.ts';
import { AIR_INST } from './src/game/levelCheck.ts';
process.on('exit', () => {
  console.error(`\nINST reachAt dy min=${INST.minDy} max=${INST.maxDy}; past-table asks=${INST.farAsks} min=${INST.minFar} max=${INST.maxFar}`);
  console.error(`INST tables asked: ${INST.kinds.size} ${JSON.stringify([...INST.kinds])}`);
  console.error(`INST tables asked past the range: ${INST.farKinds.size} ${JSON.stringify([...INST.farKinds])}`);
  console.error(`INST far tables ${JSON.stringify(instFar())} fillFar seen-map peak=${INST.seenPeak}`);
  console.error(`INST AIR_REACH peakKeys=${AIR_INST.peakKeys} now=${JSON.stringify(AIR_INST.sizeOf())} distinctKeys=${JSON.stringify([...AIR_INST.keys])}`);
});
await import('./tools/engine/lcdump.ts');
