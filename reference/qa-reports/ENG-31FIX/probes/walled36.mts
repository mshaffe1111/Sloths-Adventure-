// ENG-31FIX probe: darkBots.test.ts walledCatches' case on one Normal roll of the dark toy: the run, its ends, the wood round it, the route's corners
import '../../../../src/game/headlessDom.ts';
import { rollByNumber } from '../../../../tools/engine/byNumber.ts';
import { onDarkToy } from '../../../../src/game/gen2/darkHarness.ts';
const roll = Number(process.argv[2] ?? 36), Y = Number(process.argv[3] ?? 7407);
rollByNumber('3-1');
await onDarkToy(async () => {
  const { generateAllLevels } = await import('../../../../src/game/worldsData.ts');
  const { generateStage, setLayoutVariant } = await import('../../../../src/game/stageGenerator.ts');
  const { towerCorners } = await import('../../../../tools/inspect/towerRoute.ts');
  const { walledEnd } = await import('../../../../src/game/gen2/tower.ts');
  setLayoutVariant(roll);
  const st: any = generateStage({ ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true }, 'normal');
  setLayoutVariant(null);
  const c = towerCorners(st as never, { x: st.spawnX, y: st.spawnY })!;
  console.log(`roll ${roll}: seed ${st.gen2.seed}, ${st.platforms.length} pieces, width ${st.config.levelWidth}`);
  for (const p of st.platforms.filter((p: any) => p.y > Y - 380 && p.y < Y + 420).sort((a: any, b: any) => a.y - b.y || a.x - b.x)) console.log(`  #${p.id} x ${p.x}-${p.x + p.width} y ${p.y} h ${p.height} ${p.type}${p.pit ? ' pit ' + p.pit : ''}`);
  for (const v of st.vines.filter((v: any) => v.bottomY > Y - 380 && v.topY < Y + 420)) console.log(`  vine #${v.id} x ${v.x} ${v.topY}-${v.bottomY} ${v.vineType}`);
  console.log('  corners:', c.filter((q: any) => q.y > Y - 380 && q.y < Y + 420).map((q: any) => `(${Math.round(q.x)},${Math.round(q.y)})`).join(' '));
  const run = st.platforms.filter((p: any) => Math.abs(p.y - Y) <= 4);
  const lo = Math.min(...run.map((p: any) => p.x)), hi = Math.max(...run.map((p: any) => p.x + p.width));
  console.log(`  wood at y ${Y}: ${lo}-${hi}; walledEnd left ${walledEnd(st.platforms, 959, -1, Y)} right ${walledEnd(st.platforms, 1280, 1, Y)}`);
});
