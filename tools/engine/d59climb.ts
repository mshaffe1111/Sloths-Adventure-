// The two-jump climbs of 5-9 (DIRECT-59, 12-23): how long is the moment for the second jump? He stands at the hold's edge, goes (dir held), jumps, and jumps again t s later;
// printed: the first and last t that bring him up, for each place he may take off from.   npx tsx tools/engine/d59climb.ts
import '../../src/game/headlessDom.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { build59 } from '../../src/game/direct/level59.ts';
const s = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
setDifficulty(s);
const b = build59(s), R = Object.fromEntries(b.rooms.map((r) => [r.name.split(' ')[0], r])), D = (n: string) => b.layout.beats.find((q) => q.rooms?.[0].x0 === R[n].x0 && q.name === R[n].name)!.rooms![0];
/** [room, the hold: its middle and height, its width, the door's height, which way] */
const holds: Array<[string, number, number, number, number, 1 | -1]> = s === 'normal'
  ? [['4', 194, 60, 72, 226, -1], ['7', 246, 90, 72, 226, 1], ['8', 290, 66, 72, 226, 1], ['10', 326, 70, 72, 236, 1], ['13', 124, 204, 80, 361, -1]]
  : [['4', 194, 60, 72, 226, -1], ['7', 248, 120, 72, 226, 1], ['8', 328, 168, 76, 226, 1], ['10', 324, 96, 76, 236, 1], ['13', 140, 240, 96, 300, -1]];
const sim = new RealPlay('5-9', 1);
for (const [n, dx, up, w, door, dir] of holds) {
  const r = D(n), x = R[n].x0 + dx, y = r.door.floor - up, top = r.door.floor - door, rows: string[] = [];
  for (const off of [-0.3, 0, 0.3]) for (const hold of [0.12, 0.28]) {
    const good: number[] = [];
    for (let k = 1; k <= 26; k++) {
      sim.safe = true; sim.died = false;
      let ok = false;
      // (his own foothold is given him: a floor that is always there, so only the jump is asked)
      const q = sim.platforms.filter((f) => Math.abs(f.x + f.width / 2 - x) < 4 && Math.abs(f.y - y) < 40);
      for (const f of q) f.broken = false;
      sim.stand(x + off * w * dir, y);
      for (let i = 0; i < 75 && !ok; i++) {
        const pad = { [dir > 0 ? 'right' : 'left']: true, press: i === 0 || i === k, jump: i / 30 < hold || i >= k };
        sim.frame(pad as never);
        ok = sim.p.grounded && Math.abs(sim.p.y - top) < 6;
        if (sim.p.y > y + 40) break;
      }
      if (ok) good.push(k);
    }
    rows.push(`from ${off < 0 ? 'the back' : off ? 'the edge' : 'the middle'}, held ${hold} s: ${good.length ? `${(good[0] / 30).toFixed(2)} to ${(good[good.length - 1] / 30).toFixed(2)} s (${good.length} frames)` : 'never'}`);
  }
  console.log(`room ${n}, ${door - up} up:\n  ${rows.join('\n  ')}`);
}
