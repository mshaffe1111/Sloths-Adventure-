// ENG-SPIRE3 job 1, the lead's 2:55 PM condition (1): THE REAL ENGINE (RealPlay steps engine.ts), not the check's model. Over each sealed
// pocket (a floor under a ledge, closed by walls each side) Pokey is dropped from 300 px over the ledge at every 10 px from 120 px before
// it to 120 px past it (or `high` px over it: his highest jump from the ledge, 190), standing still or at full run either way with the pad steering that way (and Jump held: the glide where he has it);
// where he first stands is read. The pocket's floor must never be stood on.
// npx tsx reference/qa-reports/ENG-SPIRE3/tools/pocketfly.mts "<stage> <layout> <floor id> <ledge id>" ...
import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
let bad = 0, n = 0;
for (const cs of process.argv.slice(2)) {
  const [id, lay, floorId, ledgeId, high] = cs.split(' ');
  const probe = new RealPlay(id, Number(lay));
  const ledge = probe.stage.platforms.find((p) => p.id === Number(ledgeId))!;
  const floor = probe.stage.platforms.find((p) => p.id === Number(floorId))!;
  const on = new Map<string, number>();
  for (let x = ledge.x - 120; x <= ledge.x + ledge.width + 120; x += 10) for (const dir of [0, -1, 1] as const) for (const glide of [false, true]) {
    const r = new RealPlay(id, Number(lay));
    r.fly(x, ledge.y - Number(high ?? 300), dir * 285, 0, 0);
    let t = 0;
    while (t < 4 && !r.p.grounded) { r.frame({ left: dir < 0, right: dir > 0, jump: glide }); t += 1 / 30; }
    n++;
    const k = r.p.grounded ? `p${r.standingOn}` : 'in the air';
    on.set(k, (on.get(k) ?? 0) + 1);
    if (r.standingOn === floor.id) { bad++; console.log(`  REACHED the floor: ${id} L${lay} from x ${x} dir ${dir} glide ${glide}`); }
  }
  console.log(`${id} L${lay}: floor p${floor.id} (x ${Math.round(floor.x)}..${Math.round(floor.x + floor.width)} y ${Math.round(floor.y)}) under ledge p${ledge.id} (x ${Math.round(ledge.x)}..${Math.round(ledge.x + ledge.width)} y ${Math.round(ledge.y)}): stood first on ${[...on].map(([k, v]) => `${k} x${v}`).join(', ')}`);
}
console.log(`pocketfly: ${n} drops, the pocket's floor stood on ${bad} times`);
