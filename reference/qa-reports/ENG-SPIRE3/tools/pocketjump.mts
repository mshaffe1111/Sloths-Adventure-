// ENG-SPIRE3 job 1, the lead's condition (1), from where he can be: THE REAL ENGINE (RealPlay steps engine.ts). Stood on the ledge over
// a sealed pocket at every 10 px of it, he walks off or jumps (a tap, or Jump held: the full jump, then the glide or the double jump where
// he has them, a second press at the top; never from inside a wall that stands on the ledge), left, straight up or right, steering that way; where he next stands is read. The pocket's
// floor must never be stood on. npx tsx pocketjump.mts "<stage> <layout> <floor id> <ledge id>" ...
import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
let bad = 0, n = 0;
for (const cs of process.argv.slice(2)) {
  const [id, lay, floorId, ledgeId] = cs.split(' ');
  const probe = new RealPlay(id, Number(lay));
  const ledge = probe.stage.platforms.find((p) => p.id === Number(ledgeId))!;
  const floor = probe.stage.platforms.find((p) => p.id === Number(floorId))!;
  const on = new Map<string, number>();
  for (let x = ledge.x + 4; x <= ledge.x + ledge.width - 4; x += 10) for (const dir of [-1, 0, 1] as const) for (const how of ['walk', 'tap', 'hold', 'double'] as const) {
    if (how === 'walk' && dir === 0) continue;
    // (never stood inside a wall: a buttress standing on the ledge's end takes that part of it; his body is 19 px each side)
    if (probe.stage.platforms.some((w) => w !== ledge && w.type === 'solid' && w.height >= 50 && w.y < ledge.y && w.y + w.height > ledge.y - 48 && w.x < x + 19 && w.x + w.width > x - 19)) continue;
    const r = new RealPlay(id, Number(lay));
    r.fly(x, ledge.y - 1, 0, 0, 2);
    let t = 0;
    while (t < 1 && !r.p.grounded) { r.frame({}); t += 1 / 30; }
    if (!r.p.grounded || r.standingOn !== ledge.id) { on.set('not stood there', (on.get('not stood there') ?? 0) + 1); continue; }
    let left = false; t = 0;
    while (t < 5) {
      const air = !r.p.grounded;
      if (air) left = true;
      if (left && r.p.grounded && t > 0.1) break;
      const f = Math.round(t * 30);
      const jump = how === 'walk' ? false : how === 'tap' ? f < 3 : how === 'hold' ? true : f < 12 || (f >= 16 && f < 30);
      const press = how !== 'walk' && (f === 0 || (how === 'double' && f === 16));
      r.frame({ left: dir < 0, right: dir > 0, jump, press });
      t += 1 / 30;
    }
    n++;
    const k = r.p.grounded ? `p${r.standingOn}` : 'in the air';
    on.set(k, (on.get(k) ?? 0) + 1);
    if (r.standingOn === floor.id) { bad++; console.log(`  REACHED the floor: ${id} L${lay} from x ${x} dir ${dir} ${how}`); }
  }
  console.log(`${id} L${lay}: floor p${floor.id} (x ${Math.round(floor.x)}..${Math.round(floor.x + floor.width)} y ${Math.round(floor.y)}) under ledge p${ledge.id}: next stood on ${[...on].map(([k, v]) => `${k} x${v}`).join(', ')}`);
}
console.log(`pocketjump: ${n} moves off the ledges, the pocket's floor stood on ${bad} times`);
