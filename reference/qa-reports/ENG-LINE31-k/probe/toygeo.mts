// the call toy's geometry on the built roll (ENG-LINE31-k): stone, patch (reach), cloud span, every ocelot on the toy's floor
import { built, onFloor, W3_OCELOT } from '../../../../src/game/gen2/lureHarness.ts';
import { LURE } from '../../../../src/game/predators/lure.ts';
const { st, seed } = built();
const stone = st.proto!.cast!.sounds![0], patch = st.proto!.cast!.lures![0];
const floor = onFloor(st.platforms, stone.x, stone.y)!;
const cloud = (st.zones ?? []).filter((z) => z.kind === 'spore').map((z) => `${Math.round(z.x0)}-${Math.round(z.x1)}@${z.baseY}`);
console.log(JSON.stringify({ seed, floor: [floor.x, floor.x + floor.width, floor.y], stone: [stone.x, stone.y], patch: { x: patch.x, y: patch.y, reach: patch.reach }, tall: LURE.tall, cloud,
  ocelots: st.enemies.filter((q) => q.type === 'ocelot' && q.x >= floor.x - 10 && q.x <= floor.x + floor.width + 10).map((q) => ({ x: q.x, min: q.patrolMinX, max: q.patrolMaxX, footY: q.y + (W3_OCELOT.footY ?? 0) })) }));
