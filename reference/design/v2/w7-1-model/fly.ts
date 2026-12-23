import { PHYS } from '../../../../src/game/physics.ts';
import { GLIDE } from '../../../../src/game/glide.ts';
// 7-1: how far he gets over a gap at equal height (DIRECT-62, 12-23): npx tsx fly.ts. Run 285 px/s, a hop, a second at any moment, then the leaf; `room`: px from the floor to a beam over the gap (he is 89 tall). Without the 38 px of late jump and the 26 px he climbs in with
const V = 285, P = PHYS as any;
function far(room: number, second: number, leaf: boolean, land = 0): number { let x = 0, y = 0, vy = -P.jumpV, t = 0, used = second > 9, fallT = 0, left = GLIDE.maxTime, best = 0; const dt = 1 / 120, top = room - 89;
  while (t < 6) { t += dt; if (!used && t >= second) { vy = -P.doubleV; used = true; } vy += (vy < 0 ? P.gravUp : P.gravDown) * dt; if (P.maxFall) vy = Math.min(vy, P.maxFall);
    fallT = vy > GLIDE.minFall ? fallT + dt : 0; if (leaf && fallT >= GLIDE.onset && left > 0) { vy = Math.min(vy, GLIDE.fallSpeed); left -= dt; }
    y -= vy * dt; if (y > top) { y = top; if (vy < 0) vy = 0; } x += V * dt; if (y <= land && vy > 0) { best = x; break; } } return best; }
const max = (room: number, leaf: boolean, land = 0) => Math.max(...Array.from({ length: 60 }, (_, i) => far(room, i * 0.03, leaf, land)), far(room, 99, leaf, land));
if (process.argv[1].endsWith("fly.ts")) for (const room of [110, 120, 130, 140, 150, 160, 180, 230, 9999]) console.log('room', room, 'hop', Math.round(far(room, 99, false)), 'double', Math.round(max(room, false)), 'with the leaf', Math.round(max(room, true)));
