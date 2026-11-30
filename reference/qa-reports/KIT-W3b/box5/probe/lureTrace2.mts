import { cfg, kitOf, onFloor, W3_OCELOT } from '../../../../../src/game/gen2/lureHarness.ts';
import { buildGen2Stage } from '../../../../../src/game/gen2/pipeline.ts';
const kit = kitOf();
for (const seed of [1, 4, 8, 10, 12, 20]) {
  const st: any = buildGen2Stage({ config: cfg, kit, seed, difficulty: 'normal' });
  const stone = st.proto.cast.sounds[0], patch = st.proto.cast.lures[0];
  const on = st.enemies.filter((q: any) => q.type === 'ocelot' && onFloor(st.platforms, q.x, q.y + (W3_OCELOT.footY ?? 0)));
  const first = on[0];
  const covering = on.filter((e: any) => stone.x >= e.patrolMinX && stone.x <= e.patrolMaxX && patch.x >= e.patrolMinX && patch.x <= e.patrolMaxX);
  console.log(seed, 'stone.x', Math.round(stone.x), 'first ocelot x', Math.round(first.x), 'round', Math.round(first.patrolMinX), Math.round(first.patrolMaxX), 'ocelots covering stone+patch', covering.length, covering.map((e: any) => Math.round(e.x)).join(','), 'stoneOnFloor', !!onFloor(st.platforms, stone.x, stone.y));
}
