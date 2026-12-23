import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { chairToy } from '/home/user/Sloths-Adventure-/src/game/direct/chairsToy.ts';
import { DT } from '/home/user/Sloths-Adventure-/src/game/realPlay.ts';
const F = 1000;
// `step`: a block that high under the hole
const lay = (H: number, w: number, step = 0) => (_: any): any => ({ width: 1300, height: 1300, spawn: { x: 300, floor: F }, exit: { x: 1250, floor: F }, gray: true, beats: [{ name: 't', x0: 0, x1: 1300, floors: [{ x0: 0, x1: 1300, y: F, style: 'moss_stone' }, ...(step ? [{ x0: 535, x1: 665, y: F - step, thin: step, style: 'moss_stone' }] : []), { x0: 380, x1: 600 - w / 2, y: F - H, thin: 30, style: 'moss_stone' }, { x0: 600 + w / 2, x1: 900, y: F - H, thin: 30, style: 'moss_stone' }] }] });
// every start inside the hole's width where his body clears its edges, every second hop 0.13..0.45 s, leaning 0.1..0.35 s after it
function share(H: number, w: number, set: 'normal' | 'easy', step = 0) {
  let ok = 0, n = 0, early = 0; const s: any = chairToy('7-82', lay(H, w, step), set);
  for (const off of [-(w / 2 - 24), 0, w / 2 - 24]) for (let k = 4; k <= 13; k += 1) for (const lean of [0.1, 0.2, 0.33]) {
    s.stand(600 + off, F - step); for (let i = 0; i < 14; i++) s.frame({});
    s.frame({ press: true, jump: true }); let up = false;
    for (let i = 1; i < 45; i++) { const t = i * DT; s.frame({ press: i === k, jump: true, right: t > k * DT + lean }); if (s.p.grounded && s.p.y < F - H + 5) { up = true; break; } if (s.p.grounded && i > 8) break; }
    n++; if (up) ok++; void early;
  }
  return `${Math.round((100 * ok) / n)}%`;
}
for (const H of [130, 135, 140, 145, 150]) console.log('storey', H, ...[120, 130, 140].map((w) => `hole ${w}: ${share(H, w, 'normal')} / Easy ${share(H, w, 'easy')}`));
for (const H of [190, 200, 210, 220, 230]) console.log('HIGH storey', H, 'from its floor', share(H, 130, 'normal'), '/', share(H, 130, 'easy'), ' off a step of 80:', share(H, 130, 'normal', 80), '/', share(H, 130, 'easy', 80));
